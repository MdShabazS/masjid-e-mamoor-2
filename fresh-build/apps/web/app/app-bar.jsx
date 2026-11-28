'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TABS, screenFor } from '../lib/sections.js';
import { Icon } from '../lib/ui.jsx';

// Public pages have their own header; every signed-in screen gets this bar.
const PUBLIC = new Set(['/', '/announcements', '/receipt']);

export default function AppBar() {
  const pathname = usePathname() ?? '/';
  if (PUBLIC.has(pathname)) return null;
  const { title, back } = screenFor(pathname);
  if (!title) {
    return (
      <header className="app-bar">
        <Link className="brand" href="/home" aria-label="Masjid E Mamoor 2, Home">
          <img src="/icon-192.png" alt="" width="30" height="30" />
          <span>Mamoor 2</span>
        </Link>
        {pathname === '/home' && (
          <Link className="bar-icon" href="/inbox" aria-label="Notifications">
            <Icon name="bell" />
          </Link>
        )}
      </header>
    );
  }
  return (
    <header className="app-bar">
      {back && (
        <Link className="bar-back" href={back} aria-label="Back">
          <Icon name="back" />
        </Link>
      )}
      <h1 className="bar-title">{title}</h1>
    </header>
  );
}

export function TabBar() {
  const pathname = usePathname() ?? '/';
  if (PUBLIC.has(pathname) || pathname === '/login') return null;
  const { tab } = screenFor(pathname);
  const icons = { home: 'home', money: 'wallet', work: 'work', me: 'user' };
  return (
    <nav className="tab-bar" aria-label="Main">
      {TABS.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className={tab === item.id ? 'on' : undefined}
          aria-current={tab === item.id ? 'page' : undefined}
        >
          <Icon name={icons[item.id]} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
