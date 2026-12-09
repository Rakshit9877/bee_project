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
      <div className="page-container text-center" style={{ padding: '60px 24px', color: 'var(--text-muted)' }}>
        Loading your check-in state...
      </div>
    );
  }

  if (confirmation) {
    const { entry, breakdown } = confirmation;
    let scoreColor = 'var(--triage-routine)';
    if (entry.triageScore >= 30) scoreColor = 'var(--triage-critical)';
    else if (entry.triageScore >= 15) scoreColor = 'var(--triage-emergency)';

    return (
      <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '600px' }}>
        <div className="text-center mb-8" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4,0,0.2,1) both' }}>
          <div
            className="feature-icon green mx-auto mb-4"
            style={{ width: '56px', height: '56px', fontSize: '1.5rem', borderRadius: '50%' }}
          >
            &#10003;
          </div>
          <h1 className="text-3xl font-bold mb-2">You&apos;re in the queue</h1>
          <p style={{ color: 'var(--text-muted)' }}>Your symptoms have been recorded and prioritised.</p>
        </div>

        <div className="card-panel no-hover text-center mb-6">
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-subtle)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '4px'
            }}
          >
            Your Ticket
          </div>
          <Link
            to={`/lookup/${entry.ticket}`}
            className="ticket-number large block mb-6"
            style={{ fontSize: '2rem' }}
          >
            {entry.ticket}
          </Link>

          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-subtle)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '4px'
            }}
          >
            Priority Score
          </div>
          <div
            style={{
              fontSize: '4rem',
              fontWeight: 800,
              fontFamily: 'var(--font-heading)',
              lineHeight: 1,
              marginBottom: '24px',
              color: scoreColor
            }}
          >
            {entry.triageScore.toFixed(1)}
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left"
            style={{
              background: 'var(--bg-main)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)'
            }}
          >
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-muted)' }}>Base weight</span>
              <strong>{breakdown.baseScore}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-muted)' }}>Severity mult.</span>
              <strong>x{breakdown.severityFactor}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-muted)' }}>Onset bonus</span>
              <strong>+{breakdown.durationBonus}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-muted)' }}>Text analysis</span>
              <strong style={{ color: 'var(--triage-emergency)' }}>+{breakdown.textBonus}</strong>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--text-muted)' }}>Red flags</span>
              <strong style={{ color: 'var(--triage-critical)' }}>+{breakdown.vitalFlagBonus}</strong>
            </div>
          </div>
        </div>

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
            Queue Position
          </div>
          <div
            style={{
              fontSize: '3rem',
              fontWeight: 800,
              color: 'var(--text-dark)',
              lineHeight: 1,
              marginBottom: '8px'
            }}
          >
            #{entry.queuePosition}
          </div>
          <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            out of {entry.totalWaiting} waiting
          </div>

          <Link to="/status" className="btn btn-primary w-full">
            Track Live Status
          </Link>
        </div>

        <div className="info-banner mt-6">
          <span className="info-dot" />
          <span>
            Share your ticket number <strong>{entry.ticket}</strong> with anyone who wants to check your position from the{' '}
            <Link to={`/lookup/${entry.ticket}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>
              Ticket Lookup
            </Link>{' '}
            page.
          </span>
        </div>
      </div>
    );
  }

  if (existingEntry && !editingId) {
    return (
      <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '700px' }}>
        <div className="mb-6">
          <span className="badge badge-info mb-3">Active Request</span>
          <h1 className="text-3xl font-bold mb-2">You already have a request in the queue</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Only one active request is allowed at a time. You can edit your symptoms below or wait until staff calls you.
          </p>
        </div>

        <div className="card-panel no-hover mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-subtle)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                Ticket Number
              </div>
              <Link to={`/lookup/${existingEntry.ticket}`} className="ticket-number large">
                {existingEntry.ticket}
              </Link>
            </div>
            <div className="text-right">
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-subtle)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                Priority Score
              </div>
              <div
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading)'
                }}
              >
                {existingEntry.triageScore.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="flex gap-3 flex-wrap">
            {existingEntry.symptoms.map((s) => (
              <span key={s} className="badge badge-info">
                {symptomLabel(s)}
              </span>
            ))}
            {(existingEntry.vitalFlags || []).map((v) => (
              <span key={v} className="badge badge-emergency">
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
                className="badge badge-routine"
                style={{ fontWeight: 600 }}
              >
                {existingEntry.attachment.originalname || 'View Attached Medical Record'}
              </a>
            </div>
          )}
        </div>

        <div className="warning-banner mb-6">
          <span className="warning-dot" />
          <span>
            <strong>Fair use policy:</strong> Editing your request recalculates your priority. Adding unrelated symptoms to move ahead in the queue is unfair to other patients and undermines the system.
          </span>
        </div>

        {error && (
          <div style={{ marginBottom: '15px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--triage-critical)' }}>
            {error}
          </div>
        )}

        <div className="flex gap-3 flex-wrap">
          <button onClick={startEditing} className="btn btn-outline">
            Edit My Request
          </button>
          <button onClick={handleCancelRequest} className="btn btn-secondary">
            Cancel Check-in
          </button>
          <Link to="/status" className="btn btn-primary">
            Track My Position
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '820px' }}>
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          {editingId ? 'Edit Your Request' : 'Symptom Check-in'}
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {editingId
            ? 'Update your symptoms. Your priority score will be recalculated.'
            : 'Select everything that applies. Be thorough — it determines your priority.'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card-panel no-hover mb-6">
          <h2 className="text-xl font-bold mb-1">1. What are you experiencing?</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Select all applicable symptoms.
          </p>

          <div className="checkbox-grid">
            {SYMPTOM_OPTIONS.map((item) => {
              const checked = symptoms.includes(item.value);
              let dotColor = 'var(--triage-routine)';
              if (item.level === 'high') dotColor = 'var(--triage-critical)';
              else if (item.level === 'medium') dotColor = 'var(--triage-emergency)';

              return (
                <label key={item.value} className={`check-card ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSymptom(item.value)}
                  />
                  <span className="symptom-indicator" style={{ background: dotColor }} />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="card-panel no-hover mb-6">
          <h2 className="text-xl font-bold mb-4">2. How severe, and for how long?</h2>

          <div className="form-group">
            <div className="flex justify-between mb-2.5">
              <label className="form-label" style={{ margin: 0 }} htmlFor="severity">
                Overall Pain / Severity
              </label>
              <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{severity}/10</span>
            </div>
            <input
              id="severity"
              type="range"
              min="1"
              max="10"
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
            />
            <div
              className="flex justify-between mt-2"
              style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
            >
              <span>1 — Barely noticeable</span>
              <span>10 — Unbearable</span>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '24px' }}>
            <label className="form-label" htmlFor="duration">
              Onset / Duration
            </label>
            <select
              id="duration"
              className="form-select"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option value="lt1h">Just started — under 1 hour ago</option>
              <option value="1to6h">Recent — 1 to 6 hours ago</option>
              <option value="6to24h">Ongoing — 6 to 24 hours ago</option>
              <option value="gt24h">Long-standing — over 24 hours ago</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0, marginTop: '24px' }}>
            <label className="form-label" htmlFor="notes">
              Additional Notes (Optional)
            </label>
            <textarea
              id="notes"
              className="form-input"
              rows={2}
              maxLength={1000}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Any other details? Keywords like 'pain' or 'emergency' may slightly impact priority."
            />
          </div>
        </div>

        <div className="card-panel no-hover mb-6" style={{ padding: '24px' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="status-dot critical" />
            <h2 className="text-xl font-bold" style={{ margin: 0, color: 'var(--triage-critical)' }}>
              3. Urgent Red Flags
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Check any that apply right now. Each adds +15 points to your priority score.
          </p>

          <div className="checkbox-grid">
            {VITAL_FLAG_OPTIONS.map((item) => {
              const checked = vitalFlags.includes(item.value);
              return (
                <label
                  key={item.value}
                  className={`check-card ${checked ? 'checked' : ''}`}
                  style={{ borderColor: 'rgba(229, 57, 53, 0.3)' }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleVitalFlag(item.value)}
                  />
                  <span className="symptom-indicator" style={{ background: 'var(--triage-critical)' }} />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="card-panel no-hover mb-6" style={{ padding: '24px' }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="status-dot routine" />
            <h2 className="text-xl font-bold" style={{ margin: 0 }}>
              4. Medical Attachment (Optional)
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Upload prescription, lab report, or doctor&apos;s note (PDF, PNG, JPG, max 5MB). Handled on backend via Multer.
          </p>
          <input
            type="file"
            className="form-input"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </div>

        {error && (
          <div
            style={{
              marginBottom: '15px',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--triage-critical)'
            }}
          >
            {error}
          </div>
        )}

        <div className="flex gap-3">
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="btn btn-outline"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-coral btn-lg flex-1"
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
