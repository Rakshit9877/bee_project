import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
    <header className="header no-print">
      <div className="page-container nav-container">
        <Link to="/" className="brand">
          <img src="/logo.jpg" alt="MedQueue Logo" className="logo-icon-img" />
          <div className="brand-text">
            <span className="brand-main">MedQueue</span>
            <span className="brand-sub">Priority Triage System</span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden btn btn-outline btn-sm"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className="hidden md:flex nav-links">
          <NavLink
            to="/lookup"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Track Ticket
          </NavLink>

          {user ? (
            <>
              {user.role === 'staff' ? (
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink
                    to="/checkin"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Check-in
                  </NavLink>
                  <NavLink
                    to="/status"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    Live Status
                  </NavLink>
                </>
              )}
              <NavLink
                to="/profile"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Profile
              </NavLink>
              <span className="nav-link" style={{ color: 'var(--text-subtle)', cursor: 'default' }}>
                {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Login
              </NavLink>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>

      {menuOpen && (
        <div
          className="md:hidden page-container pt-4 pb-2 flex flex-col gap-3"
          style={{ borderTop: '1px solid var(--border-light)', marginTop: '12px' }}
        >
          <Link to="/lookup" onClick={() => setMenuOpen(false)} className="nav-link">
            Track Ticket
          </Link>
          {user ? (
            <>
              {user.role === 'staff' ? (
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="nav-link">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/checkin" onClick={() => setMenuOpen(false)} className="nav-link">
                    Check-in
                  </Link>
                  <Link to="/status" onClick={() => setMenuOpen(false)} className="nav-link">
                    Live Status
                  </Link>
                </>
              )}
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="nav-link">
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm self-start"
              >
                Log out ({user.name})
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="nav-link">
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="btn btn-primary btn-sm self-start"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
