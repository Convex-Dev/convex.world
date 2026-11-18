import { describe, expect, it } from 'vitest';
import { pageMetadata } from './metadata';

describe('page metadata', () => {
  it('sets page-specific canonical, social copy and the shared raster image', () => {
    expect(pageMetadata('/downloads', { title: 'Downloads', description: 'Download Convex.' })).toMatchObject({
      title: { absolute: 'Downloads | Convex' },
      alternates: { canonical: 'https://convex.world/downloads/' },
      openGraph: {
        title: 'Downloads | Convex', description: 'Download Convex.', url: 'https://convex.world/downloads/',
        images: [{ url: 'https://convex.world/brand/social-card.png', width: 1200, height: 630 }],
      },
      twitter: { title: 'Downloads | Convex', description: 'Download Convex.', card: 'summary_large_image' },
    });
  });

  it('does not duplicate existing branding or trailing slashes', () => {
    const meta = pageMetadata('/ai/', { title: 'Agentic Economy — Convex' });
    expect(meta.title).toEqual({ absolute: 'Agentic Economy — Convex' });
    expect(meta.alternates?.canonical).toBe('https://convex.world/ai/');
  });

  it('preserves noindex and other existing page metadata', () => {
    expect(pageMetadata('/demo', { title: 'Demo', robots: { index: false }, keywords: ['test'] })).toMatchObject({
      robots: { index: false }, keywords: ['test'],
    });
  });
});
