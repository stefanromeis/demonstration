import { createDb, type AppDatabase } from '@demonstration/shared';

let db: AppDatabase;

export function getDb(): AppDatabase {
  if (!db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('Missing DATABASE_URL environment variable');
    }
    db = createDb(connectionString);
  }
  return db;
}
