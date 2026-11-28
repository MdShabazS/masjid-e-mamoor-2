'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ROLE_LABELS } from '../../../../packages/api-client/identity.js';
import { formatPaiseINR } from '../../../../packages/api-client/index.js';
import { Messages, indiaToday, rpc, useManagementPage } from '../../lib/management.js';
import { EVERYONE, FINANCE_LEADERS } from '../../lib/sections.js';
import { Icon } from '../../lib/ui.jsx';

// Quick actions on Home: the most common things each role starts.
const QUICK = [
  {
    href: '/finance',
    label: 'Record donation',
    roles: EVERYONE.filter((r) => r !== 'system_admin'),
  },
  {
    href: '/finance',
    label: 'Expense',
    roles: EVERYONE.filter((r) => !['system_admin', 'data_entry'].includes(r)),
  },
  {
    href: '/advances',
    label: 'Request advance',
    roles: EVERYONE.filter((r) => !['system_admin', 'data_entry'].includes(r)),
  },
  { href: '/accounts', label: 'Add a person', roles: ['system_admin', 'president'] },
  {
    href: '/meetings',
    label: 'Schedule meeting',
    roles: ['president', 'vice_president', 'secretary', 'data_entry'],
  },
];

const quietly = (promise) => promise.catch(() => null);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** What is waiting for this person now. Each call is skipped quietly if the role cannot see it. */
async function loadWaiting(role) {
  const today = indiaToday();
  const leader = FINANCE_LEADERS.includes(role);
  const [donations, expenses, openings, advances, meetings, tasks, inbox, accounts] =
    await Promise.all([
      role === 'treasurer' ? quietly(rpc('list_pending_one_time_donations')) : null,
      ['president', 'treasurer'].includes(role) ? quietly(rpc('list_actionable_expenses')) : null,
      role === 'president' ? quietly(rpc('list_pending_finance_openings')) : null,
      role !== 'system_admin' ? quietly(rpc('list_advances')) : null,
      quietly(rpc('list_visible_committee_meetings')),
      role !== 'system_admin' ? quietly(rpc('list_visible_work_tasks')) : null,
      quietly(rpc('list_my_member_inbox', { p_limit: 25 })),
      leader || role === 'system_admin' ? quietly(rpc('list_finance_accounts')) : null,
    ]);
  const items = [];
  const add = (count, text, href, urgent = false) =>
    count && items.push({ count, text, href, urgent });
  add(
    donations?.length,
    plural(donations?.length ?? 0, 'donation to verify', 'donations to verify'),
    '/finance/review',
    true,
  );
  if (role === 'president') {
    const n = (expenses ?? []).filter((e) => e.status === 'submitted').length;
    add(n, plural(n, 'expense to approve', 'expenses to approve'), '/finance/review', true);
    add(
      openings?.length,
      plural(openings?.length ?? 0, 'opening balance to verify', 'opening balances to verify'),
      '/finance/accounts',
      true,
    );
  }
  if (role === 'treasurer') {
    const n = (expenses ?? []).filter((e) =>
      ['approved', 'partially_paid'].includes(e.status),
    ).length;
    add(
      n,
      plural(n, 'approved expense to pay', 'approved expenses to pay'),
      '/finance/review',
      true,
    );
  }
  if (['president', 'vice_president'].includes(role)) {
    const n = (advances ?? []).filter((a) => a.status === 'submitted' && !a.is_mine).length;
    add(n, plural(n, 'advance to decide', 'advances to decide'), '/advances', true);
  }
  if (role === 'treasurer') {
    const pay = (advances ?? []).filter((a) => a.status === 'approved').length;
    const settle = (advances ?? []).filter((a) => a.status === 'paid').length;
    add(pay, plural(pay, 'approved advance to pay', 'approved advances to pay'), '/advances', true);
    add(
      settle,
      plural(settle, 'advance waiting for bills', 'advances waiting for bills'),
      '/advances',
    );
  }
  const active = (meetings ?? []).filter((m) => m.status === 'active');
  for (const m of active.filter(
    (m) => m.meeting_date === today && ['invited', 'accepted'].includes(m.my_rsvp),
  ))
    items.push({
      count: 'Today',
      text: `${m.title}: check in at the masjid`,
      href: '/meetings',
      urgent: true,
    });
  const invites = active.filter((m) => m.my_rsvp === 'invited' && m.meeting_date > today).length;
  add(
    invites,
    plural(invites, 'meeting invitation to answer', 'meeting invitations to answer'),
    '/meetings',
  );
  const returned = (tasks ?? []).filter(
    (t) => t.status === 'active' && t.my_status === 'returned',
  ).length;
  add(
    returned,
    plural(returned, 'task returned for changes', 'tasks returned for changes'),
    '/tasks',
    true,
  );
  const toDo = (tasks ?? []).filter(
    (t) => t.status === 'active' && t.my_status === 'confirmed',
  ).length;
  add(toDo, plural(toDo, 'task to complete', 'tasks to complete'), '/tasks');
  const unread = (inbox ?? []).filter((n) => !n.read_at).length;
  add(unread, plural(unread, 'new notification', 'new notifications'), '/inbox');
  const money = (accounts ?? []).filter((a) => a.active !== false && a.account_kind !== 'advance');
  const total = money.reduce((sum, a) => sum + BigInt(a.balance_paise ?? 0), 0n);
  return { items, balance: money.length ? formatPaiseINR(total) : null, accounts: money.length };
}

export default function HomePage() {
  const [waiting, setWaiting] = useState(null);
  const page = useManagementPage(async (role) => setWaiting(await loadWaiting(role)));
  return (
    <main className="management home">
      <p className="greeting">Assalamu alaikum</p>
      {page.session === 'checking' && <p>Checking your account…</p>}
      {page.session === 'signed-out' && (
        <p>
          <Link href="/login">Sign in</Link> to continue.
        </p>
      )}
      <Messages error={page.error} notice="" />
      {page.session === 'ready' && page.role && (
        <>
          <h1>{ROLE_LABELS[page.role] ?? page.role}</h1>
          {waiting?.balance && (
            <Link className="summary" href="/finance/accounts">
              <span>
                Money in {waiting.accounts === 1 ? 'the account' : `${waiting.accounts} accounts`}
              </span>
              <strong>{waiting.balance}</strong>
            </Link>
          )}
          <section className="home-section" aria-labelledby="waiting-title">
            <h2 id="waiting-title">Needs you now</h2>
            {!waiting && <p className="muted">Checking what is waiting…</p>}
            {waiting && waiting.items.length === 0 && (
              <p className="all-clear">Nothing is waiting for you. JazakAllah khair.</p>
            )}
            {waiting && waiting.items.length > 0 && (
              <ul className="todo-list">
                {waiting.items.map((item) => (
                  <li key={item.text}>
                    <Link className={item.urgent ? 'todo urgent' : 'todo'} href={item.href}>
                      <span className="count">{item.count}</span>
                      <span className="text">{item.text.replace(/^\d+ /, '')}</span>
                      <span className="chev" aria-hidden="true">
                        ›
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {QUICK.some((q) => q.roles.includes(page.role)) && (
            <section className="home-section" aria-labelledby="start-title">
              <h2 id="start-title">Start something</h2>
              <div className="quick-grid">
                {QUICK.filter((q) => q.roles.includes(page.role)).map((q) => (
                  <Link key={q.label} className="quick-action" href={q.href}>
                    <Icon name="plus" size={18} />
                    {q.label}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
