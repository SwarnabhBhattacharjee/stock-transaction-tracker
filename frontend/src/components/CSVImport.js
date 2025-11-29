import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  Alert,
  AlertTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  CloudUpload,
  Download,
  CheckCircle,
  Error,
  Info
} from '@mui/icons-material';
import Papa from 'papaparse';
import dayjs from 'dayjs';

const CSVImport = ({ onImport }) => {
  const [file, setFile] = useState(null);
  const [csvData, setCsvData] = useState([]);
  const [validationResults, setValidationResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importStatus, setImportStatus] = useState(null);

  // CSV template structure
  const csvTemplate = [
    {
      transactionDate: '2024-01-15',
      symbol: 'AAPL',
      companyName: 'Apple Inc.',
      transactionType: 'BUY',
      quantity: 10,
      price: 150.25,
      totalAmount: 1502.50
    },
    {
      transactionDate: '2024-01-20',
      symbol: 'GOOGL',
      companyName: 'Alphabet Inc.',
      transactionType: 'SELL',
      quantity: 5,
      price: 2800.00,
      totalAmount: 14000.00
    }
  ];

  const requiredFields = [
    'transactionDate',
    'symbol',
    'companyName',
    'transactionType',
    'quantity',
    'price',
    'totalAmount'
  ];

  const downloadTemplate = () => {
    const csv = Papa.unparse(csvTemplate);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'transaction_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (event) => {
    const uploadedFile = event.target.files[0];
    if (uploadedFile && uploadedFile.type === 'text/csv') {
      setFile(uploadedFile);
      setImportStatus(null);
      parseCSV(uploadedFile);
    } else {
      setImportStatus({
        type: 'error',
        message: 'Please upload a valid CSV file.'
      });
    }
  };

  const parseCSV = (file) => {
    setIsProcessing(true);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setCsvData(results.data);
        validateData(results.data);
        setIsProcessing(false);
      },
      error: (error) => {
        setImportStatus({
          type: 'error',
          message: `Error parsing CSV: ${error.message}`
        });
        setIsProcessing(false);
      }
    });
  };

  const validateData = (data) => {
    const results = data.map((row, index) => {
      const errors = [];
      const warnings = [];

      // Check required fields
      requiredFields.forEach(field => {
        if (!row[field] || row[field].toString().trim() === '') {
          errors.push(`Missing required field: ${field}`);
        }
      });

      // Validate date format
      if (row.transactionDate && !dayjs(row.transactionDate).isValid()) {
        errors.push('Invalid date format. Use YYYY-MM-DD');
      }

      // Validate transaction type
      if (row.transactionType && !['BUY', 'SELL'].includes(row.transactionType.toUpperCase())) {
        errors.push('Transaction type must be BUY or SELL');
      }

      // Validate numeric fields
      if (row.quantity && (isNaN(row.quantity) || parseFloat(row.quantity) <= 0)) {
        errors.push('Quantity must be a positive number');
      }

      if (row.price && (isNaN(row.price) || parseFloat(row.price) <= 0)) {
        errors.push('Price must be a positive number');
      }

      if (row.totalAmount && (isNaN(row.totalAmount) || parseFloat(row.totalAmount) <= 0)) {
        errors.push('Total amount must be a positive number');
      }

      // Check if total amount matches quantity * price
      if (row.quantity && row.price && row.totalAmount) {
        const calculatedTotal = parseFloat(row.quantity) * parseFloat(row.price);
        const providedTotal = parseFloat(row.totalAmount);
        if (Math.abs(calculatedTotal - providedTotal) > 0.01) {
          warnings.push('Total amount does not match quantity × price');
        }
      }

      return {
        rowIndex: index + 1,
        data: row,
        errors,
        warnings,
        isValid: errors.length === 0
      };
    });

    setValidationResults(results);
  };

  const handleImport = async () => {
    const validRows = validationResults.filter(result => result.isValid);
    
    if (validRows.length === 0) {
      setImportStatus({
        type: 'error',
        message: 'No valid rows to import. Please fix the errors and try again.'
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Transform data for API
      const transactionsToImport = validRows.map(result => ({
        transactionDate: result.data.transactionDate,
        symbol: result.data.symbol.toUpperCase(),
        companyName: result.data.companyName,
        transactionType: result.data.transactionType.toUpperCase(),
        quantity: parseInt(result.data.quantity),
        price: parseFloat(result.data.price),
        totalAmount: parseFloat(result.data.totalAmount)
      }));

      // Call the import function passed as prop
      if (onImport) {
        await onImport(transactionsToImport);
        setImportStatus({
          type: 'success',
          message: `Successfully imported ${transactionsToImport.length} transactions.`
        });
        
        // Reset form
        setFile(null);
        setCsvData([]);
        setValidationResults([]);
        document.getElementById('csv-upload-input').value = '';
      }
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: `Import failed: ${error.message}`
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (result) => {
    if (result.errors.length > 0) {
      return <Error color="error" />;
    } else if (result.warnings.length > 0) {
      return <Info color="warning" />;
    } else {
      return <CheckCircle color="success" />;
    }
  };

  const validRowsCount = validationResults.filter(r => r.isValid).length;
  const totalRowsCount = validationResults.length;

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom align="center" color="primary" sx={{ mt: 4 }}>
        CSV Import
      </Typography>

      <Grid container spacing={3}>
        {/* Instructions and Template Download */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Instructions
              </Typography>
              <Typography variant="body2" paragraph>
                1. Download the CSV template to see the required format
              </Typography>
              <Typography variant="body2" paragraph>
                2. Fill in your transaction data following the template structure
              </Typography>
              <Typography variant="body2" paragraph>
                3. Upload your CSV file for validation and import
              </Typography>
              
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={downloadTemplate}
                fullWidth
                sx={{ mt: 2 }}
              >
                Download CSV Template
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Required Fields */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Required Fields
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {requiredFields.map(field => (
                  <Chip key={field} label={field} variant="outlined" size="small" />
                ))}
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="body2" color="text.secondary">
                <strong>Date Format:</strong> YYYY-MM-DD (e.g., 2024-01-15)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Transaction Type:</strong> BUY or SELL
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Numbers:</strong> Use decimal notation (e.g., 150.25)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* File Upload */}
      <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Upload CSV File
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <input
            id="csv-upload-input"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <label htmlFor="csv-upload-input">
            <Button
              variant="contained"
              component="span"
              startIcon={<CloudUpload />}
              disabled={isProcessing}
            >
              Choose CSV File
            </Button>
          </label>
          
          {file && (
            <Typography variant="body2" color="text.secondary">
              Selected: {file.name}
            </Typography>
          )}
        </Box>

        {isProcessing && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" gutterBottom>
              Processing file...
            </Typography>
            <LinearProgress />
          </Box>
        )}

        {importStatus && (
          <Alert severity={importStatus.type} sx={{ mb: 2 }}>
            <AlertTitle>
              {importStatus.type === 'success' ? 'Success' : 
               importStatus.type === 'error' ? 'Error' : 'Info'}
            </AlertTitle>
            {importStatus.message}
          </Alert>
        )}
      </Paper>

      {/* Validation Results */}
      {validationResults.length > 0 && (
        <Paper elevation={3} sx={{ p: 3, mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Validation Results
          </Typography>
          
          <Box sx={{ mb: 2 }}>
            <Typography variant="body1">
              Valid rows: {validRowsCount} / {totalRowsCount}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(validRowsCount / totalRowsCount) * 100}
              color={validRowsCount === totalRowsCount ? 'success' : 'warning'}
              sx={{ mt: 1 }}
            />
          </Box>

          <TableContainer sx={{ maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Status</TableCell>
                  <TableCell>Row</TableCell>
                  <TableCell>Symbol</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Issues</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {validationResults.map((result) => (
                  <TableRow key={result.rowIndex}>
                    <TableCell>{getStatusIcon(result)}</TableCell>
                    <TableCell>{result.rowIndex}</TableCell>
                    <TableCell>{result.data.symbol}</TableCell>
                    <TableCell>{result.data.companyName}</TableCell>
                    <TableCell>{result.data.transactionType}</TableCell>
                    <TableCell>{result.data.quantity}</TableCell>
                    <TableCell>{result.data.price}</TableCell>
                    <TableCell>
                      {result.errors.map((error, index) => (
                        <Chip
                          key={index}
                          label={error}
                          color="error"
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                      {result.warnings.map((warning, index) => (
                        <Chip
                          key={index}
                          label={warning}
                          color="warning"
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {validRowsCount > 0 && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleImport}
                disabled={isProcessing}
                size="large"
              >
                Import {validRowsCount} Valid Transaction{validRowsCount !== 1 ? 's' : ''}
              </Button>
            </Box>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default CSVImport;