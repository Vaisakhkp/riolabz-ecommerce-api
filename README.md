# riolabz ecommerce api

Backend REST API for an e-commerce app built with Node.js, Express, MongoDB , and JWT authentication.

## Features

- **Users & Auth:** Registration, login, JWT auth, role based access (admin & customer), profile endpoint, and admin user activation/deactivation.
- **Multi Level Categories:** Unlimited nested categories using parent references, full category tree endpoint, circular reference checks on update, and delete protection when subcategories or products exist.
- **Products:** Admin CRUD, customer listing with search, price range filter, sorting, pagination, and recursive category filtering.
- **Orders:** Customer order placement with backend price calculation, atomic stock deduction inside MongoDB transactions, stock restoration on cancellation and status workflow validation.

## Tech Stack

- Node.js, Express 
- MongoDB, Mongoose
- JWT , bcryptjs
- Joi for request validation
- helmet, cors, morgan, express-rate-limit



## Setup Requirements
- Node.js 18
- MongoDB Atlas

### 1. Clone and install
```bash
git clone https://github.com/Vaisakhkp/riolabz-ecommerce-api.git
cd ecommerce-api
npm install


Configure `.env` , see `.env.example`

```bash
npm run seed:admin
npm start
```

## Postman Collection

All endpoints is included in postman and  is in `docs/riolabz ecommerce API.postman_collection.json`.set `adminToken` and `customerToken` in the collection variables.
