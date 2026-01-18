// src/services/user.js
import api from './api';

// Get user profile
export const getProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data;
};

// Update user profile
export const updateProfile = async (userData) => {
  const response = await api.put('/users/profile', userData);
  return response.data;
};

// Change password
export const changePassword = async (passwordData) => {
  const response = await api.put('/users/change-password', passwordData);
  return response.data;
};

// Admin: Get all users
// export const getAllUsers = async () => {
//   const response = await api.get('/admin/users');
//   return response.data;
// };

export const getAllUsers = async (page, limit, search, signal) => {
  const params = { page, limit };
  if (search) params.search = search;

  const response = await api.get('/admin/users', {
    params,
    signal
  });

  return response.data;
};

// Admin: Update user role
export const updateUserRole = async (userId, role) => {
  const response = await api.put(`/admin/users/${userId}/role`, { role });
  return response.data;
};


// Admin: Delete user
export const deleteUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};