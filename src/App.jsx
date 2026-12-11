import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Spinner from 'react-bootstrap/Spinner';
import Wrap from './assets/Layout/Wrap.jsx';
import Carousel from './assets/Layout/Carousel.jsx';
import Showcase from './assets/Layout/Showcase.jsx';
import Cards from './assets/Elements/Cards.jsx';
import TitleSection from './assets/Layout/TitleSection.jsx';
import Articles from './assets/Elements/Articels.jsx';
import TestimoniLayout from './assets/Layout/TestimoniLayout.jsx';
import Testimoni from './assets/Elements/Testimoni.jsx';
import { formatDate, formatRupiah, publicApi } from './services/publicApi.js';

import landscape1 from './assets/Images/landscape1.jpeg';
import landscape2 from './assets/Images/landscape2.jpeg';
import potrait1 from './assets/Images/potrait1.jpeg';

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

function App() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [articles, setArticles] = useState([]);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeProduct, setActiveProduct] = useState(null);
  const [activeArticle, setActiveArticle] = useState(null);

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
    <Wrap name="Eduwisata Belik Ayu">
      <div id="home">
        <Carousel images={carouselImages} />
      </div>

      {error && (
        <Alert variant="warning" className="mt-4">
          {error}
        </Alert>
      )}

      <section id="products" className="pt-2">
        <TitleSection props="Produk Kami" />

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
              <Cards key={product.id} product={product} onSelect={setActiveProduct} />
            ))}
          </Showcase>
        )}
      </section>

      <section id="testimoni">
        <TitleSection props="Testimoni" />
        <TestimoniLayout>
          <Testimoni />
          <Testimoni />
          <Testimoni />
          <Testimoni />
          <Testimoni />
        </TestimoniLayout>
      </section>

      <section id="articles" className="pt-2">
        <TitleSection props="Artikel Terbaru" />
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : (
          <Articles articles={articles} onSelect={setActiveArticle} />
        )}
      </section>

      {/* Modal Detail Produk */}
      <Modal show={Boolean(activeProduct)} onHide={() => setActiveProduct(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{activeProduct?.name}</Modal.Title>
        </Modal.Header>
        {activeProduct && (
          <Modal.Body>
            <div className="row g-4">
              <div className="col-md-5">
                <img
                  src={
                    activeProduct.image ||
                    'https://placehold.co/600x360/198754/ffffff?text=Eduwisata+Belik+Ayu'
                  }
                  alt={activeProduct.name}
                  className="img-fluid rounded w-100"
                  style={{ maxHeight: '260px', objectFit: 'cover' }}
                />
              </div>
              <div className="col-md-7">
                {activeProduct.category && (
                  <Badge bg={activeProduct.category.color || 'success'} pill className="mb-2">
                    {activeProduct.category.name}
                  </Badge>
                )}
                <h4 className="text-success fw-bold mb-2">
                  {formatRupiah(activeProduct.price)}
                  {activeProduct.unit ? (
                    <span className="fs-6 fw-normal text-muted"> / {activeProduct.unit}</span>
                  ) : null}
                </h4>
                <p className="fw-medium mb-2">{activeProduct.shortDescription}</p>
                <p className="text-muted small mb-2">
                  {activeProduct.description || 'Belum ada deskripsi tambahan.'}
                </p>
                <div className="small text-muted">Stok tersedia: {activeProduct.stock}</div>
              </div>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setActiveProduct(null)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal Baca Artikel */}
      <Modal
        show={Boolean(activeArticle)}
        onHide={() => setActiveArticle(null)}
        centered
        size="lg"
        scrollable
      >
        <Modal.Header closeButton>
          <Modal.Title>{activeArticle?.title}</Modal.Title>
        </Modal.Header>
        {activeArticle && (
          <Modal.Body>
            <img
              src={
                activeArticle.coverImage ||
                'https://placehold.co/600x360/0d9488/ffffff?text=Artikel+Eduwisata'
              }
              alt={activeArticle.title}
              className="w-100 rounded mb-3"
              style={{ maxHeight: '300px', objectFit: 'cover' }}
            />
            <div className="d-flex justify-content-between align-items-center mb-3 small text-muted">
              <Badge bg="info" pill>
                {activeArticle.topic || 'Artikel'}
              </Badge>
              <span>
                Ditulis oleh <strong>{activeArticle.authorName}</strong> &middot;{' '}
                {formatDate(activeArticle.publishedAt || activeArticle.createdAt)}
              </span>
            </div>
            <div dangerouslySetInnerHTML={{ __html: activeArticle.content || '' }} />
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setActiveArticle(null)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>
    </Wrap>
  );
}

export default App;
