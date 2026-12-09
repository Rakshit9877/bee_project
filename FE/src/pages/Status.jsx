import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/triage';

function Status() {
  const { user } = useAuth();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const lastStatusRef = useRef(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.get('/api/queue');
        const entries = res.data.entries
          .filter((item) => item.patientId === user.id)
          .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

        const latest = entries[0] || null;
        if (latest && lastStatusRef.current && lastStatusRef.current !== latest.status) {
          if (latest.status === 'served') {
            setNotice('You have been called. Please proceed to the desk.');
          }
        }
        if (latest) {
          lastStatusRef.current = latest.status;
        }
        setEntry(latest);
        setError('');
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load queue status.');
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, [user.id]);

  let scoreColor = 'var(--triage-routine)';
  if (entry && entry.triageScore >= 30) scoreColor = 'var(--triage-critical)';
  else if (entry && entry.triageScore >= 15) scoreColor = 'var(--triage-emergency)';

  return (
    <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '600px' }}>
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Live Queue Status</h1>
      </div>

      {notice && (
        <div className="info-banner mb-4" style={{ borderColor: 'rgba(56, 142, 60, 0.3)' }}>
          <span className="status-dot routine" style={{ marginTop: '6px' }} />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          className="card-panel no-hover text-center mb-4"
          style={{ color: 'var(--triage-critical)', fontWeight: 600 }}
        >
          {error}
        </div>
      )}

      <div className="card-panel no-hover text-center mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2
            style={{
              fontSize: '1.1rem',
              color: 'var(--text-muted)',
              margin: 0,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Your Position
          </h2>
          <div className="queue-pill" style={{ fontWeight: 700 }}>
            <span className="pulse-dot" />
            Live
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '40px 0', color: 'var(--text-muted)' }}>
            <div
              className="spin inline-block"
              style={{
                width: '40px',
                height: '40px',
                border: '3px solid var(--border-light)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%'
              }}
            />
            <p style={{ marginTop: '16px' }}>Loading your status...</p>
          </div>
        ) : !entry ? (
          <div style={{ padding: '40px 20px' }}>
            <div
              className="feature-icon purple mx-auto mb-4"
              style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
            >
              ?
            </div>
            <h3 className="text-2xl font-bold mb-2">No active check-in</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              You haven&apos;t checked in yet today.
            </p>
            <Link to="/checkin" className="btn btn-primary">
              Check In Now
            </Link>
          </div>
        ) : entry.status === 'served' ? (
          <div style={{ padding: '40px 20px' }}>
            <div
              className="feature-icon green mx-auto mb-4"
              style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
            >
              &#10003;
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--triage-routine)' }}>
              You&apos;ve been called
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              Please proceed to the front desk or examination room.
            </p>
            <Link to="/checkin" className="btn btn-secondary btn-sm">
              Start New Check-in
            </Link>
          </div>
        ) : (
          <>
            <div id="printable-ticket">
              <div className="mb-5">
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-subtle)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}
                >
                  Ticket
                </div>
                <Link to={`/lookup/${entry.ticket}`} className="ticket-number large">
                  {entry.ticket}
                </Link>
              </div>

              <div style={{ padding: '20px 0' }}>
                <div
                  style={{
                    fontSize: '4rem',
                    fontWeight: 800,
                    lineHeight: 1,
                    color: scoreColor,
                    marginBottom: '8px'
                  }}
                >
                  #{entry.queuePosition}
                </div>
                <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                  out of <strong>{entry.totalWaiting}</strong> patients waiting
                </div>
                <div
                  style={{
                    marginTop: '12px',
                    display: 'inline-block',
                    padding: '6px 12px',
                    background: 'rgba(94, 86, 231, 0.1)',
                    color: 'var(--primary)',
                    borderRadius: '20px',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  Est. Wait Time: ~{(entry.queuePosition || 1) * 10} mins
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div className="stat-card">
                  <div className="stat-value" style={{ color: scoreColor, fontSize: '1.3rem' }}>
                    {entry.triageScore.toFixed(1)}
                  </div>
                  <div className="stat-label">Score</div>
                </div>
                <div className="stat-card">
                  <span className="badge badge-semi">{entry.status}</span>
                  <div className="stat-label" style={{ marginTop: '6px' }}>
                    Status
                  </div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                    {formatRelativeTime(entry.registeredAt)}
                  </div>
                  <div className="stat-label" style={{ marginTop: '4px' }}>
                    Checked in
                  </div>
                </div>
              </div>

              {entry.additionalInfo && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '12px',
                    background: 'var(--bg-main)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    fontStyle: 'italic'
                  }}
                >
                  <strong>Additional Notes:</strong> &ldquo;{entry.additionalInfo}&rdquo;
                </div>
              )}

              {entry.attachment && entry.attachment.url && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px',
                    background: 'var(--bg-main)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem'
                  }}
                >
                  <a
                    href={`${API_BASE_URL}${entry.attachment.url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="badge badge-routine"
                    style={{ fontWeight: 600 }}
                  >
                    {entry.attachment.originalname || 'View Attached Medical Document'}
                  </a>
                </div>
              )}
            </div>

            <button
              onClick={() => window.print()}
              className="no-print btn btn-outline w-full mt-4"
            >
              Print Ticket
            </button>
          </>
        )}
      </div>

      <div className="info-banner no-print">
        <span className="info-dot" />
        <span>
          This page auto-refreshes every 3 seconds and syncs instantly when staff calls the next patient. You can also share your ticket number for anyone to check from the{' '}
          <Link to="/lookup" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Ticket Lookup
          </Link>{' '}
          page.
        </span>
      </div>
    </div>
  );
}

export default Status;
