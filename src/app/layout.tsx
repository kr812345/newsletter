import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tavyn Newsletter | AI Insights',
  description: 'High signal, low noise AI updates for builders.',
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
