const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { verifyToken } = require('../middleware/auth');
const TaxExpense = require('../models/TaxExpense');
const Currency = require('../models/Currency');

// Apply authentication to all routes
router.use(verifyToken);

// GET /api/transactions - Get all transactions for the logged-in user
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id })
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

    const { currency, taxExpenseIds } = req.body;

    // Calculate tax/expense amounts
    let taxExpenses = [];
    if (taxExpenseIds && taxExpenseIds.length > 0) {
      const taxExpenseDocs = await TaxExpense.find({
        _id: { $in: taxExpenseIds },
        isActive: true,
        applicableTo: { $in: [transactionType.toLowerCase(), 'both'] }
      });

      const totalAmount = quantity * price;
      taxExpenses = taxExpenseDocs.map(te => {
        let amount = 0;
        if (te.isPercentage) {
          amount = (totalAmount * te.rate) / 100;
        } else {
          amount = te.fixedAmount;
        }
        return {
          taxExpenseId: te._id,
          name: te.name,
          type: te.type,
          amount: amount
        };
      });
    }

    const transaction = new Transaction({
      symbol,
      companyName,
      transactionType,
      quantity,
      price,
      currency: currency || 'USD',
      taxExpenses,
      userId: req.user.id,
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

// GET /api/transactions/symbol/:symbol - Get transactions by symbol for logged-in user
router.get('/symbol/:symbol', async (req, res) => {
  try {
    const transactions = await Transaction.find({ 
      symbol: req.params.symbol.toUpperCase(),
      userId: req.user.id
    }).sort({ transactionDate: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions by symbol:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// POST /api/transactions/bulk - Create multiple transactions
router.post('/bulk', async (req, res) => {
  try {
    const { transactions } = req.body;

    // Validation
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ 
        error: 'Invalid request: transactions array is required and must not be empty' 
      });
    }

    // Validate each transaction
    const validationErrors = [];
    transactions.forEach((transaction, index) => {
      const { symbol, companyName, transactionType, quantity, price } = transaction;
      
      if (!symbol || !companyName || !transactionType || !quantity || !price) {
        validationErrors.push(`Transaction ${index + 1}: Missing required fields`);
      }
      
      if (transactionType && !['BUY', 'SELL'].includes(transactionType.toUpperCase())) {
        validationErrors.push(`Transaction ${index + 1}: Invalid transaction type`);
      }
      
      if (quantity && (isNaN(quantity) || quantity <= 0)) {
        validationErrors.push(`Transaction ${index + 1}: Invalid quantity`);
      }
      
      if (price && (isNaN(price) || price <= 0)) {
        validationErrors.push(`Transaction ${index + 1}: Invalid price`);
      }
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: validationErrors
      });
    }

    // Prepare transactions for bulk insert
    const transactionsToInsert = transactions.map(transaction => ({
      symbol: transaction.symbol.toUpperCase(),
      companyName: transaction.companyName,
      transactionType: transaction.transactionType.toUpperCase(),
      quantity: parseInt(transaction.quantity),
      price: parseFloat(transaction.price),
      totalAmount: transaction.totalAmount || (parseInt(transaction.quantity) * parseFloat(transaction.price)),
      transactionDate: transaction.transactionDate ? new Date(transaction.transactionDate) : new Date(),
      notes: transaction.notes || '',
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // Insert all transactions
    const savedTransactions = await Transaction.insertMany(transactionsToInsert);
    
    res.status(201).json({
      message: `Successfully imported ${savedTransactions.length} transactions`,
      transactions: savedTransactions,
      count: savedTransactions.length
    });
  } catch (error) {
    console.error('Error creating bulk transactions:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create bulk transactions' });
  }
});

module.exports = router;