import { useState, useEffect, useContext, useCallback } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Skeleton,
  Stack,
  Card,
  CardHeader,
  CardContent,
} from '@mui/material';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Link as RouterLink } from 'react-router-dom';

// Loading Skeleton component
const PostSkeleton = () => (
  <Card
    sx={{
      width: '100%',
      borderRadius: 4,
      boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
      border: '1px solid rgba(0,0,0,0.06)',
      mb: 3,
    }}
  >
    <CardHeader
      avatar={<Skeleton animation="wave" variant="circular" width={40} height={40} />}
      title={<Skeleton animation="wave" height={10} width="40%" style={{ marginBottom: 6 }} />}
      subheader={<Skeleton animation="wave" height={10} width="20%" />}
    />
    <CardContent>
      <Skeleton animation="wave" height={15} style={{ marginBottom: 6 }} />
      <Skeleton animation="wave" height={15} width="80%" style={{ marginBottom: 12 }} />
      <Skeleton animation="wave" variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
    </CardContent>
  </Card>
);

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const { user } = useContext(AuthContext);

  const fetchPosts = useCallback(async (pageNum, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const { data } = await api.get(`/posts?page=${pageNum}&limit=5`);
      if (isLoadMore) {
        setPosts((prev) => [...prev, ...data.posts]);
      } else {
        setPosts(data.posts);
      }
      setTotalPages(data.totalPages);
      setPage(data.currentPage);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load posts feed');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Fetch initial posts
  useEffect(() => {
    const initialLoadTimer = setTimeout(() => {
      void fetchPosts(1, false);
    }, 0);

    return () => clearTimeout(initialLoadTimer);
  }, [fetchPosts]);

  const handleLoadMore = () => {
    if (page < totalPages) {
      fetchPosts(page + 1, true);
    }
  };

  // Prepend new post
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  // Remove deleted post
  const handlePostDeleted = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  // Update specific post (for likes or comments)
  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === updatedPost._id ? updatedPost : p))
    );
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Box sx={{ width: '100%', maxWidth: 900 }}>
          <Stack spacing={3}>
            {/* Landing Hero for visitors */}
            {!user && (
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 1,
                  background: 'linear-gradient(135deg, rgba(228,64,95,0.06), rgba(64,93,230,0.04))',
                  boxShadow: '0 8px 32px rgba(64,93,230,0.06)',
                }}
              >
                <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>
                  Welcome to TaskSocial
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                  A modern, curated social feed for sharing updates, photos, and reactions. Join the community — it only takes a minute.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button component={RouterLink} to="/signup" variant="contained" color="primary">
                    Get Started
                  </Button>
                  <Button component={RouterLink} to="/login" variant="outlined" color="primary">
                    Log In
                  </Button>
                </Box>
              </Card>
            )}
            {/* Create Post Section */}
            <CreatePost onPostCreated={handlePostCreated} />

            {/* Feed Section Title */}
            <Box sx={{ pt: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6" fontWeight="bold" color="text.primary">
                Recent Activity Feed
              </Typography>
            </Box>

            {/* Posts List */}
            {loading ? (
              <Box>
                <PostSkeleton />
                <PostSkeleton />
              </Box>
            ) : posts.length === 0 ? (
              <Card
                sx={{
                  borderRadius: 2,
                  border: '1px solid #EFEFEF',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  p: 6,
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  The feed is empty!
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Be the first to share something with the world.
                </Typography>
              </Card>
            ) : (
              <Stack spacing={3}>
                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onPostDeleted={handlePostDeleted}
                    onPostUpdated={handlePostUpdated}
                  />
                ))}

                {/* Loading More Skeletons */}
                {loadingMore && <PostSkeleton />}

                {/* Load More Button */}
                {page < totalPages && !loadingMore && (
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleLoadMore}
                    sx={{
                      py: 1.5,
                      borderRadius: 4,
                      textTransform: 'none',
                      fontWeight: 'bold',
                      borderWidth: '2px',
                      '&:hover': {
                        borderWidth: '2px',
                      },
                    }}
                  >
                    Show More Posts
                  </Button>
                )}
              </Stack>
            )}
          </Stack>
        </Box>
      </Box>
    </Container>
  );
};

export default Home;
