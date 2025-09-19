import cuid2 from '@paralleldrive/cuid2';
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod/v4';

export const user = sqliteTable('user', {
	id: text('id').primaryKey(),
	age: integer('age'),
	username: text('username').notNull().unique(),
	passwordHash: text('password_hash').notNull()
});

export type User = typeof user.$inferSelect;

export const session = sqliteTable('session', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});

export type Session = typeof session.$inferSelect;

export const medications = sqliteTable('medications', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => cuid2.createId()),
	userId: text('user_id')
		.references(() => user.id)
		.notNull(),
	name: text('name').notNull(),
	intervalHours: integer('interval_hours').notNull(),
	lastTakenAt: integer('last_taken_at', { mode: 'timestamp' }),
	takeNextAt: integer('take_next_at', { mode: 'timestamp' }).notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date())
});

export const insertMedicationSchema = createInsertSchema(medications, {
	name: z.string().nonempty(),
	intervalHours: z.number().positive()
});

export type Medication = typeof medications.$inferSelect;
