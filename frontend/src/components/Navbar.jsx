import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="MedQueue Logo"
            className="w-9 h-9 rounded-md object-cover border border-gray-200"
          />
          <div>
            <div className="font-bold text-lg leading-tight text-gray-900 dark:text-white">
              MedQueue
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Priority Triage System
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden border border-gray-300 dark:border-gray-600 rounded px-2.5 py-1 text-sm text-gray-700 dark:text-gray-200"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          <Link to="/lookup" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
            Track Ticket
          </Link>

          {user ? (
            <>
              {user.role === 'staff' ? (
                <Link to="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/checkin" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
                    Check-in
                  </Link>
                  <Link to="/status" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
                    Live Status
                  </Link>
                </>
              )}
              <Link to="/profile" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
                Profile
              </Link>
              <span className="text-gray-400 dark:text-gray-500 text-xs">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 dark:text-gray-300 hover:text-blue-600">
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700 px-4 py-3 flex flex-col gap-2.5 text-sm bg-white dark:bg-gray-800">
          <Link to="/lookup" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
            Track Ticket
          </Link>
          {user ? (
            <>
              {user.role === 'staff' ? (
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/checkin" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
                    Check-in
                  </Link>
                  <Link to="/status" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
                    Live Status
                  </Link>
                </>
              )}
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-left text-red-600 font-medium pt-1"
              >
                Log out ({user.name})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="text-gray-700 dark:text-gray-200">
                Login
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="text-blue-600 font-medium">
                Create Account
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
