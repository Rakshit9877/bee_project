import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../api/axios';
import StatCard from '../components/StatCard';
import ScoreBadge from '../components/ScoreBadge';
import {
  DURATION_LABELS,
  formatRelativeTime,
  symptomLabel,
  vitalLabel
} from '../utils/triage';

function Dashboard() {
  const [entries, setEntries] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [queueRes, analyticsRes] = await Promise.all([
        api.get('/api/queue'),
        api.get('/api/analytics')
      ]);
      setEntries(queueRes.data.entries || []);
      setAnalytics(analyticsRes.data || null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleCallNext = async () => {
    setActionMsg('');
    setError('');
    try {
      const res = await api.post('/api/queue/call-next');
      const next = res.data.entry;
      setActionMsg(`Called ${next.patientName} (${next.ticket}) — they have been notified.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'No patients waiting in the queue.');
    }
  };

  const handleOverride = async (entryId) => {
    if (
      !window.confirm(
        'Are you sure you want to mark this patient as CRITICAL? This will push them to the front of the queue.'
      )
    ) {
      return;
    }
    setActionMsg('');
    setError('');
    try {
      await api.patch(`/api/queue/${encodeURIComponent(entryId)}/priority`);
      setActionMsg('Patient marked as critical. Queue reordered.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update priority.');
    }
  };

  const waiting = entries.filter((p) => p.status === 'waiting');
  const served = entries.filter((p) => p.status === 'served');
  const criticalCount = waiting.filter((p) => p.triageScore >= 30).length;
  const avgScore =
    analytics?.summary?.avgTriageScore ??
    (waiting.length > 0
      ? (waiting.reduce((sum, p) => sum + p.triageScore, 0) / waiting.length).toFixed(1)
      : '0.0');

  return (
    <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <div className="flex justify-between items-end flex-wrap gap-5 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold" style={{ margin: 0 }}>
            Live Triage Queue
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Powered by MongoDB Atlas &amp; Weighted Scoring Engine
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="queue-pill">
            <span className="pulse-dot" />
            Auto-refreshing
          </div>
          <button onClick={handleCallNext} className="btn btn-coral">
            Call Next Patient
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="info-banner mb-5">
          <span className="info-dot" />
          <span>{actionMsg}</span>
        </div>
      )}

      {error && (
        <div className="warning-banner mb-5">
          <span className="warning-dot" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Waiting Patients"
          value={analytics?.summary?.waiting ?? waiting.length}
          color="var(--primary)"
          align="left"
        />
        <StatCard
          label="Total Served"
          value={analytics?.summary?.served ?? served.length}
          color="var(--triage-routine)"
          align="left"
        />
        <StatCard
          label="Critical Cases"
          value={analytics?.urgencyBreakdown?.critical ?? criticalCount}
          color="var(--triage-critical)"
          align="left"
        />
        <StatCard
          label="Avg Triage Score"
          value={avgScore}
          color="var(--text-dark)"
          align="left"
        />
      </div>

      {analytics?.topSymptoms && analytics.topSymptoms.length > 0 && (
        <div className="info-banner mb-6 items-center flex-wrap">
          <span className="info-dot" style={{ marginTop: 0 }} />
          <strong style={{ color: 'var(--text-dark)' }}>Top Symptoms:</strong>
          {analytics.topSymptoms.map((item) => (
            <span key={item.symptom} className="badge badge-info">
              {symptomLabel(item.symptom)} ({item.count})
            </span>
          ))}
        </div>
      )}

      <div className="card-panel no-hover mb-10" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="text-center" style={{ padding: '50px 20px', color: 'var(--text-muted)' }}>
            Loading queue...
          </div>
        ) : waiting.length === 0 ? (
          <div className="text-center" style={{ padding: '60px 20px' }}>
            <div
              className="feature-icon purple mx-auto mb-4"
              style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
            >
              Q
            </div>
            <h3 className="text-2xl font-bold mb-2">Queue is empty</h3>
            <p style={{ color: 'var(--text-muted)' }}>No patients are currently waiting.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="mq-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ticket</th>
                  <th>Patient</th>
                  <th>Priority Score</th>
                  <th>Onset</th>
                  <th>Symptoms &amp; Flags</th>
                  <th>Registered</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {waiting.map((p, idx) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-muted)' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <Link to={`/lookup/${p.ticket}`} className="ticket-number">
                        {p.ticket}
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{p.patientName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>
                        @{p.username}
                      </div>
                    </td>
                    <td>
                      <ScoreBadge score={p.triageScore} />
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {DURATION_LABELS[p.duration] || p.duration}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {p.symptoms.map((s) => symptomLabel(s)).join(', ')}
                      </div>
                      {p.vitalFlags && p.vitalFlags.length > 0 && (
                        <div
                          style={{
                            marginTop: '4px',
                            color: 'var(--triage-critical)',
                            fontWeight: 600,
                            fontSize: '0.8rem'
                          }}
                        >
                          {p.vitalFlags.map((v) => vitalLabel(v)).join(', ')}
                        </div>
                      )}
                      {p.additionalInfo && (
                        <div
                          style={{
                            marginTop: '4px',
                            fontSize: '0.8rem',
                            color: 'var(--text-subtle)',
                            fontStyle: 'italic'
                          }}
                        >
                          &ldquo;{p.additionalInfo}&rdquo;
                        </div>
                      )}
                      {p.attachment && p.attachment.url && (
                        <div style={{ marginTop: '6px' }}>
                          <a
                            href={`${API_BASE_URL}${p.attachment.url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="badge badge-info"
                            style={{ fontSize: '0.75rem' }}
                          >
                            {p.attachment.originalname || 'View Medical File'}
                          </a>
                        </div>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-subtle)', fontSize: '0.82rem' }}>
                      {formatRelativeTime(p.registeredAt)}
                    </td>
                    <td>
                      <div className="flex flex-col gap-2">
                        <span className="badge badge-semi self-start">Waiting</span>
                        <button
                          onClick={() => handleOverride(p.id)}
                          className="btn btn-outline btn-sm"
                          style={{
                            fontSize: '0.7rem',
                            padding: '4px 10px',
                            borderColor: 'var(--triage-critical)',
                            color: 'var(--triage-critical)'
                          }}
                        >
                          Mark Critical
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {served.length > 0 && (
        <div>
          <h2
            style={{
              fontSize: '1.1rem',
              color: 'var(--text-muted)',
              marginBottom: '16px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Served Today
          </h2>
          <div className="card-panel no-hover" style={{ padding: 0, overflow: 'hidden', opacity: 0.78 }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="mq-table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Patient</th>
                    <th>Score</th>
                    <th>Symptoms</th>
                    <th>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {served.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="ticket-number">{p.ticket}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                          {p.patientName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                          @{p.username}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-routine" style={{ opacity: 0.75 }}>
                          {p.triageScore.toFixed(1)}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {p.symptoms.map((s) => symptomLabel(s)).join(', ')}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                        {formatRelativeTime(p.registeredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
