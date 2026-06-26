const mysql = require("mysql2/promise");

// Default cocok untuk XAMPP/Laragon (user root, password kosong).
// Kalau MySQL-mu pakai password, ubah di sini atau set environment variable
// DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME sebelum menjalankan.
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 8889,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "scm_db",
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
