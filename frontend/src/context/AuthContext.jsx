// src/context/AuthContext.jsx
// ---------------------------
// React Context that holds the logged-in user globally.
// Any component can call useAuth() to read user info or trigger login/logout.
// Token + user are persisted in localStorage so they survive page refreshes.

import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialise from localStorage so refresh doesn't log the user out
  const [user,  setUser]  = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  const navigate = useNavigate();

  // ── login ─────────────────────────────────────────────────────────────────
  // Called after a successful /auth/login response
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('user',  JSON.stringify(userData));
    localStorage.setItem('token', jwtToken);
    navigate('/dashboard');
  };

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  // ── register ──────────────────────────────────────────────────────────────
  // Hits the API and auto-logs the user in on success
  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    login(data.data.user, data.data.token);
  };

  // ── loginRequest ──────────────────────────────────────────────────────────
  const loginRequest = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    login(data.data.user, data.data.token);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, register, loginRequest }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook — import this in any component instead of useContext(AuthContext)
export const useAuth = () => useContext(AuthContext);
