import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KTM Bikeville — Ready to Race | Coimbatore Showroom',
  description:
    'Walk into KTM Bikeville, Coimbatore. Explore five iconic motorcycles, configure finishes and lighting in 3D, stroll the riders gallery, and book a test ride.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0b0c',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Saira:wdth,wght@50..125,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ '--font-saira': "'Saira', system-ui, sans-serif" } as React.CSSProperties}>
        {children}
      </body>
    </html>
  );
}
