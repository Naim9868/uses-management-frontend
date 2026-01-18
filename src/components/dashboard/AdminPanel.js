// src/components/dashboard/AdminPanel.js
import React, { useState, useEffect,useRef } from 'react';
import { getAllUsers, updateUserRole, deleteUser } from '../../services/user';
import { useAuth } from '../../context/AuthContext';
import { useSearchParams } from 'react-router-dom';

const AdminPanel = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [stats, setStats] = useState({
     total: 0, 
     admins: 0, 
     verified: 0, 
     unverified: 0 
    });

  const abortRef = useRef(null);

  const [query, setQuery] = useState({
    page: Number(searchParams.get('page')) || 1,
    limit: 50,
    search: searchParams.get('search') || '',
    role: searchParams.get('role') || ''
  });
 

  useEffect(() => {
      fetchUsers();
      syncUrl();
      // eslint-disable-next-line
  }, [query.page, query.limit, query.search, query.role]);


  const syncUrl = () => {
    setSearchParams({
      page: query.page,
      search: query.search || '',
      role: query.role || ''
    });
  };

  const fetchUsers = async () => {
    if (abortRef.current) abortRef.current.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setLoading(true);

      const res = await getAllUsers(
        query.page,
        query.limit,
        query.search,
        query.role,
        controller.signal
      );
      console.log("Fetched users:", res);
      setUsers(res.users);
      setPagination(res.pagination);
      setStats({ ...res.stats[0] });

    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessage('Failed to load users');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleSearchChange = (e) => {
    setQuery(prev => ({
      ...prev,
      search: e.target.value,
      page: 1
    }));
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


  const handleRoleFilter = (e) => {
    setQuery(prev => ({
      ...prev,
      role: e.target.value,
      page: 1
    }));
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


  const getPageNumbers = () => {
    if (!pagination) return [];

    const pages = [];
    const maxPagesToShow = 5;

    let start = Math.max(1, pagination.page - 2);
    let end = Math.min(pagination.totalPages, start + maxPagesToShow - 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };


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
            value={query.search}
            onChange={handleSearchChange} 
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <label>Filter by Role:</label>
          <select
            value={query.role}
            onChange={handleRoleFilter}
            className="role-filter"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        
        <button
          onClick={fetchUsers}
          className="refresh-btn"
        >
          Refresh
        </button>
       </div>

        {/* Statistics */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{stats.totalUsers || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <p className="stat-number">
            {stats.totalAdmins}
          </p>
        </div>
        <div className="stat-card">
          <h3>Verified Users</h3>
          <p className="stat-number">
            {stats.totalVerified}
          </p>
        </div>
        <div className="stat-card">
          <h3>Unverified</h3>
          <p className="stat-number">
            {stats.totalUnverified}
          </p>
        </div>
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
             {loading ? (
                <tr>
                  <td colSpan="7" className="loading">
                    Searching users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="no-users">
                    No users found
                  </td>
                </tr>
              ) : (
              users.map((userItem, index) => (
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

      {/* Pagination Controls */}
        {pagination && (
          <div className="pagination">
          <button
            disabled={!pagination?.hasPrev}
            onClick={() =>
              setQuery(prev => ({ ...prev, page: prev.page - 1 }))
            }
          >
            ◀ prev
          </button>

          {getPageNumbers().map(p => (
            <button
              key={p}
              className={p === pagination.page ? 'active' : ''}
              onClick={() =>
                setQuery(prev => ({ ...prev, page: p }))
              }
            >
              {p}
            </button>
          ))}

          <button
            disabled={!pagination?.hasNext}
            onClick={() =>
              setQuery(prev => ({ ...prev, page: prev.page + 1 }))
            }
          >
           ▶ next 
          </button>
        </div>

        )}
      
    </div>
  );
};

export default AdminPanel;