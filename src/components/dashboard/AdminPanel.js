// src/components/dashboard/AdminPanel.js
import React, { useState, useEffect } from 'react';
import { getAllUsers, updateUserRole, deleteUser } from '../../services/user';
import { useAuth } from '../../context/AuthContext';

const AdminPanel = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const result = await getAllUsers();
      setUsers(result.users || []);
    } catch (error) {
      setMessage('Error loading users');
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      setMessage(`User role updated to ${newRole}`);
      
      // Update local state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, role: newRole } : user
      ));
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error updating role');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
      try {
        await deleteUser(userId);
        setMessage(`User "${userName}" deleted successfully`);
        
        // Remove from local state
        setUsers(users.filter(u => u._id !== userId));
        
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  // Filter users based on search and role filter
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? user.role === roleFilter : true;
    
    return matchesSearch && matchesRole;
  });

  console.log("all users:", users);

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h2>Admin Panel - User Management</h2>
        <p>Manage all users in the system</p>
      </div>

      {message && (
        <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {/* Filters */}
      <div className="admin-filters">
        <div className="filter-group">
          <label>Search Users:</label>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <label>Filter by Role:</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="role-filter"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button onClick={loadUsers} className="refresh-btn">
          Refresh
        </button>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Verified</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-users">
                  No users found
                </td>
              </tr>
            ) : (
              filteredUsers.map((userItem, index) => (
                <tr key={userItem._id} className={userItem._id === user?._id ? 'current-user' : ''}>
                  <td>{index + 1}</td>
                  <td>
                    <div className="user-info">
                      <strong>{userItem.name}</strong>
                      {userItem._id === user?._id && (
                        <span className="you-badge">(You)</span>
                      )}
                    </div>
                  </td>
                  <td>{userItem.email}</td>
                  <td>
                    <select
                      value={userItem.role}
                      onChange={(e) => handleRoleChange(userItem._id, e.target.value)}
                      disabled={userItem._id === user?._id}
                      className="role-select"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status-badge ${userItem.isVerified ? 'verified' : 'unverified'}`}>
                      {userItem.isVerified ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    {new Date(userItem.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleDeleteUser(userItem._id, userItem.name)}
                        disabled={userItem._id === user?._id}
                        className="delete-btn"
                        title={userItem._id === user?._id ? "Cannot delete your own account" : "Delete user"}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Statistics */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{users.length}</p>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <p className="stat-number">
            {users.filter(u => u.role === 'admin').length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Verified Users</h3>
          <p className="stat-number">
            {users.filter(u => u.isVerified).length}
          </p>
        </div>
        <div className="stat-card">
          <h3>Unverified</h3>
          <p className="stat-number">
            {users.filter(u => !u.isVerified).length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;