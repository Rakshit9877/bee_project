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
      setActionMsg(`Called ${next.patientName} (${next.ticket}) - status updated to served.`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'No patients waiting in the queue.');
    }
  };

  const handleOverride = async (entryId) => {
    if (!window.confirm('Mark this patient as CRITICAL? Their score will be set to 100.')) {
      return;
    }
    setActionMsg('');
    setError('');
    try {
      await api.patch(`/api/queue/${encodeURIComponent(entryId)}/priority`);
      setActionMsg('Patient marked as critical. Queue updated.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update priority.');
    }
  };

  const waiting = entries.filter((p) => p.status === 'waiting');
  const served = entries.filter((p) => p.status === 'served');
  const criticalCount = waiting.filter((p) => p.triageScore >= 30).length;
  const avgScore = analytics?.summary?.avgTriageScore ?? (
    waiting.length > 0
      ? (waiting.reduce((sum, p) => sum + p.triageScore, 0) / waiting.length).toFixed(1)
      : '0.0'
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Staff Triage Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Live hospital queue sorted by priority score and arrival time
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium">
            Auto-refreshing
          </span>
          <button
            onClick={handleCallNext}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
          >
            Call Next Patient
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300 text-sm px-4 py-2.5 rounded mb-4">
          {actionMsg}
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-4 py-2.5 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Waiting Patients"
          value={analytics?.summary?.waiting ?? waiting.length}
          colorClass="text-blue-600"
        />
        <StatCard
          label="Total Served"
          value={analytics?.summary?.served ?? served.length}
          colorClass="text-green-600"
        />
        <StatCard
          label="Critical Cases"
          value={analytics?.urgencyBreakdown?.critical ?? criticalCount}
          colorClass="text-red-600"
        />
        <StatCard
          label="Avg Triage Score"
          value={avgScore}
        />
      </div>

      {analytics?.topSymptoms && analytics.topSymptoms.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-gray-600 dark:text-gray-300 mr-1">
            Top Reported Symptoms:
          </span>
          {analytics.topSymptoms.map((item) => (
            <span
              key={item.symptom}
              className="bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded border border-gray-200 dark:border-gray-600"
            >
              {symptomLabel(item.symptom)} ({item.count})
            </span>
          ))}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-8">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Loading queue...</div>
        ) : waiting.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-lg font-bold mb-1">Waiting queue is empty</h3>
            <p className="text-sm text-gray-500">No patients are currently waiting.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-xs uppercase text-gray-500 dark:text-gray-300">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Ticket</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Onset</th>
                  <th className="p-3">Symptoms &amp; Notes</th>
                  <th className="p-3">Registered</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {waiting.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
                    <td className="p-3 font-bold text-gray-500">{idx + 1}</td>
                    <td className="p-3">
                      <Link
                        to={`/lookup/${p.ticket}`}
                        className="font-mono font-semibold text-blue-600 hover:underline"
                      >
                        {p.ticket}
                      </Link>
                    </td>
                    <td className="p-3">
                      <div className="font-semibold">{p.patientName}</div>
                      <div className="text-xs text-gray-500">@{p.username}</div>
                    </td>
                    <td className="p-3">
                      <ScoreBadge score={p.triageScore} />
                    </td>
                    <td className="p-3 text-gray-600 dark:text-gray-300">
                      {DURATION_LABELS[p.duration] || p.duration}
                    </td>
                    <td className="p-3">
                      <div className="text-xs text-gray-700 dark:text-gray-300">
                        {p.symptoms.map((s) => symptomLabel(s)).join(', ')}
                      </div>
                      {p.vitalFlags && p.vitalFlags.length > 0 && (
                        <div className="text-xs text-red-600 font-semibold mt-1">
                          Flags: {p.vitalFlags.map((v) => vitalLabel(v)).join(', ')}
                        </div>
                      )}
                      {p.additionalInfo && (
                        <div className="text-xs text-gray-500 italic mt-1">
                          &ldquo;{p.additionalInfo}&rdquo;
                        </div>
                      )}
                      {p.attachment && p.attachment.url && (
                        <div className="mt-1">
                          <a
                            href={`${API_BASE_URL}${p.attachment.url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-blue-600 underline"
                          >
                            File: {p.attachment.originalname || 'Medical Attachment'}
                          </a>
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-xs text-gray-500">
                      {formatRelativeTime(p.registeredAt)}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleOverride(p.id)}
                        className="border border-red-400 text-red-600 hover:bg-red-50 px-2.5 py-1 rounded text-xs font-medium"
                      >
                        Mark Critical
                      </button>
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
          <h2 className="text-sm uppercase font-semibold text-gray-500 mb-3">
            Served History ({served.length})
          </h2>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden opacity-85">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-xs uppercase text-gray-500 dark:text-gray-300">
                  <tr>
                    <th className="p-3">Ticket</th>
                    <th className="p-3">Patient</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Symptoms</th>
                    <th className="p-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {served.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-mono text-xs">{p.ticket}</td>
                      <td className="p-3">
                        <div className="font-medium">{p.patientName}</div>
                        <div className="text-xs text-gray-500">@{p.username}</div>
                      </td>
                      <td className="p-3 text-xs">{p.triageScore.toFixed(1)}</td>
                      <td className="p-3 text-xs text-gray-600 dark:text-gray-400">
                        {p.symptoms.map((s) => symptomLabel(s)).join(', ')}
                      </td>
                      <td className="p-3 text-xs text-gray-500">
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
