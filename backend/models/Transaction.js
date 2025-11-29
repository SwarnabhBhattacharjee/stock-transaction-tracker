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
    required: false,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true,
    trim: true
  },
  taxExpenses: [{
    taxExpenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TaxExpense'
    },
    name: String,
    type: String,
    amount: Number
  }],
  finalAmount: {
    type: Number,
    min: 0
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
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

// Pre-save middleware to calculate total amount and final amount
transactionSchema.pre('save', function(next) {
  this.totalAmount = this.quantity * this.price;
  
  // Calculate final amount including taxes and expenses
  let finalAmount = this.totalAmount;
  if (this.taxExpenses && this.taxExpenses.length > 0) {
    this.taxExpenses.forEach(item => {
      if (item.amount) {
        finalAmount += item.amount;
      }
    });
  }
  this.finalAmount = finalAmount;
  
  this.updatedAt = Date.now();
  next();
});

// Create index for efficient queries
transactionSchema.index({ symbol: 1, transactionDate: -1 });
transactionSchema.index({ transactionDate: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);