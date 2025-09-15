# Stock Transaction Tracker

A React Material Design application for capturing and storing daily stock transaction data using MongoDB Atlas.

## Features

- Material Design UI components
- Daily stock transaction capture
- MongoDB Atlas integration
- Real-time data storage and retrieval

## Tech Stack

- **Frontend**: React.js with Material-UI
- **Backend**: Node.js with Express.js
- **Database**: MongoDB Atlas
- **Version Control**: Git

## Getting Started

This project is organized with separate frontend and backend directories:

- `frontend/` - React application
- `backend/` - Express.js API server

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB installation)
- Git

### Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd stock-transaction-tracker
   ```

2. **Install all dependencies:**
   ```bash
   npm run install-deps
   ```

3. **Configure MongoDB:**
   - Create a MongoDB Atlas account at https://www.mongodb.com/atlas
   - Create a new cluster and database
   - Get your connection string
   - Update `backend/.env` with your MongoDB URI:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/stocktracker?retryWrites=true&w=majority
     PORT=5000
     ```

4. **Start the application:**
   ```bash
   # Start both frontend and backend concurrently
   npm run dev
   
   # Or start them separately:
   npm run server  # Backend only
   npm run client  # Frontend only
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run server` - Start backend server only
- `npm run client` - Start frontend development server only
- `npm run build` - Build frontend for production
- `npm run install-deps` - Install dependencies for all projects

## API Endpoints

- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create a new transaction
- `GET /api/transactions/:id` - Get transaction by ID
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/symbol/:symbol` - Get transactions by stock symbol

## License

MIT