import mongoose from 'mongoose';

const connectDB = async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('your_username')) {
    console.warn('⚠️ MONGO_URI is not configured. Running in MOCK MODE (In-Memory Database).');
    process.env.MOCK_MODE = 'true';
    return;
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.warn('⚠️ MongoDB connection failed. Falling back to MOCK MODE (In-Memory Database).');
    process.env.MOCK_MODE = 'true';
  }
};

export default connectDB;
