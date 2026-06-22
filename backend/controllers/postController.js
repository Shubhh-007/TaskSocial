import { v2 as cloudinary } from 'cloudinary';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { readMockPosts, saveMockPosts } from '../config/mockPostStore.js';
import { readMockUsers, saveMockUsers } from '../config/mockUserStore.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'mock',
  api_key: process.env.CLOUDINARY_API_KEY || 'mock',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'mock',
});

// Helper function to upload buffer stream to Cloudinary
const uploadStream = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'social-post-app',
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.write(fileBuffer);
    stream.end();
  });
};

const pushNotificationToUser = async ({ ownerId, actorId, actorName, type, postId, postText }) => {
  if (!ownerId || ownerId.toString() === actorId.toString()) return;

  if (process.env.MOCK_MODE === 'true') {
    const users = readMockUsers();
    const owner = users.find((user) => user._id === ownerId);
    if (!owner) return;
    owner.notifications = owner.notifications || [];
    owner.notifications.unshift({
      _id: 'notif_' + Math.random().toString(36).substring(2, 9),
      actorId,
      actorName,
      type,
      postId,
      postText: postText?.slice(0, 80) || '',
      read: false,
      createdAt: new Date().toISOString(),
    });
    saveMockUsers(users);
    return;
  }

  const user = await User.findById(ownerId);
  if (!user) return;

  user.notifications.unshift({
    actorId,
    actorName,
    type,
    postId,
    postText: postText?.slice(0, 80) || '',
    read: false,
  });

  await user.save();
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  const { text } = req.body;

  try {
    // Check if at least text or image is present
    if (!text && !req.file) {
      return res.status(400).json({ message: 'Post must contain text or an image' });
    }

    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      let imageUrl = '';
      if (req.file) {
        imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      }

      const newPost = {
        _id: 'mock_p_' + Math.random().toString(36).substring(2, 9),
        userId: req.user._id,
        username: req.user.username,
        text: text || '',
        image: imageUrl,
        likes: [],
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const posts = readMockPosts();
      posts.unshift(newPost);
      saveMockPosts(posts);

      return res.status(201).json(newPost);
    }

    let imageUrl = '';
    // If there is an image file, upload it to Cloudinary
    if (req.file) {
      try {
        const result = await uploadStream(req.file.buffer);
        imageUrl = result.secure_url;
      } catch (cloudinaryErr) {
        console.error('Cloudinary Upload Error:', cloudinaryErr);
        return res.status(500).json({ message: 'Failed to upload image to Cloudinary' });
      }
    }

    // Create the post
    const post = await Post.create({
      userId: req.user._id,
      username: req.user.username,
      text: text || '',
      image: imageUrl,
      likes: [],
      comments: [],
    });

    res.status(201).json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating post' });
  }
};

// @desc    Get all posts (paginated)
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      let posts = readMockPosts();
      
      // Add default posts if empty so the feed has content at first launch
      if (posts.length === 0) {
        posts = [
          {
            _id: 'mock_p_def1',
            userId: 'mock_u_system',
            username: 'Alex_TaskPlanet',
            text: 'Welcome to TaskSocial! This app is currently running in local Mock Mode. Try signing up and creating your own post with an image to test it out!',
            image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
            likes: [{ userId: 'mock_u_system', username: 'Alex_TaskPlanet' }],
            comments: [
              {
                _id: 'mock_c_def1',
                userId: 'mock_u_visitor',
                username: 'Curious_User',
                comment: 'Wow, this looks beautiful! Dayjs relative time and animations are so smooth.',
                createdAt: new Date(Date.now() - 600000).toISOString(),
              }
            ],
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            updatedAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            _id: 'mock_p_def2',
            userId: 'mock_u_system2',
            username: 'Sarah_Explorer',
            text: 'Just finished building the layouts. Styling with rounded cards and custom gradients makes everything look super premium!',
            image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=600&q=80',
            likes: [],
            comments: [],
            createdAt: new Date(Date.now() - 7200000).toISOString(),
            updatedAt: new Date(Date.now() - 7200000).toISOString(),
          }
        ];
      }

      const totalPosts = posts.length;
      const paginatedPosts = posts.slice(skip, skip + limit);
      saveMockPosts(posts);

      return res.json({
        posts: paginatedPosts,
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
      });
    }

    // Get total count of posts
    const totalPosts = await Post.countDocuments();

    // Fetch posts sorted by newest first
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving posts' });
  }
};

// @desc    Get the current user's posts
// @route   GET /api/posts/me
// @access  Private
export const getMyPosts = async (req, res) => {
  try {
    if (process.env.MOCK_MODE === 'true') {
      const mockPosts = readMockPosts();
      const posts = mockPosts
        .filter((post) => post.userId.toString() === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ posts });
    }

    const posts = await Post.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ posts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving your posts' });
  }
};

// @desc    Like or unlike a post
// @route   PUT /api/posts/:id/like
// @access  Private
export const likePost = async (req, res) => {
  try {
    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      const mockPosts = readMockPosts();
      const post = mockPosts.find((p) => p._id === req.params.id);

      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      const alreadyLikedIndex = post.likes.findIndex(
        (like) => like.userId.toString() === req.user._id.toString()
      );

      if (alreadyLikedIndex > -1) {
        post.likes.splice(alreadyLikedIndex, 1);
      } else {
        post.likes.push({
          userId: req.user._id,
          username: req.user.username,
        });
        await pushNotificationToUser({
          ownerId: post.userId,
          actorId: req.user._id,
          actorName: req.user.username,
          type: 'like',
          postId: post._id,
          postText: post.text,
        });
      }

      saveMockPosts(mockPosts);
      return res.json(post);
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if post already liked by this user
    const alreadyLikedIndex = post.likes.findIndex(
      (like) => like.userId.toString() === req.user._id.toString()
    );

    if (alreadyLikedIndex > -1) {
      // User has already liked, so unlike it (remove from array)
      post.likes.splice(alreadyLikedIndex, 1);
    } else {
      // Add like
      post.likes.push({
        userId: req.user._id,
        username: req.user.username,
      });
      await pushNotificationToUser({
        ownerId: post.userId,
        actorId: req.user._id,
        actorName: req.user.username,
        type: 'like',
        postId: post._id,
        postText: post.text,
      });
    }

    await post.save();
    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error liking post' });
  }
};

// @desc    Comment on a post
// @route   PUT /api/posts/:id/comment
// @access  Private
export const commentPost = async (req, res) => {
  const { comment } = req.body;

  if (!comment || comment.trim() === '') {
    return res.status(400).json({ message: 'Comment text cannot be empty' });
  }

  try {
    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      const mockPosts = readMockPosts();
      const post = mockPosts.find((p) => p._id === req.params.id);

      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      post.comments.push({
        _id: 'mock_c_' + Math.random().toString(36).substring(2, 9),
        userId: req.user._id,
        username: req.user.username,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      });
      await pushNotificationToUser({
        ownerId: post.userId,
        actorId: req.user._id,
        actorName: req.user.username,
        type: 'comment',
        postId: post._id,
        postText: post.text,
      });
      saveMockPosts(mockPosts);
      return res.json(post);
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Add comment
    post.comments.push({
      userId: req.user._id,
      username: req.user.username,
      comment: comment.trim(),
    });

    await post.save();
    await pushNotificationToUser({
      ownerId: post.userId,
      actorId: req.user._id,
      actorName: req.user.username,
      type: 'comment',
      postId: post._id,
      postText: post.text,
    });

    res.json(post);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error commenting on post' });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  try {
    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      const posts = readMockPosts();
      const postIndex = posts.findIndex((p) => p._id === req.params.id);

      if (postIndex === -1) {
        return res.status(404).json({ message: 'Post not found' });
      }

      const post = posts[postIndex];

      if (post.userId.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized to delete this post' });
      }

      posts.splice(postIndex, 1);
      saveMockPosts(posts);
      return res.json({ message: 'Post removed successfully', postId: req.params.id });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check post ownership
    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this post' });
    }

    // Delete post
    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: 'Post removed successfully', postId: req.params.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting post' });
  }
};
