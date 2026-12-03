import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Heart, Lock, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

import './Login.css';

function Login() {
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [resetLoading, setResetLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setMessage('');
        setLoading(true);

        const { error } = await login(email.trim(), password);

        if (error) {
            setError('Unable to sign in. Please check your email and password.');
        }

        setLoading(false);
    };

    const handlePasswordReset = async () => {
        setError('');
        setMessage('');

        if (!email.trim()) {
            setError('Please enter your email address first.');
            return;
        }

        setResetLoading(true);

        const { error } = await supabase.auth.resetPasswordForEmail(
            email.trim(),
            {
                redirectTo: `${window.location.origin}/reset-password`
            }
        );

        if (error) {
            setError(error.message);
        } else {
            setMessage(
                'Password reset link sent! Please check your email. ♡'
            );
        }

        setResetLoading(false);
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-icon">
                    <Heart size={28} fill="currentColor" />
                </div>

                <p className="login-eyebrow">OUR LITTLE WORLD</p>
                <h1>Welcome Back ♡</h1>
                <p className="login-description">
                    Sign in to revisit all your Aniimo memories.
                </p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="login-email">Email Address</label>

                    <div className="login-input">
                        <Mail size={18} />
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <label htmlFor="login-password">Password</label>

                    <div className="login-input">
                        <Lock size={18} />
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="button"
                        className="forgot-password-button"
                        onClick={handlePasswordReset}
                        disabled={resetLoading}
                    >
                        {resetLoading
                            ? 'Sending reset link...'
                            : 'Forgot Password?'}
                    </button>

                    {error && (
                        <p className="login-error">{error}</p>
                    )}

                    {message && (
                        <p className="login-success">{message}</p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : 'Sign In ♡'}
                    </button>
                </form>

                <p className="login-footer">
                    A little space for all our adventures.
                </p>
            </div>
        </div>
    );
}

export default Login;
