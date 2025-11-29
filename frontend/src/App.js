import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Alert,
  Snackbar,
  AppBar,
  Toolbar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Button,
  Avatar
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import BarChartIcon from '@mui/icons-material/BarChart';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Reports from './components/Reports';
import Dashboard from './components/Dashboard';
import CSVImport from './components/CSVImport';
import Auth from './components/Auth';
import { transactionAPI, authAPI, healthCheck } from './services/api';
import './App.css';

// Create Material-UI theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
  },
});

function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [serverStatus, setServerStatus] = useState('checking');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Check server health and user session on component mount
  useEffect(() => {
    const checkServer = async () => {
      try {
        await healthCheck();
        setServerStatus('connected');
      } catch (err) {
        setServerStatus('disconnected');
        setError('Backend server is not running. Please start the server.');
      }
    };

    const checkUserSession = async () => {
      try {
        const userData = await authAPI.getCurrentUser();
        if (userData) {
          setUser(userData);
        }
      } catch (err) {
        console.error('Session check error:', err);
      }
    };

    checkServer();
    checkUserSession();
  }, []);

  // Load transactions on component mount
  useEffect(() => {
    if (serverStatus === 'connected' && user) {
      loadTransactions();
    }
  }, [serverStatus, user]);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await transactionAPI.getAll();
      setTransactions(data);
    } catch (err) {
      setError(err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (transactionData) => {
    try {
      setLoading(true);
      const newTransaction = await transactionAPI.create(transactionData);
      setTransactions(prev => [newTransaction, ...prev]);
      setSuccess('Transaction added successfully!');
    } catch (err) {
      setError(err.message || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (transactionId) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      await transactionAPI.delete(transactionId);
      setTransactions(prev => prev.filter(t => t._id !== transactionId));
      setSuccess('Transaction deleted successfully!');
    } catch (err) {
      setError(err.message || 'Failed to delete transaction');
    }
  };

  const handleBulkImport = async (transactionsArray) => {
    try {
      setLoading(true);
      const result = await transactionAPI.bulkCreate(transactionsArray);
      
      // Reload transactions to get the updated list
      await loadTransactions();
      
      setSuccess(`Successfully imported ${result.length || transactionsArray.length} transactions!`);
    } catch (err) {
      setError(err.message || 'Failed to import transactions');
      throw err; // Re-throw to let CSVImport component handle it
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setError(null);
    setSuccess(null);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setSuccess(`Welcome, ${userData.name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setSuccess('You have been logged out.');
  };

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }
    setDrawerOpen(open);
  };

  const drawerList = () => (
    <Box
      sx={{ width: 250 }}
      role="presentation"
      onClick={toggleDrawer(false)}
      onKeyDown={toggleDrawer(false)}
    >
      <List>
        <ListItem component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <ListItemIcon>
            <HomeIcon />
          </ListItemIcon>
          <ListItemText primary="Home" />
        </ListItem>
        <ListItem component={Link} to="/dashboard" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <ListItemIcon>
            <DashboardIcon />
          </ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>
        <ListItem component={Link} to="/reports" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <ListItemIcon>
            <BarChartIcon />
          </ListItemIcon>
          <ListItemText primary="Reports" />
        </ListItem>
        <ListItem component={Link} to="/csv-import" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <ListItemIcon>
            <CloudUploadIcon />
          </ListItemIcon>
          <ListItemText primary="CSV Import" />
        </ListItem>
      </List>
      <Divider />
      <List>
        {user ? (
          <ListItem button onClick={handleLogout}>
            <ListItemIcon>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        ) : (
          <ListItem component={Link} to="/login" sx={{ textDecoration: 'none', color: 'inherit' }}>
            <ListItemIcon>
              <AccountCircleIcon />
            </ListItemIcon>
            <ListItemText primary="Login" />
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="menu"
              sx={{ mr: 2 }}
              onClick={toggleDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Stock Transaction Tracker
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {user && (
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                    {user.name.charAt(0)}
                  </Avatar>
                  <Typography variant="body2">{user.name}</Typography>
                </Box>
              )}
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: serverStatus === 'connected' ? 'success.main' : 'error.main'
                }}
              />
              <Typography variant="body2">
                {serverStatus === 'connected' ? 'Connected' : 'Disconnected'}
              </Typography>
            </Box>
          </Toolbar>
        </AppBar>

        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={toggleDrawer(false)}
        >
          {drawerList()}
        </Drawer>

        <Routes>
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <Auth onLogin={handleLogin} />
          } />
          <Route path="/dashboard" element={
            user ? <Dashboard transactions={transactions} /> : <Navigate to="/login" />
          } />
          <Route path="/reports" element={
            user ? <Reports transactions={transactions} /> : <Navigate to="/login" />
          } />
          <Route path="/csv-import" element={
            user ? <CSVImport onImport={handleBulkImport} /> : <Navigate to="/login" />
          } />
          <Route path="/" element={
            <Container maxWidth="lg" sx={{ py: 3 }}>
              <Typography variant="h4" component="h1" gutterBottom align="center" color="primary">
                Daily Stock Transactions
              </Typography>
              
              <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 3 }}>
                Track your daily stock transactions with MongoDB Atlas storage
              </Typography>

              {serverStatus === 'disconnected' && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  Backend server is not running. Please start the Express server on port 5000.
                </Alert>
              )}

              {!user ? (
                <Box sx={{ textAlign: 'center', my: 4 }}>
                  <Typography variant="h6" gutterBottom>
                    Please log in to access your transactions
                  </Typography>
                  <Button 
                    component={Link} 
                    to="/login" 
                    variant="contained" 
                    color="primary"
                    sx={{ mt: 2 }}
                  >
                    Login
                  </Button>
                </Box>
              ) : (
                <>
                  <TransactionForm 
                    onSubmit={handleSubmit} 
                    loading={loading}
                  />
                  
                  <TransactionList 
                    transactions={transactions}
                    onDelete={handleDelete}
                  />
                </>
              )}
            </Container>
          } />
        </Routes>

        {/* Success/Error Snackbars */}
        <Snackbar 
          open={!!success} 
          autoHideDuration={4000} 
          onClose={handleCloseSnackbar}
        >
          <Alert onClose={handleCloseSnackbar} severity="success">
            {success}
          </Alert>
        </Snackbar>

        <Snackbar 
          open={!!error} 
          autoHideDuration={6000} 
          onClose={handleCloseSnackbar}
        >
          <Alert onClose={handleCloseSnackbar} severity="error">
            {error}
          </Alert>
        </Snackbar>
      </Router>
    </ThemeProvider>
  );
}

export default App;
