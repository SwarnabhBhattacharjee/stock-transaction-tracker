import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import dayjs from 'dayjs';

const Dashboard = ({ transactions = [] }) => {
  const [portfolioData, setPortfolioData] = useState({
    totalInvestment: 0,
    totalValue: 0,
    profitLoss: 0,
    profitLossPercentage: 0,
    stocksByValue: [],
    recentTransactions: []
  });

  useEffect(() => {
    if (transactions.length > 0) {
      calculatePortfolioData();
    }
  }, [transactions]);

  const calculatePortfolioData = () => {
    // Calculate total investment, current value, and profit/loss
    const totalInvestment = transactions
      .filter(t => t.transactionType === 'BUY')
      .reduce((sum, t) => sum + t.totalAmount, 0);
    
    const totalSales = transactions
      .filter(t => t.transactionType === 'SELL')
      .reduce((sum, t) => sum + t.totalAmount, 0);
    
    // For demo purposes, we'll use a simple calculation
    // In a real app, you'd need current market prices
    const totalValue = totalInvestment * 1.15; // Assuming 15% growth
    const profitLoss = totalValue - totalInvestment + totalSales;
    const profitLossPercentage = (profitLoss / totalInvestment) * 100;
    
    // Group stocks by company
    const stocksByCompany = transactions.reduce((acc, t) => {
      if (!acc[t.companyName]) {
        acc[t.companyName] = {
          companyName: t.companyName,
          symbol: t.symbol,
          quantity: 0,
          investment: 0,
          value: 0
        };
      }
      
      if (t.transactionType === 'BUY') {
        acc[t.companyName].quantity += t.quantity;
        acc[t.companyName].investment += t.totalAmount;
      } else {
        acc[t.companyName].quantity -= t.quantity;
        // We don't subtract from investment for SELL transactions
      }
      
      return acc;
    }, {});
    
    // Convert to array and calculate current value
    const stocksByValue = Object.values(stocksByCompany)
      .map(stock => ({
        ...stock,
        // Simple mock calculation for current value
        value: stock.investment * 1.15
      }))
      .filter(stock => stock.quantity > 0) // Only include stocks we still own
      .sort((a, b) => b.value - a.value); // Sort by value
    
    // Get recent transactions (last 2 days)
    const twoDaysAgo = dayjs().subtract(2, 'day').startOf('day');
    const recentTransactions = transactions
      .filter(t => dayjs(t.transactionDate).isAfter(twoDaysAgo))
      .sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));
    
    setPortfolioData({
      totalInvestment,
      totalValue,
      profitLoss,
      profitLossPercentage,
      stocksByValue,
      recentTransactions
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return dayjs(dateString).format('MMM DD, YYYY');
  };

  // Prepare data for pie chart
  const pieChartData = portfolioData.stocksByValue.map(stock => ({
    name: stock.symbol,
    value: stock.value
  }));

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Portfolio Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        {/* Portfolio Summary */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Portfolio Summary
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Total Investment:</Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatCurrency(portfolioData.totalInvestment)}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Current Value:</Typography>
                <Typography variant="body1" fontWeight="bold">
                  {formatCurrency(portfolioData.totalValue)}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Profit/Loss:</Typography>
                <Typography 
                  variant="body1" 
                  fontWeight="bold"
                  color={portfolioData.profitLoss >= 0 ? 'success.main' : 'error.main'}
                >
                  {formatCurrency(portfolioData.profitLoss)} 
                  ({portfolioData.profitLossPercentage.toFixed(2)}%)
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Portfolio Allocation */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Portfolio Allocation
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Recent Transactions */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Transactions (Last 2 Days)
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {portfolioData.recentTransactions.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                  No transactions in the last 2 days.
                </Typography>
              ) : (
                <List dense>
                  {portfolioData.recentTransactions.map((transaction) => (
                    <ListItem key={transaction._id} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" fontWeight="bold">
                              {transaction.symbol} - {transaction.quantity} shares
                            </Typography>
                            <Typography
                              variant="body2"
                              fontWeight="bold"
                              color={transaction.transactionType === 'BUY' ? 'error.main' : 'success.main'}
                            >
                              {formatCurrency(transaction.totalAmount)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(transaction.transactionDate)}
                            </Typography>
                            <Chip
                              label={transaction.transactionType}
                              color={transaction.transactionType === 'BUY' ? 'success' : 'error'}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Top Holdings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Holdings
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {portfolioData.stocksByValue.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
                  No stocks in portfolio.
                </Typography>
              ) : (
                <List dense>
                  {portfolioData.stocksByValue.slice(0, 5).map((stock) => (
                    <ListItem key={stock.symbol} divider>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" fontWeight="bold">
                              {stock.symbol} - {stock.quantity} shares
                            </Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {formatCurrency(stock.value)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              {stock.companyName}
                            </Typography>
                            <Typography 
                              variant="caption" 
                              color={(stock.value - stock.investment) >= 0 ? 'success.main' : 'error.main'}
                            >
                              {((stock.value - stock.investment) / stock.investment * 100).toFixed(2)}%
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;