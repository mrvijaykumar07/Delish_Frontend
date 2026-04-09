import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const decodeJwt = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp * 1000 < Date.now()) return null; // expired
    return payload;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('delish_token');
    if (token) {
      const payload = decodeJwt(token);
      if (payload) {
        setUser({
          id:     payload.id,
          name:   payload.name,
          email:  payload.email,
          avatar: payload.avatar,
          phone:  payload.phone,
        });
      } else {
        localStorage.removeItem('delish_token');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((token) => {
    localStorage.setItem('delish_token', token);
    const payload = decodeJwt(token);
    if (payload) {
      setUser({
        id:     payload.id,
        name:   payload.name,
        email:  payload.email,
        avatar: payload.avatar,
        phone:  payload.phone,
      });
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('delish_token');
    setUser(null);
  }, []);

  // Update profile via API then refresh token
  const updateProfile = useCallback(async ({ name, email }) => {
    const token = localStorage.getItem('delish_token');
    if (!token) return { success: false };
    try {
      const res  = await fetch(`${API}/api/v1/auth/profile`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        login(data.token); // refresh user in state
      }
      return data;
    } catch (err) {
      return { success: false, message: err.message };
    }
  }, [login]);

  const getToken = () => localStorage.getItem('delish_token');

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, login, logout, updateProfile, getToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
