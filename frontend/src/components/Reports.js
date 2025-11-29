import React, { useState, useMemo } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import dayjs from 'dayjs';

const Reports = ({ transactions = [] }) => {
  const [filterType, setFilterType] = useState('monthly');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [reportCategory, setReportCategory] = useState('profit_loss');
  const [chartType, setChartType] = useState('bar');

  // Get unique years and companies from transactions
  const availableYears = useMemo(() => {
    const years = [...new Set(transactions.map(t => dayjs(t.transactionDate).year()))];
    return years.sort((a, b) => b - a);
  }, [transactions]);

  const availableCompanies = useMemo(() => {
    const companies = [...new Set(transactions.map(t => t.companyName))];
    return companies.sort();
  }, [transactions]);

  // Filter transactions based on selected filters
  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions];

    if (filterType === 'monthly') {
      filtered = filtered.filter(t => 
        dayjs(t.transactionDate).year() === selectedYear &&
        dayjs(t.transactionDate).month() + 1 === selectedMonth
      );
    } else if (filterType === 'yearly') {
      filtered = filtered.filter(t => dayjs(t.transactionDate).year() === selectedYear);
    } else if (filterType === 'company') {
      if (selectedCompany !== 'all') {
        filtered = filtered.filter(t => t.companyName === selectedCompany);
      }
    }

    return filtered;
  }, [transactions, filterType, selectedYear, selectedMonth, selectedCompany]);

  // Generate report data based on category
  const reportData = useMemo(() => {
    if (reportCategory === 'profit_loss') {
      // Calculate profit/loss by month
      const monthlyData = {};
      
      filteredTransactions.forEach(transaction => {
        const month = dayjs(transaction.transactionDate).format('MMM YYYY');
        if (!monthlyData[month]) {
          monthlyData[month] = { month, buy: 0, sell: 0, profit: 0 };
        }
        
        if (transaction.transactionType === 'BUY') {
          monthlyData[month].buy += transaction.totalAmount;
        } else {
          monthlyData[month].sell += transaction.totalAmount;
        }
        
        monthlyData[month].profit = monthlyData[month].sell - monthlyData[month].buy;
      });
      
      return Object.values(monthlyData).sort((a, b) => dayjs(a.month).valueOf() - dayjs(b.month).valueOf());
    } else if (reportCategory === 'buy_sell') {
      // Calculate buy vs sell transactions
      const monthlyData = {};
      
      filteredTransactions.forEach(transaction => {
        const month = dayjs(transaction.transactionDate).format('MMM YYYY');
        if (!monthlyData[month]) {
          monthlyData[month] = { month, buy: 0, sell: 0 };
        }
        
        if (transaction.transactionType === 'BUY') {
          monthlyData[month].buy += transaction.totalAmount;
        } else {
          monthlyData[month].sell += transaction.totalAmount;
        }
      });
      
      return Object.values(monthlyData).sort((a, b) => dayjs(a.month).valueOf() - dayjs(b.month).valueOf());
    } else if (reportCategory === 'company_wise') {
      // Calculate company-wise data
      const companyData = {};
      
      filteredTransactions.forEach(transaction => {
        if (!companyData[transaction.companyName]) {
          companyData[transaction.companyName] = {
            company: transaction.companyName,
            symbol: transaction.symbol,
            totalAmount: 0,
            transactionCount: 0,
            buy: 0,
            sell: 0
          };
        }
        
        companyData[transaction.companyName].totalAmount += transaction.totalAmount;
        companyData[transaction.companyName].transactionCount += 1;
        
        if (transaction.transactionType === 'BUY') {
          companyData[transaction.companyName].buy += transaction.totalAmount;
        } else {
          companyData[transaction.companyName].sell += transaction.totalAmount;
        }
      });
      
      return Object.values(companyData).sort((a, b) => b.totalAmount - a.totalAmount);
    } else if (reportCategory === 'transaction_count') {
      // Calculate transaction count by month
      const monthlyData = {};
      
      filteredTransactions.forEach(transaction => {
        const month = dayjs(transaction.transactionDate).format('MMM YYYY');
        if (!monthlyData[month]) {
          monthlyData[month] = { month, count: 0, buyCount: 0, sellCount: 0 };
        }
        
        monthlyData[month].count += 1;
        
        if (transaction.transactionType === 'BUY') {
          monthlyData[month].buyCount += 1;
        } else {
          monthlyData[month].sellCount += 1;
        }
      });
      
      return Object.values(monthlyData).sort((a, b) => dayjs(a.month).valueOf() - dayjs(b.month).valueOf());
    }
    
    return [];
  }, [filteredTransactions, reportCategory]);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalBuy = filteredTransactions
      .filter(t => t.transactionType === 'BUY')
      .reduce((sum, t) => sum + t.totalAmount, 0);
    
    const totalSell = filteredTransactions
      .filter(t => t.transactionType === 'SELL')
      .reduce((sum, t) => sum + t.totalAmount, 0);
    
    const totalProfit = totalSell - totalBuy;
    const avgTransactionValue = filteredTransactions.length > 0 
      ? filteredTransactions.reduce((sum, t) => sum + t.totalAmount, 0) / filteredTransactions.length 
      : 0;
    
    return {
      totalTransactions: filteredTransactions.length,
      totalBuy,
      totalSell,
      totalProfit,
      avgTransactionValue
    };
  }, [filteredTransactions]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const renderChart = () => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
    
    if (reportCategory === 'company_wise' && chartType === 'pie') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={reportData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ company, percent }) => `${company} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="totalAmount"
            >
              {reportData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === 'bar') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={reportData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={reportCategory === 'company_wise' ? 'company' : 'month'} />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            {reportCategory === 'profit_loss' && (
              <>
                <Bar dataKey="buy" fill="#ff7300" name="Buy" />
                <Bar dataKey="sell" fill="#387908" name="Sell" />
                <Bar dataKey="profit" fill="#8884d8" name="Profit/Loss" />
              </>
            )}
            {reportCategory === 'buy_sell' && (
              <>
                <Bar dataKey="buy" fill="#ff7300" name="Buy" />
                <Bar dataKey="sell" fill="#387908" name="Sell" />
              </>
            )}
            {reportCategory === 'company_wise' && (
              <Bar dataKey="totalAmount" fill="#8884d8" name="Total Amount" />
            )}
            {reportCategory === 'transaction_count' && (
              <>
                <Bar dataKey="buyCount" fill="#ff7300" name="Buy Count" />
                <Bar dataKey="sellCount" fill="#387908" name="Sell Count" />
              </>
            )}
          </BarChart>
        </ResponsiveContainer>
      );
    } else if (chartType === 'line') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={reportData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={reportCategory === 'company_wise' ? 'company' : 'month'} />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            {reportCategory === 'profit_loss' && (
              <Line type="monotone" dataKey="profit" stroke="#8884d8" name="Profit/Loss" />
            )}
            {reportCategory === 'buy_sell' && (
              <>
                <Line type="monotone" dataKey="buy" stroke="#ff7300" name="Buy" />
                <Line type="monotone" dataKey="sell" stroke="#387908" name="Sell" />
              </>
            )}
            {reportCategory === 'company_wise' && (
              <Line type="monotone" dataKey="totalAmount" stroke="#8884d8" name="Total Amount" />
            )}
            {reportCategory === 'transaction_count' && (
              <Line type="monotone" dataKey="count" stroke="#8884d8" name="Transaction Count" />
            )}
          </LineChart>
        </ResponsiveContainer>
      );
    } else if (chartType === 'area') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={reportData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={reportCategory === 'company_wise' ? 'company' : 'month'} />
            <YAxis />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
            {reportCategory === 'profit_loss' && (
              <Area type="monotone" dataKey="profit" stroke="#8884d8" fill="#8884d8" name="Profit/Loss" />
            )}
            {reportCategory === 'buy_sell' && (
              <>
                <Area type="monotone" dataKey="buy" stackId="1" stroke="#ff7300" fill="#ff7300" name="Buy" />
                <Area type="monotone" dataKey="sell" stackId="1" stroke="#387908" fill="#387908" name="Sell" />
              </>
            )}
            {reportCategory === 'company_wise' && (
              <Area type="monotone" dataKey="totalAmount" stroke="#8884d8" fill="#8884d8" name="Total Amount" />
            )}
            {reportCategory === 'transaction_count' && (
              <Area type="monotone" dataKey="count" stroke="#8884d8" fill="#8884d8" name="Transaction Count" />
            )}
          </AreaChart>
        </ResponsiveContainer>
      );
    }
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom align="center" color="primary" sx={{ mt: 4 }}>
        Enhanced Transaction Reports
      </Typography>

      {/* Filter Controls */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Report Filters
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Filter Type</InputLabel>
              <Select
                value={filterType}
                label="Filter Type"
                onChange={(e) => setFilterType(e.target.value)}
              >
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
                <MenuItem value="company">Company-wise</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {(filterType === 'monthly' || filterType === 'yearly') && (
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Year</InputLabel>
                <Select
                  value={selectedYear}
                  label="Year"
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  {availableYears.map(year => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          {filterType === 'monthly' && (
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Month</InputLabel>
                <Select
                  value={selectedMonth}
                  label="Month"
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      {dayjs().month(i).format('MMMM')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          {filterType === 'company' && (
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>Company</InputLabel>
                <Select
                  value={selectedCompany}
                  label="Company"
                  onChange={(e) => setSelectedCompany(e.target.value)}
                >
                  <MenuItem value="all">All Companies</MenuItem>
                  {availableCompanies.map(company => (
                    <MenuItem key={company} value={company}>{company}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
        </Grid>

        {/* Report Category Selection */}
        <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
          Report Category
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
          <Chip
            label="Profit/Loss"
            clickable
            color={reportCategory === 'profit_loss' ? 'primary' : 'default'}
            onClick={() => setReportCategory('profit_loss')}
          />
          <Chip
            label="Buy vs Sell"
            clickable
            color={reportCategory === 'buy_sell' ? 'primary' : 'default'}
            onClick={() => setReportCategory('buy_sell')}
          />
          <Chip
            label="Company-wise"
            clickable
            color={reportCategory === 'company_wise' ? 'primary' : 'default'}
            onClick={() => setReportCategory('company_wise')}
          />
          <Chip
            label="Transaction Count"
            clickable
            color={reportCategory === 'transaction_count' ? 'primary' : 'default'}
            onClick={() => setReportCategory('transaction_count')}
          />
        </Stack>

        {/* Chart Type Selection */}
        <Typography variant="subtitle1" gutterBottom>
          Chart Type
        </Typography>
        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={(e, newType) => newType && setChartType(newType)}
          aria-label="chart type"
        >
          <ToggleButton value="bar" aria-label="bar chart">
            Bar
          </ToggleButton>
          <ToggleButton value="line" aria-label="line chart">
            Line
          </ToggleButton>
          <ToggleButton value="area" aria-label="area chart">
            Area
          </ToggleButton>
          {reportCategory === 'company_wise' && (
            <ToggleButton value="pie" aria-label="pie chart">
              Pie
            </ToggleButton>
          )}
        </ToggleButtonGroup>
      </Paper>

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Total Transactions
              </Typography>
              <Typography variant="h4">
                {summaryStats.totalTransactions}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="error">
                Total Buy
              </Typography>
              <Typography variant="h4">
                {formatCurrency(summaryStats.totalBuy)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="success">
                Total Sell
              </Typography>
              <Typography variant="h4">
                {formatCurrency(summaryStats.totalSell)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color={summaryStats.totalProfit >= 0 ? 'success' : 'error'}>
                Net Profit/Loss
              </Typography>
              <Typography variant="h4" color={summaryStats.totalProfit >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(summaryStats.totalProfit)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Chart */}
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          {reportCategory === 'profit_loss' && 'Profit/Loss Analysis'}
          {reportCategory === 'buy_sell' && 'Buy vs Sell Analysis'}
          {reportCategory === 'company_wise' && 'Company-wise Analysis'}
          {reportCategory === 'transaction_count' && 'Transaction Count Analysis'}
        </Typography>
        <Box sx={{ height: 400, width: '100%' }}>
          {reportData.length > 0 ? (
            renderChart()
          ) : (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ pt: 20 }}>
              No data available for the selected filters
            </Typography>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default Reports;