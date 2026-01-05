// src/components/auth/VerifyEmail.js
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { verifyEmail } from '../../services/auth';

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const verifyToken = async () => {
            const token = searchParams.get('token');
        
            // console.log('🔑 Token from URL:', token);

            if (!token) {
                setMessage('Invalid verification link: No token found');
                setLoading(false);
                return;
            }

            try {
                const result = await verifyEmail(token);
                setMessage(result.message);
                setSuccess(true);
                
                console.log(result.message);

                // Redirect to login after 3 seconds
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } catch (error) {
                setMessage(error.response?.data?.message || 'Email verification failed');
                setSuccess(false);
            } finally {
                setLoading(false);
            }
        };

        verifyToken();
    }, [searchParams, navigate]);

    if (loading) {
        return (
            <div className="auth-container">
                <div className="auth-form">
                    <h2>Verifying Email...</h2>
                    <div className="loading">Please wait while we verify your email address.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-form">
                <h2>Email Verification</h2>
                
                <div className={`message ${success ? 'success' : 'error'}`}>
                    {message}
                </div>

                {success && (
                    <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                        Redirecting to login page...
                    </p>
                )}

                {!success && (
                    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <Link to="/login" className="auth-link">
                            Go to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;