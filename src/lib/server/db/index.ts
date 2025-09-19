import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';
import { env } from '$env/dynamic/private';

if (!env.DATABASE_URL_POOLED) throw new Error('DATABASE_URL_POOLED is not set');

const client = neon(env.DATABASE_URL_POOLED);

export const db = drizzle(client, { schema });
