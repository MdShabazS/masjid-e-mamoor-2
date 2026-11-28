import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import './styles.css';
import AppBar, { TabBar } from './app-bar.jsx';
import RegisterServiceWorker from './register-sw.jsx';

// Self-hosted by Next.js at build time; no request to Google from the phone.
const body = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-body' });
const display = Fraunces({ subsets: ['latin'], display: 'swap', variable: '--font-display' });

export const metadata = {
  title: 'Masjid E Mamoor 2',
  description: 'Masjid information and management',
  applicationName: 'Masjid E Mamoor 2',
  appleWebApp: { capable: true, title: 'Mamoor 2', statusBarStyle: 'default' },
};

export const viewport = {
  themeColor: '#0b4a3a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        <AppBar />
        {children}
        <TabBar />
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
