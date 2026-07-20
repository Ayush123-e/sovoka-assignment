const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Standard middleware
app.use(cors());
app.use(express.json()); // Body parser

// Simple Request Logging Middleware for development
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/evaluations', require('./routes/evalRoutes'));
app.use('/api/managers', require('./routes/managerRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));

// Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Corporate Performance Evaluation System API is running smoothly',
    timestamp: new Date(),
  });
});

// Default 404 Route for unmatched paths
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle server startup errors (like EADDRINUSE)
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n======================================================`);
    console.error(`❌ PORT ${PORT} IS ALREADY IN USE.`);
    console.error(`Please close any existing server running on this port, or kill it using:`);
    console.error(`  npx kill-port ${PORT}`);
    console.error(`======================================================\n`);
    process.exit(1);
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
