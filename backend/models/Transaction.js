const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  transactionType: {
    type: String,
    required: true,
    enum: ['BUY', 'SELL'],
    uppercase: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  transactionDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to calculate total amount
transactionSchema.pre('save', function(next) {
  this.totalAmount = this.quantity * this.price;
  this.updatedAt = Date.now();
  next();
});

// Create index for efficient queries
transactionSchema.index({ symbol: 1, transactionDate: -1 });
transactionSchema.index({ transactionDate: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);