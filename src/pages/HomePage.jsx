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
import { publicApi } from '../services/publicApi.js';

import landscape1 from '../assets/Images/landscape1.jpeg';
import landscape2 from '../assets/Images/landscape2.jpeg';
import potrait1 from '../assets/Images/potrait1.jpeg';

const carouselImages = [
  {
    url: landscape1,
    alt: 'Pemandangan Landscape 1',
    title: 'Eduwisata Belik Ayu',
    description: 'Wisata edukasi alam, pertanian organik, dan pemberdayaan UMKM desa.',
  },
  {
    url: landscape2,
    alt: 'Pemandangan Landscape 2',
    title: 'Belajar Bersama Alam',
    description: 'Paket kunjungan edukatif untuk pelajar, komunitas, dan keluarga.',
  },
  {
    url: potrait1,
    alt: 'Foto Potrait 1',
    title: 'Produk Lokal Berkualitas',
    description: 'Aneka olahan herbal, kuliner tradisional, dan kerajinan warga.',
  },
];

function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [articles, setArticles] = useState([]);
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
      <div>
        <Carousel images={carouselImages} />
      </div>

      {error && (
        <Alert variant="warning" className="mt-4">
          {error}
        </Alert>
      )}

      <section className="pt-3">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2">
          <TitleSection props="Produk Kami" />
          <Button as={Link} to="/produk" variant="outline-success" size="sm">
            Lihat Semua Produk &rarr;
          </Button>
        </div>

        {categories.length > 0 && (
          <div className="d-flex flex-wrap gap-2 justify-content-center my-3">
            <Button
              size="sm"
              variant={selectedCategorySlug === 'all' ? 'success' : 'outline-success'}
              onClick={() => setSelectedCategorySlug('all')}
            >
              Semua
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={selectedCategorySlug === cat.slug ? 'success' : 'outline-success'}
                onClick={() => setSelectedCategorySlug(cat.slug)}
              >
                {cat.name}
              </Button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="text-muted text-center py-4">Belum ada produk pada kategori ini.</p>
        ) : (
          <Showcase>
            {filteredProducts.map((product) => (
              <Cards key={product.id} product={product} />
            ))}
          </Showcase>
        )}
      </section>

      <section>
        <TitleSection props="Testimoni" />
        <TestimoniLayout>
          <Testimoni />
          <Testimoni />
          <Testimoni />
          <Testimoni />
          <Testimoni />
        </TestimoniLayout>
      </section>

      <section className="pt-3">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
          <TitleSection props="Artikel Terbaru" />
          <Button as={Link} to="/artikel" variant="outline-success" size="sm">
            Lihat Semua Artikel &rarr;
          </Button>
        </div>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : (
          <Articles articles={articles} />
        )}
      </section>
    </>
  );
}

export default HomePage;
