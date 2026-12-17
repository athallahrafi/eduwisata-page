import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import { Link } from 'react-router-dom';
import Testimoni from '../assets/Elements/Testimoni.jsx';
import TestimoniLayout from '../assets/Layout/TestimoniLayout.jsx';
import ArticleCard from '../components/ArticleCard.jsx';
import HeroCarousel from '../components/HeroCarousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import TrustBar from '../components/TrustBar.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function HomePage() {
  const { home } = useSiteTexts();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [articles, setArticles] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialsVisible, setTestimonialsVisible] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const loadLandingContent = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await publicApi.getLanding();
        if (!mounted) return;
        setCategories(data?.categories || []);
        setProducts(data?.latestProducts || []);
        setArticles(data?.latestArticles || []);
        setTestimonialsVisible(Boolean(data?.testimonialsVisible));
        setTestimonials(Array.isArray(data?.testimonials) ? data.testimonials : []);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Gagal memuat konten dari server.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadLandingContent();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const list =
      selectedCategorySlug === 'all'
        ? products
        : products.filter((p) => p.category?.slug === selectedCategorySlug);
    return list.slice(0, 8);
  }, [products, selectedCategorySlug]);

  return (
    <>
      <HeroCarousel />
      <TrustBar />

      <div className="mb-2">
        <h1 className="edu-h1 mb-1">{home.pageTitle}</h1>
        <p className="edu-section-subtitle mb-0">{home.pageSubtitle}</p>
      </div>

      {error && (
        <Alert variant="warning" className="mt-4">
          {error}
        </Alert>
      )}

      <section className="edu-home-section">
        <div className="edu-section-header">
          <h2 className="edu-h2-marketing mb-0">Produk Kami</h2>
          <Link to="/produk" className="edu-action-link">
            Lihat Semua Produk &rarr;
          </Link>
        </div>

        {categories.length > 0 && (
          <div className="d-flex flex-wrap gap-2 justify-content-start mb-4">
            <Button
              size="sm"
              className={`btn-edu-filter${selectedCategorySlug === 'all' ? ' is-active' : ''}`}
              onClick={() => setSelectedCategorySlug('all')}
            >
              Semua
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                className={`btn-edu-filter${selectedCategorySlug === cat.slug ? ' is-active' : ''}`}
                onClick={() => setSelectedCategorySlug(cat.slug)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="edu-section-subtitle py-4">Belum ada produk pada kategori ini.</p>
        ) : (
          <div className="edu-product-grid edu-product-grid--4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {!loading && testimonialsVisible && testimonials.length > 0 && (
        <section className="edu-home-section">
          <div className="edu-section-header">
            <h2 className="edu-h2-marketing mb-0">Testimoni Pengunjung</h2>
          </div>
          <TestimoniLayout>
            {testimonials.map((item) => (
              <Testimoni key={item.id} testimonial={item} />
            ))}
          </TestimoniLayout>
        </section>
      )}

      <section className="edu-home-section">
        <div className="edu-section-header">
          <h2 className="edu-h2-marketing mb-0">Artikel Terbaru</h2>
          <Link to="/artikel" className="edu-action-link">
            Lihat Semua Artikel &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
          </div>
        ) : articles.length === 0 ? (
          <p className="edu-section-subtitle py-4">Belum ada artikel yang dipublikasikan.</p>
        ) : (
          <div className="edu-article-grid--horizontal">
            {articles.slice(0, 4).map((article) => (
              <ArticleCard
                key={article.id || article.slug || article.title}
                article={article}
                variant="horizontal"
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default HomePage;
