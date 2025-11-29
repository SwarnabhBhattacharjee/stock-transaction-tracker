const mongoose = require('mongoose');

const taxExpenseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['tax', 'expense'],
    lowercase: true
  },
  rate: {
    type: Number,
    default: 0,
    min: 0
  },
  isPercentage: {
    type: Boolean,
    default: true
  },
  fixedAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  applicableTo: {
    type: String,
    required: true,
    enum: ['buy', 'sell', 'both'],
    lowercase: true,
    default: 'both'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

// Create index for efficient queries
taxExpenseSchema.index({ type: 1, isActive: 1 });
taxExpenseSchema.index({ applicableTo: 1, isActive: 1 });

// Pre-save middleware to update timestamp
taxExpenseSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('TaxExpense', taxExpenseSchema);
