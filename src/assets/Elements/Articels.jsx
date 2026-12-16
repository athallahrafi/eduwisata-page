import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';
import { formatDate } from '../../services/publicApi';

function Articels({ articles = [] }) {
  if (articles.length === 0) {
    return (
      <p className="edu-section-subtitle text-center py-4">
        Belum ada artikel yang dipublikasikan.
      </p>
    );
  }

  return (
    <Row xs={1} md={2} className="g-4">
      {articles.map((article) => {
        const detailPath = `/artikel/${article.slug || article.id || ''}`;
        return (
          <Col key={article.id || article.slug || article.title}>
            <Card className="h-100 shadow-sm edu-surface-card">
              <Card.Img
                variant="top"
                src={
                  article.coverImage ||
                  article.image ||
                  'https://placehold.co/600x360/2D4F3C/FAF7F2?text=Artikel+Eduwisata'
                }
                alt={article.title}
                style={{ height: '200px', objectFit: 'cover' }}
              />
              <Card.Body className="d-flex flex-column p-4">
                <div className="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
                  <span className="edu-badge-promo">
                    {article.topic || 'Artikel'}
                  </span>
                  <span className="edu-caption">
                    {formatDate(article.publishedAt || article.createdAt)}
                  </span>
                </div>
                <Card.Title as="h3" className="edu-card-title mb-2">
                  {article.title}
                </Card.Title>
                <Card.Text className="edu-card-desc flex-grow-1 mb-3">
                  {article.excerpt || article.text}
                </Card.Text>
                <div>
                  <Button
                    as={Link}
                    to={detailPath}
                    variant="link"
                    className="edu-action-link p-0"
                  >
                    Baca Selengkapnya &rarr;
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
}

export default Articels;
