import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Configure Instagram-inspired premium theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#E4405F', // Instagram brand color - Pinkish red
      light: '#FF6B9D',
      dark: '#C13584',
    },
    secondary: {
      main: '#405DE6', // Instagram gradient blue
      light: '#5B73E7',
      dark: '#3C3FA0',
    },
    background: {
      default: '#FAFAFA', // Instagram light gray background
      paper: '#FFFFFF',
    },
    text: {
      primary: '#262626', // Dark text like Instagram
      secondary: '#65676B', // Medium gray text
    },
    error: {
      main: '#ED4956', // Instagram like color
    },
  },
  typography: {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Roboto, sans-serif",
    h1: {
      fontWeight: 700,
      fontSize: '2rem',
      letterSpacing: '-0.8px',
    },
    h2: {
      fontWeight: 700,
      fontSize: '1.75rem',
      letterSpacing: '-0.6px',
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.5rem',
    },
    h4: {
      fontWeight: 700,
      fontSize: '1.25rem',
    },
    h5: {
      fontWeight: 700,
      fontSize: '1.1rem',
      letterSpacing: '-0.3px',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
    },
    subtitle1: {
      fontWeight: 600,
      fontSize: '0.95rem',
    },
    subtitle2: {
      fontWeight: 500,
      fontSize: '0.875rem',
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.5,
      fontWeight: 400,
    },
    body2: {
      fontSize: '0.8125rem',
      lineHeight: 1.4,
      fontWeight: 400,
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 20,
          transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:active': { transform: 'scale(0.95)' },
          '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 20px rgba(0, 0, 0, 0.15)' },
        },
        contained: {
          boxShadow: '0 8px 16px rgba(228, 64, 95, 0.3)',
          '&:hover': { boxShadow: '0 12px 28px rgba(228, 64, 95, 0.4)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid rgba(0, 0, 0, 0.08)',
          backgroundColor: '#FFFFFF',
          transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          '&:hover': {
            boxShadow: '0 16px 48px rgba(0, 0, 0, 0.14)',
            transform: 'translateY(-6px)',
            borderColor: 'rgba(228, 64, 95, 0.2)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': { transform: 'scale(1.15)' },
          '&:active': { transform: 'scale(0.9)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            backgroundColor: '#F8F9FA',
            border: '1px solid #E1E8ED',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: '#D5DCE3',
              backgroundColor: '#FFFFFF',
            },
            '&.Mui-focused': {
              backgroundColor: '#FFFFFF',
              borderColor: '#E4405F',
              boxShadow: '0 0 0 3px rgba(228, 64, 95, 0.1)',
            },
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        .page-enter { animation: fadeInUp 0.5s ease-out; }
      `}</style>
      <AuthProvider>
        <Router>
          <BoxWrapper>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              {/* Fallback route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BoxWrapper>
          <ToastContainer
            position="bottom-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Simple wrapper helper for styling layout container with gradient background
const BoxWrapper = ({ children }) => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(135deg, #F8F9FA 0%, #F3E7E9 50%, #E8F4F8 100%)',
      backgroundAttachment: 'fixed',
    }}>
      {children}
    </div>
  );
};

export default App;
