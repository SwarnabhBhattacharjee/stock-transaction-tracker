const express = require('express');
const router = express.Router();
const Currency = require('../models/Currency');
const TaxExpense = require('../models/TaxExpense');

// GET /api/public/currencies - Get all active currencies
router.get('/currencies', async (req, res) => {
  try {
    const currencies = await Currency.find({ isActive: true }).sort({ code: 1 });
    res.json(currencies);
  } catch (error) {
    console.error('Error fetching currencies:', error);
    res.status(500).json({ error: 'Failed to fetch currencies' });
  }
});

// GET /api/public/tax-expenses - Get all active taxes and expenses
router.get('/tax-expenses', async (req, res) => {
  try {
    const { type, applicableTo } = req.query;
    const filter = { isActive: true };
    
    if (type) filter.type = type;
    if (applicableTo && applicableTo !== 'both') {
      filter.applicableTo = { $in: [applicableTo, 'both'] };
    }

    const taxExpenses = await TaxExpense.find(filter)
      .select('-createdBy -updatedBy')
      .sort({ type: 1, name: 1 });
    res.json(taxExpenses);
  } catch (error) {
    console.error('Error fetching tax/expenses:', error);
    res.status(500).json({ error: 'Failed to fetch tax/expenses' });
  }
});

module.exports = router;
