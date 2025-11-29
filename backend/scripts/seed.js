const Currency = require('../models/Currency');
const User = require('../models/User');

const defaultCurrencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$', exchangeRate: 1, isDefault: true },
  { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 0.92 },
  { code: 'GBP', name: 'British Pound', symbol: '£', exchangeRate: 0.79 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', exchangeRate: 83.12 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', exchangeRate: 149.50 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', exchangeRate: 7.24 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', exchangeRate: 1.52 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', exchangeRate: 1.36 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', exchangeRate: 0.88 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', exchangeRate: 1.34 }
];

async function seedDatabase() {
  try {
    // Seed currencies
    const currencyCount = await Currency.countDocuments();
    if (currencyCount === 0) {
      await Currency.insertMany(defaultCurrencies);
      console.log('✓ Seeded default currencies');
    } else {
      console.log('✓ Currencies already exist, skipping seed');
    }

    // Check if admin user exists
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      console.log('⚠ No admin user found. Please create one by logging in and manually updating the role in the database.');
      console.log('  You can run: db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })');
    } else {
      console.log(`✓ Found ${adminCount} admin user(s)`);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

module.exports = seedDatabase;
