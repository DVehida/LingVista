import { integer, pgTable, text } from 'drizzle-orm/pg-core';

export const aiUsage = pgTable('ai_usage', {
  subject: text('subject').primaryKey(),
  day: integer('day').notNull(),
  dayCount: integer('day_count').notNull(),
  minute: integer('minute').notNull(),
  minuteCount: integer('minute_count').notNull(),
});
