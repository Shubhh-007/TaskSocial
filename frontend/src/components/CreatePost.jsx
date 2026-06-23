import { useState, useRef, useContext } from 'react';
import {
  Card,
  CardContent,
  Avatar,
  TextField,
  Box,
  Button,
  IconButton,
  CardActions,
  CircularProgress,
  Typography,
  Chip,
} from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import CancelIcon from '@mui/icons-material/Cancel';
import SendIcon from '@mui/icons-material/Send';
import LockIcon from '@mui/icons-material/Lock';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const CreatePost = ({ onPostCreated }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file!');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB!');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Discard selected image
  const handleDiscardImage = () => {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle post submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!text.trim() && !imageFile) {
      toast.error('Post cannot be empty. Add text or an image!');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    if (text.trim()) {
      formData.append('text', text);
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      const { data } = await api.post('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Post created successfully!');
      setText('');
      handleDiscardImage();
      if (onPostCreated) {
        onPostCreated(data); // Prepend new post to feed
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to create post';
      toast.error(msg);
    } finally {
      setLoading(false);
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

  if (!user) {
    return (
      <Card
        sx={{
          borderRadius: 5,
          boxShadow: '0 12px 40px rgba(17,24,39,0.08)',
          border: '1px solid rgba(0,0,0,0.06)',
          textAlign: 'center',
          py: 5,
          px: 3,
          background: 'linear-gradient(135deg, rgba(228, 64, 95, 0.06) 0%, rgba(64, 93, 230, 0.06) 100%)',
        }}
      >
        <Chip label="Post composer" sx={{ mb: 2, fontWeight: 700 }} />
        <LockIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5 }} />
        <Typography variant="h5" fontWeight={900} gutterBottom>
          Share Your Amazing Thoughts!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, maxWidth: 440, mx: 'auto' }}>
          Join the community to create posts, like, and share comments.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate('/login')}
          sx={{
            borderRadius: 20,
            px: 4,
            textTransform: 'none',
            fontWeight: 'bold',
            boxShadow: '0 4px 12px rgba(228, 64, 95, 0.2)',
          }}
        >
          Log In Now
        </Button>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        borderRadius: 5,
        boxShadow: '0 14px 40px rgba(17,24,39,0.08)',
        border: '1px solid rgba(0,0,0,0.06)',
        overflow: 'visible',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.94) 100%)',
      }}
    >
      <CardContent sx={{ pb: 1.5, pt: 2.25 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Avatar
            sx={{
              bgcolor: stringToColor(user.username || 'User'),
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              width: 48,
              height: 48,
            }}
          >
            {user.username.substring(0, 2).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
                      <TextField
                        placeholder={`What's on your mind, ${user.username}?`}
                        variant="standard"
                        multiline
                        fullWidth
                        rows={3}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        slotProps={{
                          input: {
                            disableUnderline: true,
                            sx: { fontSize: '1.08rem', lineHeight: 1.65, fontWeight: 500 },
                          },
                        }}
                      />
          </Box>
        </Box>

        {imagePreview && (
          <Box
            sx={{
              position: 'relative',
              mt: 2,
              borderRadius: 3,
              overflow: 'hidden',
              maxHeight: '300px',
              border: '1px solid rgba(0,0,0,0.08)',
            }}
          >
            <img
              src={imagePreview}
              alt="Preview"
              style={{
                width: '100%',
                maxHeight: '300px',
                objectFit: 'cover',
                display: 'block',
              }}
            />
            <IconButton
              onClick={handleDiscardImage}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                color: '#fff',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                },
              }}
            >
              <CancelIcon />
            </IconButton>
          </Box>
        )}
      </CardContent>

      <CardActions
        sx={{
          px: 2,
          pb: 2,
          pt: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgba(0,0,0,0.03)',
        }}
      >
        <Box>
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            ref={fileInputRef}
            onChange={handleImageChange}
          />
          <Button
            variant="text"
            color="primary"
            startIcon={<ImageIcon />}
            onClick={() => fileInputRef.current.click()}
            disabled={loading}
            sx={{
              borderRadius: 999,
              textTransform: 'none',
              fontWeight: 600,
              px: 1.5,
            }}
          >
            Add Photo
          </Button>
        </Box>

        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={loading || (!text.trim() && !imageFile)}
          endIcon={loading ? null : <SendIcon />}
          sx={{
            borderRadius: 999,
            px: 3.5,
            textTransform: 'none',
            fontWeight: 800,
            boxShadow: '0 10px 24px rgba(228,64,95,0.22)',
            '&:hover': {
              boxShadow: '0 14px 30px rgba(228,64,95,0.3)',
            },
          }}
        >
          {loading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            'Post'
          )}
        </Button>
      </CardActions>
    </Card>
  );
};

export default CreatePost;
