import type { Metadata } from 'next';
import { SITE_URL, SOCIAL_CARD_URL } from '@/data/site';
import { resolveTitle } from './structured-data';

/** Keep canonical and social metadata aligned with each page's existing copy. */
export function pageMetadata(path: string, metadata: Metadata): Metadata {
  const name = resolveTitle(metadata.title);
  const title = /\bConvex\b/.test(name) ? name : `${name} | Convex`;
  const url = `${SITE_URL}${path === '/' ? '/' : `${path.replace(/\/$/, '')}/`}`;
  return {
    ...metadata,
    title: { absolute: title },
    alternates: { ...metadata.alternates, canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Convex',
      locale: 'en_GB',
      title,
      description: metadata.description ?? undefined,
      url,
      images: [{ url: SOCIAL_CARD_URL, width: 1200, height: 630, alt: 'Convex – Engine for the agentic economy' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: metadata.description ?? undefined,
      images: [SOCIAL_CARD_URL],
      creator: '@convex_world',
    },
  };
}
