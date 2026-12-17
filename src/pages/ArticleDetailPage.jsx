import { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useParams } from 'react-router-dom';
import fallbackArticleImg from '../assets/Images/landscape2.jpeg';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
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
        <Spinner animation="border" className="edu-spinner" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="pt-4 pb-5">
        <BreadcrumbNav items={[{ label: 'Home', to: '/' }, { label: 'Artikel', to: '/artikel' }, { label: 'Tidak Ditemukan' }]} />
        <Alert variant="warning" className="mb-4">
          {error || 'Artikel tidak ditemukan.'}
        </Alert>
        <Button as={Link} to="/artikel" className="btn-edu-cta">
          &larr; Kembali ke Daftar Artikel
        </Button>
      </div>
    );
  }

  const coverSrc = article.coverImage || fallbackArticleImg;

  return (
    <div className="pt-4 pb-3">
      <BreadcrumbNav
        items={[
          { label: 'Home', to: '/' },
          { label: 'Artikel', to: '/artikel' },
          { label: article.title },
        ]}
      />

      <Card className="edu-surface-card overflow-hidden mb-4">
        <img
          src={coverSrc}
          alt={article.title}
          className="w-100"
          style={{ maxHeight: '420px', objectFit: 'cover' }}
          onError={(event) => {
            if (event.currentTarget.src !== fallbackArticleImg) {
              event.currentTarget.src = fallbackArticleImg;
            }
          }}
        />
        <Card.Body className="p-4 p-md-5">
          <div className="mx-auto" style={{ maxWidth: '68ch' }}>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <span className="edu-badge-soft">{article.topic || 'Artikel'}</span>
              <div className="edu-caption">
                Ditulis oleh <strong>{article.authorName || 'Admin Eduwisata'}</strong> &middot;{' '}
                <span>{formatDate(article.publishedAt || article.createdAt)}</span>
              </div>
            </div>

            <h1 className="edu-h1 mb-3">{article.title}</h1>

            {article.excerpt && (
              <p className="edu-quote-text edu-accent-border-start ps-3 mb-4">
                {article.excerpt}
              </p>
            )}

            <div
              className="article-full-content edu-prose"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(article.content || '', {
                  FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
                }),
              }}
            />

            {Array.isArray(article.tags) && article.tags.length > 0 && (
              <div className="mt-4 pt-3 border-top d-flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <Badge key={tag} bg="light" text="dark" className="border edu-caption">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ArticleDetailPage;
