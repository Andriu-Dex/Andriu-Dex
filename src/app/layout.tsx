import {Instrument_Sans, Sora} from 'next/font/google';
import {getLocale} from 'next-intl/server';
import './globals.css';

const sans = Instrument_Sans({subsets: ['latin'], variable: '--font-sans'});
const display = Sora({subsets: ['latin'], variable: '--font-display'});

export const metadata = {title: 'Andriu Dex | Software Portfolio', icons: {icon: '/mark.png'}};

// Runs before the first paint so the page never flashes the wrong theme.
const themeScript = `try{var t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')`;

// suppressHydrationWarning: the theme script and browser extensions
// add attributes to <html> before React loads.
export default async function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang={await getLocale()} className={`${sans.variable} ${display.variable}`} suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html: themeScript}}/>{children}</body></html>;
}
