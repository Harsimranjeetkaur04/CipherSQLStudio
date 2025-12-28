import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true); // Toggle state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const { login, signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('Please fill in all fields');
            return;
        }

        let res;
        if (isLogin) {
            res = await login(email, password);
        } else {
            res = await signup(email, password);
        }

        if (res.success) {
            navigate('/');
        } else {
            setError(res.error);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card surface-panel">
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <img src="/logo.png" alt="CipherSQLStudio" style={{ height: '48px' }} />
                </div>
                <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
                <p className="subtitle">
                    {isLogin
                        ? 'Enter your credentials to access your dashboard'
                        : 'Start your SQL journey today'}
                </p>

                {error && <div className="error-message" style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</div>}

                <div className="toggle-container" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        className={`btn-toggle ${isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(true)}
                        style={{
                            background: isLogin ? 'var(--accent-gradient)' : 'transparent',
                            color: isLogin ? 'white' : 'var(--color-text-muted)',
                            border: 'none',
                            padding: '0.5rem 1rem'
                        }}
                    >
                        Login
                    </button>
                    <button
                        className={`btn-toggle ${!isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(false)}
                        style={{
                            background: !isLogin ? 'var(--accent-gradient)' : 'transparent',
                            color: !isLogin ? 'white' : 'var(--color-text-muted)',
                            border: 'none',
                            padding: '0.5rem 1rem'
                        }}
                    >
                        Sign Up
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary full-width">
                        {isLogin ? 'Login' : 'Create Account'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
