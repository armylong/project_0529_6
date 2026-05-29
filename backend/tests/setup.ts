import { resetDatabase, getDatabase } from '../src/database/connection';
import { seedDatabase } from '../src/database/seed';

beforeAll(() => {
  resetDatabase();
  seedDatabase();
});

afterAll(() => {
  const db = getDatabase();
  db.close();
});
