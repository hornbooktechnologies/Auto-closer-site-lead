import type { Metadata } from 'next';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import './globals.css';

export const metadata: Metadata = {
  title: 'AutoCloser — AI Outreach & Website Audit Dashboard',
  description: 'Automated lead discovery, AI website audits, video pitch generation, and WhatsApp outreach.',
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('autocloser-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased transition-colors" suppressHydrationWarning>
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
