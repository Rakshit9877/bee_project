import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

function Lookup() {
  const { ticket: ticketParam } = useParams();
  const navigate = useNavigate();

  const [ticketInput, setTicketInput] = useState(ticketParam ? ticketParam.toUpperCase() : '');
  const [entry, setEntry] = useState(null);
  const [searchedTicket, setSearchedTicket] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTicket = useCallback(async (ticketValue) => {
    const clean = (ticketValue || '').trim().toUpperCase();
    if (!clean) return;

    setLoading(true);
    setError('');
    setSearchedTicket(clean);

    try {
      const res = await api.get(`/api/queue/ticket/${encodeURIComponent(clean)}`);
      setEntry(res.data.entry);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setEntry(null);
      } else {
        setEntry(null);
        setError(err.response?.data?.error || 'Could not look up ticket.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ticketParam) {
      const upper = ticketParam.toUpperCase();
      setTicketInput(upper);
      fetchTicket(upper);
    }
  }, [ticketParam, fetchTicket]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = ticketInput.trim().toUpperCase();
    if (!clean) return;
    if (clean === ticketParam?.toUpperCase()) {
      fetchTicket(clean);
    } else {
      navigate(`/lookup/${encodeURIComponent(clean)}`);
    }
  };

  let scoreColor = 'var(--triage-routine)';
  if (entry && entry.triageScore >= 30) scoreColor = 'var(--triage-critical)';
  else if (entry && entry.triageScore >= 15) scoreColor = 'var(--triage-emergency)';

  return (
    <div className="auth-wrapper">
      <div style={{ width: '100%', maxWidth: '500px' }}>
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Track a Ticket</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Enter your ticket number to check your queue position without signing in.
          </p>
        </div>

        <div className="card-panel no-hover mb-6">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="ticket-input">
                Ticket Number
              </label>
              <input
                id="ticket-input"
                type="text"
                className="form-input"
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value.toUpperCase())}
                placeholder="e.g. TKT-1A2B3C4D"
                maxLength={20}
                style={{
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  textAlign: 'center'
                }}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Looking up...' : 'Look Up'}
            </button>
          </form>
        </div>

        {error && (
          <div
            className="card-panel no-hover text-center mb-4"
            style={{ color: 'var(--triage-critical)', fontWeight: 600 }}
          >
            {error}
          </div>
        )}

        {!loading && searchedTicket && !error && (
          entry === null ? (
            <div className="card-panel no-hover text-center">
              <div
                className="feature-icon coral mx-auto mb-4"
                style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
              >
                X
              </div>
              <h3 className="text-xl font-bold mb-2">Ticket Not Found</h3>
              <p style={{ color: 'var(--text-muted)' }}>
                No entry matches <strong>{searchedTicket}</strong>. Please check the number and try again.
              </p>
            </div>
          ) : entry.status === 'served' ? (
            <div className="card-panel no-hover text-center">
              <div
                className="feature-icon green mx-auto mb-4"
                style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
              >
                &#10003;
              </div>
              <h3 className="text-xl font-bold mb-2">Already Called</h3>
              <p style={{ color: 'var(--text-muted)' }}>
                Ticket <strong className="ticket-number">{entry.ticket}</strong> for{' '}
                <strong>{entry.patientName}</strong> has already been called. The patient should proceed to the desk.
              </p>
            </div>
          ) : (
            <div>
              <div className="card-panel no-hover text-center">
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-subtle)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '4px'
                  }}
                >
                  Ticket
                </div>
                <div className="ticket-number large mb-5">{entry.ticket}</div>

                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-subtle)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}
                >
                  Queue Position
                </div>
                <div
                  style={{
                    fontSize: '3.5rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading)',
                    color: scoreColor,
                    lineHeight: 1,
                    marginBottom: '8px'
                  }}
                >
                  #{entry.queuePosition}
                </div>
                <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
                  out of <strong>{entry.totalWaiting}</strong> patients waiting
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: scoreColor, fontSize: '1.3rem' }}>
                      {entry.triageScore.toFixed(1)}
                    </div>
                    <div className="stat-label">Priority Score</div>
                  </div>
                  <div className="stat-card">
                    <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>
                      {entry.patientName}
                    </div>
                    <div className="stat-label">Patient</div>
                  </div>
                </div>
              </div>

              <div className="info-banner mt-4">
                <span className="info-dot" />
                <span>This is a one-time lookup. Refresh or submit again to get the latest position.</span>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Lookup;
