-- =========================================================
--  SCHEMA MySQL  -- import file ini lewat phpMyAdmin (tab Import)
--  Akan otomatis membuat database `scm_db` + semua tabel.
-- =========================================================
CREATE DATABASE IF NOT EXISTS scm_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE scm_db;

-- ---------- MASTER DATA (input manual) ----------
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  username   VARCHAR(50) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('admin', 'gudang', 'purchasing', 'manajer') NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS spareparts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(150) NOT NULL,
  jenis      VARCHAR(100),
  harga      DECIMAL(15,2) NOT NULL DEFAULT 0,
  min_stock  INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS suppliers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(150) NOT NULL,
  kontak     VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS warehouses (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nama       VARCHAR(150) NOT NULL,
  lokasi     VARCHAR(150),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------- STOK per gudang (di-update OTOMATIS) ----------
CREATE TABLE IF NOT EXISTS inventory (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  sparepart_id INT NOT NULL,
  warehouse_id INT NOT NULL,
  qty          INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_sp_wh (sparepart_id, warehouse_id),
  CONSTRAINT fk_inv_sp FOREIGN KEY (sparepart_id) REFERENCES spareparts(id),
  CONSTRAINT fk_inv_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;

-- ---------- PURCHASE ORDER ----------
CREATE TABLE IF NOT EXISTS purchase_orders (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id  INT NOT NULL,
  warehouse_id INT NOT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_po_sup FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  CONSTRAINT fk_po_wh  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS po_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  po_id        INT NOT NULL,
  sparepart_id INT NOT NULL,
  qty          INT NOT NULL,
  CONSTRAINT fk_poi_po FOREIGN KEY (po_id) REFERENCES purchase_orders(id),
  CONSTRAINT fk_poi_sp FOREIGN KEY (sparepart_id) REFERENCES spareparts(id)
) ENGINE=InnoDB;

-- ---------- LOG / LEDGER (dibuat OTOMATIS) ----------
CREATE TABLE IF NOT EXISTS stock_movements (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  sparepart_id INT NOT NULL,
  warehouse_id INT NOT NULL,
  type         VARCHAR(10) NOT NULL,   -- MASUK | KELUAR | MUTASI
  qty          INT NOT NULL,           -- + nambah, - ngurangi
  ref_type     VARCHAR(20),
  ref_id       INT,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_sp FOREIGN KEY (sparepart_id) REFERENCES spareparts(id),
  CONSTRAINT fk_mov_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;

-- ---------- MUTASI antar gudang ----------
CREATE TABLE IF NOT EXISTS transfers (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  sparepart_id      INT NOT NULL,
  from_warehouse_id INT NOT NULL,
  to_warehouse_id   INT NOT NULL,
  qty               INT NOT NULL,
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tr_sp   FOREIGN KEY (sparepart_id) REFERENCES spareparts(id),
  CONSTRAINT fk_tr_from FOREIGN KEY (from_warehouse_id) REFERENCES warehouses(id),
  CONSTRAINT fk_tr_to   FOREIGN KEY (to_warehouse_id) REFERENCES warehouses(id)
) ENGINE=InnoDB;
