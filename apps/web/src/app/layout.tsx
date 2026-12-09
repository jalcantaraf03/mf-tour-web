import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SPRITE } from '@/lib/sprite';
import './globals.css';

const archivo = localFont({
  src: '../fonts/Archivo-normal-100-900.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-archivo',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});
const serif = localFont({
  src: [
    { path: '../fonts/InstrumentSerif-normal-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/InstrumentSerif-italic-400.woff2', weight: '400', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-serif',
});
const mono = localFont({
  src: [
    { path: '../fonts/IBMPlexMono-normal-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/IBMPlexMono-normal-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/IBMPlexMono-normal-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'MF Tour · Traslados privados y tours desde Santiago',
  description:
    'Traslados privados al aeropuerto y tours desde Santiago: nieve, viñas, Valparaíso y Viña del Mar, Cajón del Maipo. Cotiza en un minuto y confirma por WhatsApp.',
  openGraph: {
    title: 'MF Tour · Más que un viaje, una experiencia',
    description: 'Traslados privados y tours desde Santiago. Cotiza en un minuto y confirma por WhatsApp.',
    type: 'website',
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 32'%3E%3Cpath d='M14 30 26 7l12 23z' fill='%23C2382B'/%3E%3Cpath d='M2 30 15 4l13 26z' fill='%231D4A3C'/%3E%3Cpath d='M10.4 13.6 15 4l4.6 9.6-2.3-1.6L15 14l-2.3-2z' fill='%23F3EEE4'/%3E%3C/svg%3E",
  },
};
export const viewport: Viewport = {
  themeColor: '#F3EEE4',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: SPRITE }} />
        </svg>
        {children}
      </body>
    </html>
  );
}
