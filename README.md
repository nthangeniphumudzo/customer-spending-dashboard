# Customer Spending Dashboard


## Features

- 🔐 JWT Authentication
- 📊 Interactive spending dashboards
- 📈 Charts and analytics (Recharts)
- 💳 Transaction management
- 🎯 Spending goals tracking
- 📱 Responsive design
- 🎨 Modern UI with styled-components

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- React Router (routing)
- Styled Components (styling)
- Zustand (state management)
- React Hook Form + Zod (forms & validation)
- Recharts (data visualization)
- Axios (HTTP client)

### Backend
- Express.js
- JSON Web Tokens (JWT)
- CORS enabled
- RESTful API

## Project Structure

```
customer-spending-dashboard/
├── server/                 # Express.js backend
│   ├── index.js           # Server entry point
│   └── README.md          # Server documentation
├── src/
│   ├── components/        # Reusable UI components
│   ├── features/         # Feature-specific components
│   ├── layouts/          # Layout components
│   ├── pages/            # Page components
│   ├── services/         # API services
│   ├── store/            # Zustand stores
│   ├── styles/           # Theme & global styles
│   ├── types/            # TypeScript types
│   ├── lib/              # Utilities (API client)
│   └── data/             # JSON data files
│       ├── users.json
│       └── customerSpendingData.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd customer-spending-dashboard
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

#### Development Mode (Separate Servers)

You need to run both the backend server and frontend development server:

**Terminal 1 - Start Backend Server**
```bash
npm run server
```

The server will start on `http://localhost:5001` (or the port specified in PORT env variable)

**Terminal 2 - Start Frontend Development Server**
```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

#### Production Mode (Docker)

Build and run the Docker container:

```bash
# Build the Docker image
docker build -t customer-spending-dashboard:latest .

# Run the container
docker run -d -p 3000:3000 --name customer-spending-dashboard customer-spending-dashboard:latest
```

The application will be available at `http://localhost:3000` (both frontend and API)

**Docker Commands:**
```bash
# View logs
docker logs customer-spending-dashboard

# Stop container
docker stop customer-spending-dashboard

# Start container
docker start customer-spending-dashboard

# Remove container
docker rm customer-spending-dashboard
```

### Development Scripts

- `npm run dev` - Start Vite dev server (frontend)
- `npm run server` - Start Express server (backend)
- `npm run dev:server` - Start Express server with nodemon (auto-reload)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Available Users

The application comes with 4 demo users:

| Email | Password | User ID |
|-------|----------|---------|
| john.doe@email.com | password123 | 12345 |
| jane.smith@email.com | password123 | 23456 |
| mike.johnson@email.com | password123 | 34567 |
| sarah.williams@email.com | password123 | 45678 |

Each user has their own unique dashboard data with different spending patterns, transactions, and goals.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/verify` - Verify JWT token

### Customer Data (All require authentication)
- `GET /api/customers/:customerId/profile` - Get customer profile
- `GET /api/customers/:customerId/spending/summary` - Get spending summary
- `GET /api/customers/:customerId/spending/categories` - Get spending by category
- `GET /api/customers/:customerId/spending/trends` - Get monthly trends
- `GET /api/customers/:customerId/transactions` - Get transactions
- `GET /api/customers/:customerId/goals` - Get spending goals
- `GET /api/customers/:customerId/filters` - Get available filters

See `server/README.md` for detailed API documentation.

## Environment Variables

### Development Mode

Create a `.env` file in the root directory (optional):

```env
VITE_API_URL=http://localhost:5001/api
PORT=5001
JWT_SECRET=your-secret-key-change-in-production
```

### Docker/Production Mode

The Docker container uses these defaults:
- `PORT=3000` (both frontend and API)
- `VITE_API_URL=/api` (relative URL, same origin)
- `JWT_SECRET` can be set via environment variable when running the container:

```bash
docker run -d -p 3000:3000 \
  -e JWT_SECRET=your-secret-key \
  --name customer-spending-dashboard \
  customer-spending-dashboard:latest
```

## Authentication Flow

1. User logs in with email/password
2. Server validates credentials and returns JWT token
3. Token is stored in localStorage
4. All API requests include token in Authorization header
5. Server validates token on protected routes
6. Users can only access their own data (userId validation)

## Security Features

- JWT token-based authentication
- Token expiration (7 days)
- User data isolation (users can only access their own data)
- CORS protection
- Protected routes on frontend


