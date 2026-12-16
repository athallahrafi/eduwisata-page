import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import { Link } from 'react-router-dom';
import Carousel from '../assets/Layout/Carousel.jsx';
import Showcase from '../assets/Layout/Showcase.jsx';
import Cards from '../assets/Elements/Cards.jsx';
import TitleSection from '../assets/Layout/TitleSection.jsx';
import Articles from '../assets/Elements/Articels.jsx';
import TestimoniLayout from '../assets/Layout/TestimoniLayout.jsx';
import Testimoni from '../assets/Elements/Testimoni.jsx';
import { useSiteAppearance } from '../context/useSiteAppearance.js';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function HomePage() {
  const { home } = useSiteTexts();
  const { carousel } = useSiteAppearance();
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
    if (selectedCategorySlug === 'all') return products;
    return products.filter((p) => p.category?.slug === selectedCategorySlug);
  }, [products, selectedCategorySlug]);

  return (
    <>
      {carousel.length > 0 && (
        <div>
          <Carousel images={carousel} />
        </div>
      )}

      <div className="pt-4 pb-1">
        <h1 className="edu-h1 mb-1">{home.pageTitle}</h1>
        <p className="edu-section-subtitle mb-0">{home.pageSubtitle}</p>
      </div>

      {error && (
        <Alert variant="warning" className="mt-4">
          {error}
        </Alert>
      )}

      <section className="edu-section-block pt-2">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2">
          <TitleSection props="Produk Kami" />
          <Button as={Link} to="/produk" className="btn-edu-outline" size="sm">
            Lihat Semua Produk &rarr;
          </Button>
        </div>

        {categories.length > 0 && (
          <div className="d-flex flex-wrap gap-2 justify-content-start my-3">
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
          <Showcase>
            {filteredProducts.map((product) => (
              <Cards key={product.id} product={product} />
            ))}
          </Showcase>
        )}
      </section>

      {!loading && testimonialsVisible && testimonials.length > 0 && (
        <section className="edu-section-block">
          <TitleSection props="Testimoni" />
          <div className="mt-3">
            <TestimoniLayout>
              {testimonials.map((item) => (
                <Testimoni key={item.id} testimonial={item} />
              ))}
            </TestimoniLayout>
          </div>
        </section>
      )}

      <section className="edu-section-block pt-2">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
          <TitleSection props="Artikel Terbaru" />
          <Button as={Link} to="/artikel" className="btn-edu-outline" size="sm">
            Lihat Semua Artikel &rarr;
          </Button>
        </div>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
          </div>
        ) : (
          <Articles articles={articles} />
        )}
      </section>
    </>
  );
}

export default HomePage;
