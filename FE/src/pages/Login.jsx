import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'staff' ? '/dashboard' : '/checkin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Username and password are required.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(username.trim(), password, accessCode.trim());
      navigate(loggedUser.role === 'staff' ? '/dashboard' : '/checkin');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card-panel auth-card no-hover">
        <div className="text-center mb-7">
          <h2 className="text-3xl font-bold mb-2">Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Sign in to access your account
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="access-code">
              Staff Access Code
            </label>
            <input
              id="access-code"
              type="text"
              className="form-input"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              placeholder="8-character code (staff only)"
              maxLength={8}
              style={{ textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 700 }}
            />
            <p className="form-hint">Required for staff accounts; patients can leave this blank.</p>
          </div>

          {error && (
            <div
              style={{
                marginBottom: '15px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--triage-critical)'
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div
          className="text-center mt-6"
          style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}
        >
          New here?{' '}
          <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
