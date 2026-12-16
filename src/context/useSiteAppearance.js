import { createContext, useContext } from 'react';
import landscape1 from '../assets/Images/landscape1.jpeg';
import landscape2 from '../assets/Images/landscape2.jpeg';
import potrait1 from '../assets/Images/potrait1.jpeg';
import potrait2 from '../assets/Images/potrait2.jpeg';

export const FALLBACK_SLIDE_IMAGES = [landscape1, landscape2, potrait1];

export const DEFAULT_COVER_IMAGES = {
  products: landscape1,
  articles: landscape2,
  about: potrait1,
  partnership: potrait2,
};

export const DEFAULT_APPEARANCE = {
  carousel: [
    {
      id: 'slide-1',
      url: landscape1,
      alt: 'Pemandangan Eduwisata Belik Ayu 1',
      title: 'Eduwisata Belik Ayu',
      description: 'Wisata edukasi alam, pertanian organik, dan pemberdayaan UMKM desa.',
    },
    {
      id: 'slide-2',
      url: landscape2,
      alt: 'Pemandangan Eduwisata Belik Ayu 2',
      title: 'Belajar Bersama Alam',
      description: 'Paket kunjungan edukatif untuk pelajar, komunitas, dan keluarga.',
    },
    {
      id: 'slide-3',
      url: potrait1,
      alt: 'Produk Lokal Eduwisata Belik Ayu',
      title: 'Produk Lokal Berkualitas',
      description: 'Aneka olahan herbal, kuliner tradisional, dan kerajinan warga.',
    },
  ],
  covers: { ...DEFAULT_COVER_IMAGES },
};

export const SiteAppearanceContext = createContext(DEFAULT_APPEARANCE);

export function useSiteAppearance() {
  return useContext(SiteAppearanceContext);
}
