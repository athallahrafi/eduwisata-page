import { DEFAULT_COVER_IMAGES, useSiteAppearance } from '../context/useSiteAppearance.js';

function PageCover({ pageKey, alt }) {
  const { covers } = useSiteAppearance();
  const fallbackSrc = DEFAULT_COVER_IMAGES[pageKey] || DEFAULT_COVER_IMAGES.products;
  const src = covers?.[pageKey] || fallbackSrc;

  return (
    <div className="edu-page-cover-bleed mb-4">
      <img
        src={src}
        alt={alt}
        className="edu-page-cover-img"
        onError={(e) => {
          if (e.currentTarget.src !== fallbackSrc) {
            e.currentTarget.src = fallbackSrc;
          }
        }}
      />
    </div>
  );
}

export default PageCover;
