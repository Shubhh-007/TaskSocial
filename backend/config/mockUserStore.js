import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const dataDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data');
const mockFilePath = path.join(dataDir, 'mockUsers.json');

const ensureMockStorage = () => {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(mockFilePath)) {
    fs.writeFileSync(mockFilePath, '[]', 'utf-8');
  }
};

export const readMockUsers = () => {
  ensureMockStorage();
  try {
    const raw = fs.readFileSync(mockFilePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to read mock users file:', error);
    return [];
  }
};

export const saveMockUsers = (users) => {
  ensureMockStorage();
  try {
    fs.writeFileSync(mockFilePath, JSON.stringify(users, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save mock users file:', error);
  }
};
