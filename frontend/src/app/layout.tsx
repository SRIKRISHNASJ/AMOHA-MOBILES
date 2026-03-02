import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import ClientAuthGuard from '@/components/layout/ClientAuthGuard';
import { LoadingBar } from '@/components/ui/LoadingBar';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'AMOHA Mobiles – Premium Smartphones Store',
    template: '%s | AMOHA Mobiles',
  },
  description:
    'Discover the latest smartphones at unbeatable prices. Shop flagship & budget mobiles from Samsung, Apple, OnePlus, Xiaomi & more with fast delivery.',
  keywords: [
    'buy mobiles online',
    'smartphones',
    'AMOHA Mobiles',
    'mobile phones',
    'best price phones',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'AMOHA Mobiles',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen flex-col bg-surface text-gray-200 antialiased">
        <LoadingBar />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1a1a2e',
              color: '#e2e8f0',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(12px)',
            },
          }}
        />
        <ClientAuthGuard>
          {children}
        </ClientAuthGuard>
      </body>
    </html>
  );
}
