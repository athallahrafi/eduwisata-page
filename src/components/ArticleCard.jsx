import { Link } from 'react-router-dom';
import fallbackArticleImg from '../assets/Images/landscape2.jpeg';
import { formatDate } from '../services/publicApi';

function estimateReadMinutes(article) {
  if (typeof article?.readMinutes === 'number' && article.readMinutes > 0) {
    return article.readMinutes;
  }
  const body = article?.content || article?.text || '';
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  if (words > 0) {
    return Math.max(1, Math.ceil(words / 200));
  }
  return 3;
}

export default function ArticleCard({ article, variant = 'horizontal' }) {
  const safeVariant = variant === 'vertical' ? 'vertical' : 'horizontal';
  const imageSrc = article?.coverImage || article?.image || fallbackArticleImg;
  const detailPath = `/artikel/${article?.slug || article?.id || ''}`;
  const topicLabel = article?.topic || 'Artikel';
  const readMinutes = estimateReadMinutes(article);
  const dateLabel = formatDate(article?.publishedAt || article?.createdAt) || 'Terbaru';

  return (
    <Link
      to={detailPath}
      className={`edu-article-card edu-article-card--${safeVariant}`}
    >
      <div className="edu-article-media">
        <img
          src={imageSrc}
          alt={article?.title || 'Artikel Eduwisata Belik Ayu'}
          className="edu-article-img"
          loading="lazy"
          decoding="async"
          onError={(event) => {
            if (event.currentTarget.src !== fallbackArticleImg) {
              event.currentTarget.src = fallbackArticleImg;
            }
          }}
        />
      </div>

      <div className="edu-article-body">
        <div>
          <span className="edu-badge-soft">{topicLabel}</span>
        </div>
        <h3 className="edu-article-title">{article?.title || 'Artikel Eduwisata'}</h3>
        <div className="edu-article-meta">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>
            {readMinutes} min read &middot; {dateLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
