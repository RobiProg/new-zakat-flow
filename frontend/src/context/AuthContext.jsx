import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync state synchronously if token was removed (e.g. from logout or bfcache restore)
  const currentToken = localStorage.getItem('token');
  if (user && !currentToken) {
    setUser(null);
  }

  // Load user profile on startup if token is present
  const loadUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();

    // Listen to global Axios 401 events
    const handleGlobalLogout = () => {
      setUser(null);
    };

    // Invalidate state immediately if page restored from bfcache without token
    const handlePageShow = (e) => {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
      } else {
        setUser((prevUser) => {
          if (!prevUser) {
            loadUser();
          }
          return prevUser;
        });
      }
    };

    window.addEventListener('auth-logout', handleGlobalLogout);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('auth-logout', handleGlobalLogout);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  // Register action
  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
      return res.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Login action
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
      return res.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Logout action
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Server logout notice failed:', err.message);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        register,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isFieldOfficer: user?.role === 'fieldOfficer',
        isDonor: user?.role === 'donor',
        isBeneficiary: user?.role === 'beneficiary',
        permissions: user?.permissions || [],
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
