import type {MetadataRoute} from 'next';
import {profile} from '@/data/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (profile.website ?? '').replace(/\/$/, '');
  return base ? ['/es', '/en'].map(path => ({url: base+path})) : [];
}
