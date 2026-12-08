import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SmartCalc — Simple Calculator',
  description:
    'A fast, accurate, accessible, and secure simple calculator for basic arithmetic with operator precedence and full keyboard support.',
  openGraph: {
    title: 'SmartCalc — Simple Calculator',
    description:
      'A fast, accurate, accessible, and secure simple calculator for basic arithmetic with operator precedence and full keyboard support.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SmartCalc — Simple Calculator',
    description:
      'A fast, accurate, accessible, and secure simple calculator for basic arithmetic with operator precedence and full keyboard support.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F4F4F2',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F4F4F2] text-[#18181B] antialiased selection:bg-[#C2410C]/20 selection:text-[#18181B]"
      >
        {children}
      </body>
    </html>
  );
}
