import React, { useState, useContext } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardMedia,
  CardActions,
  Avatar,
  IconButton,
  Typography,
  Box,
  Tooltip,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import CommentModal from './CommentModal';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const PostCard = ({ post, onPostDeleted, onPostUpdated }) => {
  const { user } = useContext(AuthContext);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  // Check if current user has liked this post
  const isLiked = user && post.likes?.some((like) => like.userId === user._id);

  // Handle like / unlike toggle
  const handleLike = async () => {
    if (!user) {
      toast.warn('Please log in to like posts!');
      return;
    }

    if (likeLoading) return;

    setLikeLoading(true);
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      onPostUpdated(data); // Send updated post to parent to refresh UI instantly
    } catch (error) {
      console.error(error);
      toast.error('Failed to like post');
    } finally {
      setLikeLoading(false);
    }
  };

  // Handle delete post
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${post._id}`);
        onPostDeleted(post._id);
        toast.success('Post deleted successfully!');
      } catch (error) {
        const msg = error.response?.data?.message || 'Failed to delete post';
        toast.error(msg);
      }
    }
  };

  // Check if current user is owner of post
  const isOwner = user && post.userId === user._id;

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
    <>
      <Card
        sx={{
          width: '100%',
          borderRadius: 4,
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          border: '1px solid rgba(0,0,0,0.06)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 30px rgba(0,0,0,0.08)',
          },
        }}
      >
        <CardHeader
          avatar={
            <Avatar
              sx={{
                bgcolor: stringToColor(post.username || 'User'),
                fontWeight: 'bold',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              {(post.username || 'U').substring(0, 2).toUpperCase()}
            </Avatar>
          }
          action={
            isOwner && (
              <Tooltip title="Delete Post">
                <IconButton onClick={handleDelete} sx={{ color: 'error.light' }}>
                  <DeleteOutlineIcon />
                </IconButton>
              </Tooltip>
            )
          }
          title={
            <Typography variant="subtitle1" fontWeight="bold">
              {post.username}
            </Typography>
          }
          subheader={
            <Typography variant="caption" color="text.secondary">
              {dayjs(post.createdAt).fromNow()}
            </Typography>
          }
        />

        <CardContent sx={{ pt: 0, pb: 1 }}>
          {post.text && (
            <Typography
              variant="body1"
              color="text.primary"
              sx={{
                fontSize: '1.05rem',
                lineHeight: 1.6,
                wordBreak: 'break-word',
                whiteSpace: 'pre-line',
              }}
            >
              {post.text}
            </Typography>
          )}
        </CardContent>

        {post.image && (
          <Box sx={{ px: 2, pb: 1 }}>
            <CardMedia
              component="img"
              image={post.image}
              alt="Post content"
              sx={{
                borderRadius: 3,
                maxHeight: '480px',
                objectFit: 'cover',
                width: '100%',
                transition: 'transform 0.5s ease',
                '&:hover': {
                  transform: 'scale(1.01)',
                },
              }}
            />
          </Box>
        )}

        <CardActions
          disableSpacing
          sx={{
            px: 2,
            py: 1.5,
            borderTop: '1px solid rgba(0,0,0,0.03)',
            display: 'flex',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              aria-label="like post"
              onClick={handleLike}
              sx={{
                color: isLiked ? 'error.main' : 'text.secondary',
                transition: 'transform 0.2s',
                '&:active': {
                  transform: 'scale(1.3)',
                },
                '&:hover': {
                  backgroundColor: isLiked ? 'rgba(211, 47, 47, 0.04)' : 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              {isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            </IconButton>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              {post.likes?.length || 0}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              aria-label="comment on post"
              onClick={() => setCommentModalOpen(true)}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  backgroundColor: 'rgba(25, 118, 210, 0.04)',
                },
              }}
            >
              <ChatBubbleOutlineIcon />
            </IconButton>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              {post.comments?.length || 0}
            </Typography>
          </Box>
        </CardActions>
      </Card>

      <CommentModal
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        post={post}
        onCommentAdded={onCommentAdded => onPostUpdated(onCommentAdded)}
      />
    </>
  );
};

export default PostCard;
