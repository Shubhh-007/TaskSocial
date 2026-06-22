import express from 'express';
import multer from 'multer';
import {
  createPost,
  getPosts,
  likePost,
  commentPost,
  deletePost,
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB file size limit
  },
  fileFilter: (req, file, cb) => {
    // Only accept image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
});

// Routes
router.route('/')
  .post(protect, upload.single('image'), createPost)
  .get(getPosts);

router.route('/:id').delete(protect, deletePost);
router.route('/:id/like').put(protect, likePost);
router.route('/:id/comment').put(protect, commentPost);

export default router;
