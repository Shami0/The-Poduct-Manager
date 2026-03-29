# ProductManager — Full Stack REST API Project

A full-stack web application with JWT authentication, role-based access control, and a complete Products CRUD system.

**Backend:** Node.js · Express.js · MySQL · JWT · bcrypt  
**Frontend:** React.js · Vite · Tailwind CSS · Axios

---

## Features

- User registration & login with bcrypt password hashing
- JWT-based authentication with 7-day token expiry
- Role-based access control (user vs admin)
- Full CRUD for Products with ownership rules
- API versioning (`/api/v1/`)
- Input validation & sanitization on all endpoints
- Global + per-route rate limiting (brute-force protection)
- Secure HTTP headers via Helmet
- Paginated product listing
- React frontend with protected dashboard and toast notifications

---

## Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                  # MySQL connection pool
│   │   ├── middleware/
│   │   │   ├── auth.js                # protect() + authorise()
│   │   │   ├── errorHandler.js        # global error handler
│   │   │   └── rateLimiter.js         # global + auth-specific limiters
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── auth.routes.js
│   │   │   │   └── auth.validators.js
│   │   │   └── products/
│   │   │       ├── product.controller.js
│   │   │       ├── product.routes.js
│   │   │       └── product.validators.js
│   │   └── app.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/axios.js               # Axios instance + JWT interceptor
    │   ├── context/AuthContext.jsx    # Global auth state
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   └── ProductModal.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   └── Dashboard.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MySQL 8+
- npm

---

### 1. Database setup

Open MySQL Workbench (or any client) and run:

```sql
-- Run the full schema.sql file provided in the repo
SOURCE schema.sql;
```

---

### 2. Backend setup

```bash
cd backend

# Install dependencies
npm install

# Create your env file
cp .env.example .env
# → Open .env and fill in your MySQL password and a strong JWT_SECRET

# Start in development mode (auto-restarts on changes)
npm run dev
```

Server starts at `http://localhost:5000`

Confirm it's working:
```bash
curl http://localhost:5000/health
# → { "success": true, "message": "Server is running" }
```

---

### 3. Frontend setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

App runs at `http://localhost:5173`

---

## API Reference

### Base URL
```
http://localhost:5000/api/v1
```

All successful responses follow this shape:
```json
{
  "success": true,
  "message": "...",
  "data": { }
}
```

All error responses:
```json
{
  "success": false,
  "message": "Human-readable error",
  "errors": [ { "field": "email", "message": "Must be a valid email" } ]
}
```

---

### Auth endpoints

| Method | URL | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | None | Create a new account |
| POST | `/auth/login` | None | Login, receive JWT |
| GET | `/auth/me` | Bearer token | Get current user profile |

**Register — request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Test@1234"
}
```
Password rules: 8+ characters, 1 uppercase, 1 number.

**Login — response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "...", "role": "user" },
    "token": "eyJhbGci..."
  }
}
```
Include the token in subsequent requests:
```
Authorization: Bearer <token>
```

---

### Products endpoints

| Method | URL | Auth | Description |
|---|---|---|---|
| GET | `/products` | None | List all products (paginated) |
| GET | `/products/:id` | None | Get a single product |
| POST | `/products` | Bearer token | Create a product |
| PUT | `/products/:id` | Bearer token (owner or admin) | Update a product |
| DELETE | `/products/:id` | Bearer token (owner or admin) | Delete a product |

**Pagination query params:**
```
GET /products?page=1&limit=10
```

**Create product — request body:**
```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4 GHz mouse",
  "price": 29.99,
  "stock": 150
}
```

---

### Role-based access

| Action | User | Admin |
|---|---|---|
| Register / Login | ✅ | ✅ |
| View any product | ✅ | ✅ |
| Create product | ✅ | ✅ |
| Edit own product | ✅ | ✅ |
| Edit any product | ❌ | ✅ |
| Delete own product | ✅ | ✅ |
| Delete any product | ❌ | ✅ |

To promote a user to admin, run this SQL:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## Security checklist

- [x] Passwords hashed with bcrypt (cost factor 10)
- [x] JWT signed with HS256, expires in 7 days
- [x] Vague error messages on login (no email/password hints)
- [x] Input validation on all endpoints via express-validator
- [x] Global rate limit: 100 req / 15 min per IP
- [x] Auth route limit: 10 req / 15 min per IP
- [x] Secure HTTP headers via Helmet
- [x] CORS restricted to frontend origin only
- [x] `.env` excluded from Git via `.gitignore`
- [x] Stack traces hidden in production

---

## Postman collection

Import `postman_collection.json` from the repo root.

The Login request automatically saves the token to a collection variable — just run Login first and all protected requests work immediately.

---

## Adding a new module (scalability guide)

To add a new entity (e.g. Orders), follow this pattern:

```
src/modules/orders/
├── order.controller.js   # CRUD logic
├── order.routes.js       # URL → handler mapping
└── order.validators.js   # express-validator rules
```

Then in `app.js`:
```js
const orderRoutes = require('./modules/orders/order.routes');
app.use('/api/v1/orders', orderRoutes);
```

The module structure ensures every feature is self-contained and doesn't pollute other modules.

---

## Scripts

### Backend
```bash
npm run dev     # Start with nodemon (auto-restart)
npm start       # Start without nodemon (production)
```

### Frontend
```bash
npm run dev     # Start Vite dev server
npm run build   # Build for production (outputs to dist/)
npm run preview # Preview the production build locally
```

---

## License

MIT — free to use for learning and personal projects.
