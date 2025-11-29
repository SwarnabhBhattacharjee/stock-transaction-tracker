const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const connectDB = async () => {
  try {
    // Use local MongoDB if MONGODB_URI is not set or contains placeholder values
    let mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/stocktracker';
    
    // Check if MONGODB_URI contains placeholder values
    if (mongoUri.includes('your-username') || mongoUri.includes('your-cluster')) {
      console.log('Using local MongoDB database...');
      mongoUri = 'mongodb://localhost:27017/stocktracker';
    }
    
    await mongoose.connect(mongoUri);
    console.log(`MongoDB connected successfully to: ${mongoUri.includes('localhost') ? 'Local MongoDB' : 'MongoDB Atlas'}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    
    if (error.message.includes('ECONNREFUSED') && process.env.MONGODB_URI?.includes('localhost')) {
      console.error('\nIt looks like MongoDB is not running locally.');
      console.error('Please install and start MongoDB, or update your MONGODB_URI in the .env file with valid Atlas credentials.');
    }
    
    process.exit(1);
  }
};

// Connect to database and seed
const seedDatabase = require('./scripts/seed');
connectDB().then(() => {
  seedDatabase();
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Stock Transaction Tracker API' });
});

// Import routes
app.use('/api/transactions', require('./routes/transactions'));
const { router: authRouter } = require('./routes/auth');
app.use('/api/auth', authRouter);
app.use('/api/admin', require('./routes/admin'));
app.use('/api/public', require('./routes/public'));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});