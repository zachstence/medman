import { pgTable, integer, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod/v4';

export const user = pgTable('user', {
	id: text('id').primaryKey(),
	age: integer('age'),
	username: text('username').notNull().unique(),
	passwordHash: text('password_hash').notNull()
});

export type User = typeof user.$inferSelect;

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id),
	expiresAt: timestamp('expires_at').notNull()
});

export type Session = typeof session.$inferSelect;

export const medications = pgTable('medications', {
	id: uuid().primaryKey().defaultRandom(),
	userId: text('user_id')
		.references(() => user.id)
		.notNull(),
	name: text('name').notNull(),
	intervalHours: integer('interval_hours').notNull(),
	lastTakenAt: timestamp('last_taken_at'),
	takeNextAt: timestamp('take_next_at').notNull(),
	createdAt: timestamp('created_at').defaultNow()
});

export const insertMedicationSchema = createInsertSchema(medications, {
	name: z.string().nonempty(),
	intervalHours: z.number().positive()
});

export type Medication = typeof medications.$inferSelect;
