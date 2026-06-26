# Supply Chain Backend (Multi-Gudang) — MySQL

Backend Express untuk sistem manajemen stok sparepart multi-gudang, pakai
**MySQL / phpMyAdmin**. Semua perubahan stok terjadi OTOMATIS di level transaksi:
terima barang, barang keluar, dan mutasi meng-update stok + log + status PO sekaligus.

## Stack
- Express 4
- mysql2 (driver MySQL, async/await, connection pool)
- MySQL / MariaDB (mis. dari XAMPP atau Laragon)

## Langkah setup

### 1. Buat tabel lewat phpMyAdmin
1. Nyalakan MySQL (XAMPP/Laragon), buka phpMyAdmin (`http://localhost/phpmyadmin`).
2. Klik tab **Import** (tidak perlu pilih database dulu).
3. Pilih file `schema.sql`, klik **Go/Kirim**.
4. Database `scm_db` dan semua tabel otomatis terbuat.

### 2. Atur koneksi (kalau perlu)
Default sudah cocok untuk XAMPP: host `localhost`, user `root`, password kosong,
database `scm_db`. Kalau MySQL-mu pakai password, edit di `db.js` (bagian
`createPool`), atau set environment variable sebelum jalan:
```bash
export DB_PASSWORD=passwordmu
```

### 3. Jalankan
```bash
npm install     # mysql2 = pure JS, tidak perlu compile
npm run seed    # isi data contoh: Oli Mesin, supplier, Gudang Jakarta & Bandung, 1 PO PENDING
npm start       # server di http://localhost:3000
```

## Yang MANUAL vs OTOMATIS

| Manual (master data) | Otomatis (logika sistem) |
|---|---|
| Sparepart, Supplier, Gudang, PO | Terima barang → stok + log MASUK + status PO |
|  | Barang keluar → kurangi stok + log KELUAR (+ validasi) |
|  | Mutasi → kurangi asal + tambah tujuan + 2 log MUTASI |
|  | Stok kritis → cek `min_stock` |

Logika otomatis ada di `services/inventory.service.js`. Tiap aksi dibungkus satu
transaksi (`beginTransaction → commit`, atau `rollback` kalau ada yang gagal),
dan dipakai `SELECT ... FOR UPDATE` saat cek stok supaya aman dari race condition.

## API

Master data:
- `POST /api/spareparts`  `{ nama, jenis, harga, min_stock }`
- `POST /api/suppliers`   `{ nama, kontak }`
- `POST /api/warehouses`  `{ nama, lokasi }`
- `GET`  list untuk masing-masing

Purchase Order:
- `POST /api/purchase-orders`  `{ supplier_id, warehouse_id, items:[{sparepart_id, qty}] }`
- `POST /api/purchase-orders/:id/receive`  → TERIMA BARANG
- `GET  /api/purchase-orders`

Stok:
- `GET  /api/inventory?warehouse_id=&sparepart_id=`
- `POST /api/inventory/out`       `{ sparepart_id, warehouse_id, qty }`
- `POST /api/inventory/transfer`  `{ sparepart_id, from_warehouse_id, to_warehouse_id, qty }`

Laporan:
- `GET /api/reports/critical`
- `GET /api/movements`

## Contoh uji
```bash
# Terima PO #1 (100 Oli ke Gudang Jakarta) -> stok 100, PO SELESAI
curl -X POST localhost:3000/api/purchase-orders/1/receive

# Keluarkan 20 -> sisa 80
curl -X POST localhost:3000/api/inventory/out -H 'Content-Type: application/json' \
  -d '{"sparepart_id":1,"warehouse_id":1,"qty":20}'

# Keluarkan 1000 -> DITOLAK "Stok tidak mencukupi"
curl -X POST localhost:3000/api/inventory/out -H 'Content-Type: application/json' \
  -d '{"sparepart_id":1,"warehouse_id":1,"qty":1000}'

# Mutasi 30 dari Jakarta(1) ke Bandung(2)
curl -X POST localhost:3000/api/inventory/transfer -H 'Content-Type: application/json' \
  -d '{"sparepart_id":1,"from_warehouse_id":1,"to_warehouse_id":2,"qty":30}'

# Stok kritis
curl localhost:3000/api/reports/critical
```
