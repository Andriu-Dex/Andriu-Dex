import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {profile} from '@/data/content';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  const lang = locale === 'en' ? 'en' : 'es';
  const title = `${profile.name} | ${profile.role[lang]}`;
  const description = profile.intro[lang];
  return {
    title,
    description,
    metadataBase: profile.website ? new URL(profile.website) : undefined,
    alternates: {canonical: '/'+lang, languages: {es: '/es', en: '/en'}},
    openGraph: {title, description, url: '/'+lang, siteName: profile.name, locale: lang === 'en' ? 'en_US' : 'es_EC', type: 'website'},
  };
}

export default async function LocaleLayout({children, params}: {children: React.ReactNode; params: Promise<{locale:string}>}) {
  const {locale} = await params;
  if (locale !== 'es' && locale !== 'en') notFound();
  return children;
}
