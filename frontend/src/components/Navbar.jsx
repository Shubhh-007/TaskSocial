import { useContext, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Container,
  Avatar,
  Divider,
  ListItemIcon,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Mobile menu state
  const [anchorElNav, setAnchorElNav] = useState(null);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleNavigate = (path) => {
    navigate(path);
    handleCloseNavMenu();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleCloseNavMenu();
  };

  // Helper for generating avatar colors based on username
  const stringToColor = (string) => {
    let hash = 0;
    let i;
    for (i = 0; i < string.length; i += 1) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (i = 0; i < 3; i += 1) {
      const value = (hash >> (i * 8)) & 0xff;
      color += `00${value.toString(16)}`.slice(-2);
    }
    return color;
  };

  return (
    <AppBar
      position="sticky"
      sx={{
        backgroundColor: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        boxShadow: '0 8px 30px rgba(17,24,39,0.08)',
        color: 'text.primary',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 70 } }}>
          {/* LOGO - Desktop */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              cursor: 'pointer',
              mr: 2,
            }}
            onClick={() => navigate('/')}
          >
            <TravelExploreIcon
              sx={{
                fontSize: 28,
                background: 'linear-gradient(135deg, #E4405F 0%, #405DE6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mr: 1.2,
              }}
            />
            <Typography
              variant="h5"
              noWrap
              sx={{
                fontFamily: "'Outfit', 'Inter', sans-serif",
                fontWeight: 900,
                letterSpacing: '.5px',
                background: 'linear-gradient(135deg, #E4405F 0%, #405DE6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              TaskSocial
            </Typography>
          </Box>

          {/* Mobile Header */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', width: '100%', position: 'relative', minHeight: 64 }}>
            <Box sx={{ flex: '0 0 auto', display: 'flex', alignItems: 'center' }}>
              <IconButton
                size="large"
                aria-label="menu"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleOpenNavMenu}
                color="inherit"
                sx={{ ml: -1 }}
              >
                <MenuIcon />
              </IconButton>
            </Box>

            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/')}
            >
              <TravelExploreIcon sx={{ fontSize: 28, color: 'primary.main' }} />
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontFamily: "'Outfit', 'Inter', sans-serif",
                  fontWeight: 900,
                  letterSpacing: '.5px',
                  background: 'linear-gradient(135deg, #E4405F 0%, #405DE6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                TaskSocial
              </Typography>
            </Box>

            <Box sx={{ flex: '0 0 auto', marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
              {user && <NotificationBell />}
            </Box>

            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.5,
                    borderRadius: 3,
                    boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                    minWidth: 200,
                    p: 0.5,
                  },
                },
              }}
              sx={{
                display: { xs: 'block', md: 'none' },
              }}
            >
              <MenuItem onClick={() => handleNavigate('/')} selected={location.pathname === '/'}>
                <ListItemIcon>
                  <HomeIcon fontSize="small" />
                </ListItemIcon>
                Home
              </MenuItem>

              {user ? (
                [
                  <MenuItem key="profile" onClick={() => handleNavigate(`/profile`)} selected={location.pathname === '/profile'}>
                    <ListItemIcon>
                      <AccountCircleIcon fontSize="small" />
                    </ListItemIcon>
                    Profile
                  </MenuItem>,
                  <Divider key="divider" sx={{ my: 0.5 }} />,
                  <MenuItem key="logout" onClick={handleLogout} sx={{ color: 'error.main' }}>
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    Logout
                  </MenuItem>,
                ]
              ) : (
                [
                  <Divider key="divider" sx={{ my: 0.5 }} />,
                  <MenuItem key="login" onClick={() => handleNavigate('/login')} selected={location.pathname === '/login'}>
                    <ListItemIcon>
                      <LoginIcon fontSize="small" />
                    </ListItemIcon>
                    Login
                  </MenuItem>,
                  <MenuItem key="signup" onClick={() => handleNavigate('/signup')} selected={location.pathname === '/signup'}>
                    <ListItemIcon>
                      <PersonAddIcon fontSize="small" />
                    </ListItemIcon>
                    Sign Up
                  </MenuItem>,
                ]
              )}
            </Menu>
          </Box>

          {/* Actions - Desktop */}
          <Box sx={{ flexGrow: 1 }} />
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
            <Button
              startIcon={<HomeIcon />}
              onClick={() => handleNavigate('/')}
              sx={{
                borderRadius: 999,
                textTransform: 'none',
                fontWeight: 600,
                px: 2,
                color: location.pathname === '/' ? 'primary.main' : 'text.secondary',
                backgroundColor: location.pathname === '/' ? 'rgba(228, 64, 95, 0.1)' : 'transparent',
                '&:hover': {
                  backgroundColor: location.pathname === '/' ? 'rgba(228, 64, 95, 0.14)' : 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              Home
            </Button>

            {user ? (
              <>
                <NotificationBell />
                <Button
                  startIcon={<AccountCircleIcon />}
                  onClick={() => handleNavigate('/profile')}
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 2,
                    color: location.pathname === '/profile' ? 'primary.main' : 'text.secondary',
                    backgroundColor: location.pathname === '/profile' ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                    '&:hover': {
                      backgroundColor: location.pathname === '/profile' ? 'rgba(25, 118, 210, 0.12)' : 'rgba(0, 0, 0, 0.04)',
                    },
                  }}
                >
                  Profile
                </Button>

                <Box sx={{ display: 'flex', alignItems: 'center', ml: 1, gap: 1.5 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: stringToColor(user.username),
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    {user.username.substring(0, 2).toUpperCase()}
                  </Avatar>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                      borderRadius: 999,
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    Logout
                  </Button>
                </Box>
              </>
            ) : (
              <>
                <Button
                  variant="text"
                  onClick={() => handleNavigate('/login')}
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 2.5,
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => handleNavigate('/signup')}
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 'bold',
                    px: 3,
                    boxShadow: '0 10px 20px rgba(228,64,95,0.25)',
                    '&:hover': {
                      boxShadow: '0 12px 24px rgba(228,64,95,0.32)',
                    },
                  }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
