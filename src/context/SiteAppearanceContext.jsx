import { useEffect, useState } from 'react';
import { publicApi } from '../services/publicApi.js';
import {
  DEFAULT_APPEARANCE,
  DEFAULT_COVER_IMAGES,
  FALLBACK_SLIDE_IMAGES,
  SiteAppearanceContext,
} from './useSiteAppearance.js';

function getSafeImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function normalizeAppearance(data) {
  const rawCarousel = Array.isArray(data?.carousel) ? data.carousel : null;
  const carousel = rawCarousel
    ? rawCarousel.map((slide, idx) => {
        const fallbackImg = FALLBACK_SLIDE_IMAGES[idx % FALLBACK_SLIDE_IMAGES.length];
        return {
          id: slide.id || `slide-${idx + 1}`,
          url: getSafeImageUrl(slide.imageUrl) || fallbackImg,
          fallbackUrl: fallbackImg,
          alt: slide.alt || slide.title || `Slide ${idx + 1}`,
          title: slide.title || 'Eduwisata Belik Ayu',
          description: slide.description || '',
          href: typeof slide.href === 'string' && slide.href.trim() ? slide.href.trim() : '',
        };
      })
    : DEFAULT_APPEARANCE.carousel;

  const rawCovers = data?.covers && typeof data.covers === 'object' ? data.covers : {};
  const covers = {};
  for (const key of Object.keys(DEFAULT_COVER_IMAGES)) {
    covers[key] = getSafeImageUrl(rawCovers[key]) || DEFAULT_COVER_IMAGES[key];
  }

  return { carousel, covers };
}

export function SiteAppearanceProvider({ children }) {
  const [appearance, setAppearance] = useState(DEFAULT_APPEARANCE);

  useEffect(() => {
    let mounted = true;
    publicApi
      .getAppearance()
      .then((res) => {
        if (!mounted || !res) return;
        setAppearance(normalizeAppearance(res));
      })
      .catch(() => {
        // Fallback ke carousel dan sampul bawaan jika API belum terjangkau
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <SiteAppearanceContext.Provider value={appearance}>{children}</SiteAppearanceContext.Provider>
  );
}
