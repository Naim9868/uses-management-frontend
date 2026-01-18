// src/services/auth.js
import api from './api';

// Register user
export const register = async (userData) => {
  const response = await api.post('/auth/register', 
    userData,
    { headers: { 'Content-Type': 'application/json' } }
  );
  // console.log(response.data);
  return response.data; //registerUser response comes here.
};

// Login user
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  // console.log(response.data); //response come from loginUser
  return response.data;
};

// Verify email
export const verifyEmail = async (token) => {
  const response = await api.post(`/auth/verify-email?token=${token}`);
  // console.log(response.data);
  return response.data;
};

// Forgot password
export const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

// Reset password
export const resetPassword = async (token, password) => {
  const response = await api.post('/auth/reset-password', { token, password });
  return response.data;
};

// Logout
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Get current user
export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  // console.log(JSON.parse(user));
  return user ? JSON.parse(user) : null;
};