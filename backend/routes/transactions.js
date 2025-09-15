const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');

// GET /api/transactions - Get all transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .sort({ transactionDate: -1 })
      .limit(100); // Limit to 100 most recent transactions
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// GET /api/transactions/:id - Get transaction by ID
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({ error: 'Failed to fetch transaction' });
  }
});

// POST /api/transactions - Create new transaction
router.post('/', async (req, res) => {
  try {
    const {
      symbol,
      companyName,
      transactionType,
      quantity,
      price,
      transactionDate,
      notes
    } = req.body;

    // Validation
    if (!symbol || !companyName || !transactionType || !quantity || !price) {
      return res.status(400).json({ 
        error: 'Missing required fields: symbol, companyName, transactionType, quantity, price' 
      });
    }

    const transaction = new Transaction({
      symbol,
      companyName,
      transactionType,
      quantity,
      price,
      transactionDate: transactionDate || new Date(),
      notes
    });

    const savedTransaction = await transaction.save();
    res.status(201).json(savedTransaction);
  } catch (error) {
    console.error('Error creating transaction:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// PUT /api/transactions/:id - Update transaction
router.put('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.json(transaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

// DELETE /api/transactions/:id - Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

// GET /api/transactions/symbol/:symbol - Get transactions by symbol
router.get('/symbol/:symbol', async (req, res) => {
  try {
    const transactions = await Transaction.find({ 
      symbol: req.params.symbol.toUpperCase() 
    }).sort({ transactionDate: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions by symbol:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

module.exports = router;