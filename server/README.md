# Express.js API Server

This Express.js server provides authentication and API endpoints for the Customer Spending Dashboard.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional, defaults are provided):
```bash
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
```

3. Start the server:
```bash
npm run server
```

For development with auto-reload:
```bash
npm run dev:server
```

## API Endpoints

### Authentication

- **POST** `/api/auth/login` - Login and get JWT token
  ```json
  {
    "email": "john.doe@email.com",
    "password": "password123"
  }
  ```

- **POST** `/api/auth/verify` - Verify JWT token (requires Authorization header)

### Customer Endpoints (All require authentication)

All customer endpoints require:
- Authorization header: `Bearer <token>`
- User can only access their own data (userId must match)

- **GET** `/api/customers/:customerId/profile` - Get customer profile
- **GET** `/api/customers/:customerId/spending/summary?period=30d` - Get spending summary
- **GET** `/api/customers/:customerId/spending/categories?period=30d` - Get spending by category
- **GET** `/api/customers/:customerId/spending/trends?months=12` - Get monthly trends
- **GET** `/api/customers/:customerId/transactions?limit=20&offset=0&category=Groceries` - Get transactions
- **GET** `/api/customers/:customerId/goals` - Get spending goals
- **GET** `/api/customers/:customerId/filters` - Get available filters

### Health Check

- **GET** `/api/health` - Server health check

## Available Users

- `john.doe@email.com` (ID: 12345) - Password: `password123`
- `jane.smith@email.com` (ID: 23456) - Password: `password123`
- `mike.johnson@email.com` (ID: 34567) - Password: `password123`
- `sarah.williams@email.com` (ID: 45678) - Password: `password123`

## Security

- JWT tokens expire after 7 days
- Users can only access their own data
- CORS enabled for `http://localhost:3000`
- Passwords should be hashed in production (currently plain text for demo)

