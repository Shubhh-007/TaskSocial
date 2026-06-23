import React, { useState, useContext } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  IconButton,
  Box,
  Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const CommentModal = ({ open, onClose, post, onCommentAdded }) => {
  const { user } = useContext(AuthContext);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!post) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    if (!user) {
      toast.warn('Please log in to add a comment!');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.put(`/posts/${post._id}/comment`, {
        comment: commentText,
      });
      onCommentAdded(data); // Send updated post to parent
      setCommentText('');
      toast.success('Comment added successfully!');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add comment';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            padding: 1,
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          },
        },
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="bold">
          Comments ({post.comments?.length || 0})
        </Typography>
        <IconButton onClick={onClose} aria-label="close" sx={{ color: 'grey.500' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ p: 2, maxHeight: '400px', overflowY: 'auto' }}>
        {post.comments?.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              No comments yet. Be the first to start the conversation!
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {post.comments.map((c, index) => (
              <React.Fragment key={c._id || index}>
                <ListItem alignItems="flex-start" sx={{ px: 0, py: 1.5 }}>
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: stringToColor(c.username),
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                      }}
                    >
                      {c.username.substring(0, 2).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {c.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {dayjs(c.createdAt || c.updatedAt).fromNow()}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography
                        variant="body2"
                        color="text.primary"
                        sx={{ mt: 0.5, wordBreak: 'break-word', whiteSpace: 'pre-line' }}
                      >
                        {c.comment}
                      </Typography>
                    }
                  />
                </ListItem>
                {index < post.comments.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))}
          </List>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2, flexDirection: 'column', gap: 1 }}>
        {user ? (
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', width: '100%', gap: 1, alignItems: 'flex-start' }}
          >
            <TextField
              placeholder="Write a comment..."
              variant="outlined"
              size="small"
              fullWidth
              multiline
              maxRows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 4,
                  backgroundColor: '#f9f9f9',
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting || !commentText.trim()}
              sx={{
                borderRadius: 4,
                px: 3,
                height: 40,
                boxShadow: 'none',
                textTransform: 'none',
              }}
              endIcon={<SendIcon />}
            >
              Send
            </Button>
          </Box>
        ) : (
          <Box sx={{ width: '100%', textAlign: 'center', py: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Please sign in to write comments on posts.
            </Typography>
          </Box>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CommentModal;
