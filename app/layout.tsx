import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bitcoin Value Lens - Convert Any Price to BTC',
  description: 'Instantly convert any price to Bitcoin (BTC) and satoshis. Extract prices from URLs, screenshots, or manual entry. Track saved conversions over time.',
  keywords: 'bitcoin, btc, satoshis, sats, price converter, cryptocurrency',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
