// src/components/auth/ResetPassword.js - UPDATED
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { resetPassword } from '../../services/auth';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    console.log('🔑 Token from URL:', tokenFromUrl);
    
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      setMessage('❌ Invalid reset link: No token found');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      setMessage('❌ Invalid reset token');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage('❌ Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setMessage('❌ Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const result = await resetPassword(token, formData.password);
      
      if (result.success) {
        setMessage('✅ Password reset successful! Redirecting to login...');
        
        // Clear form
        setFormData({
          password: '',
          confirmPassword: ''
        });

        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      } else {
        setMessage(`❌ ${result.message}`);
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setMessage(error.response?.data?.message || '❌ Password reset failed');
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Set New Password</h2>
        
        {!token && (
          <div className="message error">
            ❌ Invalid or missing reset token. Please request a new password reset.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter new password (min 6 characters)"
              required
              minLength="6"
            />
          </div>

          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your new password"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || !token}
            className={!token ? 'disabled-btn' : ''}
          >
            {loading ? 'Resetting Password...' : 'Reset Password'}
          </button>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <p className="auth-link">
            <Link to="/login">← Back to Login</Link>
          </p>
          
          <p className="auth-link">
            <Link to="/forgot-password">Request new reset link</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;