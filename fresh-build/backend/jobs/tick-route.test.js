import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { GET, POST } from '../../apps/web/app/api/jobs/tick/route.js';

const web = new URL('../../apps/web/', import.meta.url);

test('the schedule calls a real route once a day, always inside the first-Friday window', () => {
  const { crons } = JSON.parse(readFileSync(new URL('vercel.json', web), 'utf8'));
  assert.equal(crons.length, 1);
  assert.ok(existsSync(new URL(`app${crons[0].path}/route.js`, web)));
  // Vercel's free plan rejects anything more often than daily.
  const [, hour] = crons[0].schedule.match(/^\d{1,2} (\d{1,2}) \* \* \*$/);
  // It may start at any minute of that UTC hour. Even the first must be 10:00 or later in India
  // (UTC+5:30), and the last must still be the same India day.
  assert.ok(Number(hour) * 60 + 330 >= 10 * 60);
  assert.ok(Number(hour) * 60 + 59 + 330 < 24 * 60);
});

test('GET accepts only CRON_SECRET and POST only QUEUE_CRON_SECRET', async () => {
  const keys = ['CRON_SECRET', 'QUEUE_CRON_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
  const before = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  const realFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json(0);
  };
  const status = async (handler, secret) =>
    (
      await handler(
        new Request('https://example.test/api/jobs/tick', {
          headers: secret ? { authorization: `Bearer ${secret}` } : {},
        }),
      )
    ).status;
  try {
    for (const key of keys) delete process.env[key];
    assert.equal(await status(GET), 503);
    process.env.SUPABASE_URL = 'https://example.test';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'synthetic-test-key';
    process.env.QUEUE_CRON_SECRET = 'q'.repeat(40);
    assert.equal(await status(GET, 'undefined'), 503);
    process.env.CRON_SECRET = 'c'.repeat(40);
    assert.equal(await status(GET), 403);
    assert.equal(await status(GET, 'q'.repeat(40)), 403);
    assert.equal(await status(POST, 'c'.repeat(40)), 403);
    assert.equal(calls, 0);
    assert.equal(await status(GET, 'c'.repeat(40)), 200);
    assert.equal(calls, 4);
    // A short secret is refused even when it matches.
    process.env.CRON_SECRET = 'short';
    assert.equal(await status(GET, 'short'), 403);
  } finally {
    globalThis.fetch = realFetch;
    for (const key of keys) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  }
});
