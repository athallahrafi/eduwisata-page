import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Cards from '../assets/Elements/Cards.jsx';
import PageCover from '../components/PageCover.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function ProductsPage() {
  const { products: productTexts } = useSiteTexts();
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
    <div className="pb-3">
      <PageCover pageKey="products" alt={productTexts.pageTitle} />
      <div className="mb-4">
        <h1 className="edu-h1 mb-2">{productTexts.pageTitle}</h1>
        <p className="edu-section-subtitle mb-0">{productTexts.pageSubtitle}</p>
      </div>

      {error && (
        <Alert variant="warning" className="mb-4">
          {error}
        </Alert>
      )}

      <Card className="mb-4 shadow-sm edu-surface-soft">
        <Card.Body className="p-4">
          <div className="edu-filter-label mb-2">Kategori Produk</div>
          <div className="d-flex flex-wrap gap-2 justify-content-start">
            <Button
              size="sm"
              className={`btn-edu-filter${selectedCategorySlug === 'all' ? ' is-active' : ''}`}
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
                className={`btn-edu-filter${selectedCategorySlug === cat.slug ? ' is-active' : ''}`}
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
            <p className="edu-section-subtitle mt-3 mb-0">{activeCategory.description}</p>
          )}
        </Card.Body>
      </Card>

      <h2 className="visually-hidden">Daftar Produk dan Paket</h2>
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" className="edu-spinner" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-5 edu-section-subtitle">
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
