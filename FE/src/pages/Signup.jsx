import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [staffInviteCode, setStaffInviteCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedAccessCode, setGeneratedAccessCode] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'staff' ? '/dashboard' : '/checkin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (!/^[a-zA-Z0-9_.\-@]{3,50}$/.test(username.trim())) {
      setError('Username must be 3-50 characters (letters, numbers, @, dots, dashes, underscores).');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (role === 'staff' && !staffInviteCode.trim()) {
      setError('Staff invitation code is required.');
      return;
    }

    setLoading(true);
    try {
      const createdUser = await signup({
        name: name.trim(),
        username: username.trim(),
        password,
        role,
        staffInviteCode: staffInviteCode.trim()
      });

      if (role === 'staff' && createdUser.accessCode) {
        setGeneratedAccessCode(createdUser.accessCode);
      } else {
        setSuccess('Account created. Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card-panel auth-card wide no-hover">
        <div className="text-center mb-7">
          <h2 className="text-3xl font-bold mb-2">Create your account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Choose your role to get started
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Username or Email
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username or email"
              autoComplete="username"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                placeholder="Min. 6 characters"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '10px' }}>
            <label className="form-label">I am a...</label>
            <div className="role-toggle">
              <label className={`role-option ${role === 'patient' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="patient"
                  checked={role === 'patient'}
                  onChange={() => setRole('patient')}
                />
                <div className="role-icon" style={{ background: 'var(--primary)' }}>
                  P
                </div>
                <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>Patient</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Check in and track position
                </div>
              </label>

              <label className={`role-option ${role === 'staff' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="staff"
                  checked={role === 'staff'}
                  onChange={() => setRole('staff')}
                />
                <div className="role-icon" style={{ background: 'var(--accent-coral)' }}>
                  S
                </div>
                <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>Staff</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Manage the queue
                </div>
              </label>
            </div>
          </div>

          {role === 'staff' && (
            <div className="form-group">
              <label className="form-label" htmlFor="staff-invite">
                Staff Invitation Code
              </label>
              <input
                id="staff-invite"
                type="password"
                className="form-input"
                value={staffInviteCode}
                onChange={(e) => setStaffInviteCode(e.target.value)}
                autoComplete="off"
                placeholder="Enter the invitation code provided by your administrator"
                required
              />
              <p className="form-hint">Staff accounts can only be created with an invitation code.</p>
            </div>
          )}

          {error && (
            <div
              style={{
                marginBottom: '12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--triage-critical)'
              }}
            >
              {error}
            </div>
          )}

          {success && (
            <div
              style={{
                marginBottom: '12px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--triage-routine)'
              }}
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
            style={{ marginTop: '10px' }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div
          className="text-center mt-6"
          style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign in
          </Link>
        </div>
      </div>

      {generatedAccessCode && (
        <div className="modal-overlay">
          <div className="card-panel no-hover text-center" style={{ maxWidth: '460px' }}>
            <div className="feature-icon coral mx-auto mb-4">!</div>
            <h2 className="text-2xl font-bold mb-2">Save Your Access Code</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
              You will need this code every time you sign in. Store it somewhere safe.
            </p>
            <div className="access-code-display">
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-subtle)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                Your Staff Access Code
              </div>
              <div className="access-code-value">{generatedAccessCode}</div>
            </div>
            <div className="warning-banner text-left" style={{ marginTop: '20px' }}>
              <span className="warning-dot" />
              <span>
                Do not share this code. If lost, you can regenerate it from your profile page, but you will need to be logged in first.
              </span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="btn btn-primary w-full"
              style={{ marginTop: '24px' }}
            >
              I&apos;ve saved my code — Continue to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;
