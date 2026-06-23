import { useState, useContext } from 'react';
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
  Chip,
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
          borderRadius: 5,
          border: '1px solid rgba(0,0,0,0.06)',
          boxShadow: '0 10px 30px rgba(17,24,39,0.08)',
          transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFFEFF 100%)',
          '&:hover': {
            boxShadow: '0 18px 50px rgba(17,24,39,0.14)',
            transform: 'translateY(-6px)',
          },
        }}
      >
        {/* Header with user avatar and timestamp */}
        <CardHeader
          avatar={
            <Avatar
              sx={{
                bgcolor: stringToColor(post.username || 'User'),
                fontWeight: 'bold',
                width: 46,
                height: 46,
              }}
            >
              {(post.username || 'U').substring(0, 1).toUpperCase()}
            </Avatar>
          }
          action={
            isOwner && (
              <Tooltip title="Delete Post">
                <IconButton onClick={handleDelete} sx={{ color: '#ED4956' }}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )
          }
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="subtitle2" fontWeight={800}>
                {post.username}
              </Typography>
              <Chip label="public" size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(64,93,230,0.08)', color: 'secondary.main' }} />
            </Box>
          }
          subheader={
            <Typography variant="caption" color="text.secondary">
              {dayjs(post.createdAt).fromNow()}
            </Typography>
          }
          sx={{ pb: 1.5, alignItems: 'flex-start' }}
        />

        {/* Post text content */}
        {post.text && (
          <CardContent sx={{ pt: 0, pb: post.image ? 0 : 1 }}>
            <Typography
              variant="body2"
              color="text.primary"
              sx={{
                lineHeight: 1.5,
                wordBreak: 'break-word',
                whiteSpace: 'pre-line',
              }}
            >
              {post.text}
            </Typography>
          </CardContent>
        )}

        {/* Post image - Instagram style */}
        {post.image && (
          <CardMedia
            component="img"
            image={post.image}
            alt="Post content"
            sx={{
              width: '100%',
              maxHeight: '480px',
              objectFit: 'cover',
              transition: 'transform 0.25s ease',
              '&:hover': {
                transform: 'scale(1.01)',
              },
            }}
          />
        )}

        {/* Likes and Comments Stats - Instagram style */}
        <Box sx={{ px: 2, py: 1, borderBottom: '1px solid #EFEFEF' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="caption" fontWeight={800} color="text.primary">
              <FavoriteIcon sx={{ fontSize: 12, mr: 0.5, color: '#ED4956', verticalAlign: 'middle' }} />
              {post.likes?.length || 0} {post.likes?.length === 1 ? 'like' : 'likes'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {post.comments?.length || 0} {post.comments?.length === 1 ? 'comment' : 'comments'}
            </Typography>
          </Box>
        </Box>

        {/* Action buttons - Instagram style */}
        <CardActions
          disableSpacing
          sx={{
            px: 0.5,
            py: 0.75,
            display: 'flex',
            gap: 0.5,
          }}
        >
          <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
            <IconButton
              aria-label="like post"
              onClick={handleLike}
              disabled={likeLoading}
              sx={{
                color: isLiked ? '#ED4956' : '#262626',
                transition: 'all 0.15s ease',
                '&:active': {
                  transform: 'scale(1.2)',
                },
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              {isLiked ? (
                <FavoriteIcon sx={{ fontSize: 24 }} />
              ) : (
                <FavoriteBorderIcon sx={{ fontSize: 24 }} />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip title="Comment">
            <IconButton
              aria-label="comment on post"
              onClick={() => setCommentModalOpen(true)}
              sx={{
                color: '#262626',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              <ChatBubbleOutlineIcon sx={{ fontSize: 24 }} />
            </IconButton>
          </Tooltip>
        </CardActions>
      </Card>

      <CommentModal
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
        post={post}
        onCommentAdded={(updatedPost) => onPostUpdated(updatedPost)}
      />
    </>
  );
};

export default PostCard;
