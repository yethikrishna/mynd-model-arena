// ==============================================
// MYND Model Arena - Database Client
// ==============================================

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT || '5432');
const DB_USER = process.env.DB_USER || 'mynd';
const DB_PASSWORD = process.env.DB_PASSWORD || 'mynd123';
const DB_NAME = process.env.DB_NAME || 'mynd_arena';

const connectionString = `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

const queryClient = postgres(connectionString, {
  max: 20,
  idle_timeout: 20,
  connect_timeout: 10
});

export const db = drizzle(queryClient, { schema });

export type DB = typeof db;

export { schema };
