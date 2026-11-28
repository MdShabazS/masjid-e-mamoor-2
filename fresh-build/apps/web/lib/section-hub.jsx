'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROLE_LABELS } from '../../../packages/api-client/identity.js';
import { userMessage } from '../../../packages/api-client/messages.js';
import { Messages, useManagementPage } from './management.js';
import { SECTIONS } from './sections.js';
import { getBrowserClient } from './supabase.js';
import { Icon } from './ui.jsx';

/** One bottom tab: the screens in it that this person's role can use. */
export default function SectionHub({ tab, showSignOut = false }) {
  const router = useRouter();
  const page = useManagementPage(null);
  const [busy, setBusy] = useState(false);
  const sections = SECTIONS.filter((s) => s.tab === tab)
    .map((s) => ({ ...s, items: s.items.filter((i) => i.roles.includes(page.role)) }))
    .filter((s) => s.items.length);

  async function signOut() {
    setBusy(true);
    try {
      await getBrowserClient().auth.signOut();
      router.replace('/login');
    } catch (cause) {
      page.setError(userMessage(cause, 'Could not sign out.'));
      setBusy(false);
    }
  }

  return (
    <main className="management">
      {page.session === 'checking' && <p className="muted">Checking your account…</p>}
      {page.session === 'signed-out' && (
        <p>
          <Link href="/login">Sign in</Link> to continue.
        </p>
      )}
      <Messages error={page.error} notice="" />
      {page.session === 'ready' && page.role && (
        <>
          {showSignOut && (
            <p className="muted">Signed in as {ROLE_LABELS[page.role] ?? page.role}.</p>
          )}
          {sections.map((section) => (
            <section key={section.title} className="home-section">
              <h2>{section.title}</h2>
              <ul className="nav-list">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>
                      <span>
                        <strong>{item.label}</strong>
                        <small>{item.note}</small>
                      </span>
                      <span className="chev">
                        <Icon name="chevron" size={20} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {showSignOut && (
            <p>
              <button className="danger wide" disabled={busy} onClick={signOut}>
                Sign out
              </button>
            </p>
          )}
        </>
      )}
    </main>
  );
}
