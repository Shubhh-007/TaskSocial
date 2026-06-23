import { useState, useContext } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Link,
  CircularProgress,
  Stack,
  Paper,
  Chip,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const tempErrors = {};
    if (!email) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Email is invalid';
    }
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.username}!`);
      navigate('/');
    } else {
      toast.error(result.message || 'Login failed');
    }
  };

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 72px)',
        display: 'grid',
        placeItems: 'center',
        py: 4,
        px: 2,
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            overflow: 'hidden',
            borderRadius: { xs: 5, md: 6 },
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'rgba(255,255,255,0.72)',
            backdropFilter: 'blur(18px)',
            boxShadow: '0 24px 80px rgba(17,24,39,0.12)',
          }}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' } }}>
            <Box
              sx={{
                p: { xs: 3, sm: 4, md: 6 },
                color: '#fff',
                background: 'linear-gradient(135deg, #E4405F 0%, #FF8A65 45%, #405DE6 100%)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ position: 'absolute', inset: 0, opacity: 0.14, backgroundImage: 'radial-gradient(circle at 20% 20%, #fff 0 2px, transparent 2px), radial-gradient(circle at 80% 30%, #fff 0 2px, transparent 2px), radial-gradient(circle at 60% 80%, #fff 0 2px, transparent 2px)', backgroundSize: '42px 42px' }} />
              <Stack spacing={2} sx={{ position: 'relative', zIndex: 1, maxWidth: 420 }}>
                <Chip label="TaskPlanet social feed" sx={{ alignSelf: 'flex-start', bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 900, lineHeight: 1.05 }}>
                    Sign in and jump straight into the feed.
                  </Typography>
                  <Typography sx={{ mt: 2, opacity: 0.92, fontSize: '1rem', lineHeight: 1.7 }}>
                    Share posts, like instantly, and follow the conversation without losing the polished feel of a modern social app.
                  </Typography>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
                  {['Instant updates', 'Responsive layout', 'Comment threads', 'Notification bell'].map((item) => (
                    <Paper key={item} sx={{ p: 1.5, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {item}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              </Stack>
            </Box>

            <Box sx={{ p: { xs: 3, sm: 4, md: 6 } }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 1,
                  mb: 4,
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/')}
              >
                <TravelExploreIcon sx={{ fontSize: 42, color: 'primary.main' }} />
                <Typography variant="h4" fontWeight={900} sx={{ background: 'linear-gradient(135deg, #E4405F 0%, #405DE6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  TaskSocial
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Log in to continue your feed.
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={!!errors.email}
                  helperText={errors.email}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={!!errors.password}
                  helperText={errors.password}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton aria-label="toggle password visibility" onClick={() => setShowPassword(!showPassword)} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  sx={{ mt: 3, mb: 2, py: 1.5, borderRadius: 3, fontWeight: 800, textTransform: 'none', fontSize: '1rem' }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Log In'}
                </Button>

                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Don't have an account?{' '}
                    <Link component={RouterLink} to="/signup" variant="body2" fontWeight="bold" sx={{ textDecoration: 'none' }}>
                      Sign Up
                    </Link>
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
