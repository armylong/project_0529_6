import { getDatabase, resetDatabase } from './connection';
import { seedDatabase } from './seed';

export function initializeDatabase(): void {
  console.log('Initializing database...');
  resetDatabase();
  seedDatabase();
  console.log('Database initialization complete');
}

if (require.main === module) {
  initializeDatabase();
}
