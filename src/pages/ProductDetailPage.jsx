import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import { Link, useParams } from 'react-router-dom';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
import ProductDetail from '../components/ProductDetail.jsx';
import { normalizeProductDetail } from '../constants/productDetailData.js';
import { publicApi } from '../services/publicApi.js';

function ProductDetailPage() {
  const { slug } = useParams();
  const [rawProduct, setRawProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [outlets, setOutlets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const [data, listData, outletsData] = await Promise.all([
          publicApi.getProductBySlug(slug),
          publicApi.getProducts({ limit: 8 }).catch(() => ({ items: [] })),
          publicApi.getOutlets().catch(() => null),
        ]);
        if (!mounted) return;
        setRawProduct(data);
        setOutlets(Array.isArray(outletsData?.items) ? outletsData.items : null);
        const others = (listData?.items || [])
          .filter((item) => item.slug !== slug && item.id !== data?.id)
          .slice(0, 5);
        setRelatedProducts(others);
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

  const detailProduct = useMemo(
    () => normalizeProductDetail(rawProduct, outlets),
    [rawProduct, outlets],
  );

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" className="edu-spinner" />
      </div>
    );
  }

  if (error || !detailProduct) {
    return (
      <div className="edu-pd-page">
        <BreadcrumbNav
          className="edu-pd-breadcrumb"
          items={[
            { label: 'Beranda', to: '/' },
            { label: 'Produk', to: '/produk' },
            { label: 'Tidak Ditemukan' },
          ]}
        />
        <Alert variant="warning" className="mb-4">
          {error || 'Produk tidak ditemukan.'}
        </Alert>
        <Button as={Link} to="/produk" className="btn-edu-cta">
          &larr; Kembali ke Daftar Produk
        </Button>
      </div>
    );
  }

  return (
    <ProductDetail
      key={detailProduct.slug}
      product={detailProduct}
      relatedProducts={relatedProducts}
      showPrice
    />
  );
}

export default ProductDetailPage;
