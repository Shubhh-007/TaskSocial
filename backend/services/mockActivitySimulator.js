import { readMockPosts, saveMockPosts } from '../config/mockPostStore.js';
import { readMockUsers, saveMockUsers } from '../config/mockUserStore.js';

const MOCK_ACTORS = [
  { userId: 'mock_u_bouncy', username: 'Bobby_Bouncy' },
  { userId: 'mock_u_pixel', username: 'Pixel_Artist' },
  { userId: 'mock_u_sarah', username: 'Sarah_Explorer' },
  { userId: 'mock_u_visitor', username: 'Curious_User' },
  { userId: 'mock_u_system', username: 'Alex_TaskPlanet' },
  { userId: 'mock_u_ninja', username: 'Code_Ninja' },
  { userId: 'mock_u_sparkle', username: 'Sparkle_Pony' },
  { userId: 'mock_u_seeker', username: 'Adventure_Seeker' }
];

const MOCK_COMMENTS = [
  "Oh my gosh, this is so cool! 🌟",
  "Wow, absolutely loving the vibe here! 🚀",
  "This is pure gold! Keep sharing! ✨",
  "Haha, this made my day! 😂",
  "Such a great perspective! Thanks for posting! 🌈",
  "Cannot stop staring at this. Beautiful! 😍",
  "Let's gooo! 🥳",
  "Absolutely spectacular! 🎨",
  "This is so true! 💯",
  "Brilliant work! 👏"
];

const MOCK_NEW_POSTS = [
  {
    text: "Just programmed a coffee maker to brew coffee when my build finishes. It works but now I drink 12 cups of coffee a day! ☕️💻",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "My cat decided that my mechanical keyboard is the best bed in the house. Current typing output: `wsdddddddddddddddddddddddd` 🐱⌨️",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "Sunset today was absolutely unreal. A perfect reminder to step away from the screen and look up! 🌅✨",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "They say programming is 10% coding and 90% figuring out why the code you wrote doesn't work. True story! 😂",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "Decided to start learning baking. First loaf of bread looks like a rock, but it has a great personality! 🍞🧱",
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "Is it just me, or does coding late at night feel like you're a digital wizard? Then you wake up, see the code, and realize you were just a tired wizard. 🧙‍♂️✨",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80"
  },
  {
    text: "Finally got my workspace plants organized. They are now in Git version control. Leaf-0.1 is doing great! 🌿😅",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80"
  }
];

export const startMockActivitySimulator = () => {
  if (process.env.MOCK_MODE !== 'true') return;

  console.log('🤖 Background Mock Activity Simulator initialized! Running every 30 seconds.');

  setInterval(() => {
    try {
      const posts = readMockPosts();
      const users = readMockUsers();

      // Find real users (non-system mock accounts)
      const realUsers = users.filter(
        (u) => !u._id.startsWith('mock_u_') || u._id === 'mock_u_default'
      );

      if (realUsers.length === 0) return;

      const roll = Math.random();

      if (roll < 0.6) {
        // --- Option 1: Mock Actor interacts with a real user's post ---
        // Find posts owned by real users
        const realUserPosts = posts.filter((p) =>
          realUsers.some((u) => u._id === p.userId)
        );

        if (realUserPosts.length === 0) return;

        // Choose a random real user post
        const targetPost = realUserPosts[Math.floor(Math.random() * realUserPosts.length)];
        const actor = MOCK_ACTORS[Math.floor(Math.random() * MOCK_ACTORS.length)];

        // Don't interact with own mock posts
        if (targetPost.userId === actor.userId) return;

        const owner = users.find((u) => u._id === targetPost.userId);
        if (!owner) return;

        const actionType = Math.random() < 0.5 ? 'like' : 'comment';

        if (actionType === 'like') {
          // Check if already liked by this actor
          const alreadyLiked = targetPost.likes.some((l) => l.userId === actor.userId);
          if (alreadyLiked) return;

          // Add like to post
          targetPost.likes.push({
            userId: actor.userId,
            username: actor.username
          });

          // Add notification to owner
          owner.notifications = owner.notifications || [];
          owner.notifications.unshift({
            _id: 'notif_' + Math.random().toString(36).substring(2, 9),
            actorId: actor.userId,
            actorName: actor.username,
            type: 'like',
            postId: targetPost._id,
            postText: targetPost.text || 'Photo Post',
            read: false,
            createdAt: new Date().toISOString()
          });

          console.log(`🤖 Simulator: ${actor.username} liked post ${targetPost._id}`);
        } else {
          // Add comment to post
          const commentText = MOCK_COMMENTS[Math.floor(Math.random() * MOCK_COMMENTS.length)];
          targetPost.comments.push({
            _id: 'mock_c_' + Math.random().toString(36).substring(2, 9),
            userId: actor.userId,
            username: actor.username,
            comment: commentText,
            createdAt: new Date().toISOString()
          });

          // Add notification to owner
          owner.notifications = owner.notifications || [];
          owner.notifications.unshift({
            _id: 'notif_' + Math.random().toString(36).substring(2, 9),
            actorId: actor.userId,
            actorName: actor.username,
            type: 'comment',
            postId: targetPost._id,
            postText: targetPost.text || 'Photo Post',
            read: false,
            createdAt: new Date().toISOString()
          });

          console.log(`🤖 Simulator: ${actor.username} commented on post ${targetPost._id}`);
        }

        saveMockPosts(posts);
        saveMockUsers(users);
      } else if (roll < 0.9) {
        // --- Option 2: Mock User creates a new entertaining post ---
        const actor = MOCK_ACTORS[Math.floor(Math.random() * MOCK_ACTORS.length)];
        const template = MOCK_NEW_POSTS[Math.floor(Math.random() * MOCK_NEW_POSTS.length)];

        // Avoid adding the exact same post text if it's already recently posted
        const textExists = posts.slice(0, 5).some((p) => p.text === template.text);
        if (textExists) return;

        const newPost = {
          _id: 'mock_p_' + Math.random().toString(36).substring(2, 9),
          userId: actor.userId,
          username: actor.username,
          text: template.text,
          image: template.image,
          likes: [],
          comments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        posts.unshift(newPost);
        saveMockPosts(posts);
        console.log(`🤖 Simulator: ${actor.username} published a new post: "${template.text.substring(0, 30)}..."`);
      }
    } catch (error) {
      console.error('Error running mock activity simulator:', error);
    }
  }, 30000);
};
