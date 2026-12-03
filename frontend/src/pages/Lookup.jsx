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

  let scoreColor = 'text-green-600';
  if (entry && entry.triageScore >= 30) scoreColor = 'text-red-600';
  else if (entry && entry.triageScore >= 15) scoreColor = 'text-orange-600';

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-1">Track a Ticket</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Enter your ticket number to check queue position without signing in.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="ticket-input">
              Ticket Number
            </label>
            <input
              id="ticket-input"
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value.toUpperCase())}
              placeholder="e.g. TKT-1A2B3C4D"
              maxLength={20}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-center font-mono font-bold tracking-wider uppercase"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded text-sm font-medium"
          >
            {loading ? 'Searching...' : 'Look Up'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded mb-4 text-center">
          {error}
        </div>
      )}

      {!loading && searchedTicket && !error && (
        entry === null ? (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
            <h3 className="text-lg font-bold mb-1">Ticket Not Found</h3>
            <p className="text-sm text-gray-500">
              No entry matches <strong>{searchedTicket}</strong>. Check the code and try again.
            </p>
          </div>
        ) : entry.status === 'served' ? (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 font-bold flex items-center justify-center mx-auto mb-2">
              &#10003;
            </div>
            <h3 className="text-lg font-bold mb-1">Already Called</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Ticket <strong className="font-mono">{entry.ticket}</strong> for{' '}
              <strong>{entry.patientName}</strong> has already been called.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
            <div className="text-xs uppercase text-gray-500">Ticket</div>
            <div className="text-xl font-mono font-bold text-blue-600 mb-4">{entry.ticket}</div>

            <div className="text-xs uppercase text-gray-500">Queue Position</div>
            <div className={`text-5xl font-extrabold my-1 ${scoreColor}`}>
              #{entry.queuePosition}
            </div>
            <div className="text-sm text-gray-500 mb-5">
              out of <strong>{entry.totalWaiting}</strong> patients waiting
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600">
                <div className={`text-lg font-bold ${scoreColor}`}>
                  {entry.triageScore.toFixed(1)}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-300">Priority Score</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded border border-gray-200 dark:border-gray-600">
                <div className="font-bold text-sm">{entry.patientName}</div>
                <div className="text-xs text-gray-500 dark:text-gray-300">Patient</div>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default Lookup;
