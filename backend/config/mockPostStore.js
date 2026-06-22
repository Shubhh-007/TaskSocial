import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data');
const mockFilePath = path.join(dataDir, 'mockPosts.json');

const ensureMockStorage = () => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(mockFilePath)) {
    fs.writeFileSync(mockFilePath, '[]', 'utf-8');
  }
};

export const readMockPosts = () => {
  ensureMockStorage();
  try {
    const raw = fs.readFileSync(mockFilePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read mock posts file:', error);
    return [];
  }
};

export const saveMockPosts = (posts) => {
  ensureMockStorage();
  try {
    fs.writeFileSync(mockFilePath, JSON.stringify(posts, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save mock posts file:', error);
  }
};
