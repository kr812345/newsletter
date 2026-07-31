import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tavyn Newsletter | AI Insights for Builders',
  description: 'High signal, low noise AI updates for developers, founders, and tech enthusiasts. Stay ahead of the curve.',
  openGraph: {
    title: 'Tavyn Newsletter',
    description: 'High signal, low noise AI updates for builders.',
    url: 'https://news.tavyn.in',
    siteName: 'Tavyn',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tavyn Newsletter | AI Insights',
    description: 'High signal, low noise AI updates for developers.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
