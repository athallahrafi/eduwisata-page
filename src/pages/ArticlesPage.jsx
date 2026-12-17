import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import ArticleCard from '../components/ArticleCard.jsx';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
import PageBanner from '../components/PageBanner.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function AllTopicsIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

function TopicTagIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
      <circle cx="7.5" cy="7.5" r="1" fill="currentColor" />
    </svg>
  );
}

function ArticlesPage() {
  const { articles: articleTexts } = useSiteTexts();
  const [articles, setArticles] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadArticles = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await publicApi.getArticles({ limit: 100 });
        if (!mounted) return;
        setArticles(data?.items || []);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Gagal memuat daftar artikel.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadArticles();
    return () => {
      mounted = false;
    };
  }, []);

  const topicStats = useMemo(() => {
    const counts = new Map();
    for (const article of articles) {
      if (!article.topic) continue;
      counts.set(article.topic, (counts.get(article.topic) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (selectedTopic === 'all') return articles;
    return articles.filter((a) => a.topic === selectedTopic);
  }, [articles, selectedTopic]);

  return (
    <>
      <PageBanner pageKey="articles" alt={articleTexts.pageTitle} />

      <section className="edu-category-bar" aria-label="Filter topik artikel">
        <button
          type="button"
          className={`edu-category-bar-item${selectedTopic === 'all' ? ' is-active' : ''}`}
          aria-pressed={selectedTopic === 'all'}
          onClick={() => setSelectedTopic('all')}
        >
          <span className="edu-category-bar-icon">
            <AllTopicsIcon />
          </span>
          <span className="edu-category-bar-content">
            <span className="edu-category-bar-label">Semua Topik</span>
            <span className="edu-category-bar-count">{articles.length} artikel</span>
          </span>
        </button>

        {topicStats.map((topic) => (
          <button
            key={topic.name}
            type="button"
            className={`edu-category-bar-item${selectedTopic === topic.name ? ' is-active' : ''}`}
            aria-pressed={selectedTopic === topic.name}
            onClick={() => setSelectedTopic(topic.name)}
          >
            <span className="edu-category-bar-icon">
              <TopicTagIcon />
            </span>
            <span className="edu-category-bar-content">
              <span className="edu-category-bar-label">{topic.name}</span>
              <span className="edu-category-bar-count">{topic.count} artikel</span>
            </span>
          </button>
        ))}
      </section>

      <div className="pb-3">
        <BreadcrumbNav items={[{ label: 'Home', to: '/' }, { label: 'Artikel' }]} />

        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <h1 className="edu-h1 mb-1">{articleTexts.pageTitle}</h1>
            <p className="edu-section-subtitle mb-0">{articleTexts.pageSubtitle}</p>
          </div>

          <div className="d-inline-flex gap-2" role="group" aria-label="Pilih tampilan daftar artikel">
            <Button
              size="sm"
              className={`btn-edu-filter d-inline-flex align-items-center gap-1${viewMode === 'grid' ? ' is-active' : ''}`}
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              <span>Grid</span>
            </Button>
            <Button
              size="sm"
              className={`btn-edu-filter d-inline-flex align-items-center gap-1${viewMode === 'list' ? ' is-active' : ''}`}
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
              <span>Daftar</span>
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="warning" className="mb-4">
            {error}
          </Alert>
        )}

        <h2 className="visually-hidden">Daftar Artikel</h2>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
          </div>
        ) : filteredArticles.length === 0 ? (
          <p className="edu-section-subtitle py-4">Belum ada artikel yang dipublikasikan.</p>
        ) : (
          <div
            className={
              viewMode === 'grid' ? 'edu-article-grid--vertical' : 'edu-article-grid--list'
            }
          >
            {filteredArticles.map((article) => (
              <ArticleCard
                key={article.id || article.slug || article.title}
                article={article}
                variant={viewMode === 'grid' ? 'vertical' : 'horizontal'}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default ArticlesPage;
