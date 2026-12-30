import { timingSafeEqual } from 'node:crypto';

const FIRST_FRIDAY_JOB = 'dispatch_first_friday_monthly_requests';

function equalToken(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || b.length < 32) return false;
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function assertJobAuthorization(authorization, secret) {
  if (!equalToken(authorization, `Bearer ${secret}`)) throw new Error('job_unauthorized');
}

export async function runQueueTick({ authorization, secret, client, now = new Date() }) {
  assertJobAuthorization(authorization, secret);
  if (!client?.rpc || !Number.isFinite(now.getTime())) throw new Error('job_unavailable');
  const actions = [
    [FIRST_FRIDAY_JOB, { p_now: now.toISOString() }],
    ['queue_due_monthly_reminders', { p_now: now.toISOString() }],
    ['queue_due_committee_meeting_reminders', { p_now: now.toISOString() }],
    ['queue_due_member_post_notifications', {}],
  ];
  const results = {};
  let failed = false;
  // Each queue is independent: one failing must not hold back the others, but the tick still
  // reports failure at the end so it is noticed and retried. Every queue ignores duplicates.
  for (const [name, args] of actions) {
    try {
      const { data, error } = await client.rpc(name, args);
      // Monthly requests go out only on the first Friday from 10:00 India time.
      if (name === FIRST_FRIDAY_JOB && error?.message === 'not_first_friday_window')
        results[name] = 0;
      else if (error || !Number.isInteger(data)) failed = true;
      else results[name] = data;
    } catch {
      failed = true;
    }
  }
  if (failed) throw new Error('job_storage_unavailable');
  return results;
}
