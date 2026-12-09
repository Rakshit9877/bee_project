import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { formatDate, symptomLabel } from '../utils/triage';

function Profile() {
  const { user, updateProfile, darkMode, toggleDarkMode } = useAuth();
  const [fullUser, setFullUser] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [newAccessCode, setNewAccessCode] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [userRes, queueRes] = await Promise.all([
          api.get('/api/users/me'),
          api.get('/api/queue')
        ]);
        setFullUser(userRes.data.user);
        setNameInput(userRes.data.user.name || '');
        setQueue(queueRes.data.entries || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSaveName = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (nameInput.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    setSavingName(true);
    try {
      const updated = await updateProfile(nameInput.trim());
      setFullUser(updated);
      setEditingName(false);
      setStatusMsg('Profile name updated.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update name.');
    } finally {
      setSavingName(false);
    }
  };

  const handleRegenerateCode = async () => {
    if (!window.confirm('Are you sure? Your current code will stop working immediately.')) {
      return;
    }
    setError('');
    setStatusMsg('');
    try {
      const res = await api.post('/api/users/me/access-code');
      setNewAccessCode(res.data.accessCode);
      setStatusMsg('Access code regenerated. Save your new code.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not regenerate code.');
    }
  };

  if (loading) {
    return (
      <div className="page-container text-center" style={{ padding: '60px 24px', color: 'var(--text-muted)' }}>
        Loading profile...
      </div>
    );
  }

  const profileData = fullUser || user;
  const initials = (profileData?.name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const history = queue
    .filter((p) => p.patientId === profileData.id)
    .sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
  const activeReq = history.find((entry) => entry.status === 'waiting');

  return (
    <div className="page-container" style={{ paddingTop: '40px', paddingBottom: '60px', maxWidth: '700px' }}>
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">My Profile</h1>
      </div>

      {statusMsg && (
        <div className="info-banner mb-5">
          <span className="info-dot" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="warning-banner mb-5">
          <span className="warning-dot" />
          <span>{error}</span>
        </div>
      )}

      <div className="card-panel no-hover mb-6">
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <div className="flex-1">
            {editingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2 flex-wrap mb-1">
                <input
                  type="text"
                  className="form-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  style={{ width: '220px', padding: '8px 12px' }}
                  required
                />
                <button type="submit" disabled={savingName} className="btn btn-primary btn-sm">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold">{profileData.name}</h2>
                <button
                  onClick={() => setEditingName(true)}
                  style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}
                >
                  Edit
                </button>
              </div>
            )}
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>
              @{profileData.username}
            </p>
            <span className={`badge ${profileData.role === 'staff' ? 'badge-urgent' : 'badge-info'}`}>
              {profileData.role === 'staff' ? 'Staff' : 'Patient'}
            </span>
          </div>
        </div>

        <div className="profile-stats">
          {profileData.role === 'patient' ? (
            <>
              <StatCard label="Total Requests" value={history.length} />
              <StatCard
                label="Active Request"
                value={activeReq ? 'Yes' : 'No'}
                color={activeReq ? 'var(--triage-emergency)' : 'var(--text-subtle)'}
              />
              <StatCard label="Member Since" value={formatDate(profileData.createdAt)} />
            </>
          ) : (
            <>
              <StatCard label="Patients Served" value={profileData.totalServed || 0} />
              <StatCard label="Member Since" value={formatDate(profileData.createdAt)} />
            </>
          )}
        </div>

        {profileData.role === 'patient' && history.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '12px', color: 'var(--text-dark)' }}>
              Visit History
            </h3>
            <div className="card-panel no-hover" style={{ padding: '12px 24px' }}>
              {history.map((p, index) => (
                <div
                  key={p.id}
                  className="flex justify-between items-center gap-4"
                  style={{
                    padding: '12px 0',
                    borderBottom: index === history.length - 1 ? 'none' : '1px solid var(--border-light)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                      {formatDate(p.registeredAt)}{' '}
                      <Link to={`/lookup/${p.ticket}`} className="ticket-number" style={{ fontSize: '0.8rem' }}>
                        {p.ticket}
                      </Link>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {p.symptoms.map((s) => symptomLabel(s)).join(', ')}
                    </div>
                    {p.attachment && p.attachment.url && (
                      <div style={{ marginTop: '2px' }}>
                        <a
                          href={`${API_BASE_URL}${p.attachment.url}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--primary)', fontSize: '0.75rem', textDecoration: 'underline' }}
                        >
                          {p.attachment.originalname || 'Attached File'}
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={`badge ${p.status === 'served' ? 'badge-routine' : 'badge-urgent'}`}>
                      {p.status}
                    </span>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, marginTop: '4px' }}>
                      Score: {p.triageScore.toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-center" style={{ marginTop: '32px' }}>
          <button onClick={toggleDarkMode} className="btn btn-outline">
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>
      </div>

      {profileData.role === 'staff' && (
        <div className="card-panel no-hover">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Staff Access Code</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            This code is required every time you sign in. It is hidden after setup; regenerate it if you need a replacement.
          </p>
          <div className="access-code-display">
            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-subtle)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              Current Access Code
            </div>
            <div className="access-code-value">{newAccessCode || 'Hidden for security'}</div>
          </div>
          <div className="flex gap-3 mt-4 justify-center">
            <button onClick={handleRegenerateCode} className="btn btn-outline btn-sm">
              Regenerate Code
            </button>
          </div>
          <div className="warning-banner mt-4">
            <span className="warning-dot" />
            <span>
              Regenerating will invalidate your current code. You will need the new code for all future logins.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
