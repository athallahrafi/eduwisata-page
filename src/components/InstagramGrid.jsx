import { resolveInstagramMediaUrl } from '../services/instagramApi.js';
import MediaBadge from './MediaBadge.jsx';

export default function InstagramGrid({ posts = [] }) {
  if (!Array.isArray(posts) || posts.length === 0) {
    return (
      <p className="edu-section-subtitle py-4 mb-0">
        Belum ada postingan Instagram yang ditampilkan.
      </p>
    );
  }

  return (
    <div className="edu-ig-feed-grid">
      {posts.map((post) => {
        const captionText = post.caption || 'Dokumentasi kegiatan Instagram';
        const href = post.permalink || 'https://www.instagram.com/';
        return (
          <a
            key={post.id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="edu-ig-tile"
            aria-label={captionText}
          >
            <img
              src={resolveInstagramMediaUrl(post.imageUrl)}
              alt={captionText}
              loading="lazy"
              decoding="async"
              className="edu-ig-tile-img"
            />
            <MediaBadge mediaType={post.mediaType} />
            <div className="edu-ig-tile-overlay">
              <p className="edu-ig-tile-caption">{captionText}</p>
            </div>
          </a>
        );
      })}
    </div>
  );
}
