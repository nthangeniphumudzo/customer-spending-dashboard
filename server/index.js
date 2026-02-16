import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:5001'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in Docker/production
    }
  },
  credentials: true
}));
app.use(express.json());

// Data file paths
const usersDataPath = join(__dirname, '../src/data/users.json');
const customerSpendingDataPath = join(__dirname, '../src/data/customerSpendingData.json');

// Load data files
let usersData = JSON.parse(
  fs.readFileSync(usersDataPath, 'utf8')
);
let customerSpendingData = JSON.parse(
  fs.readFileSync(customerSpendingDataPath, 'utf8')
);

// Helper function to save users data
const saveUsersData = () => {
  fs.writeFileSync(usersDataPath, JSON.stringify(usersData, null, 2), 'utf8');
};

// Helper function to save customer spending data
const saveCustomerSpendingData = () => {
  fs.writeFileSync(customerSpendingDataPath, JSON.stringify(customerSpendingData, null, 2), 'utf8');
};

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ==================== AUTHENTICATION ROUTES ====================

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const user = usersData.find(u => u.email === email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Simple password comparison (in production, use bcrypt)
    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Return user data (without password) and token
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      user: userWithoutPassword,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/verify
app.post('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// ==================== CUSTOMER PROFILE ROUTES ====================

// GET /api/customers/:customerId/profile
app.get('/api/customers/:customerId/profile', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    
    // Check if user is accessing their own profile or has permission
    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customerData.profile);
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/customers/:customerId/profile - Update user profile/settings
app.put('/api/customers/:customerId/profile', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    
    // Check if user is updating their own profile
    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { name, email, currency, accountType } = req.body;

    // Find user in usersData
    const userIndex = usersData.findIndex(u => u.id === customerId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Find customer data
    const customerData = customerSpendingData[customerId];
    if (!customerData) {
      return res.status(404).json({ error: 'Customer data not found' });
    }

    // Update user data
    if (name !== undefined) {
      usersData[userIndex].name = name;
      customerData.profile.name = name;
    }
    if (email !== undefined) {
      // Check if email is already taken by another user
      const emailExists = usersData.some(u => u.id !== customerId && u.email === email);
      if (emailExists) {
        return res.status(400).json({ error: 'Email already in use' });
      }
      usersData[userIndex].email = email;
      customerData.profile.email = email;
    }
    if (currency !== undefined) {
      customerData.profile.currency = currency;
    }
    if (accountType !== undefined) {
      usersData[userIndex].accountType = accountType;
      customerData.profile.accountType = accountType;
    }

    // Save updated data to JSON files
    saveUsersData();
    saveCustomerSpendingData();

    // Reload data to ensure consistency
    usersData = JSON.parse(fs.readFileSync(usersDataPath, 'utf8'));
    customerSpendingData = JSON.parse(fs.readFileSync(customerSpendingDataPath, 'utf8'));

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: customerData.profile
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== SPENDING SUMMARY ROUTES ====================

// GET /api/customers/:customerId/spending/summary
app.get('/api/customers/:customerId/spending/summary', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    const period = req.query.period || '30d';

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customerData.spendingSummary);
  } catch (error) {
    console.error('Spending summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== SPENDING BY CATEGORY ROUTES ====================

// GET /api/customers/:customerId/spending/categories
app.get('/api/customers/:customerId/spending/categories', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    const period = req.query.period || '30d';
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customerData.spendingByCategory);
  } catch (error) {
    console.error('Spending by category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== MONTHLY TRENDS ROUTES ====================

// GET /api/customers/:customerId/spending/trends
app.get('/api/customers/:customerId/spending/trends', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    const months = parseInt(req.query.months) || 12;

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const trends = customerData.monthlyTrends.trends.slice(-months);
    res.json({ trends });
  } catch (error) {
    console.error('Monthly trends error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== TRANSACTIONS ROUTES ====================

// GET /api/customers/:customerId/transactions
app.get('/api/customers/:customerId/transactions', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const category = req.query.category;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    const sortBy = req.query.sortBy || 'date_desc';

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    let transactions = [...customerData.transactions];

    // Filter by category
    if (category) {
      transactions = transactions.filter(
        txn => txn.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Filter by date range
    if (startDate) {
      transactions = transactions.filter(
        txn => new Date(txn.date) >= new Date(startDate)
      );
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      transactions = transactions.filter(
        txn => new Date(txn.date) <= end
      );
    }

    // Sort transactions
    transactions.sort((a, b) => {
      switch (sortBy) {
        case 'date_desc':
          return new Date(b.date) - new Date(a.date);
        case 'date_asc':
          return new Date(a.date) - new Date(b.date);
        case 'amount_desc':
          return b.amount - a.amount;
        case 'amount_asc':
          return a.amount - b.amount;
        default:
          return new Date(b.date) - new Date(a.date);
      }
    });

    // Pagination
    const total = transactions.length;
    const paginatedTransactions = transactions.slice(offset, offset + limit);
    const hasMore = offset + limit < total;

    res.json({
      transactions: paginatedTransactions,
      pagination: {
        total,
        limit,
        offset,
        hasMore,
        page: Math.floor(offset / limit) + 1,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== GOALS ROUTES ====================

// GET /api/customers/:customerId/goals
app.get('/api/customers/:customerId/goals', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const customerData = customerSpendingData[customerId];
    
    if (!customerData) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({ goals: customerData.goals });
  } catch (error) {
    console.error('Goals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== FILTERS ROUTES ====================

// GET /api/customers/:customerId/filters
app.get('/api/customers/:customerId/filters', authenticateToken, (req, res) => {
  try {
    const customerId = req.params.customerId;

    if (req.user.userId !== customerId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      categories: [
        { name: 'Groceries', color: '#FF6B6B', icon: 'shopping-cart' },
        { name: 'Entertainment', color: '#4ECDC4', icon: 'film' },
        { name: 'Transportation', color: '#45B7D1', icon: 'car' },
        { name: 'Dining', color: '#F7DC6F', icon: 'utensils' },
        { name: 'Shopping', color: '#BB8FCE', icon: 'shopping-bag' },
        { name: 'Utilities', color: '#85C1E9', icon: 'zap' }
      ],
      dateRangePresets: [
        { label: 'Last 7 days', value: '7d' },
        { label: 'Last 30 days', value: '30d' },
        { label: 'Last 90 days', value: '90d' },
        { label: 'Last year', value: '1y' }
      ]
    });
  } catch (error) {
    console.error('Filters error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// ==================== STATIC FILES & SPA ROUTING ====================

// Serve static files from dist directory (built frontend)
const distPath = join(__dirname, '../dist');
app.use(express.static(distPath));

// Serve public assets
const publicPath = join(__dirname, '../public');
app.use('/public', express.static(publicPath));

// Handle React Router - serve index.html for all non-API routes
app.get('*', (req, res, next) => {
  // Skip API routes
  if (req.path.startsWith('/api')) {
    return next();
  }
  // Serve index.html for all other routes (React Router handles routing)
  res.sendFile(join(distPath, 'index.html'));
});

// ==================== START SERVER ====================

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`🔐 Login endpoint: POST http://localhost:${PORT}/api/auth/login`);
  console.log(`\n📝 Available users:`);
  usersData.forEach(user => {
    console.log(`   - ${user.email} (ID: ${user.id})`);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.log(`💡 Try one of these solutions:`);
    console.log(`   1. Kill the process using port ${PORT}: kill -9 $(lsof -ti:${PORT})`);
    console.log(`   2. Use a different port: PORT=5002 npm run server`);
    console.log(`   3. Change PORT in .env file\n`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});
