import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  SYMPTOM_OPTIONS,
  VITAL_FLAG_OPTIONS,
  explainScore,
  symptomLabel,
  vitalLabel
} from '../utils/triage';

function Checkin() {
  const { user } = useAuth();

  const [symptoms, setSymptoms] = useState([]);
  const [severity, setSeverity] = useState(5);
  const [duration, setDuration] = useState('lt1h');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [vitalFlags, setVitalFlags] = useState([]);
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [existingEntry, setExistingEntry] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    const fetchActive = async () => {
      try {
        const res = await api.get('/api/queue');
        const active = res.data.entries.find(
          (entry) => entry.patientId === user.id && entry.status === 'waiting'
        );
        setExistingEntry(active || null);
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load queue status.');
      } finally {
        setLoading(false);
      }
    };
    fetchActive();
  }, [user.id]);

  const toggleSymptom = (val) => {
    setSymptoms((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const toggleVitalFlag = (val) => {
    setVitalFlags((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const startEditing = () => {
    if (!existingEntry) return;
    setEditingId(existingEntry.id);
    setSymptoms(existingEntry.symptoms || []);
    setSeverity(existingEntry.severity || 5);
    setDuration(existingEntry.duration || 'lt1h');
    setAdditionalInfo(existingEntry.additionalInfo || '');
    setVitalFlags(existingEntry.vitalFlags || []);
    setError('');
  };

  const handleCancelRequest = async () => {
    if (!existingEntry) return;
    if (!window.confirm('Cancel your active check-in? This cannot be undone.')) return;
    setError('');
    try {
      await api.delete(`/api/queue/${encodeURIComponent(existingEntry.id)}`);
      setExistingEntry(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not cancel request.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (symptoms.length === 0) {
      setError('Please select at least one symptom before submitting.');
      return;
    }

    const formValues = {
      symptoms,
      severity: Number(severity),
      duration,
      additionalInfo: additionalInfo.trim(),
      vitalFlags
    };

    const breakdown = explainScore(formValues);

    let payload;
    if (file) {
      const fd = new FormData();
      fd.append('symptoms', JSON.stringify(symptoms));
      fd.append('severity', String(severity));
      fd.append('duration', duration);
      fd.append('additionalInfo', additionalInfo.trim());
      fd.append('vitalFlags', JSON.stringify(vitalFlags));
      fd.append('attachment', file);
      payload = fd;
    } else {
      payload = formValues;
    }

    setSubmitting(true);
    try {
      const res = editingId
        ? await api.put(`/api/queue/${encodeURIComponent(editingId)}`, payload)
        : await api.post('/api/queue', payload);

      setConfirmation({
        entry: res.data.entry,
        breakdown
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-500">
        Loading your check-in state...
      </div>
    );
  }

  if (confirmation) {
    const { entry, breakdown } = confirmation;
    let scoreColor = 'text-green-600';
    if (entry.triageScore >= 30) scoreColor = 'text-red-600';
    else if (entry.triageScore >= 15) scoreColor = 'text-orange-600';

    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 font-bold text-xl flex items-center justify-center mx-auto mb-3">
            &#10003;
          </div>
          <h1 className="text-2xl font-bold">You are in the queue</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Your symptoms have been recorded and prioritized.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center mb-4">
          <div className="text-xs uppercase text-gray-500">Your Ticket</div>
          <Link
            to={`/lookup/${entry.ticket}`}
            className="text-2xl font-mono font-bold text-blue-600 hover:underline block mb-4"
          >
            {entry.ticket}
          </Link>

          <div className="text-xs uppercase text-gray-500">Priority Score</div>
          <div className={`text-5xl font-extrabold mb-5 ${scoreColor}`}>
            {entry.triageScore.toFixed(1)}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm bg-gray-50 dark:bg-gray-700 p-4 rounded border border-gray-200 dark:border-gray-600 text-left">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Base weight</span>
              <strong>{breakdown.baseScore}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Severity mult.</span>
              <strong>x{breakdown.severityFactor}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Onset bonus</span>
              <strong>+{breakdown.durationBonus}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Text analysis</span>
              <strong>+{breakdown.textBonus}</strong>
            </div>
            <div className="flex justify-between col-span-2">
              <span className="text-gray-600 dark:text-gray-300">Vital red flags</span>
              <strong className="text-red-600">+{breakdown.vitalFlagBonus}</strong>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
          <div className="text-xs uppercase text-gray-500">Queue Position</div>
          <div className="text-4xl font-bold my-1">#{entry.queuePosition}</div>
          <div className="text-sm text-gray-500 mb-5">
            out of {entry.totalWaiting} waiting
          </div>

          <Link
            to="/status"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded text-sm"
          >
            Track Live Status
          </Link>
        </div>
      </div>
    );
  }

  if (existingEntry && !editingId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-5">
          <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded mb-2">
            Active Request
          </span>
          <h1 className="text-2xl font-bold">You already have a request in the queue</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Only one active request is allowed at a time. You can edit your symptoms or wait until staff calls you.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="text-xs uppercase text-gray-500">Ticket Number</div>
              <Link
                to={`/lookup/${existingEntry.ticket}`}
                className="text-xl font-mono font-bold text-blue-600 hover:underline"
              >
                {existingEntry.ticket}
              </Link>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase text-gray-500">Priority Score</div>
              <div className="text-2xl font-bold">{existingEntry.triageScore.toFixed(1)}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {existingEntry.symptoms.map((s) => (
              <span
                key={s}
                className="bg-blue-50 text-blue-800 border border-blue-200 text-xs px-2.5 py-1 rounded"
              >
                {symptomLabel(s)}
              </span>
            ))}
            {(existingEntry.vitalFlags || []).map((v) => (
              <span
                key={v}
                className="bg-red-50 text-red-800 border border-red-200 text-xs px-2.5 py-1 rounded"
              >
                {vitalLabel(v)}
              </span>
            ))}
          </div>

          {existingEntry.attachment && existingEntry.attachment.url && (
            <div className="mt-3">
              <a
                href={`${API_BASE_URL}${existingEntry.attachment.url}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 underline"
              >
                View Attachment: {existingEntry.attachment.originalname || 'Medical File'}
              </a>
            </div>
          )}
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-300 text-xs p-3 rounded mb-4">
          <strong>Fair use policy:</strong> Editing your request recalculates your priority score.
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={startEditing}
            className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 px-4 py-2 rounded text-sm font-medium"
          >
            Edit My Request
          </button>
          <button
            onClick={handleCancelRequest}
            className="border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded text-sm font-medium"
          >
            Cancel Check-in
          </button>
          <Link
            to="/status"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
          >
            Track My Position
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">
          {editingId ? 'Edit Your Request' : 'Symptom Check-in'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {editingId
            ? 'Update your symptoms. Your priority score will be recalculated.'
            : 'Select all symptoms that apply to calculate your priority.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <h2 className="font-bold text-lg mb-1">1. What are you experiencing?</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Select all applicable symptoms.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {SYMPTOM_OPTIONS.map((item) => {
              const checked = symptoms.includes(item.value);
              let dotColor = 'bg-green-500';
              if (item.level === 'high') dotColor = 'bg-red-500';
              else if (item.level === 'medium') dotColor = 'bg-orange-500';

              return (
                <label
                  key={item.value}
                  className={`flex items-center gap-2 border rounded p-2.5 text-sm cursor-pointer ${
                    checked
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSymptom(item.value)}
                  />
                  <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 space-y-4">
          <h2 className="font-bold text-lg">2. How severe, and for how long?</h2>

          <div>
            <div className="flex justify-between text-sm font-medium mb-1">
              <label htmlFor="severity">Overall Pain / Severity</label>
              <span className="text-blue-600 font-bold">{severity}/10</span>
            </div>
            <input
              id="severity"
              type="range"
              min="1"
              max="10"
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 - Mild</span>
              <span>10 - Unbearable</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="duration">
              Onset / Duration
            </label>
            <select
              id="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm"
            >
              <option value="lt1h">Just started - under 1 hour ago</option>
              <option value="1to6h">Recent - 1 to 6 hours ago</option>
              <option value="6to24h">Ongoing - 6 to 24 hours ago</option>
              <option value="gt24h">Long-standing - over 24 hours ago</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="notes">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              rows={2}
              maxLength={1000}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Any other details about your condition..."
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <h2 className="font-bold text-lg text-red-600 mb-1">3. Urgent Red Flags</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Each checked flag adds +15 points to your priority score.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {VITAL_FLAG_OPTIONS.map((item) => {
              const checked = vitalFlags.includes(item.value);
              return (
                <label
                  key={item.value}
                  className={`flex items-center gap-2 border rounded p-2.5 text-sm cursor-pointer ${
                    checked
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                      : 'border-red-200 dark:border-red-900/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleVitalFlag(item.value)}
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5">
          <h2 className="font-bold text-lg mb-1">4. Medical Attachment (Optional)</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            Upload a prescription or medical report (PDF, PNG, JPG, max 5MB).
          </p>
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files[0] || null)}
            className="block w-full text-sm text-gray-600 dark:text-gray-300"
          />
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-3 py-2 rounded">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="border border-gray-300 dark:border-gray-600 px-4 py-2.5 rounded text-sm font-medium"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded text-sm"
          >
            {submitting
              ? 'Processing...'
              : editingId
              ? 'Update Request'
              : 'Calculate Priority and Check In'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Checkin;
