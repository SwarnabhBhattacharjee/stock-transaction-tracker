import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Alert,
  Snackbar,
  AppBar,
  Toolbar
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import { transactionAPI, healthCheck } from './services/api';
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

  // Check server health on component mount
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

    checkServer();
  }, []);

  // Load transactions on component mount
  useEffect(() => {
    if (serverStatus === 'connected') {
      loadTransactions();
    }
  }, [serverStatus]);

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

  const handleCloseSnackbar = () => {
    setError(null);
    setSuccess(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Stock Transaction Tracker
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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

        <TransactionForm 
          onSubmit={handleSubmit} 
          loading={loading}
        />
        
        <TransactionList 
          transactions={transactions}
          onDelete={handleDelete}
        />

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
      </Container>
    </ThemeProvider>
  );
}

export default App;
