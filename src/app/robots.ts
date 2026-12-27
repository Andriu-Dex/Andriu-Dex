import type {MetadataRoute} from 'next';
import {profile} from '@/data/content';

export default function robots(): MetadataRoute.Robots {
  const base = (profile.website ?? '').replace(/\/$/, '');
  return {rules: {userAgent: '*', allow: '/', disallow: ['/admin', '/api/']}, sitemap: base ? base+'/sitemap.xml' : undefined};
}
