import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

import './PasswordSetup.css';

function PasswordSetup() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const checkSession = async () => {
            const { data, error } = await supabase.auth.getSession();

            if (error || !data.session) {
                setError(
                    'Your password setup link is invalid or has expired. Please request a new one.'
                );
            }

            setCheckingSession(false);
        };

        checkSession();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (password.length < 8) {
            setError('Your password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Your passwords do not match.');
            return;
        }

        setLoading(true);

        const { error: updateError } = await supabase.auth.updateUser({
            password
        });

        if (updateError) {
            setError(updateError.message);
            setLoading(false);
            return;
        }

        setSuccess('Your password has been set successfully! ♡');

        await logout();

        navigate('/', { replace: true });
    };

    if (checkingSession) {
        return (
            <div className="password-setup-page">
                <p>Preparing your little world ♡</p>
            </div>
        );
    }

    return (
        <div className="password-setup-page">
            <div className="password-setup-card">
                <div className="password-setup-icon">♡</div>

                <p className="password-setup-eyebrow">
                    OUR ANIIMO DIARY
                </p>

                <h1>Set Your Password</h1>

                <p className="password-setup-description">
                    Create a password for your diary account
                    so you can come back to our little world anytime.
                </p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="new-password">
                        New Password
                    </label>

                    <input
                        id="new-password"
                        type="password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.target.value)
                        }
                        placeholder="Enter your new password"
                        minLength={8}
                        required
                    />

                    <label htmlFor="confirm-password">
                        Confirm Password
                    </label>

                    <input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) =>
                            setConfirmPassword(event.target.value)
                        }
                        placeholder="Enter your password again"
                        required
                    />

                    {error && (
                        <p className="password-setup-error">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="password-setup-success">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || checkingSession}
                    >
                        {loading
                            ? 'Saving Password...'
                            : 'Save My Password ♡'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default PasswordSetup;
