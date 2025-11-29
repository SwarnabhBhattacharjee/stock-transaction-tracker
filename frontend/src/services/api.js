import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    // Handle common HTTP errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          throw new Error(data.error || 'Bad request');
        case 404:
          throw new Error(data.error || 'Resource not found');
        case 500:
          throw new Error(data.error || 'Server error');
        default:
          throw new Error(data.error || `HTTP ${status} error`);
      }
    } else if (error.request) {
      throw new Error('Network error - please check your connection');
    } else {
      throw new Error(error.message || 'Unknown error occurred');
    }
  }
);

// Transaction API methods
export const transactionAPI = {
  // Get all transactions
  getAll: async () => {
    const response = await api.get('/transactions');
    return response.data;
  },

  // Get transaction by ID
  getById: async (id) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },

  // Create new transaction
  create: async (transactionData) => {
    const response = await api.post('/transactions', transactionData);
    return response.data;
  },

  // Update transaction
  update: async (id, transactionData) => {
    const response = await api.put(`/transactions/${id}`, transactionData);
    return response.data;
  },

  // Delete transaction
  delete: async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },

  // Get transactions by symbol
  getBySymbol: async (symbol) => {
    const response = await api.get(`/transactions/symbol/${symbol}`);
    return response.data;
  },

  bulkCreate: async (transactionsArray) => {
    const response = await api.post('/transactions/bulk', { transactions: transactionsArray });
    return response.data;
  },
};

// Auth API methods
export const authAPI = {
  // Google login
  googleLogin: async (userData) => {
    const response = await api.post('/auth/google', userData);
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data.user;
  },

  // Facebook login
  facebookLogin: async (userData) => {
    const response = await api.post('/auth/facebook', userData);
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response.data.user;
  },

  // Get current user
  getCurrentUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
      const response = await api.get('/auth/user');
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get user from localStorage
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is admin
  isAdmin: () => {
    const user = authAPI.getUser();
    return user?.role === 'admin';
  },

  // Get user role
  getUserRole: () => {
    const user = authAPI.getUser();
    return user?.role || 'user';
  }
};

// Public API methods
export const publicAPI = {
  // Get all active currencies
  getCurrencies: async () => {
    const response = await api.get('/public/currencies');
    return response.data;
  },

  // Get all active tax/expenses
  getTaxExpenses: async (params = {}) => {
    const response = await api.get('/public/tax-expenses', { params });
    return response.data;
  }
};

// Admin API methods
export const adminAPI = {
  // Currency management
  currencies: {
    getAll: async () => {
      const response = await api.get('/admin/currencies');
      return response.data;
    },
    getById: async (id) => {
      const response = await api.get(`/admin/currencies/${id}`);
      return response.data;
    },
    create: async (data) => {
      const response = await api.post('/admin/currencies', data);
      return response.data;
    },
    update: async (id, data) => {
      const response = await api.put(`/admin/currencies/${id}`, data);
      return response.data;
    },
    delete: async (id) => {
      const response = await api.delete(`/admin/currencies/${id}`);
      return response.data;
    }
  },

  // Tax/Expense management
  taxExpenses: {
    getAll: async (params = {}) => {
      const response = await api.get('/admin/tax-expenses', { params });
      return response.data;
    },
    getById: async (id) => {
      const response = await api.get(`/admin/tax-expenses/${id}`);
      return response.data;
    },
    create: async (data) => {
      const response = await api.post('/admin/tax-expenses', data);
      return response.data;
    },
    update: async (id, data) => {
      const response = await api.put(`/admin/tax-expenses/${id}`, data);
      return response.data;
    },
    delete: async (id) => {
      const response = await api.delete(`/admin/tax-expenses/${id}`);
      return response.data;
    }
  },

  // User management
  users: {
    getAll: async () => {
      const response = await api.get('/admin/users');
      return response.data;
    },
    getById: async (id) => {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    },
    update: async (id, data) => {
      const response = await api.put(`/admin/users/${id}`, data);
      return response.data;
    }
  },

  // Statistics
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  }
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await axios.get(API_BASE_URL);
    return response.data;
  } catch (error) {
    throw new Error('Backend server is not responding');
  }
};

export default api;
