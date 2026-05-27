// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { setAuthToken } from '../utils/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null); // memory only (not localStorage)
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        const res = await axios.get(
          'http://localhost:8080/api/auth/refresh',
          { withCredentials: true }
        );

        setAccessToken(res.data.accessToken);
        setAuthToken(res.data.accessToken); // sync axios interceptor

        // ✅ Extract user fields from flat response (same shape as login)
        setUser({
          id:        res.data.id,
          firstName: res.data.firstName,
          email:     res.data.email,
          roles:     res.data.roles ?? [],   // ✅ keep full roles array
        });

      } catch(err){
        setUser(null);
        console.log(err +" from authcontext");
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  // Called by Login.jsx after a successful login API response
  // Accepts the already-fetched token + user so no duplicate request is made
  const login = (token, userData) => {
    setAccessToken(token);
    setAuthToken(token); // sync axios interceptor
    setUser(userData);
  };

  const logout = async () => {
    try {
      await axios.post(
        'http://localhost:8080/api/auth/logout',
        {},
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${accessToken}`, // backend needs this to blacklist the token
          },
        }
      );
    } catch { /* ignore if backend is down */ }
    setAccessToken(null);
    setAuthToken(null); // clear axios interceptor token
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ accessToken, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);