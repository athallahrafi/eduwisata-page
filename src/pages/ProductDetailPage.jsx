import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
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
        <Spinner animation="border" className="edu-spinner" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-5 text-center">
        <Alert variant="warning" className="mb-4">
          {error || 'Produk tidak ditemukan.'}
        </Alert>
        <Button as={Link} to="/produk" className="btn-edu-cta">
          &larr; Kembali ke Daftar Produk
        </Button>
      </div>
    );
  }

  const imageSrc =
    product.image || 'https://placehold.co/800x500/2D4F3C/FAF7F2?text=Eduwisata+Belik+Ayu';

  return (
    <div className="py-3">
      <div className="mb-3">
        <Button as={Link} to="/produk" className="btn-edu-outline" size="sm">
          &larr; Kembali ke Daftar Produk
        </Button>
      </div>

      <Card className="shadow-sm edu-surface-card overflow-hidden mb-4">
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
                <span className="edu-badge-promo">
                  {product.category ? product.category.name : 'Eduwisata'}
                </span>
                {product.featured && <span className="edu-badge-official">Unggulan</span>}
                <span className="edu-badge-official">
                  {product.stock > 0 ? 'Tersedia' : 'Habis'}
                </span>
              </div>

              <h1 className="edu-h1 mb-2">{product.name}</h1>

              <div className="edu-price-detail mb-3">
                {formatRupiah(product.price)}
                {product.unit ? <span className="edu-meta ms-1">/ {product.unit}</span> : null}
              </div>

              {product.shortDescription && (
                <p className="fw-semibold mb-3">{product.shortDescription}</p>
              )}

              <div className="mb-4">
                <h2 className="edu-h2-content mb-2">Deskripsi Produk</h2>
                <p className="edu-card-desc mb-0" style={{ whiteSpace: 'pre-line' }}>
                  {product.description || product.shortDescription || 'Belum ada deskripsi lengkap.'}
                </p>
              </div>

              <div>
                <h2 className="edu-h2-content mb-2">Spesifikasi Produk</h2>
                <Table bordered responsive size="sm" className="mb-0">
                  <tbody>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label" style={{ width: '35%' }}>
                        Kategori
                      </th>
                      <td className="edu-spec-value">{product.category?.name || 'Umum'}</td>
                    </tr>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label">Harga</th>
                      <td className="edu-spec-value">
                        {formatRupiah(product.price)}
                        {product.unit ? ` / ${product.unit}` : ''}
                      </td>
                    </tr>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label">Satuan</th>
                      <td className="edu-spec-value">{product.unit || 'paket'}</td>
                    </tr>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label">Stok / Kuota</th>
                      <td className="edu-spec-value">{product.stock}</td>
                    </tr>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label">Kode / Slug</th>
                      <td className="edu-spec-value">
                        <code>{product.slug}</code>
                      </td>
                    </tr>
                    <tr>
                      <th className="edu-surface-soft edu-spec-label">Diperbarui</th>
                      <td className="edu-spec-value">
                        {formatDate(product.updatedAt || product.createdAt)}
                      </td>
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
