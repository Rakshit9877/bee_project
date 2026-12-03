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
            setNotice('You have been called! Please proceed to the desk.');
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

  let scoreColor = 'text-green-600';
  if (entry && entry.triageScore >= 30) scoreColor = 'text-red-600';
  else if (entry && entry.triageScore >= 15) scoreColor = 'text-orange-600';

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold">Live Queue Status</h1>
        <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium">
          Auto-refreshing
        </span>
      </div>

      {notice && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-3 rounded mb-4">
          {notice}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center mb-4">
        {loading ? (
          <p className="py-8 text-gray-500 text-sm">Loading your status...</p>
        ) : !entry ? (
          <div className="py-6">
            <h3 className="text-lg font-bold mb-1">No active check-in</h3>
            <p className="text-sm text-gray-500 mb-4">You have not checked in yet today.</p>
            <Link
              to="/checkin"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded text-sm font-medium"
            >
              Check In Now
            </Link>
          </div>
        ) : entry.status === 'served' ? (
          <div className="py-6">
            <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 font-bold text-xl flex items-center justify-center mx-auto mb-3">
              &#10003;
            </div>
            <h2 className="text-xl font-bold text-green-600 mb-1">You have been called</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Please proceed to the front desk or examination room.
            </p>
            <Link
              to="/checkin"
              className="inline-block border border-gray-300 dark:border-gray-600 px-4 py-2 rounded text-sm font-medium"
            >
              Start New Check-in
            </Link>
          </div>
        ) : (
          <div>
            <div className="text-xs uppercase text-gray-500">Ticket</div>
            <Link
              to={`/lookup/${entry.ticket}`}
              className="text-xl font-mono font-bold text-blue-600 hover:underline block mb-4"
            >
              {entry.ticket}
            </Link>

            <div className={`text-6xl font-extrabold mb-1 ${scoreColor}`}>
              #{entry.queuePosition}
            </div>
            <div className="text-sm text-gray-500 mb-3">
              out of <strong>{entry.totalWaiting}</strong> patients waiting
            </div>

            <div className="inline-block bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-6">
              Est. Wait Time: ~{(entry.queuePosition || 1) * 10} mins
            </div>

            <div className="grid grid-cols-3 gap-3 text-center mb-4">
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600">
                <div className={`text-lg font-bold ${scoreColor}`}>
                  {entry.triageScore.toFixed(1)}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-300">Score</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600">
                <div className="text-sm font-bold capitalize">{entry.status}</div>
                <div className="text-xs text-gray-500 dark:text-gray-300">Status</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600">
                <div className="text-sm font-bold">{formatRelativeTime(entry.registeredAt)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-300">Checked in</div>
              </div>
            </div>

            {entry.additionalInfo && (
              <div className="text-left text-xs bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600 mb-3">
                <strong>Notes:</strong> &ldquo;{entry.additionalInfo}&rdquo;
              </div>
            )}

            {entry.attachment && entry.attachment.url && (
              <div className="text-left text-xs bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600 mb-4">
                <a
                  href={`${API_BASE_URL}${entry.attachment.url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline font-medium"
                >
                  Attached Document: {entry.attachment.originalname || 'Medical File'}
                </a>
              </div>
            )}

            <button
              onClick={() => window.print()}
              className="no-print w-full border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 py-2 rounded text-sm font-medium"
            >
              Print Ticket
            </button>
          </div>
        )}
      </div>

      <div className="no-print bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-300 p-3 rounded">
        This page refreshes every 3 seconds automatically. Share your ticket number to check status on the{' '}
        <Link to="/lookup" className="underline font-semibold">
          Ticket Lookup
        </Link>{' '}
        page.
      </div>
    </div>
  );
}

export default Status;
