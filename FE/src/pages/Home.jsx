import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div>
      <section style={{ padding: '60px 0' }}>
        <div className="page-container text-center" style={{ maxWidth: '800px' }}>
          <h1
            className="text-4xl sm:text-6xl font-extrabold mb-5"
            style={{ lineHeight: 1.1, letterSpacing: '-0.03em' }}
          >
            Smart Triage,
            <br />
            <span
              style={{
                display: 'inline-block',
                border: '2px solid var(--primary-light)',
                borderRadius: '50px',
                padding: '0 20px',
                color: 'var(--primary)',
                fontStyle: 'italic'
              }}
            >
              Zero
            </span>{' '}
            Waiting Chaos
          </h1>

          <p
            style={{
              fontSize: '1.15rem',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              margin: '0 auto 40px auto',
              maxWidth: '600px'
            }}
          >
            An educational check-in application with server-calculated priority scoring and persistent queue data.
          </p>

          <div className="flex gap-4 justify-center flex-wrap mb-10">
            {user ? (
              <Link
                to={user.role === 'staff' ? '/dashboard' : '/checkin'}
                className="btn btn-primary btn-lg"
              >
                Go to {user.role === 'staff' ? 'Dashboard' : 'Check-in'}
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-coral btn-lg">
                  Create Account
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="page-container" style={{ marginBottom: '60px' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-panel">
            <div className="feature-icon purple">W</div>
            <h3 className="text-xl font-bold mb-2">Weighted Scoring</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Sample symptom weights, self-reported severity, duration, and flags produce a priority triage score.
            </p>
          </div>
          <div className="card-panel">
            <div className="feature-icon coral">S</div>
            <h3 className="text-xl font-bold mb-2">Priority Queue</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              The API orders waiting entries by priority score, with first-come-first-served tie-breaking.
            </p>
          </div>
          <div className="card-panel">
            <div className="feature-icon green">L</div>
            <h3 className="text-xl font-bold mb-2">Live Dashboard</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              The staff view refreshes from the Express API every 3 seconds to stay up to date.
            </p>
          </div>
        </div>
      </section>

      <section className="page-container" style={{ marginBottom: '60px' }}>
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">How It Works</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '520px', margin: '0 auto' }}>
            From check-in to consultation in three simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-panel text-center">
            <div className="feature-icon amber mx-auto mb-4">1</div>
            <h3 className="text-lg font-bold mb-2">Report Symptoms</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Select what you are experiencing, rate the severity, and indicate any red flags.
            </p>
          </div>
          <div className="card-panel text-center">
            <div className="feature-icon purple mx-auto mb-4">2</div>
            <h3 className="text-lg font-bold mb-2">Get Your Score</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              The API calculates a priority score, saves your check-in, and returns a ticket number.
            </p>
          </div>
          <div className="card-panel text-center">
            <div className="feature-icon green mx-auto mb-4">3</div>
            <h3 className="text-lg font-bold mb-2">Track Your Position</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Watch your live queue position. Staff calls patients in priority order from their dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
