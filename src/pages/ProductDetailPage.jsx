import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/Table';
import { Link, useParams } from 'react-router-dom';
import { formatDate, formatRupiah, publicApi } from '../services/publicApi.js';

function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await publicApi.getProductBySlug(slug);
        if (!mounted) return;
        setProduct(data);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Produk tidak ditemukan.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (slug) {
      loadProduct();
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

  if (error || !product) {
    return (
      <div className="py-5 text-center">
        <Alert variant="warning" className="mb-4">
          {error || 'Produk tidak ditemukan.'}
        </Alert>
        <Button as={Link} to="/produk" variant="success">
          &larr; Kembali ke Daftar Produk
        </Button>
      </div>
    );
  }

  const imageSrc =
    product.image || 'https://placehold.co/800x500/198754/ffffff?text=Eduwisata+Belik+Ayu';

  return (
    <div className="py-3">
      <div className="mb-3">
        <Button as={Link} to="/produk" variant="outline-secondary" size="sm">
          &larr; Kembali ke Daftar Produk
        </Button>
      </div>

      <Card className="shadow-sm border-0 overflow-hidden mb-4">
        <Card.Body className="p-4">
          <Row className="g-4 align-items-start">
            <Col md={5}>
              <img
                src={imageSrc}
                alt={product.name}
                className="img-fluid rounded border w-100"
                style={{ maxHeight: '420px', objectFit: 'cover' }}
              />
            </Col>
            <Col md={7}>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {product.category ? (
                  <Badge bg={product.category.color || 'success'} pill>
                    {product.category.name}
                  </Badge>
                ) : (
                  <Badge bg="secondary" pill>
                    Eduwisata
                  </Badge>
                )}
                {product.featured && (
                  <Badge bg="warning" text="dark" pill>
                    Unggulan
                  </Badge>
                )}
                <Badge bg={product.stock > 0 ? 'success' : 'secondary'} pill>
                  {product.stock > 0 ? 'Tersedia' : 'Habis'}
                </Badge>
              </div>

              <h1 className="h2 fw-bold mb-2">{product.name}</h1>

              <div className="fs-3 fw-bold text-success mb-3">
                {formatRupiah(product.price)}
                {product.unit ? (
                  <span className="fs-6 fw-normal text-muted"> / {product.unit}</span>
                ) : null}
              </div>

              {product.shortDescription && (
                <p className="lead fs-6 fw-medium mb-3">{product.shortDescription}</p>
              )}

              <div className="mb-4">
                <h5 className="fw-bold mb-2">Deskripsi Produk</h5>
                <p className="text-muted mb-0" style={{ whiteSpace: 'pre-line' }}>
                  {product.description || product.shortDescription || 'Belum ada deskripsi lengkap.'}
                </p>
              </div>

              <div>
                <h5 className="fw-bold mb-2">Spesifikasi Produk</h5>
                <Table bordered responsive size="sm" className="mb-0">
                  <tbody>
                    <tr>
                      <th className="bg-light" style={{ width: '35%' }}>
                        Kategori
                      </th>
                      <td>{product.category?.name || 'Umum'}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Harga</th>
                      <td>
                        {formatRupiah(product.price)}
                        {product.unit ? ` / ${product.unit}` : ''}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-light">Satuan</th>
                      <td>{product.unit || 'paket'}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Stok / Kuota</th>
                      <td>{product.stock}</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Kode / Slug</th>
                      <td>
                        <code>{product.slug}</code>
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-light">Diperbarui</th>
                      <td>{formatDate(product.updatedAt || product.createdAt)}</td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ProductDetailPage;
