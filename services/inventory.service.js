const pool = require('../db');

// Bungkus satu transaksi: ambil koneksi, BEGIN, jalankan, COMMIT.
// Kalau ada error -> ROLLBACK (semua dibatalkan), koneksi selalu dilepas.
async function withTx(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Stok saat ini (FOR UPDATE = kunci baris selama transaksi, cegah race condition)
async function getQty(conn, sp, wh, forUpdate = false) {
  const [rows] = await conn.execute(
    `SELECT qty FROM inventory WHERE sparepart_id = ? AND warehouse_id = ?` +
      (forUpdate ? ' FOR UPDATE' : ''),
    [sp, wh]
  );
  return rows.length ? Number(rows[0].qty) : 0;
}

// Tambah/kurangi stok (upsert MySQL)
async function adjustStock(conn, sp, wh, delta) {
  await conn.execute(
    `INSERT INTO inventory (sparepart_id, warehouse_id, qty)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE qty = qty + VALUES(qty)`,
    [sp, wh, delta]
  );
}

async function logMovement(conn, sp, wh, type, qty, refType, refId) {
  await conn.execute(
    `INSERT INTO stock_movements (sparepart_id, warehouse_id, type, qty, ref_type, ref_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [sp, wh, type, qty, refType ?? null, refId ?? null]
  );
}

// =========================================================
//  1. TERIMA BARANG -> stok + log MASUK + status PO (atomik)
// =========================================================
async function receiveGoods(poId) {
  return withTx(async (conn) => {
    const [pos] = await conn.execute('SELECT * FROM purchase_orders WHERE id = ?', [poId]);
    if (pos.length === 0) throw new Error('PO tidak ditemukan');
    const po = pos[0];
    if (po.status === 'SELESAI') throw new Error('PO ini sudah selesai diterima');

    const [items] = await conn.execute('SELECT * FROM po_items WHERE po_id = ?', [poId]);
    if (items.length === 0) throw new Error('PO tidak punya item');

    for (const it of items) {
      await adjustStock(conn, it.sparepart_id, po.warehouse_id, it.qty);
      await logMovement(conn, it.sparepart_id, po.warehouse_id, 'MASUK', it.qty, 'PO', poId);
    }
    await conn.execute("UPDATE purchase_orders SET status = 'SELESAI' WHERE id = ?", [poId]);

    return { po_id: poId, status: 'SELESAI', item_diterima: items.length };
  });
}

// =========================================================
//  2. BARANG KELUAR -> validasi stok, kurangi, log KELUAR
// =========================================================
async function stockOut(sp, wh, qty) {
  if (qty <= 0) throw new Error('Qty harus lebih dari 0');
  return withTx(async (conn) => {
    const current = await getQty(conn, sp, wh, true);
    if (current < qty) {
      throw new Error(`Stok tidak mencukupi (tersedia ${current}, diminta ${qty})`);
    }
    await adjustStock(conn, sp, wh, -qty);
    await logMovement(conn, sp, wh, 'KELUAR', -qty, 'OUT', null);
    return { sparepart_id: sp, warehouse_id: wh, sisa_stok: current - qty };
  });
}

// =========================================================
//  3. MUTASI -> validasi asal, kurangi asal + tambah tujuan + 2 log
// =========================================================
async function transfer(sp, from, to, qty) {
  if (from === to) throw new Error('Gudang asal dan tujuan tidak boleh sama');
  if (qty <= 0) throw new Error('Qty harus lebih dari 0');
  return withTx(async (conn) => {
    const current = await getQty(conn, sp, from, true);
    if (current < qty) {
      throw new Error(`Stok gudang asal tidak mencukupi (tersedia ${current}, diminta ${qty})`);
    }
    const [res] = await conn.execute(
      `INSERT INTO transfers (sparepart_id, from_warehouse_id, to_warehouse_id, qty)
       VALUES (?, ?, ?, ?)`,
      [sp, from, to, qty]
    );
    const transferId = res.insertId;

    await adjustStock(conn, sp, from, -qty);
    await adjustStock(conn, sp, to, qty);
    await logMovement(conn, sp, from, 'MUTASI', -qty, 'TRANSFER', transferId);
    await logMovement(conn, sp, to, 'MUTASI', qty, 'TRANSFER', transferId);

    return {
      transfer_id: transferId,
      sisa_gudang_asal: await getQty(conn, sp, from),
      stok_gudang_tujuan: await getQty(conn, sp, to),
    };
  });
}

// =========================================================
//  4. STOK KRITIS (total semua gudang <= min_stock)
// =========================================================
async function criticalStock() {
  const [rows] = await pool.execute(`
    SELECT s.id, s.nama, s.min_stock, COALESCE(SUM(i.qty), 0) AS total_stok
    FROM spareparts s
    LEFT JOIN inventory i ON i.sparepart_id = s.id
    GROUP BY s.id, s.nama, s.min_stock
    HAVING total_stok <= s.min_stock
  `);
  return rows.map((r) => ({ ...r, total_stok: Number(r.total_stok), status: 'STOK KRITIS' }));
}

module.exports = { receiveGoods, stockOut, transfer, criticalStock };
