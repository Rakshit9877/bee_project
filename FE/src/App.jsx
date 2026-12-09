import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Checkin from './pages/Checkin';
import Status from './pages/Status';
import Dashboard from './pages/Dashboard';
import Lookup from './pages/Lookup';
import Profile from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/lookup" element={<Lookup />} />
            <Route path="/lookup/:ticket" element={<Lookup />} />

            <Route element={<ProtectedRoute allowedRole="patient" />}>
              <Route path="/checkin" element={<Checkin />} />
              <Route path="/status" element={<Status />} />
            </Route>

            <Route element={<ProtectedRoute allowedRole="staff" />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<Profile />} />
            </Route>

            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
