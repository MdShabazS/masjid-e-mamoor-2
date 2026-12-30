import assert from 'node:assert/strict';
import test from 'node:test';
import { runQueueTick } from './tick.js';

test('tick denies absent/short secret before RPC and calls only queue functions', async () => {
  const secret = 'private-cron-token-more-than-32-bytes';
  let calls = 0;
  const client = {
    rpc: async (name) => {
      calls++;
      assert.match(name, /^(dispatch_first_friday_monthly_requests|queue_due_)/);
      return { data: 0 };
    },
  };
  await assert.rejects(
    () => runQueueTick({ authorization: 'Bearer wrong', secret, client }),
    /job_unauthorized/,
  );
  assert.equal(calls, 0);
  const result = await runQueueTick({ authorization: `Bearer ${secret}`, secret, client });
  assert.equal(calls, 4);
  assert.equal(Object.keys(result).length, 4);
});

test('storage failure stops tick without reporting success', async () => {
  const secret = 'private-cron-token-more-than-32-bytes';
  await assert.rejects(
    () =>
      runQueueTick({
        authorization: `Bearer ${secret}`,
        secret,
        client: { rpc: async () => ({ error: { message: 'offline' } }) },
      }),
    /job_storage_unavailable/,
  );
});

test('an ordinary day skips the first-Friday job and still runs every other queue', async () => {
  const secret = 'private-cron-token-more-than-32-bytes';
  const client = {
    rpc: async (name) =>
      name === 'dispatch_first_friday_monthly_requests'
        ? { data: null, error: { code: '22023', message: 'not_first_friday_window' } }
        : { data: 2, error: null },
  };
  assert.deepEqual(await runQueueTick({ authorization: `Bearer ${secret}`, secret, client }), {
    dispatch_first_friday_monthly_requests: 0,
    queue_due_monthly_reminders: 2,
    queue_due_committee_meeting_reminders: 2,
    queue_due_member_post_notifications: 2,
  });
});

test('one failing queue does not block the others but the tick still fails', async () => {
  const secret = 'private-cron-token-more-than-32-bytes';
  const called = [];
  const client = {
    rpc: async (name) => {
      called.push(name);
      if (name === 'queue_due_monthly_reminders') throw new Error('network');
      if (name === 'dispatch_first_friday_monthly_requests')
        return { data: null, error: { message: 'verified_qr_required' } };
      return { data: 0, error: null };
    },
  };
  await assert.rejects(
    () => runQueueTick({ authorization: `Bearer ${secret}`, secret, client }),
    /job_storage_unavailable/,
  );
  assert.equal(called.length, 4);
});
