# Struktur Proyek Supply Chain Management

Proyek ini telah dirapikan menggunakan arsitektur **MVC (Model-View-Controller)** dengan pemisahan yang jelas antara **Routes**, **Controllers**, dan **Services**.

## 📁 Struktur Folder

```
scm_2311103004/
├── controllers/          # Layer Controller - Handler request dan response
│   ├── auth.controller.js
│   ├── users.controller.js
│   ├── spareparts.controller.js
│   ├── suppliers.controller.js
│   ├── warehouses.controller.js
│   ├── purchase-orders.controller.js
│   ├── inventory.controller.js
│   └── reports.controller.js
│
├── services/            # Layer Service - Business logic
│   ├── auth.service.js
│   ├── users.service.js
│   ├── spareparts.service.js
│   ├── suppliers.service.js
│   ├── warehouses.service.js
│   ├── purchase-orders.service.js
│   └── inventory.service.js
│
├── routes/              # Layer Routes - Endpoint definitions
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── spareparts.routes.js
│   ├── suppliers.routes.js
│   ├── warehouses.routes.js
│   ├── purchase-orders.routes.js
│   ├── inventory.routes.js
│   ├── reports.routes.js
│   └── index.js         # Central routing
│
├── middleware/          # Middleware (Auth, etc)
│   └── auth.js
│
├── utils/               # Utility functions
│   └── async-handler.js
│
├── db.js                # Database connection
├── server.js            # Entry point aplikasi
├── schema.sql           # Database schema
└── seed.js              # Database seeder
```

## 🏗️ Arsitektur

### 1. **Routes Layer** (`routes/`)
- Mendefinisikan endpoint API
- Menghubungkan HTTP method ke controller
- Menerapkan middleware (authentication, authorization)
- **Tidak ada business logic**

### 2. **Controllers Layer** (`controllers/`)
- Menerima request dari routes
- Memanggil service untuk business logic
- Mengirim response ke client
- **Minimal logic, fokus pada request/response handling**

### 3. **Services Layer** (`services/`)
- Business logic utama
- Interaksi dengan database
- Validasi data
- Transaction management
- **Reusable dan testable**

### 4. **Middleware** (`middleware/`)
- Authentication (`requireAuth`)
- Authorization (`requireRole`)
- Error handling

### 5. **Utils** (`utils/`)
- Helper functions
- Async error handler

## 🔄 Flow Request

```
Client Request
    ↓
Routes (routing & middleware)
    ↓
Controller (request handling)
    ↓
Service (business logic)
    ↓
Database
    ↓
Service (return result)
    ↓
Controller (format response)
    ↓
Client Response
```

## 📝 Contoh Implementasi

### Route Definition
```javascript
// routes/users.routes.js
router.get('/', 
  requireAuth, 
  requireRole(['admin']), 
  asyncHandler(usersController.getAll.bind(usersController))
);
```

### Controller
```javascript
// controllers/users.controller.js
async getAll(req, res) {
  const users = await usersService.getAllUsers();
  res.json(users);
}
```

### Service
```javascript
// services/users.service.js
async getAllUsers() {
  const [rows] = await pool.query(
    'SELECT id, username, role, created_at FROM users ORDER BY id'
  );
  return rows;
}
```

## ✨ Keuntungan Struktur Ini

1. **Separation of Concerns**: Setiap layer punya tanggung jawab yang jelas
2. **Maintainability**: Lebih mudah untuk maintain dan debug
3. **Testability**: Service layer bisa ditest secara terpisah
4. **Reusability**: Service bisa dipanggil dari berbagai controller
5. **Scalability**: Mudah untuk menambah fitur baru
6. **Clean Code**: Kode lebih terorganisir dan mudah dibaca

## 🚀 Cara Menjalankan

```bash
# Install dependencies
npm install

# Setup database
node seed.js

# Run server
node server.js
```

Server akan berjalan di `http://localhost:3000`

## 📚 API Endpoints

Semua endpoint dimulai dengan prefix `/api`

### Authentication
- `POST /api/auth/login` - Login user

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Spareparts
- `GET /api/spareparts` - Get all spareparts
- `GET /api/spareparts/:id` - Get sparepart by ID
- `POST /api/spareparts` - Create sparepart (Admin)
- `PUT /api/spareparts/:id` - Update sparepart (Admin)
- `DELETE /api/spareparts/:id` - Delete sparepart (Admin)

### Suppliers
- `GET /api/suppliers` - Get all suppliers
- `GET /api/suppliers/:id` - Get supplier by ID
- `POST /api/suppliers` - Create supplier (Admin)
- `PUT /api/suppliers/:id` - Update supplier (Admin)
- `DELETE /api/suppliers/:id` - Delete supplier (Admin)

### Warehouses
- `GET /api/warehouses` - Get all warehouses
- `GET /api/warehouses/:id` - Get warehouse by ID
- `POST /api/warehouses` - Create warehouse (Admin)
- `PUT /api/warehouses/:id` - Update warehouse (Admin)
- `DELETE /api/warehouses/:id` - Delete warehouse (Admin)

### Purchase Orders
- `GET /api/purchase-orders` - Get all purchase orders
- `POST /api/purchase-orders` - Create purchase order (Purchasing)
- `POST /api/purchase-orders/:id/receive` - Receive goods (Purchasing/Gudang)

### Inventory
- `GET /api/inventory` - Get inventory
- `POST /api/inventory/out` - Stock out (Gudang)
- `POST /api/inventory/transfer` - Transfer stock (Gudang)

### Reports
- `GET /api/reports/critical` - Critical stock report
- `GET /api/movements` - Stock movements history

## 🔐 Roles

- **admin**: Full access
- **purchasing**: Manage purchase orders
- **gudang**: Manage inventory movements
- **manajer**: View reports

---

**Catatan**: File `routes.js` lama sudah dibackup menjadi `routes.js.backup`
