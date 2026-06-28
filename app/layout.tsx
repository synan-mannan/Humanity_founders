import type { Metadata, Viewport } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Jackie Jeans — Smart Fit Onboarding',
  description: 'Find your perfect denim fit in under two minutes with our AI Stylist or manual fit guide.',
  keywords: ['denim', 'jeans', 'smart fit', 'sizing', 'AI stylist', 'onboarding'],
  authors: [{ name: 'Jackie Jeans' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FDFBF7] text-[#0A1128]">
        {children}
      </body>
    </html>
  );
}
