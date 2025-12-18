import type { Metadata, Viewport } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Shotten - Team Tracker',
  description: 'Track your weekly futsal team attendance',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Shotten',
  },
  icons: {
    icon: '/icons/icon-512x512.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#8B5CF6',
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <ServiceWorkerRegistration />
        <div className="bg-gradient-mesh-animated" />
        {children}
      </body>
    </html>
  );
}
