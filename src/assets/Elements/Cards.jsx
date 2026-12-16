import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../../services/publicApi';

function ProductCard({ product }) {
  const imageSrc =
    product?.image || 'https://placehold.co/600x360/2D4F3C/FAF7F2?text=Eduwisata+Belik+Ayu';
  const detailPath = `/produk/${product?.slug || product?.id || ''}`;

  return (
    <Col xs={12} sm={6} lg={4} className="d-flex justify-content-center">
      <Card style={{ width: '100%', maxWidth: '21rem' }} className="h-100 mx-auto shadow-sm edu-surface-card">
        <Card.Img
          variant="top"
          src={imageSrc}
          alt={product?.name || 'Produk Eduwisata'}
          style={{ height: '190px', objectFit: 'cover' }}
        />
        <Card.Body className="d-flex flex-column p-3">
          <div className="d-flex flex-column align-items-start gap-1 mb-2">
            <span className="edu-badge-promo">
              {product?.category?.name || 'Eduwisata'}
            </span>
            <span className="edu-price">
              {formatRupiah(product?.price)}
              {product?.unit ? `/${product.unit}` : ''}
            </span>
          </div>
          <Card.Title as="h3" className="edu-card-title mb-2">
            {product?.name || 'Produk'}
          </Card.Title>
          <Card.Text className="edu-card-desc flex-grow-1 mb-3">
            {product?.shortDescription ||
              product?.description ||
              'Informasi produk tersedia di detail.'}
          </Card.Text>
          <Button
            as={Link}
            to={detailPath}
            className="btn-edu-cta text-center w-100 mt-auto"
          >
            Lihat Detail
          </Button>
        </Card.Body>
      </Card>
    </Col>
  );
}

export default ProductCard;
