// Every screen, the roles that can act on it, and the bottom tab it belongs to.
// Each page still checks the role itself; this only decides what to show.
export const FINANCE_LEADERS = ['president', 'vice_president', 'secretary', 'treasurer'];
export const EVERYONE = [
  'system_admin',
  'president',
  'vice_president',
  'secretary',
  'treasurer',
  'committee_member',
  'member',
  'data_entry',
];

export const SECTIONS = [
  {
    tab: 'money',
    title: 'Finance',
    items: [
      {
        href: '/finance',
        label: 'Donations and expenses',
        note: 'Record a donation, cash or an expense',
        roles: EVERYONE,
      },
      {
        href: '/finance/review',
        label: 'Review',
        note: 'Verify donations, approve and pay expenses',
        roles: ['president', 'treasurer'],
      },
      {
        href: '/finance/accounts',
        label: 'Accounts',
        note: 'Balances, openings, transfers',
        roles: ['system_admin', ...FINANCE_LEADERS],
      },
      { href: '/advances', label: 'Advances', note: 'Request, approve, settle', roles: EVERYONE },
      { href: '/salary', label: 'Salaries', note: 'Staff and monthly pay', roles: EVERYONE },
      {
        href: '/finance/reports',
        label: 'Reports',
        note: 'Monthly and yearly totals',
        roles: FINANCE_LEADERS,
      },
    ],
  },
  {
    tab: 'money',
    title: 'Donors',
    items: [
      {
        href: '/contributors',
        label: 'Monthly contributors',
        note: 'Enroll and see the roster',
        roles: EVERYONE,
      },
      { href: '/claims', label: 'Payment references', note: 'Monthly payments', roles: EVERYONE },
    ],
  },
  {
    tab: 'work',
    title: 'Work',
    items: [
      { href: '/tasks', label: 'Tasks', note: 'Join, complete, review', roles: EVERYONE },
      { href: '/meetings', label: 'Meetings', note: 'Invitations and check-in', roles: EVERYONE },
      {
        href: '/prayers',
        label: 'Prayer register',
        note: 'Mark the Hafiz’s prayers',
        roles: FINANCE_LEADERS,
      },
      { href: '/activity', label: 'Activity points', note: 'Your contribution', roles: EVERYONE },
    ],
  },
  {
    tab: 'me',
    title: 'Messages and people',
    items: [
      { href: '/inbox', label: 'Notifications', note: 'Member announcements', roles: EVERYONE },
      {
        href: '/content',
        label: 'Write announcements',
        note: 'Public and member posts',
        roles: ['president', 'vice_president', 'secretary', 'data_entry'],
      },
      {
        href: '/accounts',
        label: 'People and roles',
        note: 'Add people, reset passwords',
        roles: ['system_admin', 'president'],
      },
      { href: '/profile', label: 'My profile', note: 'Your account', roles: EVERYONE },
    ],
  },
];

export const TABS = [
  { id: 'home', href: '/home', label: 'Home' },
  { id: 'money', href: '/money', label: 'Money' },
  { id: 'work', href: '/work', label: 'Work' },
  { id: 'me', href: '/me', label: 'Me' },
];

// Screen title and where its back arrow goes.
const TITLES = {
  '/money': ['Money', null],
  '/work': ['Work', null],
  '/me': ['Me', null],
  '/finance': ['Donations and expenses', '/money'],
  '/finance/review': ['Review', '/money'],
  '/finance/accounts': ['Accounts', '/money'],
  '/finance/reports': ['Reports', '/money'],
  '/finance/receipt-handoff': ['Receipt handoff', '/money'],
  '/advances': ['Advances', '/money'],
  '/salary': ['Salaries', '/money'],
  '/contributors': ['Monthly contributors', '/money'],
  '/claims': ['Payment references', '/money'],
  '/tasks': ['Tasks', '/work'],
  '/meetings': ['Meetings', '/work'],
  '/prayers': ['Prayer register', '/work'],
  '/activity': ['Activity points', '/work'],
  '/inbox': ['Notifications', '/me'],
  '/content': ['Announcements', '/me'],
  '/accounts': ['People and roles', '/me'],
  '/profile': ['My profile', '/me'],
};

export function screenFor(pathname) {
  const [title, back] = TITLES[pathname] ?? [null, null];
  const section = SECTIONS.find((s) => s.items.some((i) => i.href === pathname));
  const tab =
    TITLES[pathname] && !back
      ? pathname.slice(1)
      : (section?.tab ?? (pathname === '/home' ? 'home' : null));
  return { title, back, tab };
}
