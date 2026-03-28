require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Campus Food Ordering API',
    status: 'Running',
    mongodb: process.env.MONGODB_URI ? 'Configured' : 'Missing'
  });
});

// Route imports
const studentRoutes = require('./routes/studentRoutes');
const menuItemRoutes = require('./routes/menuItemRoutes');
const orderRoutes = require('./routes/orderRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Mount routes
app.use('/api/students', studentRoutes);
app.use('/api/menu-items', menuItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ 
    success: false, 
    message: `API endpoint ${req.method} ${req.originalUrl} not found` 
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

console.log('📡 Connecting to MongoDB Atlas...');
console.log('Connection string exists:', MONGODB_URI ? 'Yes' : 'No');

// Remove the options - they're not needed in newer Mongoose
mongoose.connect(MONGODB_URI)
.then(() => {
  console.log('Connected to MongoDB Atlas successfully!');
  console.log('Database: campus-food');
  
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}`);
  });
})
.catch((err) => {
  console.error('MongoDB Atlas connection error:', err.message);
  console.log('\nTroubleshooting tips:');
  console.log('1. Check your internet connection');
  console.log('2. Verify MongoDB Atlas IP whitelist:');
  console.log('   - Go to https://cloud.mongodb.com');
  console.log('   - Network Access → Add IP Address');
  console.log('   - Add 0.0.0.0/0 for development');
  console.log('3. Check username/password are correct');
  console.log('4. Make sure the database user has proper permissions');
  
  // Try to run without MongoDB connection for testing
  console.log('\n Starting server without database connection for testing...');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (without database)`);
    console.log(`API URL: http://localhost:${PORT}`);
  });
});