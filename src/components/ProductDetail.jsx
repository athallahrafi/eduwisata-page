import { useState } from 'react';
import { Link } from 'react-router-dom';
import fallbackProductImg from '../assets/Images/landscape1.jpeg';
import { formatRupiah } from '../services/publicApi.js';
import BreadcrumbNav from './BreadcrumbNav.jsx';
import ProductCard from './ProductCard.jsx';

function ChannelIcon({ icon }) {
  const props = {
    width: 14,
    height: 14,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (icon) {
    case 'whatsapp':
      return (
        <svg {...props}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'store':
      return (
        <svg {...props}>
          <path d="M3 9l2-5h14l2 5" />
          <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
          <path d="M9 20v-6h6v6" />
        </svg>
      );
    case 'bag':
    default:
      return (
        <svg {...props}>
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
  }
}

function isEmbedVideoUrl(url = '') {
  return /youtube\.com\/embed|player\.vimeo\.com/i.test(url);
}

export default function ProductDetail({ product, relatedProducts = [], showPrice = true }) {
  const photos = Array.isArray(product?.photos) && product.photos.length > 0
    ? product.photos.slice(0, 4)
    : [fallbackProductImg];

  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  if (!product) return null;

  const safeIndex = Math.min(activeIndex, photos.length - 1);
  const activePhoto = photos[safeIndex] || fallbackProductImg;
  const isAtStart = safeIndex <= 0;
  const isAtEnd = safeIndex >= photos.length - 1;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(`${product.name} — Eduwisata Belik Ayu`);
  const shareUrl = encodeURIComponent(currentUrl);
  const shareCombined = encodeURIComponent(`${product.name} — ${currentUrl}`);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = currentUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const categoryHref = product.category?.slug
    ? `/produk?kategori=${encodeURIComponent(product.category.slug)}`
    : '/produk';

  return (
    <div className="edu-pd-page">
      {/* Breadcrumb mode rapi: Beranda > Produk > Kategori > Nama Produk */}
      <BreadcrumbNav
        className="edu-pd-breadcrumb"
        items={[
          { label: 'Beranda', to: '/' },
          { label: 'Produk', to: '/produk' },
          { label: product.category?.name || 'Eduwisata', to: categoryHref },
          { label: product.name },
        ]}
      />

      {/* Layout Utama Dua Kolom */}
      <div className="edu-pd-main">
        {/* Kolom Kiri: Galeri 1:1 + Thumbnails + Bagikan */}
        <div className="edu-pd-gallery-col">
          <div className="edu-pd-stage">
            <img
              src={activePhoto}
              alt={`${product.name} - tampilan ${safeIndex + 1}`}
              className="edu-pd-main-img"
              onError={(event) => {
                if (event.currentTarget.src !== fallbackProductImg) {
                  event.currentTarget.src = fallbackProductImg;
                }
              }}
            />

            {product.featured && (
              <div className="edu-pd-bestseller" aria-label="Produk Best Seller">
                <span>BEST</span>
                <span>SELLER</span>
              </div>
            )}

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="edu-pd-arrow edu-pd-arrow--prev"
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  disabled={isAtStart}
                  aria-label="Foto produk sebelumnya"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="edu-pd-arrow edu-pd-arrow--next"
                  onClick={() => setActiveIndex((prev) => Math.min(photos.length - 1, prev + 1))}
                  disabled={isAtEnd}
                  aria-label="Foto produk berikutnya"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {photos.length > 0 && (
            <div className="edu-pd-thumbs" role="group" aria-label="Pilih foto produk">
              {photos.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`edu-pd-thumb${idx === safeIndex ? ' is-active' : ''}`}
                  aria-label={`Lihat foto ${idx + 1} dari ${product.name}`}
                  aria-pressed={idx === safeIndex}
                >
                  <img
                    src={src}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    onError={(event) => {
                      if (event.currentTarget.src !== fallbackProductImg) {
                        event.currentTarget.src = fallbackProductImg;
                      }
                    }}
                  />
                </button>
              ))}
            </div>
          )}

          {/* Baris Bagikan */}
          <div className="edu-pd-share">
            <span className="edu-pd-share-label">Bagikan</span>
            <div className="edu-pd-share-actions">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="edu-pd-share-btn"
                aria-label="Bagikan ke Facebook"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>

              <a
                href={`https://www.threads.net/intent/post?text=${shareCombined}`}
                target="_blank"
                rel="noopener noreferrer"
                className="edu-pd-share-btn"
                aria-label="Bagikan ke Threads"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
                </svg>
              </a>

              <a
                href={`https://wa.me/?text=${shareCombined}`}
                target="_blank"
                rel="noopener noreferrer"
                className="edu-pd-share-btn"
                aria-label="Bagikan ke WhatsApp"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>

              <button
                type="button"
                className={`edu-pd-share-btn${copied ? ' is-copied' : ''}`}
                onClick={handleCopyLink}
                aria-label={copied ? 'Tautan disalin' : 'Salin tautan produk'}
              >
                {copied ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                )}
              </button>

              {copied && (
                <span className="edu-pd-copy-status" role="status" aria-live="polite">
                  Tautan disalin
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Eyebrow, H1, Subjudul, [Harga opsional], Kartu Momen, Info Strip, CTA */}
        <div className="edu-pd-info-col">
          <div className="edu-pd-eyebrow">{product.eyebrow}</div>
          <h1 className="edu-pd-title">{product.name}</h1>
          <p className="edu-pd-subtitle">{product.subtitle}</p>

          {showPrice && (
            <div className="edu-pd-price">
              {formatRupiah(product.price)}
              {product.unit ? <span className="edu-pd-price-unit"> / {product.unit}</span> : null}
            </div>
          )}

          {/* Strip Info Vertikal: Kemasan, Simpan di, & Cocok untuk */}
          <div className="edu-pd-info-strip">
            <div className="edu-pd-spec-list">
              <div className="edu-pd-spec-zone">
                <span className="edu-pd-spec-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <div>
                  <div className="edu-pd-spec-label">{product.infoStrip.durabilityLabel}</div>
                  <div className="edu-pd-spec-value">{product.infoStrip.durabilityValue}</div>
                </div>
              </div>

              <div className="edu-pd-spec-zone">
                <span className="edu-pd-spec-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
                  </svg>
                </span>
                <div>
                  <div className="edu-pd-spec-label">{product.infoStrip.storageLabel}</div>
                  <div className="edu-pd-spec-value">{product.infoStrip.storageValue}</div>
                </div>
              </div>

              <div className="edu-pd-spec-zone">
                <span className="edu-pd-spec-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </span>
                <div>
                  <div className="edu-pd-spec-label">{product.infoStrip.suitableLabel}</div>
                  <div className="edu-pd-spec-value">{product.infoStrip.suitableValue}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Blok CTA Outline "Tersedia di" */}
          <div className="edu-pd-cta-block">
            <div className="edu-pd-cta-heading">Tersedia di</div>
            <div className="edu-pd-cta-row">
              {product.purchaseChannels.map((channel) =>
                channel.external ? (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="edu-pd-cta-btn"
                    aria-label={channel.ariaLabel}
                  >
                    <ChannelIcon icon={channel.icon} />
                    <span>{channel.label}</span>
                  </a>
                ) : (
                  <Link
                    key={channel.id}
                    to={channel.href}
                    className="edu-pd-cta-btn"
                    aria-label={channel.ariaLabel}
                  >
                    <ChannelIcon icon={channel.icon} />
                    <span>{channel.label}</span>
                  </Link>
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section Bawah 1: Detail Produk + Tabel Spesifikasi Sederhana */}
      <section className="edu-pd-section">
        <h2 className="edu-pd-section-title">Detail Produk</h2>
        <p className="edu-pd-detail-text">{product.description}</p>

        {Array.isArray(product.specRows) && product.specRows.length > 0 && (
          <div className="edu-pd-spec-table-wrap">
            <h3 className="edu-pd-spec-subtitle">Spesifikasi Produk</h3>
            <table className="edu-pd-spec-table">
              <tbody>
                {product.specRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section Bawah 2: Video Produk (hanya dirender jika data video tersedia) */}
      {product.video?.url && (
        <section className="edu-pd-section">
          <h2 className="edu-pd-section-title">Video Produk</h2>
          <div className="edu-pd-video-box">
            {!videoPlaying ? (
              <>
                <img
                  src={product.video.poster || activePhoto}
                  alt={product.video.title || product.name}
                  className="edu-pd-video-poster"
                />
                <button
                  type="button"
                  className="edu-pd-video-play"
                  onClick={() => setVideoPlaying(true)}
                  aria-label={`Putar video ${product.name}`}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <polygon points="7 4 20 12 7 20 7 4" />
                  </svg>
                </button>
              </>
            ) : isEmbedVideoUrl(product.video.url) ? (
              <iframe
                src={product.video.url}
                title={product.video.title || product.name}
                className="edu-pd-video-frame"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={product.video.url}
                poster={product.video.poster || activePhoto}
                controls
                autoPlay
                playsInline
                className="edu-pd-video-frame"
              />
            )}
          </div>
        </section>
      )}

      {/* Section Bawah 3: Kamu Mungkin Juga Suka */}
      {relatedProducts.length > 0 && (
        <section className="edu-pd-section">
          <div className="edu-section-header">
            <h2 className="edu-pd-section-title mb-0">Kamu Mungkin Juga Suka</h2>
            <Link to="/produk" className="edu-action-link">
              Lihat Semua Produk &rarr;
            </Link>
          </div>
          <div className="edu-product-grid edu-product-grid--5 edu-pd-related-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} featuredLabel="Best Seller" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
