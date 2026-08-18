const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const setupSwagger = require('./config/swagger');
const expiryRoutes = require('./routes/expiryRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup Swagger UI Documentation
setupSwagger(app);

// Root route / Health check
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Expiry Date Manager Express Server is up and running!',
    swaggerDocs: `http://localhost:${PORT}/api-docs`,
    timestamp: new Date().toISOString()
  });
});

// Authentication Routes (/auth/register and /auth/login)
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);

// Items API Routes
app.use('/api/items', expiryRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Start server listening on port 5001 across all interfaces
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://localhost:${PORT} and http://127.0.0.1:${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
