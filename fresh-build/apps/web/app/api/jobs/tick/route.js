import { createClient } from '@supabase/supabase-js';
import { runQueueTick } from '../../../../../../backend/jobs/tick.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function tick(request, secret) {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !url || !key) return new Response('Unavailable', { status: 503 });
  try {
    const client = createClient(url, key, { auth: { persistSession: false } });
    const result = await runQueueTick({
      authorization: request.headers.get('authorization'),
      secret,
      client,
    });
    return Response.json({ data: result }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return new Response(error.message === 'job_unauthorized' ? 'Forbidden' : 'Unavailable', {
      status: error.message === 'job_unauthorized' ? 403 : 503,
    });
  }
}

// Vercel's daily schedule (vercel.json) calls GET and sends CRON_SECRET as the bearer token.
// It runs at 05:00 UTC because the free plan starts a job at any minute of its hour: 05:00-05:59
// UTC is 10:30-11:29 in India, always after the 10:00 first-Friday opening time.
export const GET = (request) => tick(request, process.env.CRON_SECRET);

// Any other scheduler or an operator calls POST with QUEUE_CRON_SECRET.
export const POST = (request) => tick(request, process.env.QUEUE_CRON_SECRET);
