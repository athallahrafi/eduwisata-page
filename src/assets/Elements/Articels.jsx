import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';
import { formatDate } from '../../services/publicApi';

function Articels({ articles = [] }) {
  if (articles.length === 0) {
    return (
      <p className="text-muted text-center py-4">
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
            <Card className="h-100 shadow-sm">
              <Card.Img
                variant="top"
                src={
                  article.coverImage ||
                  article.image ||
                  'https://placehold.co/600x360/0d9488/ffffff?text=Artikel+Eduwisata'
                }
                alt={article.title}
                style={{ height: '200px', objectFit: 'cover' }}
              />
              <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-2 small text-muted">
                  <Badge bg="info" pill>
                    {article.topic || 'Artikel'}
                  </Badge>
                  <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                </div>
                <Card.Title className="fw-bold">{article.title}</Card.Title>
                <Card.Text className="text-muted flex-grow-1">
                  {article.excerpt || article.text}
                </Card.Text>
                <div>
                  <Button
                    as={Link}
                    to={detailPath}
                    variant="link"
                    className="text-primary text-decoration-none p-0 fw-semibold"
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
