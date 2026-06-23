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

const Signup = () => {
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const tempErrors = {};
    if (!username) {
      tempErrors.username = 'Username is required';
    } else if (username.length < 3) {
      tempErrors.username = 'Username must be at least 3 characters';
    }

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
    const result = await signup(username, email, password);
    setLoading(false);

    if (result.success) {
      toast.success(`Welcome to TaskSocial, ${result.user.username}!`);
      navigate('/');
    } else {
      toast.error(result.message || 'Signup failed');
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
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' } }}>
            <Box
              sx={{
                p: { xs: 3, sm: 4, md: 6 },
                color: '#fff',
                background: 'linear-gradient(135deg, #405DE6 0%, #5B73E7 45%, #E4405F 100%)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box sx={{ position: 'absolute', inset: 0, opacity: 0.14, backgroundImage: 'radial-gradient(circle at 15% 25%, #fff 0 2px, transparent 2px), radial-gradient(circle at 70% 15%, #fff 0 2px, transparent 2px), radial-gradient(circle at 75% 70%, #fff 0 2px, transparent 2px)', backgroundSize: '40px 40px' }} />
              <Stack spacing={2} sx={{ position: 'relative', zIndex: 1, maxWidth: 420 }}>
                <Chip label="Join the community" sx={{ alignSelf: 'flex-start', bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />
                <Typography variant="h3" sx={{ fontWeight: 900, lineHeight: 1.05 }}>
                  Create your account and start posting in seconds.
                </Typography>
                <Typography sx={{ opacity: 0.92, fontSize: '1rem', lineHeight: 1.7 }}>
                  Sign up with email and password, then immediately share text, images, and reactions in a feed that updates instantly.
                </Typography>
                <Box sx={{ display: 'grid', gap: 1.5 }}>
                  {['Text-only and image posts', 'Instant like/comment updates', 'MongoDB-backed accounts', 'Mobile-first layout'].map((item) => (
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
                  Sign up to get your own feed.
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="username"
                  label="Username"
                  name="username"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  error={!!errors.username}
                  helperText={errors.username}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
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
                  autoComplete="new-password"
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
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign Up'}
                </Button>

                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Already have an account?{' '}
                    <Link component={RouterLink} to="/login" variant="body2" fontWeight="bold" sx={{ textDecoration: 'none' }}>
                      Log In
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

export default Signup;
