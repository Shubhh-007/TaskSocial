import { useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Box,
  Typography,
  Divider,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';

const NotificationBell = () => {
  const { user } = useContext(AuthContext);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationsRef = useRef([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await api.get('/users/me');
      if (data.user && data.user.notifications) {
        const nextNotifications = data.user.notifications;
        const prevNotifications = notificationsRef.current;

        if (prevNotifications && prevNotifications.length > 0) {
          const oldIds = new Set(prevNotifications.map((n) => String(n._id)));
          const freshlyAdded = nextNotifications.filter((n) => !oldIds.has(String(n._id)) && !n.read);

          freshlyAdded.forEach((notif) => {
            const text = notif.type === 'like'
              ? `👍 ${notif.actorName} liked your post!`
              : `💬 ${notif.actorName} commented on your post!`;

            toast.info(text, {
              position: 'bottom-right',
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });

            if (
              typeof window !== 'undefined' &&
              'Notification' in window &&
              Notification.permission === 'granted'
            ) {
              const desktopTitle = `TaskSocial: ${notif.actorName}`;
              const desktopBody = notif.type === 'like'
                ? `👍 liked your post: "${notif.postText || ''}"`
                : `💬 commented: "${notif.postText || ''}"`;

              try {
                new Notification(desktopTitle, {
                  body: desktopBody,
                  icon: '/favicon.svg',
                });
              } catch (e) {
                console.error('Desktop notification creation failed:', e);
              }
            }
          });
        }

        setNotifications(nextNotifications);
        notificationsRef.current = nextNotifications;
        const unread = nextNotifications.filter((n) => !n.read).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, []);

  useEffect(() => {
    if (user) {
      // Request HTML5 desktop notification permissions
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          Notification.requestPermission();
        }
      }

      const initialLoadTimer = setTimeout(() => {
        void fetchNotifications();
      }, 0);
      const interval = setInterval(fetchNotifications, 5000);
      return () => {
        clearTimeout(initialLoadTimer);
        clearInterval(interval);
      };
    }
  }, [user, fetchNotifications]);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAsRead = async () => {
    try {
      await api.put('/users/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    if (type === 'like') return <FavoriteIcon sx={{ color: '#E4405F', fontSize: 18 }} />;
    if (type === 'comment') return <ChatBubbleIcon sx={{ color: '#405DE6', fontSize: 18 }} />;
    return null;
  };

  if (!user) return null;

  return (
    <>
      <style>{`
        @keyframes badgePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        .notification-badge-pulse {
          animation: badgePulse 2s infinite !important;
        }
      `}</style>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: unreadCount > 0 ? '#E4405F' : 'text.secondary',
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'scale(1.1)' },
        }}
      >
        <Badge 
          badgeContent={unreadCount} 
          color="error"
          className={unreadCount > 0 ? 'notification-badge-pulse' : ''}
          sx={{ 
            '& .MuiBadge-badge': { 
              backgroundColor: '#E4405F',
              color: '#FFFFFF',
              fontWeight: 'bold',
              minWidth: 24,
              height: 24,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              boxShadow: '0 2px 8px rgba(228, 64, 95, 0.4)',
            } 
          }}
        >
          <NotificationsIcon sx={{ fontSize: 28 }} />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 4,
              boxShadow: '0 20px 60px rgba(17,24,39,0.16)',
              minWidth: 320,
              maxHeight: 400,
              mt: 1,
              overflow: 'hidden',
              border: '1px solid rgba(0,0,0,0.06)',
            },
          },
        }}
      >
        {notifications.length === 0 ? (
          <MenuItem disabled>
            <Box sx={{ textAlign: 'center', py: 3, px: 2 }}>
              <NotificationsIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No notifications yet
              </Typography>
            </Box>
          </MenuItem>
        ) : (
          <>
            {unreadCount > 0 && (
              <>
                <MenuItem
                  onClick={handleMarkAsRead}
                  sx={{
                    background: 'linear-gradient(135deg, rgba(228, 64, 95, 0.08) 0%, rgba(64, 93, 230, 0.08) 100%)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    justifyContent: 'center',
                    py: 1.3,
                  }}
                >
                  Mark all as read
                </MenuItem>
                <Divider sx={{ my: 1 }} />
              </>
            )}
            {notifications.slice(0, 5).map((notif, idx) => (
              <MenuItem
                key={idx}
                sx={{
                  py: 1.5,
                  px: 2,
                  backgroundColor: notif.read ? 'transparent' : 'rgba(228, 64, 95, 0.06)',
                  borderLeft: notif.read ? '3px solid transparent' : '3px solid #E4405F',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: notif.read ? 'rgba(0, 0, 0, 0.04)' : 'rgba(228, 64, 95, 0.1)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, width: '100%' }}>
                  <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24 }}>
                    {getNotificationIcon(notif.type)}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {notif.actorName}
                      </Typography>
                      {!notif.read && (
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#E4405F' }} />
                      )}
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                      {notif.type === 'like' ? '👍 liked your post' : '💬 commented on your post'}
                    </Typography>
                    {notif.postText && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ 
                          display: 'block', 
                          mt: 0.5, 
                          fontStyle: 'italic', 
                          opacity: 0.7,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        "{notif.postText}"
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.3 }}>
                      {new Date(notif.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))}
          </>
        )}
      </Menu>
    </>
  );
};

export default NotificationBell;
