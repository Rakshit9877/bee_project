import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('triageapp_currentUser');
    const savedToken = sessionStorage.getItem('triageapp_token');
    if (!savedUser || !savedToken) return null;
    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('triageapp_theme') === 'dark';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-theme');
      localStorage.setItem('triageapp_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-theme');
      localStorage.setItem('triageapp_theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const login = async (username, password, accessCode) => {
    const res = await api.post('/api/auth/login', {
      username,
      password,
      accessCode: accessCode || null
    });
    sessionStorage.setItem('triageapp_token', res.data.token);
    sessionStorage.setItem('triageapp_currentUser', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const signup = async (userData) => {
    const res = await api.post('/api/auth/signup', userData);
    return res.data.user;
  };

  const logout = () => {
    sessionStorage.removeItem('triageapp_token');
    sessionStorage.removeItem('triageapp_currentUser');
    setUser(null);
  };

  const updateProfile = async (name) => {
    const res = await api.patch('/api/users/me', { name });
    sessionStorage.setItem('triageapp_currentUser', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        updateProfile,
        darkMode,
        toggleDarkMode
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
