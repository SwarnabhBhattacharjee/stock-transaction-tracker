import React, { useState } from 'react';
import { Box, Button, Typography, Paper, Divider, CircularProgress } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import { authAPI } from '../services/api';

const Auth = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      // In a real implementation, this would use the Google OAuth flow
      // For demo purposes, we're simulating a successful login
      const userData = { name: 'Google User', email: 'google@example.com' };
      const user = await authAPI.googleLogin(userData);
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Failed to login with Google');
      console.error('Google login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      // In a real implementation, this would use the Facebook OAuth flow
      // For demo purposes, we're simulating a successful login
      const userData = { name: 'Facebook User', email: 'facebook@example.com' };
      const user = await authAPI.facebookLogin(userData);
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Failed to login with Facebook');
      console.error('Facebook login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" component="h1" align="center" gutterBottom>
          Sign in to Stock Tracker
        </Typography>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
          Use your Google or Facebook account to sign in
        </Typography>
        
        {error && (
          <Typography variant="body2" color="error" align="center" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}
        
        <Button 
          variant="contained" 
          fullWidth 
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <GoogleIcon />} 
          onClick={handleGoogleLogin}
          disabled={loading}
          sx={{ mb: 2, bgcolor: '#4285F4', '&:hover': { bgcolor: '#357ae8' } }}
        >
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </Button>
        
        <Button 
          variant="contained" 
          fullWidth 
          startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FacebookIcon />} 
          onClick={handleFacebookLogin}
          disabled={loading}
          sx={{ mb: 3, bgcolor: '#3b5998', '&:hover': { bgcolor: '#2d4373' } }}
        >
          {loading ? 'Signing in...' : 'Sign in with Facebook'}
        </Button>
        
        <Divider sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            OR
          </Typography>
        </Divider>
        
        <Typography variant="body2" color="text.secondary" align="center">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </Typography>
      </Paper>
    </Box>
  );
};

export default Auth;