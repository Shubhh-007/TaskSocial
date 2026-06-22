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
              borderRadius: 2,
              border: '1px solid #EFEFEF',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              overflow: 'hidden',
              position: 'sticky',
              top: 90,
            }}
          >
            {/* Header Banner Gradient */}
            <Box
              sx={{
                height: 120,
                background: 'linear-gradient(135deg, #E4405F 0%, #405DE6 50%, #5B51D8 100%)',
              }}
            />
            <CardContent sx={{ pt: 0, textAlign: 'center', px: 3, pb: 4 }}>
              {/* Avatar overlaying the banner */}
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: stringToColor(user.username),
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  mx: 'auto',
                  mt: -7,
                  border: '4px solid #fff',
                  boxShadow: '0 6px 20px rgba(228, 64, 95, 0.25)',
                }}
              >
                {user.username.substring(0, 1).toUpperCase()}
              </Avatar>

              <Typography variant="h5" fontWeight="700" sx={{ mt: 2.5, mb: 0.5 }}>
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
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: '#F5F5F5',
                      border: '1px solid #EFEFEF',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.7, mb: 0.5 }}>
                      <PostAddIcon color="primary" sx={{ fontSize: 22 }} />
                      <Typography variant="h6" fontWeight="700">
                        {userPosts.length}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Posts
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: '#F5F5F5',
                      border: '1px solid #EFEFEF',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.7, mb: 0.5 }}>
                      <FavoriteIcon sx={{ fontSize: 22, color: '#ED4956' }} />
                      <Typography variant="h6" fontWeight="700">
                        {totalLikes}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Likes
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
