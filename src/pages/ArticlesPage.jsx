import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import Articles from '../assets/Elements/Articels.jsx';
import { publicApi } from '../services/publicApi.js';

function ArticlesPage() {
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
    <div className="py-3">
      <div className="mb-4 text-center">
        <h2 className="fw-bold mb-2">Artikel &amp; Berita Eduwisata</h2>
        <p className="text-muted mb-0">
          Cerita kegiatan wisata edukasi, pemberdayaan UMKM desa, dan panduan kunjungan Belik Ayu.
        </p>
      </div>

      {error && (
        <Alert variant="warning" className="mb-4">
          {error}
        </Alert>
      )}

      {topics.length > 0 && (
        <Card className="mb-4 shadow-sm border-0 bg-light">
          <Card.Body className="d-flex flex-wrap gap-2 justify-content-center">
            <Button
              size="sm"
              variant={selectedTopic === 'all' ? 'success' : 'outline-success'}
              onClick={() => setSelectedTopic('all')}
            >
              Semua Topik
            </Button>
            {topics.map((topic) => (
              <Button
                key={topic}
                size="sm"
                variant={selectedTopic === topic ? 'success' : 'outline-success'}
                onClick={() => setSelectedTopic(topic)}
              >
                {topic}
              </Button>
            ))}
          </Card.Body>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
        </div>
      ) : (
        <Articles articles={filteredArticles} />
      )}
    </div>
  );
}

export default ArticlesPage;
