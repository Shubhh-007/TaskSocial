import React, { useContext, useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Stack,
  Divider,
  Grid,
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import PostAddIcon from '@mui/icons-material/PostAdd';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import api from '../utils/api';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserPosts();
    }
  }, [user]);

  const fetchUserPosts = async () => {
    setLoading(true);
    try {
      // In a real API we might have a user-specific endpoint,
      // but since we only have GET /api/posts, we can fetch all and filter,
      // or we can implement user filter.
      // Wait, let's fetch all posts and filter by user._id.
      // Since it's a mini social app, filtering on frontend or fetching a page is fine,
      // but to be professional, we can fetch all (or pagination) and filter.
      const { data } = await api.get('/posts?limit=100'); // Fetch a large batch to filter
      const filtered = data.posts.filter((p) => p.userId === user._id);
      setUserPosts(filtered);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load your posts');
    } finally {
      setLoading(false);
    }
  };

  const handlePostDeleted = (postId) => {
    setUserPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handlePostUpdated = (updatedPost) => {
    setUserPosts((prev) =>
      prev.map((p) => (p._id === updatedPost._id ? updatedPost : p))
    );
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

  if (!user) return <Loader message="Verifying profile..." />;

  // Calculate stats
  const totalLikes = userPosts.reduce((acc, curr) => acc + (curr.likes?.length || 0), 0);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Grid container spacing={4} justifyContent="center">
        {/* Profile Card Column */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 6,
              boxShadow: '0 8px 30px rgba(0,0,0,0.05)',
              border: '1px solid rgba(0,0,0,0.06)',
              overflow: 'hidden',
              position: 'sticky',
              top: 90,
            }}
          >
            {/* Header Banner Gradient */}
            <Box
              sx={{
                height: 100,
                background: 'linear-gradient(135deg, #1976d2 0%, #9c27b0 100%)',
              }}
            />
            <CardContent sx={{ pt: 0, textAlign: 'center', px: 3, pb: 4 }}>
              {/* Avatar overlaying the banner */}
              <Avatar
                sx={{
                  width: 90,
                  height: 90,
                  bgcolor: stringToColor(user.username),
                  fontSize: '2rem',
                  fontWeight: 'bold',
                  mx: 'auto',
                  mt: -6,
                  border: '4px solid #fff',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                }}
              >
                {user.username.substring(0, 2).toUpperCase()}
              </Avatar>

              <Typography variant="h5" fontWeight="900" sx={{ mt: 2, mb: 0.5 }}>
                {user.username}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, color: 'text.secondary', mb: 3 }}>
                <EmailIcon sx={{ fontSize: 18 }} />
                <Typography variant="body2">{user.email}</Typography>
              </Box>

              <Divider sx={{ my: 2.5 }} />

              {/* Stats Box */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 3,
                      backgroundColor: 'rgba(25, 118, 210, 0.04)',
                      border: '1px solid rgba(25, 118, 210, 0.08)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 0.5 }}>
                      <PostAddIcon color="primary" sx={{ fontSize: 20 }} />
                      <Typography variant="h6" fontWeight="bold">
                        {userPosts.length}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Your Posts
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 3,
                      backgroundColor: 'rgba(233, 30, 99, 0.04)',
                      border: '1px solid rgba(233, 30, 99, 0.08)',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 0.5 }}>
                      <FavoriteIcon sx={{ color: 'pink.main', fontSize: 20 }} color="error" />
                      <Typography variant="h6" fontWeight="bold">
                        {totalLikes}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Likes Received
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* User's Posts Feed Column */}
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            <Typography variant="h6" fontWeight="bold" color="text.primary">
              Your Submissions ({userPosts.length})
            </Typography>

            {loading ? (
              <Loader message="Fetching your submissions..." />
            ) : userPosts.length === 0 ? (
              <Card
                sx={{
                  borderRadius: 4,
                  border: '1px dashed rgba(0,0,0,0.15)',
                  boxShadow: 'none',
                  p: 6,
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  You haven't posted yet!
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Go back to Home to share your first story.
                </Typography>
              </Card>
            ) : (
              <Stack spacing={3}>
                {userPosts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onPostDeleted={handlePostDeleted}
                    onPostUpdated={handlePostUpdated}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;
