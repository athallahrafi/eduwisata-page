import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Cards from '../assets/Elements/Cards.jsx';
import { publicApi } from '../services/publicApi.js';

function ProductsPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [catData, prodData] = await Promise.all([
          publicApi.getCategories({ limit: 100 }),
          publicApi.getProducts({ limit: 100 }),
        ]);
        if (!mounted) return;
        setCategories(catData?.items || []);
        setProducts(prodData?.items || []);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Gagal memuat daftar produk dan kategori.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (selectedCategorySlug === 'all') return products;
    return products.filter((p) => p.category?.slug === selectedCategorySlug);
  }, [products, selectedCategorySlug]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug) || null,
    [categories, selectedCategorySlug],
  );

  return (
    <div className="py-3">
      <div className="mb-4 text-center">
        <h2 className="fw-bold mb-2">Produk &amp; Paket Eduwisata</h2>
        <p className="text-muted mb-0">
          Pilih kategori untuk menjelajahi paket wisata edukasi, kuliner tradisional, dan produk
          UMKM Belik Ayu.
        </p>
      </div>

      {error && (
        <Alert variant="warning" className="mb-4">
          {error}
        </Alert>
      )}

      {/* Daftar Kategori */}
      <Card className="mb-4 shadow-sm border-0 bg-light">
        <Card.Body className="text-center">
          <div className="small fw-semibold text-uppercase text-muted mb-2">Kategori Produk</div>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <Button
              size="sm"
              variant={selectedCategorySlug === 'all' ? 'success' : 'outline-success'}
              onClick={() => setSelectedCategorySlug('all')}
            >
              Semua Kategori{' '}
              <Badge bg="light" text="dark" pill className="ms-1">
                {products.length}
              </Badge>
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategorySlug === cat.slug ? 'success' : 'outline-success'}
                onClick={() => setSelectedCategorySlug(cat.slug)}
              >
                {cat.name}{' '}
                <Badge bg="light" text="dark" pill className="ms-1">
                  {cat.productCount ?? 0}
                </Badge>
              </Button>
            ))}
          </div>
          {activeCategory?.description && (
            <p className="text-muted small mt-3 mb-0">{activeCategory.description}</p>
          )}
        </Card.Body>
      </Card>

      {/* Daftar Produk */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="success" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-5 text-muted">
          Belum ada produk tersedia pada kategori ini.
        </div>
      ) : (
        <Row className="g-4">
          {filteredProducts.map((product) => (
            <Cards key={product.id} product={product} />
          ))}
        </Row>
      )}
    </div>
  );
}

export default ProductsPage;
