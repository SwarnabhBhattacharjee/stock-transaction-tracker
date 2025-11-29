// Google Drive integration service
import axios from 'axios';

// Initialize Google API client
const initGoogleDriveAPI = (token) => {
  return window.gapi.client.init({
    apiKey: process.env.REACT_APP_GOOGLE_API_KEY,
    discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,
    scope: 'https://www.googleapis.com/auth/drive.file'
  }).then(() => {
    // Set the access token
    window.gapi.auth.setToken({
      access_token: token
    });
    return true;
  });
};

// Upload file to Google Drive
export const uploadToDrive = async (file, fileName, mimeType, accessToken) => {
  try {
    // Load the Google API client
    await new Promise((resolve) => window.gapi.load('client', resolve));
    
    // Initialize the Google Drive API
    await initGoogleDriveAPI(accessToken);
    
    // Create a new file metadata
    const fileMetadata = {
      name: fileName,
      mimeType: mimeType
    };
    
    // Create a new multipart request
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
    form.append('file', file);
    
    // Upload the file to Google Drive
    const response = await axios.post(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      form,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error uploading to Google Drive:', error);
    throw error;
  }
};

// Generate a file from data and upload to Google Drive
export const uploadDataToDrive = async (data, fileName, mimeType, accessToken) => {
  try {
    // Convert data to a file
    const blob = new Blob([data], { type: mimeType });
    const file = new File([blob], fileName, { type: mimeType });
    
    // Upload the file to Google Drive
    return await uploadToDrive(file, fileName, mimeType, accessToken);
  } catch (error) {
    console.error('Error uploading data to Google Drive:', error);
    throw error;
  }
};

// Export transactions to Google Drive
export const exportTransactionsToDrive = async (transactions, format, accessToken) => {
  let data, fileName, mimeType;
  
  switch (format) {
    case 'json':
      data = JSON.stringify(transactions, null, 2);
      fileName = 'transactions.json';
      mimeType = 'application/json';
      break;
    case 'csv':
      // Convert transactions to CSV
      const headers = ['Date', 'Symbol', 'Company', 'Type', 'Quantity', 'Price', 'Total'];
      const rows = transactions.map(t => [
        new Date(t.transactionDate).toLocaleDateString(),
        t.symbol,
        t.companyName,
        t.transactionType,
        t.quantity,
        t.price,
        t.totalAmount
      ]);
      data = [headers, ...rows].map(row => row.join(',')).join('\n');
      fileName = 'transactions.csv';
      mimeType = 'text/csv';
      break;
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
  
  return await uploadDataToDrive(data, fileName, mimeType, accessToken);
};

export default {
  uploadToDrive,
  uploadDataToDrive,
  exportTransactionsToDrive
};