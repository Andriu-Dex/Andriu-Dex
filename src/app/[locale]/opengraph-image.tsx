import {ImageResponse} from 'next/og';
import {profile} from '@/data/content';

export const size = {width: 1200, height: 630};
export const contentType = 'image/png';
export const alt = profile.name;

export default async function OpenGraphImage({params}: {params: Promise<{locale: string}>}) {
  const lang = (await params).locale === 'en' ? 'en' : 'es';
  return new ImageResponse(
    <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#07131a', color: '#eaf6f6'}}>
      <div style={{fontSize: 34, color: '#2dd4bf'}}>{profile.role[lang]}</div>
      <div style={{fontSize: 96, marginTop: 16}}>{profile.name}</div>
      <div style={{fontSize: 36, marginTop: 28, lineHeight: 1.4, color: '#93abb5'}}>{profile.intro[lang]}</div>
    </div>,
    size,
  );
}
