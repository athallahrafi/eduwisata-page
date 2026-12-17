import { useEffect, useMemo, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import { useSearchParams } from 'react-router-dom';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
import PageBanner from '../components/PageBanner.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { ORCHID_LABELS, resolveCategoryType } from '../constants/productAttributes.js';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { publicApi } from '../services/publicApi.js';

function CategoryGridIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function CategoryLeafIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function ProductsPage() {
  const { products: productTexts } = useSiteTexts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter umum
  const [priceRange, setPriceRange] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  // Filter spesifik Anggrek
  const [flowerColorFilter, setFlowerColorFilter] = useState('all');
  const [growthStageFilter, setGrowthStageFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  // Filter spesifik Madu Lanceng
  const [nectarFilter, setNectarFilter] = useState('all');
  const [volumeFilter, setVolumeFilter] = useState('all');

  const selectedCategorySlug = searchParams.get('kategori') || 'all';
  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    next.delete('acara');
    if (slug === 'all') {
      next.delete('kategori');
    } else {
      next.set('kategori', slug);
    }
    setSearchParams(next, { replace: true });
    // Reset filter spesifik kategori saat berpindah kategori
    setFlowerColorFilter('all');
    setGrowthStageFilter('all');
    setDifficultyFilter('all');
    setNectarFilter('all');
    setVolumeFilter('all');
  };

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

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug) || null,
    [categories, selectedCategorySlug],
  );

  const selectedCategoryType = useMemo(
    () => (activeCategory ? resolveCategoryType(activeCategory) : resolveCategoryType({ slug: selectedCategorySlug })),
    [activeCategory, selectedCategorySlug],
  );

  const honeyFilterOptions = useMemo(() => {
    const nectars = new Set();
    const volumes = new Set();
    for (const p of products) {
      if (p.honeyAttribute?.nectarSource) nectars.add(p.honeyAttribute.nectarSource);
      if (p.honeyAttribute?.packageVolumeMl) volumes.add(Number(p.honeyAttribute.packageVolumeMl));
    }
    return {
      nectars: [...nectars].sort((a, b) => a.localeCompare(b)),
      volumes: [...volumes].sort((a, b) => a - b),
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategorySlug !== 'all' && p.category?.slug !== selectedCategorySlug) {
        return false;
      }

      if (stockFilter === 'available' && !(Number(p.stock) > 0)) {
        return false;
      }

      const price = Number(p.price) || 0;
      if (priceRange === 'under75' && price >= 75000) return false;
      if (priceRange === '75to120' && (price < 75000 || price > 120000)) return false;
      if (priceRange === 'above120' && price <= 120000) return false;

      if (selectedCategoryType === 'anggrek') {
        const oa = p.orchidAttribute;
        if (flowerColorFilter !== 'all' && oa?.flowerColor !== flowerColorFilter) return false;
        if (growthStageFilter !== 'all' && oa?.growthStage !== growthStageFilter) return false;
        if (difficultyFilter !== 'all' && oa?.careDifficulty !== difficultyFilter) return false;
      } else if (selectedCategoryType === 'madu_lanceng') {
        const ha = p.honeyAttribute;
        if (nectarFilter !== 'all' && ha?.nectarSource !== nectarFilter) return false;
        if (volumeFilter !== 'all' && Number(ha?.packageVolumeMl) !== Number(volumeFilter)) {
          return false;
        }
      }

      return true;
    });
  }, [
    products,
    selectedCategorySlug,
    stockFilter,
    priceRange,
    selectedCategoryType,
    flowerColorFilter,
    growthStageFilter,
    difficultyFilter,
    nectarFilter,
    volumeFilter,
  ]);

  const hasActiveFilter =
    priceRange !== 'all' ||
    stockFilter !== 'all' ||
    flowerColorFilter !== 'all' ||
    growthStageFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    nectarFilter !== 'all' ||
    volumeFilter !== 'all';

  const handleResetFilters = () => {
    setPriceRange('all');
    setStockFilter('all');
    setFlowerColorFilter('all');
    setGrowthStageFilter('all');
    setDifficultyFilter('all');
    setNectarFilter('all');
    setVolumeFilter('all');
  };

  return (
    <>
      <PageBanner pageKey="products" alt={productTexts.pageTitle} />

      <section className="edu-category-bar" aria-label="Filter kategori produk">
        <button
          type="button"
          className={`edu-category-bar-item${selectedCategorySlug === 'all' ? ' is-active' : ''}`}
          aria-pressed={selectedCategorySlug === 'all'}
          onClick={() => selectCategory('all')}
        >
          <span className="edu-category-bar-icon">
            <CategoryGridIcon />
          </span>
          <span className="edu-category-bar-content">
            <span className="edu-category-bar-label">Semua Kategori</span>
            <span className="edu-category-bar-count">{products.length} produk</span>
          </span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`edu-category-bar-item${selectedCategorySlug === cat.slug ? ' is-active' : ''}`}
            aria-pressed={selectedCategorySlug === cat.slug}
            onClick={() => selectCategory(cat.slug)}
          >
            <span className="edu-category-bar-icon">
              <CategoryLeafIcon />
            </span>
            <span className="edu-category-bar-content">
              <span className="edu-category-bar-label">{cat.name}</span>
              <span className="edu-category-bar-count">{cat.productCount ?? 0} produk</span>
            </span>
          </button>
        ))}
      </section>

      <div className="pb-3">
        <BreadcrumbNav items={[{ label: 'Beranda', to: '/' }, { label: 'Produk' }]} />

        <div className="mb-3">
          <h1 className="edu-h1 mb-1">{productTexts.pageTitle}</h1>
          <p className="edu-section-subtitle mb-0">
            {activeCategory?.description || productTexts.pageSubtitle}
          </p>
        </div>

        {/* Bar Filter Umum & Filter Spesifik Kategori */}
        <div className="edu-filter-panel mb-4" aria-label="Filter spesifikasi produk">
          <div className="edu-filter-row">
            <div className="edu-filter-field">
              <label htmlFor="cat-filter-price" className="edu-filter-field-label">
                Rentang Harga
              </label>
              <select
                id="cat-filter-price"
                className="form-select form-select-sm"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
              >
                <option value="all">Semua Harga</option>
                <option value="under75">Di bawah Rp 75.000</option>
                <option value="75to120">Rp 75.000 – Rp 120.000</option>
                <option value="above120">Di atas Rp 120.000</option>
              </select>
            </div>

            <div className="edu-filter-field">
              <label htmlFor="cat-filter-stock" className="edu-filter-field-label">
                Ketersediaan Stok
              </label>
              <select
                id="cat-filter-stock"
                className="form-select form-select-sm"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
              >
                <option value="all">Semua Stok</option>
                <option value="available">Tersedia (Stok &gt; 0)</option>
              </select>
            </div>

            {selectedCategoryType === 'anggrek' && (
              <>
                <div className="edu-filter-field">
                  <label htmlFor="cat-filter-color" className="edu-filter-field-label">
                    Warna Bunga
                  </label>
                  <select
                    id="cat-filter-color"
                    className="form-select form-select-sm"
                    value={flowerColorFilter}
                    onChange={(e) => setFlowerColorFilter(e.target.value)}
                  >
                    <option value="all">Semua Warna</option>
                    {Object.entries(ORCHID_LABELS.flowerColor).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="edu-filter-field">
                  <label htmlFor="cat-filter-stage" className="edu-filter-field-label">
                    Fase Pertumbuhan
                  </label>
                  <select
                    id="cat-filter-stage"
                    className="form-select form-select-sm"
                    value={growthStageFilter}
                    onChange={(e) => setGrowthStageFilter(e.target.value)}
                  >
                    <option value="all">Semua Fase</option>
                    {Object.entries(ORCHID_LABELS.growthStage).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="edu-filter-field">
                  <label htmlFor="cat-filter-diff" className="edu-filter-field-label">
                    Tingkat Kesulitan
                  </label>
                  <select
                    id="cat-filter-diff"
                    className="form-select form-select-sm"
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                  >
                    <option value="all">Semua Tingkat</option>
                    {Object.entries(ORCHID_LABELS.careDifficulty).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {selectedCategoryType === 'madu_lanceng' && (
              <>
                <div className="edu-filter-field">
                  <label htmlFor="cat-filter-nectar" className="edu-filter-field-label">
                    Sumber Nektar
                  </label>
                  <select
                    id="cat-filter-nectar"
                    className="form-select form-select-sm"
                    value={nectarFilter}
                    onChange={(e) => setNectarFilter(e.target.value)}
                  >
                    <option value="all">Semua Nektar</option>
                    {honeyFilterOptions.nectars.map((nectar) => (
                      <option key={nectar} value={nectar}>
                        {nectar}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="edu-filter-field">
                  <label htmlFor="cat-filter-volume" className="edu-filter-field-label">
                    Ukuran Kemasan
                  </label>
                  <select
                    id="cat-filter-volume"
                    className="form-select form-select-sm"
                    value={volumeFilter}
                    onChange={(e) => setVolumeFilter(e.target.value)}
                  >
                    <option value="all">Semua Ukuran</option>
                    {honeyFilterOptions.volumes.map((vol) => (
                      <option key={vol} value={String(vol)}>
                        {vol} ml
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {hasActiveFilter && (
              <div className="edu-filter-reset-wrap">
                <button
                  type="button"
                  className="btn btn-sm btn-edu-filter"
                  onClick={handleResetFilters}
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <Alert variant="warning" className="mb-4">
            {error}
          </Alert>
        )}

        <h2 className="visually-hidden">Daftar Produk</h2>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-5 edu-section-subtitle">
            Belum ada produk tersedia pada filter ini.
          </div>
        ) : (
          <div className="edu-product-grid edu-product-grid--4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default ProductsPage;
