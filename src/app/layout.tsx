import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Providers } from './providers';
import { AuthHydrator } from '@/components/auth/AuthHydrator';
import { ToastContainer } from '@/components/ui/Toast';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'EcoMon — Device Monitoring Dashboard',
  description: 'Real-time EcoFlow device monitoring with SSE streaming',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        <Providers>
          <AuthHydrator>
            {children}
            <ToastContainer />
          </AuthHydrator>
        </Providers>
      </body>
    </html>
  );
}
