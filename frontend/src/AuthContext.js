import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { setAuthToken } from './api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Try refresh on load to obtain access token if refresh cookie exists
  useEffect(() => {
    let mounted = true;
    async function refresh() {
      try {
        const res = await api.post('/auth/refresh');
        const token = res.data?.accessToken;
        if (token) {
          setAccessToken(token);
          setAuthToken(token);
          // fetch user
          const me = await api.get('/auth/me');
          if (mounted) setUser(me.data.user);
        }
      } catch (err) {
        // no-op
      } finally {
        if (mounted) setLoading(false);
      }
    }
    refresh();
    return () => { mounted = false; };
  }, []);

  async function login({ email, password }) {
    const response = await api.post('/auth/login', { email, password });
    const { accessToken: token, user: loggedInUser } = response.data;
    setAccessToken(token);
    setAuthToken(token);
    setUser(loggedInUser);
    return response.data;
  }

  async function loginWithGoogle(code) {
    const res = await api.post('/auth/google-login', { code });
    const { accessToken: token, user: u } = res.data;
    setAccessToken(token);
    setAuthToken(token);
    setUser(u);
    return res.data;
  }



  async function signup({ name, email, password, phone }) {
    const res = await api.post('/auth/signup', { name, email, password, phone });
    const { accessToken: token, user: u } = res.data;
    setAccessToken(token);
    setAuthToken(token);
    setUser(u);
    return res.data;
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // ignore
    }
    setUser(null);
    setAccessToken(null);
    setAuthToken(null);
  }

  // Add updateProfile function
  async function updateProfile(profileData) {
    try {
      const response = await api.put('/auth/profile', profileData);
      setUser(response.data.user);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  const loginWithFacebook = async (accessToken, userId) => {
  try {
    // Send the token to your backend to verify and create a session
    const response = await api.post('/auth/facebook', {
      accessToken,
      userId
    });
    
    // Save the JWT token from your backend
    localStorage.setItem('token', response.data.token);
    setUser(response.data.user);
    return response.data;
  } catch (error) {
    throw error;
  }
};

  return (
    <AuthContext.Provider value={{ 
      user, 
      accessToken, 
      loading, 
      login, 
      loginWithGoogle, 
      loginWithFacebook, 
      signup, 
      logout,
      updateProfile // Add updateProfile to the context value
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}