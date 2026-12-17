export default function MediaBadge({ mediaType }) {
  if (mediaType !== 'VIDEO' && mediaType !== 'CAROUSEL_ALBUM') {
    return null;
  }

  const label = mediaType === 'VIDEO' ? 'Video' : 'Carousel';

  return <span className="edu-ig-media-badge">{label}</span>;
}
