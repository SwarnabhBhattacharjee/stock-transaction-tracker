import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import dayjs from 'dayjs';

const TransactionList = ({ transactions = [], onEdit, onDelete }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return dayjs(dateString).format('MMM DD, YYYY');
  };

  const getTransactionTypeColor = (type) => {
    return type === 'BUY' ? 'success' : 'error';
  };

  if (transactions.length === 0) {
    return (
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Transactions
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
            No transactions found. Add your first transaction using the form above.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Recent Transactions ({transactions.length})
        </Typography>
        
        <TableContainer component={Paper} sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Symbol</TableCell>
                <TableCell>Company</TableCell>
                <TableCell align="center">Type</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction._id} hover>
                  <TableCell>
                    {formatDate(transaction.transactionDate)}
                  </TableCell>
                  
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {transaction.symbol}
                    </Typography>
                  </TableCell>
                  
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 150 }} noWrap>
                      {transaction.companyName}
                    </Typography>
                  </TableCell>
                  
                  <TableCell align="center">
                    <Chip
                      label={transaction.transactionType}
                      color={getTransactionTypeColor(transaction.transactionType)}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  
                  <TableCell align="right">
                    {transaction.quantity.toLocaleString()}
                  </TableCell>
                  
                  <TableCell align="right">
                    {formatCurrency(transaction.price)}
                  </TableCell>
                  
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color={transaction.transactionType === 'BUY' ? 'error.main' : 'success.main'}
                    >
                      {formatCurrency(transaction.totalAmount)}
                    </Typography>
                  </TableCell>
                  
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      {onEdit && (
                        <Tooltip title="Edit transaction">
                          <IconButton
                            size="small"
                            onClick={() => onEdit(transaction)}
                            color="primary"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      
                      {onDelete && (
                        <Tooltip title="Delete transaction">
                          <IconButton
                            size="small"
                            onClick={() => onDelete(transaction._id)}
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        {transactions.length > 10 && (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
            Showing latest transactions. Use filters to view more.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default TransactionList;