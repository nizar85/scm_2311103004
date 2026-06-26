const pool = require('./db');

const bcrypt = require('bcryptjs');

async function seed() {
  // Kosongkan semua tabel (matikan FK check sementara biar urutan bebas)
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of ['users', 'stock_movements', 'transfers', 'po_items', 'purchase_orders', 'inventory', 'spareparts', 'suppliers', 'warehouses']) {
    await pool.query(`TRUNCATE TABLE ${t}`);
  }
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');

  // Buat default Admin user
  const hashedAdminPw = await bcrypt.hash('admin123', 10);
  await pool.execute('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hashedAdminPw, 'admin']);

  const [oliR] = await pool.execute('INSERT INTO spareparts (nama,jenis,harga,min_stock) VALUES (?,?,?,?)', ['Oli Mesin', 'Pelumas', 150000, 10]);
  const oli = oliR.insertId;
  const [filterR] = await pool.execute('INSERT INTO spareparts (nama,jenis,harga,min_stock) VALUES (?,?,?,?)', ['Filter Oli', 'Filter', 45000, 15]);
  const filter = filterR.insertId;

  const [astraR] = await pool.execute('INSERT INTO suppliers (nama,kontak) VALUES (?,?)', ['PT Astra Otoparts', '021-1234567']);
  const astra = astraR.insertId;
  await pool.execute('INSERT INTO suppliers (nama,kontak) VALUES (?,?)', ['PT Pertamina', '021-7654321']);

  const [jktR] = await pool.execute('INSERT INTO warehouses (nama,lokasi) VALUES (?,?)', ['Gudang Jakarta', 'Jakarta']);
  const jkt = jktR.insertId;
  const [bdgR] = await pool.execute('INSERT INTO warehouses (nama,lokasi) VALUES (?,?)', ['Gudang Bandung', 'Bandung']);
  const bdg = bdgR.insertId;

  // PO contoh (PENDING): 100 Oli Mesin -> Gudang Jakarta, dari PT Astra
  const [poR] = await pool.execute("INSERT INTO purchase_orders (supplier_id,warehouse_id,status) VALUES (?,?, 'PENDING')", [astra, jkt]);
  const po = poR.insertId;
  await pool.execute('INSERT INTO po_items (po_id,sparepart_id,qty) VALUES (?,?,?)', [po, oli, 100]);

  console.log('Seed selesai.');
  console.log({ sparepart: { oli, filter }, supplier: { astra }, gudang: { jkt, bdg }, po_pending: po });
  await pool.end();
}

seed().catch((e) => {
  console.error('Seed gagal:', e.message);
  process.exit(1);
});
