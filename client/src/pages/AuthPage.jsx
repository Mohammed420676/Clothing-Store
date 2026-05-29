// client/src/pages/AuthPage.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './AuthPage.css';

export default function AuthPage() {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');
    const { login, registerUser } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (isRegistering) {
                await registerUser(email, password, name, address);
                const loggedInUser = await login(email, password);
                alert('Registration successful!');
                if (loggedInUser?.role === 'admin') {
                    navigate('/admin/orders');
                } else {
                    navigate('/profile');
                }
                setEmail('');
                setPassword('');
                setName('');
                setAddress('');
            } else {
                const loggedInUser = await login(email, password);
                if (loggedInUser?.role === 'admin') {
                    navigate('/admin/orders');
                } else if (loggedInUser) {
                    navigate('/profile');
                } else {
                    setError('Could not load your profile. Try again.');
                }
            }
        } catch (err) {
            console.error('Authentication error:', err);
            if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
                setError('Invalid email or password.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('This email is already registered.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password is too weak (min 6 characters).');
            } else {
                setError(err.message || 'Authentication failed.');
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-content">
                <div className="auth-brand">
                    <p className="auth-brand-tag">ThreadLine</p>
                    <h1>{isRegistering ? 'Create account' : 'Sign in'}</h1>
                    <p className="auth-subtitle">
                        {isRegistering
                            ? 'Join to track orders and save your details.'
                            : 'Store customers and admins use this page.'}
                    </p>
                </div>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div className="auth-inputs">
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete={isRegistering ? 'new-password' : 'current-password'}
                        />
                        {isRegistering && (
                            <>
                                <input
                                    type="text"
                                    placeholder="Full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Address"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    required
                                />
                            </>
                        )}
                        <button type="submit">{isRegistering ? 'Register' : 'Sign in'}</button>
                    </div>
                </form>

                <div className="toggle-auth-mode">
                    <p>
                        {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
                        <button type="button" onClick={() => { setIsRegistering(!isRegistering); setError(''); }}>
                            {isRegistering ? 'Sign in' : 'Register'}
                        </button>
                    </p>
                </div>

                <p className="auth-admin-hint">
                    Admin access: your Firebase user must have <code>role: &quot;admin&quot;</code> in Firestore{' '}
                    <code>users/{'{uid}'}</code>. After sign-in you go to{' '}
                    <Link to="/admin/orders">Orders dashboard</Link>.
                </p>

                <Link to="/" className="auth-back-link">← Back to shop</Link>
            </div>
        </div>
    );
}
