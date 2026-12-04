import {getLocale} from 'next-intl/server';
import './globals.css';
export const metadata = {title: 'Andriu Dex | Software Portfolio', icons:{icon:'/mark.png'}};
export default async function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang={await getLocale()}><body>{children}</body></html>;
}
