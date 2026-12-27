import {Instrument_Sans, Sora} from 'next/font/google';
import {getLocale} from 'next-intl/server';
import './globals.css';

const sans = Instrument_Sans({subsets: ['latin'], variable: '--font-sans'});
const display = Sora({subsets: ['latin'], variable: '--font-display'});

export const metadata = {title: 'Andriu Dex | Software Portfolio', icons: {icon: '/mark.png'}};

// suppressHydrationWarning: browser extensions add attributes to <html> before React loads.
export default async function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang={await getLocale()} className={`${sans.variable} ${display.variable}`} suppressHydrationWarning><body>{children}</body></html>;
}
