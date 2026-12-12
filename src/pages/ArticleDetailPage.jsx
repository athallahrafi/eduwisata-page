import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useParams } from 'react-router-dom';
import { formatDate, publicApi } from '../services/publicApi.js';

function ArticleDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadArticle = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await publicApi.getArticleBySlug(slug);
        if (!mounted) return;
        setArticle(data);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Artikel tidak ditemukan.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (slug) {
      loadArticle();
    }
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="success" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="py-5 text-center">
        <Alert variant="warning" className="mb-4">
          {error || 'Artikel tidak ditemukan.'}
        </Alert>
        <Button as={Link} to="/artikel" variant="success">
          &larr; Kembali ke Daftar Artikel
        </Button>
      </div>
    );
  }

  const coverSrc =
    article.coverImage || 'https://placehold.co/900x450/0d9488/ffffff?text=Artikel+Eduwisata';

  return (
    <div className="py-3">
      <div className="mb-3">
        <Button as={Link} to="/artikel" variant="outline-secondary" size="sm">
          &larr; Kembali ke Daftar Artikel
        </Button>
      </div>

      <Card className="shadow-sm border-0 overflow-hidden mb-4">
        <img
          src={coverSrc}
          alt={article.title}
          className="w-100"
          style={{ maxHeight: '420px', objectFit: 'cover' }}
        />
        <Card.Body className="p-4 p-md-5">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <Badge bg="info" pill>
              {article.topic || 'Artikel'}
            </Badge>
            <div className="small text-muted">
              Ditulis oleh <strong>{article.authorName || 'Admin Eduwisata'}</strong> &middot;{' '}
              <span>{formatDate(article.publishedAt || article.createdAt)}</span>
            </div>
          </div>

          <h1 className="h2 fw-bold mb-3">{article.title}</h1>

          {article.excerpt && (
            <p className="lead fs-6 text-muted border-start border-4 border-success ps-3 mb-4">
              {article.excerpt}
            </p>
          )}

          <div
            className="article-full-content"
            style={{ lineHeight: 1.8 }}
            dangerouslySetInnerHTML={{ __html: article.content || '' }}
          />

          {Array.isArray(article.tags) && article.tags.length > 0 && (
            <div className="mt-4 pt-3 border-top d-flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <Badge key={tag} bg="light" text="dark" className="border">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

export default ArticleDetailPage;
