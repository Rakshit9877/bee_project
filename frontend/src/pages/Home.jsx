import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
          Smart Triage, Zero Waiting Chaos
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-8">
          A priority queue check-in system where patients report symptoms and the server calculates clinical priority automatically.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {user ? (
            <Link
              to={user.role === 'staff' ? '/dashboard' : '/checkin'}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-md"
            >
              Go to {user.role === 'staff' ? 'Dashboard' : 'Check-in'}
            </Link>
          ) : (
            <>
              <Link
                to="/signup"
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-md"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 font-medium px-6 py-2.5 rounded-md"
              >
                Sign In
              </Link>
            </>
          )}
          <Link
            to="/lookup"
            className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium px-6 py-2.5 rounded-md"
          >
            Track Ticket
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <div className="w-9 h-9 rounded bg-purple-100 text-purple-700 font-bold flex items-center justify-center mb-3">
            W
          </div>
          <h3 className="font-bold text-lg mb-1">Weighted Scoring</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Symptom weights, pain severity, duration, and red flags are combined on the backend to calculate a triage score.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <div className="w-9 h-9 rounded bg-orange-100 text-orange-700 font-bold flex items-center justify-center mb-3">
            Q
          </div>
          <h3 className="font-bold text-lg mb-1">Priority Queue</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Waiting patients are ordered by priority score in MongoDB, using registration time to break any ties.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <div className="w-9 h-9 rounded bg-green-100 text-green-700 font-bold flex items-center justify-center mb-3">
            L
          </div>
          <h3 className="font-bold text-lg mb-1">Live Dashboard</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Staff can monitor live stats, mark deteriorating patients as critical, and call the next patient in one click.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-bold text-center mb-6">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mx-auto mb-2">
              1
            </div>
            <h4 className="font-semibold mb-1">Report Symptoms</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Choose your symptoms, pain level, onset time, and attach any medical reports if needed.
            </p>
          </div>
          <div>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mx-auto mb-2">
              2
            </div>
            <h4 className="font-semibold mb-1">Get Ticket &amp; Score</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Receive an immediate priority score breakdown and a unique ticket code like TKT-A1B2C3D4.
            </p>
          </div>
          <div>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center mx-auto mb-2">
              3
            </div>
            <h4 className="font-semibold mb-1">Track Live Position</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              See your live queue position update automatically or look up any ticket from the public tracker.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
