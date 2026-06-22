import User from '../models/User.js';
import { readMockUsers, saveMockUsers } from '../config/mockUserStore.js';

const buildCurrentUserPayload = (user, token) => {
  const { _id, username, email, notifications } = user;
  return {
    _id,
    username,
    email,
    notifications: notifications || [],
    token,
  };
};

export const getCurrentUser = async (req, res) => {
  try {
    if (process.env.MOCK_MODE === 'true') {
      const mockUsers = readMockUsers();
      const currentUser = mockUsers.find((u) => u._id === req.user._id);
      if (!currentUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.json({
        user: {
          _id: currentUser._id,
          username: currentUser.username,
          email: currentUser.email,
          notifications: currentUser.notifications || [],
        },
      });
    }

    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        notifications: user.notifications || [],
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

export const markNotificationRead = async (req, res) => {
  const notificationId = req.params.id;
  try {
    if (process.env.MOCK_MODE === 'true') {
      const mockUsers = readMockUsers();
      const currentUser = mockUsers.find((u) => u._id === req.user._id);
      if (!currentUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      currentUser.notifications = (currentUser.notifications || []).map((notification) =>
        notification._id === notificationId ? { ...notification, read: true } : notification
      );
      saveMockUsers(mockUsers);
      return res.json({ notifications: currentUser.notifications });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.notifications = user.notifications.map((notification) =>
      notification._id.toString() === notificationId ? { ...notification.toObject(), read: true } : notification
    );
    await user.save();
    res.json({ notifications: user.notifications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating notifications' });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    if (process.env.MOCK_MODE === 'true') {
      const mockUsers = readMockUsers();
      const currentUser = mockUsers.find((u) => u._id === req.user._id);
      if (!currentUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      currentUser.notifications = (currentUser.notifications || []).map((notification) => ({
        ...notification,
        read: true,
      }));
      saveMockUsers(mockUsers);
      return res.json({ notifications: currentUser.notifications });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.notifications = user.notifications.map((notification) => ({
      ...notification.toObject(),
      read: true,
    }));
    await user.save();
    res.json({ notifications: user.notifications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error marking all notifications read' });
  }
};
