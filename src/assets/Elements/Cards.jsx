import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../../services/publicApi';

function ProductCard({ product }) {
  const imageSrc =
    product?.image || 'https://placehold.co/600x360/198754/ffffff?text=Eduwisata+Belik+Ayu';
  const detailPath = `/produk/${product?.slug || product?.id || ''}`;

  return (
    <Col xs={12} sm={6} lg={4} className="d-flex justify-content-center">
      <Card style={{ width: '100%', maxWidth: '20rem' }} className="h-100 mx-auto shadow-sm">
        <Card.Img
          variant="top"
          src={imageSrc}
          alt={product?.name || 'Produk Eduwisata'}
          style={{ height: '185px', objectFit: 'cover' }}
        />
        <Card.Body className="d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center mb-2 gap-1">
            {product?.category ? (
              <Badge bg={product.category.color || 'success'} pill>
                {product.category.name}
              </Badge>
            ) : (
              <Badge bg="secondary" pill>
                Eduwisata
              </Badge>
            )}
            <span className="small fw-bold text-success">
              {formatRupiah(product?.price)}
              {product?.unit ? `/${product.unit}` : ''}
            </span>
          </div>
          <Card.Title className="fs-6 fw-bold">{product?.name || 'Produk'}</Card.Title>
          <Card.Text className="small text-muted flex-grow-1">
            {product?.shortDescription ||
              product?.description ||
              'Informasi produk tersedia di detail.'}
          </Card.Text>
          <Button
            as={Link}
            to={detailPath}
            variant="success"
            className="text-center fw-semibold w-100 mt-auto"
          >
            Lihat Detail
          </Button>
        </Card.Body>
      </Card>
    </Col>
  );
}

export default ProductCard;
