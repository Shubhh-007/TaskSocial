/* eslint-disable react-refresh/only-export-components */
import { createContext, useState } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('userInfo');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading] = useState(false);

  // Login handler
  const login = async (email, password) => {
    try {
      const normalizedEmail = email?.trim().toLowerCase();
      const { data } = await api.post('/auth/login', { email: normalizedEmail, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return { success: true, user: data };
    } catch (error) {
      const message =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message;
      return { success: false, message };
    }
  };

  // Signup handler
  const signup = async (username, email, password) => {
    try {
      const normalizedUsername = username?.trim();
      const normalizedEmail = email?.trim().toLowerCase();
      const { data } = await api.post('/auth/signup', {
        username: normalizedUsername,
        email: normalizedEmail,
        password,
      });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return { success: true, user: data };
    } catch (error) {
      const message =
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message;
      return { success: false, message };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
