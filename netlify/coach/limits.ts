import { createHash } from 'node:crypto';
import { and, eq, lt, or, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/netlify-db';
import { aiUsage } from '../../db/schema.ts';

const connect = () => drizzle();
let database: ReturnType<typeof connect> | undefined;

async function reserve(subject: string, now: number, dailyLimit: number, minuteLimit: number) {
  const db = database ??= connect();
  const day = Math.floor(now / 86_400_000);
  const minute = Math.floor(now / 60_000);
  const rows = await db.insert(aiUsage).values({ subject, day, minute, dayCount: 1, minuteCount: 1 })
    .onConflictDoUpdate({
      target: aiUsage.subject,
      set: {
        day,
        minute,
        dayCount: sql`case when ${aiUsage.day} = ${day} then ${aiUsage.dayCount} + 1 else 1 end`,
        minuteCount: sql`case when ${aiUsage.minute} = ${minute} then ${aiUsage.minuteCount} + 1 else 1 end`,
      },
      setWhere: and(
        or(lt(aiUsage.day, day), and(eq(aiUsage.day, day), lt(aiUsage.dayCount, dailyLimit))),
        or(lt(aiUsage.minute, minute), and(eq(aiUsage.minute, minute), lt(aiUsage.minuteCount, minuteLimit))),
      ),
    }).returning({ subject: aiUsage.subject });
  return rows.length === 1;
}

export async function allowRequest(subject: string) {
  const now = Date.now();
  const account = createHash('sha256').update(subject).digest('hex');
  return await reserve(account, now, 24, 5) && await reserve('site', now, 240, 30);
}
