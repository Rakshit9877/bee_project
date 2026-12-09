import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer no-print">
      <div className="page-container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img
                src="/logo.jpg"
                alt="MedQueue Logo"
                className="logo-icon-img"
                style={{ marginRight: '4px' }}
              />
              <span className="footer-brand-name">MedQueue</span>
            </div>
            <p className="footer-desc">
              An algorithmic front-desk queue application with server-side priority scoring and MongoDB Atlas storage.
            </p>
            <div className="footer-disclaimer">
              This tool is strictly non-diagnostic. It does not provide medical advice, diagnosis, or treatment. For emergencies, call your local emergency number immediately.
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/lookup">Track a Ticket</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Resources</h4>
            <ul className="footer-links">
              <li><Link to="/checkin">Symptom Check-in</Link></li>
              <li><Link to="/dashboard">Staff Dashboard</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Project</h4>
            <ul className="footer-links">
              <li>
                <a href="https://github.com/Rakshit9877/bee_project" target="_blank" rel="noreferrer">
                  GitHub Repository
                </a>
              </li>
              <li><a href="#top">Backend Engineering</a></li>
              <li><a href="#top">Chitkara University</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} MedQueue. Built for Backend Engineering (24CAI0303).</span>
          <span>React · Tailwind · Express · MongoDB</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
