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
    if (!window.confirm('Regenerate staff access code? Your old code will stop working immediately.')) {
      return;
    }
    setError('');
    setStatusMsg('');
    try {
      const res = await api.post('/api/users/me/access-code');
      setNewAccessCode(res.data.accessCode);
      setStatusMsg('Access code regenerated. Save it before leaving this page.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not regenerate code.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center text-gray-500">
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
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-5">My Profile</h1>

      {statusMsg && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm px-4 py-2.5 rounded mb-4">
          {statusMsg}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-5">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-600 text-white text-xl font-bold flex items-center justify-center">
              {initials}
            </div>
            <div>
              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded px-2 py-1 text-sm"
                    required
                  />
                  <button
                    type="submit"
                    disabled={savingName}
                    className="bg-blue-600 text-white px-2.5 py-1 rounded text-xs"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="text-xs text-gray-500"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">{profileData.name}</h2>
                  <button
                    onClick={() => setEditingName(true)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Edit
                  </button>
                </div>
              )}
              <p className="text-sm text-gray-500">@{profileData.username}</p>
              <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800 capitalize">
                {profileData.role}
              </span>
            </div>
          </div>

          <button
            onClick={toggleDarkMode}
            className="border border-gray-300 dark:border-gray-600 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>

        {profileData.role === 'patient' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard label="Total Requests" value={history.length} />
            <StatCard
              label="Active Request"
              value={activeReq ? 'Yes' : 'No'}
              colorClass={activeReq ? 'text-orange-600' : 'text-gray-500'}
            />
            <StatCard label="Member Since" value={formatDate(profileData.createdAt)} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StatCard label="Patients Served" value={profileData.totalServed || 0} />
            <StatCard label="Member Since" value={formatDate(profileData.createdAt)} />
          </div>
        )}
      </div>

      {profileData.role === 'staff' && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 mb-5">
          <h3 className="font-bold text-lg mb-1">Staff Access Code</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Required during login. It is hidden after registration for security.
          </p>
          <div className="bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded p-4 text-center mb-4">
            <div className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-1">
              Current Access Code
            </div>
            <div className="text-xl font-mono font-bold tracking-widest">
              {newAccessCode || 'Hidden for security'}
            </div>
          </div>
          <button
            onClick={handleRegenerateCode}
            className="border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 px-4 py-2 rounded text-sm font-medium"
          >
            Regenerate Code
          </button>
        </div>
      )}

      {profileData.role === 'patient' && history.length > 0 && (
        <div>
          <h3 className="font-bold text-lg mb-3">Visit History</h3>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-200 dark:divide-gray-700">
            {history.map((item) => (
              <div key={item.id} className="p-4 flex justify-between items-center gap-4">
                <div>
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <span>{formatDate(item.registeredAt)}</span>
                    <Link
                      to={`/lookup/${item.ticket}`}
                      className="text-xs font-mono text-blue-600 hover:underline"
                    >
                      {item.ticket}
                    </Link>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {item.symptoms.map((s) => symptomLabel(s)).join(', ')}
                  </div>
                  {item.attachment && item.attachment.url && (
                    <a
                      href={`${API_BASE_URL}${item.attachment.url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-600 underline inline-block mt-1"
                    >
                      Attached: {item.attachment.originalname || 'Medical File'}
                    </a>
                  )}
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block text-xs px-2 py-0.5 rounded capitalize ${
                      item.status === 'served'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {item.status}
                  </span>
                  <div className="text-xs font-bold mt-1">
                    Score: {item.triageScore.toFixed(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
