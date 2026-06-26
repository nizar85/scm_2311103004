const express = require('express');
const routes = require('./routes/index');

const app = express();
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, service: 'supply-chain-backend', db: 'mysql' }));
app.use('/api', routes);

// Error terpusat: error yang di-throw service (mis. "Stok tidak mencukupi")
// jadi response 400 + pesan.
app.use((err, req, res, next) => {
  console.error(err.message);

  let customMessage = err.message;
  
  // Cek apakah error dari MySQL terkait Foreign Key (Constraint)
  if (err.message.includes('foreign key constraint fails')) {
    customMessage = 'Data ini tidak dapat dihapus karena masih digunakan atau memiliki riwayat transaksi di sistem (misalnya masih ada stok atau PO yang terikat).';
  } 
  // Cek apakah error dari MySQL terkait duplikat data
  else if (err.message.includes('Duplicate entry')) {
    customMessage = 'Data gagal disimpan karena sudah ada (duplikat).';
  }

  res.status(400).json({ error: customMessage });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
