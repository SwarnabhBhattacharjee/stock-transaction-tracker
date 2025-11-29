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
  Tooltip,
  Button,
  ButtonGroup,
  Stack
} from '@mui/material';
import { 
  Delete as DeleteIcon, 
  Edit as EditIcon,
  FileDownload as FileDownloadIcon,
  Upload as UploadIcon
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import { utils as XLSXUtils, write as XLSXWrite } from 'xlsx';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const TransactionList = ({ transactions = [], onEdit, onDelete, onUploadToDrive }) => {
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
  
  // Export to JSON
  const exportToJSON = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    saveAs(blob, 'transactions.json');
  };
  
  // Export to Excel
  const exportToExcel = () => {
    const worksheet = XLSXUtils.json_to_sheet(
      transactions.map(t => ({
        Date: formatDate(t.transactionDate),
        Symbol: t.symbol,
        Company: t.companyName,
        Type: t.transactionType,
        Quantity: t.quantity,
        Price: t.price,
        Total: t.totalAmount
      }))
    );
    const workbook = XLSXUtils.book_new();
    XLSXUtils.book_append_sheet(workbook, worksheet, 'Transactions');
    const excelBuffer = XLSXWrite(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'transactions.xlsx');
  };
  
  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Stock Transactions', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Create table
    const tableColumn = ["Date", "Symbol", "Company", "Type", "Quantity", "Price", "Total"];
    const tableRows = transactions.map(t => [
      formatDate(t.transactionDate),
      t.symbol,
      t.companyName,
      t.transactionType,
      t.quantity.toString(),
      formatCurrency(t.price),
      formatCurrency(t.totalAmount)
    ]);
    
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 9 },
      columnStyles: { 
        0: { cellWidth: 25 },
        2: { cellWidth: 40 }
      }
    });
    
    doc.save('transactions.pdf');
  };
  
  // Prepare CSV data
  const csvData = transactions.map(t => ({
    Date: formatDate(t.transactionDate),
    Symbol: t.symbol,
    Company: t.companyName,
    Type: t.transactionType,
    Quantity: t.quantity,
    Price: t.price,
    Total: t.totalAmount
  }));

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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Recent Transactions ({transactions.length})
          </Typography>
          
          <Stack direction="row" spacing={1}>
            <ButtonGroup size="small" variant="outlined">
              <Button onClick={exportToJSON} startIcon={<FileDownloadIcon />}>
                JSON
              </Button>
              <Button onClick={exportToExcel} startIcon={<FileDownloadIcon />}>
                Excel
              </Button>
              <CSVLink 
                data={csvData} 
                filename="transactions.csv"
                style={{ textDecoration: 'none' }}
              >
                <Button startIcon={<FileDownloadIcon />}>
                  CSV
                </Button>
              </CSVLink>
              <Button onClick={exportToPDF} startIcon={<FileDownloadIcon />}>
                PDF
              </Button>
            </ButtonGroup>
            
            {onUploadToDrive && (
              <Button 
                variant="contained" 
                color="primary" 
                size="small" 
                startIcon={<UploadIcon />}
                onClick={onUploadToDrive}
              >
                Google Drive
              </Button>
            )}
          </Stack>
        </Box>
        
        <TableContainer component={Paper}>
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