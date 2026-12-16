import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';

function getSafeSocialUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function getSafeCoverUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  return getSafeSocialUrl(trimmed);
}

function Testimoni({ testimonial }) {
  if (!testimonial) return null;

  const safeSocialUrl = getSafeSocialUrl(testimonial.socialUrl);
  const coverSrc =
    getSafeCoverUrl(testimonial.coverImage) ||
    'https://placehold.co/100x100/2D4F3C/FAF7F2?text=100x100';

  return (
    <Col xs={12} sm={6} md={4} lg={3}>
      <Card className="h-100 mx-auto shadow-sm edu-surface-card">
        <Card.Body className="d-flex flex-column p-4">
          <div className="d-flex align-items-center gap-3 mb-3">
            <img
              src={coverSrc}
              alt={testimonial.title}
              width={100}
              height={100}
              style={{ width: '100px', height: '100px', objectFit: 'cover' }}
              className="rounded border flex-shrink-0"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/100x100/2D4F3C/FAF7F2?text=100x100';
              }}
            />
            <div className="min-w-0">
              <span className="edu-badge-official d-inline-block mb-2">Testimoni</span>
              <Card.Title as="h3" className="edu-card-title mb-1">
                {testimonial.title}
              </Card.Title>
              <span className="edu-meta d-block">{testimonial.author}</span>
            </div>
          </div>

          <Card.Text className="edu-quote-text flex-grow-1 mb-3">{testimonial.content}</Card.Text>

          {safeSocialUrl && (
            <Button
              as="a"
              href={safeSocialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-edu-cta w-100 mt-auto"
            >
              Lihat Testimoni
            </Button>
          )}
        </Card.Body>
      </Card>
    </Col>
  );
}

export default Testimoni;
