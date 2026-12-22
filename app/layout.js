import './theme.css';
import './app.css';
import './globals.css';
import Script from 'next/script';
import { Figtree } from 'next/font/google';

const figtree = Figtree({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata = {
  title: 'Booking Hub — Booking CRM & Token Ledger',
  description: 'A multi-user booking CRM for managing restaurant bookings, callbacks, token payments, and team access.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
};

export const viewport = {
  themeColor: '#171415',
};

const themeInit = `try{var t=JSON.parse(localStorage.getItem('bh-theme')||'{}')||{};var r=document.documentElement;if(t.a)r.style.setProperty('--accent',t.a);r.dataset.base=t.b||'warm';r.dataset.btn=t.s||'fill';r.dataset.amoled=t.m===0?'off':'on';}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-base="warm"
      data-btn="fill"
      data-amoled="on"
      suppressHydrationWarning
      className={figtree.variable}
    >
      <head>
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>
      </head>
      <body>
        {children}
        <Script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
