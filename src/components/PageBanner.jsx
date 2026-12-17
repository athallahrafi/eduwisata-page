import { DEFAULT_COVER_IMAGES, useSiteAppearance } from '../context/useSiteAppearance';

const PAGE_BANNER_LABELS = {
  products: 'Sampul katalog produk Eduwisata Belik Ayu',
  articles: 'Sampul halaman artikel Eduwisata Belik Ayu',
  about: 'Sampul profil Eduwisata Belik Ayu',
  partnership: 'Sampul program kemitraan Eduwisata Belik Ayu',
};

export default function PageBanner({ pageKey, alt }) {
  const { covers } = useSiteAppearance();
  const fallbackSrc = DEFAULT_COVER_IMAGES[pageKey] || DEFAULT_COVER_IMAGES.products;
  const coverSrc = covers?.[pageKey] || fallbackSrc;

  return (
    <section
      className="edu-banner-bleed"
      aria-label={alt || PAGE_BANNER_LABELS[pageKey] || 'Sampul halaman'}
    >
      <img
        src={coverSrc}
        alt={alt || PAGE_BANNER_LABELS[pageKey] || 'Sampul halaman'}
        className="edu-banner-img"
        loading="eager"
        decoding="async"
        onError={(event) => {
          if (fallbackSrc && event.currentTarget.src !== fallbackSrc) {
            event.currentTarget.src = fallbackSrc;
          }
        }}
      />
    </section>
  );
}
