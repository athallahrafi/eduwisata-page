import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import Articles from '../assets/Elements/Articels.jsx';
import PageCover from '../components/PageCover.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function ArticlesPage() {
  const { articles: articleTexts } = useSiteTexts();
  const [articles, setArticles] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('all');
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

  const topics = useMemo(() => {
    return Array.from(new Set(articles.map((a) => a.topic).filter(Boolean)));
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (selectedTopic === 'all') return articles;
    return articles.filter((a) => a.topic === selectedTopic);
  }, [articles, selectedTopic]);

  return (
    <div className="pb-3">
      <PageCover pageKey="articles" alt={articleTexts.pageTitle} />
      <div className="mb-4">
        <h1 className="edu-h1 mb-2">{articleTexts.pageTitle}</h1>
        <p className="edu-section-subtitle mb-0">{articleTexts.pageSubtitle}</p>
      </div>

      {error && (
        <Alert variant="warning" className="mb-4">
          {error}
        </Alert>
      )}

      {topics.length > 0 && (
        <Card className="mb-4 shadow-sm edu-surface-soft">
          <Card.Body className="p-4">
            <div className="edu-filter-label mb-2">Topik Artikel</div>
            <div className="d-flex flex-wrap gap-2 justify-content-start">
              <Button
                size="sm"
                className={`btn-edu-filter${selectedTopic === 'all' ? ' is-active' : ''}`}
                onClick={() => setSelectedTopic('all')}
              >
                Semua Topik
              </Button>
              {topics.map((topic) => (
                <Button
                  key={topic}
                  size="sm"
                  className={`btn-edu-filter${selectedTopic === topic ? ' is-active' : ''}`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic}
                </Button>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}

      <h2 className="visually-hidden">Daftar Artikel</h2>
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" className="edu-spinner" />
        </div>
      ) : (
        <Articles articles={filteredArticles} />
      )}
    </div>
  );
}

export default ArticlesPage;
