import { Link } from 'react-router-dom';
import fallbackArticleImg from '../assets/Images/landscape2.jpeg';
import { formatDate } from '../services/publicApi';

const DEFAULT_SUMMARY =
  'Baca artikel selengkapnya mengenai kegiatan, produk, dan wawasan Eduwisata Belik Ayu.';

function stripHtmlToText(raw = '') {
  return String(raw || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function estimateReadMinutes(article) {
  if (typeof article?.readMinutes === 'number' && article.readMinutes > 0) {
    return article.readMinutes;
  }
  const body = stripHtmlToText(article?.content || article?.text || '');
  const words = body.split(/\s+/).filter(Boolean).length;
  if (words > 0) {
    return Math.max(1, Math.ceil(words / 200));
  }
  return 3;
}

function extractArticleSummary(article) {
  const fromExcerpt = stripHtmlToText(article?.excerpt);
  if (fromExcerpt) return fromExcerpt;
  const fromBody = stripHtmlToText(article?.content || article?.text || '');
  if (fromBody) return fromBody;
  return DEFAULT_SUMMARY;
}

function extractPrimaryTag(article, topicLabel) {
  const rawTags = Array.isArray(article?.tags) ? article.tags : [];
  const normalizedTopic = String(topicLabel || '').trim().toLowerCase();
  for (const tag of rawTags) {
    if (typeof tag !== 'string') continue;
    const cleaned = tag.replace(/^#+/, '').trim();
    if (cleaned && cleaned.toLowerCase() !== normalizedTopic) {
      return cleaned;
    }
  }
  return '';
}

export default function ArticleCard({ article, variant = 'horizontal' }) {
  const safeVariant = variant === 'vertical' ? 'vertical' : 'horizontal';
  const imageSrc = article?.coverImage || article?.image || fallbackArticleImg;
  const detailPath = `/artikel/${article?.slug || article?.id || ''}`;
  const topicLabel = article?.topic || 'Artikel';
  const secondaryTag = extractPrimaryTag(article, topicLabel);
  const summaryText = extractArticleSummary(article);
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
        <div className="edu-article-tags">
          <span className="edu-badge-soft">{topicLabel}</span>
          {secondaryTag && (
            <span className="edu-article-tag-chip">#{secondaryTag}</span>
          )}
        </div>
        <h3 className="edu-article-title">{article?.title || 'Artikel Eduwisata'}</h3>
        <p className="edu-article-excerpt">{summaryText}</p>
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
