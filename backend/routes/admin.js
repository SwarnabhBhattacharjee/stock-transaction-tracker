const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const Currency = require('../models/Currency');
const TaxExpense = require('../models/TaxExpense');
const User = require('../models/User');

// Apply authentication and admin middleware to all routes
router.use(verifyToken);
router.use(requireAdmin);

// ============== CURRENCY ROUTES ==============

// GET /api/admin/currencies - Get all currencies
router.get('/currencies', async (req, res) => {
  try {
    const currencies = await Currency.find().sort({ code: 1 });
    res.json(currencies);
  } catch (error) {
    console.error('Error fetching currencies:', error);
    res.status(500).json({ error: 'Failed to fetch currencies' });
  }
});

// GET /api/admin/currencies/:id - Get currency by ID
router.get('/currencies/:id', async (req, res) => {
  try {
    const currency = await Currency.findById(req.params.id);
    if (!currency) {
      return res.status(404).json({ error: 'Currency not found' });
    }
    res.json(currency);
  } catch (error) {
    console.error('Error fetching currency:', error);
    res.status(500).json({ error: 'Failed to fetch currency' });
  }
});

// POST /api/admin/currencies - Create new currency
router.post('/currencies', async (req, res) => {
  try {
    const { code, name, symbol, exchangeRate, isActive, isDefault } = req.body;

    // Validation
    if (!code || !name || !symbol || exchangeRate === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: code, name, symbol, exchangeRate' 
      });
    }

    // Check if currency code already exists
    const existingCurrency = await Currency.findOne({ code: code.toUpperCase() });
    if (existingCurrency) {
      return res.status(400).json({ error: 'Currency code already exists' });
    }

    // If this is set as default, unset other defaults
    if (isDefault) {
      await Currency.updateMany({}, { isDefault: false });
    }

    const currency = new Currency({
      code,
      name,
      symbol,
      exchangeRate,
      isActive: isActive !== undefined ? isActive : true,
      isDefault: isDefault || false,
      createdBy: req.user.id,
      updatedBy: req.user.id
    });

    const savedCurrency = await currency.save();
    res.status(201).json(savedCurrency);
  } catch (error) {
    console.error('Error creating currency:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create currency' });
  }
});

// PUT /api/admin/currencies/:id - Update currency
router.put('/currencies/:id', async (req, res) => {
  try {
    const { isDefault } = req.body;

    // If this is set as default, unset other defaults
    if (isDefault) {
      await Currency.updateMany({}, { isDefault: false });
    }

    const currency = await Currency.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body, 
        updatedBy: req.user.id,
        updatedAt: Date.now() 
      },
      { new: true, runValidators: true }
    );

    if (!currency) {
      return res.status(404).json({ error: 'Currency not found' });
    }

    res.json(currency);
  } catch (error) {
    console.error('Error updating currency:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update currency' });
  }
});

// DELETE /api/admin/currencies/:id - Delete currency
router.delete('/currencies/:id', async (req, res) => {
  try {
    const currency = await Currency.findByIdAndDelete(req.params.id);
    if (!currency) {
      return res.status(404).json({ error: 'Currency not found' });
    }
    res.json({ message: 'Currency deleted successfully' });
  } catch (error) {
    console.error('Error deleting currency:', error);
    res.status(500).json({ error: 'Failed to delete currency' });
  }
});

// ============== TAX/EXPENSE ROUTES ==============

// GET /api/admin/tax-expenses - Get all taxes and expenses
router.get('/tax-expenses', async (req, res) => {
  try {
    const { type, applicableTo } = req.query;
    const filter = {};
    
    if (type) filter.type = type;
    if (applicableTo) filter.applicableTo = applicableTo;

    const taxExpenses = await TaxExpense.find(filter).sort({ type: 1, name: 1 });
    res.json(taxExpenses);
  } catch (error) {
    console.error('Error fetching tax/expenses:', error);
    res.status(500).json({ error: 'Failed to fetch tax/expenses' });
  }
});

// GET /api/admin/tax-expenses/:id - Get tax/expense by ID
router.get('/tax-expenses/:id', async (req, res) => {
  try {
    const taxExpense = await TaxExpense.findById(req.params.id);
    if (!taxExpense) {
      return res.status(404).json({ error: 'Tax/Expense not found' });
    }
    res.json(taxExpense);
  } catch (error) {
    console.error('Error fetching tax/expense:', error);
    res.status(500).json({ error: 'Failed to fetch tax/expense' });
  }
});

// POST /api/admin/tax-expenses - Create new tax/expense
router.post('/tax-expenses', async (req, res) => {
  try {
    const { name, type, rate, isPercentage, fixedAmount, applicableTo, isActive, description } = req.body;

    // Validation
    if (!name || !type || !applicableTo) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, type, applicableTo' 
      });
    }

    const taxExpense = new TaxExpense({
      name,
      type,
      rate: rate || 0,
      isPercentage: isPercentage !== undefined ? isPercentage : true,
      fixedAmount: fixedAmount || 0,
      applicableTo,
      isActive: isActive !== undefined ? isActive : true,
      description,
      createdBy: req.user.id,
      updatedBy: req.user.id
    });

    const savedTaxExpense = await taxExpense.save();
    res.status(201).json(savedTaxExpense);
  } catch (error) {
    console.error('Error creating tax/expense:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create tax/expense' });
  }
});

// PUT /api/admin/tax-expenses/:id - Update tax/expense
router.put('/tax-expenses/:id', async (req, res) => {
  try {
    const taxExpense = await TaxExpense.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body, 
        updatedBy: req.user.id,
        updatedAt: Date.now() 
      },
      { new: true, runValidators: true }
    );

    if (!taxExpense) {
      return res.status(404).json({ error: 'Tax/Expense not found' });
    }

    res.json(taxExpense);
  } catch (error) {
    console.error('Error updating tax/expense:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update tax/expense' });
  }
});

// DELETE /api/admin/tax-expenses/:id - Delete tax/expense
router.delete('/tax-expenses/:id', async (req, res) => {
  try {
    const taxExpense = await TaxExpense.findByIdAndDelete(req.params.id);
    if (!taxExpense) {
      return res.status(404).json({ error: 'Tax/Expense not found' });
    }
    res.json({ message: 'Tax/Expense deleted successfully' });
  } catch (error) {
    console.error('Error deleting tax/expense:', error);
    res.status(500).json({ error: 'Failed to delete tax/expense' });
  }
});

// ============== USER MANAGEMENT ROUTES ==============

// GET /api/admin/users - Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-providerId')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/admin/users/:id - Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-providerId');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PUT /api/admin/users/:id - Update user (role and active status)
router.put('/users/:id', async (req, res) => {
  try {
    const { role, isActive } = req.body;

    // Only allow updating role and isActive fields
    const updateData = {};
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-providerId');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// GET /api/admin/stats - Get admin statistics
router.get('/stats', async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const activeUserCount = await User.countDocuments({ isActive: true });
    const currencyCount = await Currency.countDocuments();
    const activeCurrencyCount = await Currency.countDocuments({ isActive: true });
    const taxExpenseCount = await TaxExpense.countDocuments();
    const activeTaxExpenseCount = await TaxExpense.countDocuments({ isActive: true });

    res.json({
      users: {
        total: userCount,
        admins: adminCount,
        active: activeUserCount
      },
      currencies: {
        total: currencyCount,
        active: activeCurrencyCount
      },
      taxExpenses: {
        total: taxExpenseCount,
        active: activeTaxExpenseCount
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
