import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-10">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <img src="/logo.jpg" alt="MedQueue" className="w-7 h-7 rounded" />
              <span className="font-bold text-gray-900 dark:text-white">MedQueue</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
              Hospital priority triage queue application built with React, Tailwind CSS, Express, and MongoDB Atlas.
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 mt-2 bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-200 dark:border-red-800">
              Non-diagnostic educational tool. For real medical emergencies, contact local emergency services immediately.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Navigation</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><Link to="/" className="hover:underline">Home</Link></li>
              <li><Link to="/signup" className="hover:underline">Create Account</Link></li>
              <li><Link to="/login" className="hover:underline">Sign In</Link></li>
              <li><Link to="/lookup" className="hover:underline">Track a Ticket</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Portals</h4>
            <ul className="space-y-1 text-gray-600 dark:text-gray-400">
              <li><Link to="/checkin" className="hover:underline">Patient Check-in</Link></li>
              <li><Link to="/status" className="hover:underline">Live Status</Link></li>
              <li><Link to="/dashboard" className="hover:underline">Staff Dashboard</Link></li>
              <li><Link to="/profile" className="hover:underline">My Profile</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-4 flex flex-col sm:flex-row justify-between text-xs text-gray-500 dark:text-gray-400 gap-2">
          <span>&copy; {new Date().getFullYear()} MedQueue. Built for Backend Engineering (24CAI0303).</span>
          <span>React · Tailwind CSS · Express · MongoDB</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
