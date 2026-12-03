import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Heart, Lock, Mail } from 'lucide-react';
import './Login.css';

function Login() {
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setLoading(true);

        const { error } = await login(email.trim(), password);

        if (error) {
            setError('Unable to sign in. Please check your email and password.');
        }

        setLoading(false);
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

                    {error && (
                        <p className="login-error">{error}</p>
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
