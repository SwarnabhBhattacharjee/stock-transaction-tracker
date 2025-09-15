# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Initial Setup
```bash
# Install all dependencies for frontend, backend, and root
npm run install-deps

# Create backend/.env file with MongoDB connection
# Required: MONGODB_URI, PORT (optional, defaults to 5000)
```

### Running the Application
```bash
# Start both frontend and backend concurrently (recommended for development)
npm run dev

# Start backend only (Express server on port 5000)
npm run server

# Start frontend only (React dev server on port 3000)
npm run client

# Production build of frontend
npm run build
```

### Individual Component Development
```bash
# Backend development with nodemon auto-reload
cd backend && npm run dev

# Frontend development server
cd frontend && npm start

# Frontend testing
cd frontend && npm test
```

## Architecture Overview

### Project Structure
This is a full-stack MERN application with separated frontend and backend:

```
stock-transaction-tracker/
├── backend/           # Express.js API server
│   ├── models/        # Mongoose schemas
│   ├── routes/        # API route handlers
│   └── server.js      # Express app configuration
├── frontend/          # React.js client application
│   └── src/
│       ├── components/    # React components
│       ├── services/     # API integration layer
│       └── App.js        # Main application component
└── package.json      # Root orchestration scripts
```

### Application Flow
1. **Frontend**: React app with Material-UI components running on port 3000
2. **Backend**: Express.js API server running on port 5000
3. **Database**: MongoDB Atlas for persistent transaction storage
4. **Communication**: REST API calls using axios from frontend to backend

### Data Model
The application centers around a **Transaction** entity with these key fields:
- `symbol` (string, uppercase): Stock ticker symbol
- `companyName` (string): Company name
- `transactionType` (enum): 'BUY' or 'SELL'
- `quantity` (number): Number of shares
- `price` (number): Price per share
- `totalAmount` (calculated): quantity × price
- `transactionDate` (Date): When the transaction occurred
- `notes` (optional string): Additional transaction notes

### Key Components

#### Backend (`/backend`)
- **`server.js`**: Express app setup, middleware configuration, database connection
- **`models/Transaction.js`**: Mongoose schema with pre-save middleware for total calculation
- **`routes/transactions.js`**: Complete CRUD API endpoints with validation

#### Frontend (`/frontend/src`)
- **`App.js`**: Main application component with state management and theme setup
- **`components/TransactionForm.js`**: Form component with validation using Material-UI
- **`components/TransactionList.js`**: Display component for transaction data
- **`services/api.js`**: Centralized API client with axios interceptors and error handling

### API Endpoints
- `GET /api/transactions` - Fetch all transactions (limited to 100 most recent)
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/:id` - Get single transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/symbol/:symbol` - Filter by stock symbol

### Database Considerations
- Uses MongoDB Atlas with connection via Mongoose
- Database indexes on `symbol + transactionDate` and `transactionDate` for query performance
- Automatic `totalAmount` calculation via pre-save middleware
- Stock symbols are automatically converted to uppercase for consistency

### Frontend Architecture Notes
- Material-UI theming configured in App.js
- Form validation with real-time error clearing
- Centralized state management in App.js (no Redux)
- Health check system to monitor backend connectivity
- Axios interceptors for consistent API error handling and logging

### Environment Requirements
- Node.js v16 or higher
- MongoDB Atlas connection string in `backend/.env`
- Frontend can be configured with `REACT_APP_API_URL` for different backend locations