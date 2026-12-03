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
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-center mb-1">Create your account</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
          Choose your role to get started
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="username">
              Username or Email
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Choose a username or email"
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="confirm-password">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`border rounded-md p-3 cursor-pointer flex flex-col gap-1 ${
                  role === 'patient'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="role"
                    value="patient"
                    checked={role === 'patient'}
                    onChange={() => setRole('patient')}
                  />
                  <span className="font-semibold text-sm">Patient</span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Check in and track position
                </span>
              </label>

              <label
                className={`border rounded-md p-3 cursor-pointer flex flex-col gap-1 ${
                  role === 'staff'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="role"
                    value="staff"
                    checked={role === 'staff'}
                    onChange={() => setRole('staff')}
                  />
                  <span className="font-semibold text-sm">Staff</span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Manage the queue
                </span>
              </label>
            </div>
          </div>

          {role === 'staff' && (
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="staff-invite">
                Staff Invitation Code
              </label>
              <input
                id="staff-invite"
                type="password"
                value={staffInviteCode}
                onChange={(e) => setStaffInviteCode(e.target.value)}
                placeholder="Enter administrator invitation code"
                className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Staff accounts require a valid invitation code.
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm px-3 py-2 rounded">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2 rounded text-sm"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      {generatedAccessCode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg max-w-md w-full p-6 text-center shadow-lg">
            <h3 className="text-xl font-bold mb-2">Save Your Access Code</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              You will need this code every time you sign in as staff. Store it somewhere safe.
            </p>
            <div className="bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded p-4 mb-4">
              <div className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-1">
                Your Staff Access Code
              </div>
              <div className="text-2xl font-mono font-bold tracking-widest text-blue-600 dark:text-blue-400">
                {generatedAccessCode}
              </div>
            </div>
            <p className="text-xs text-yellow-700 dark:text-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-2.5 mb-5">
              Do not share this code. If lost, you can regenerate it from your profile page after logging in.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded text-sm"
            >
              I saved my code - Continue to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;
