import { Link } from 'react-router-dom';
import fallbackProductImg from '../assets/Images/landscape1.jpeg';
import { getCardAttributeTags } from '../constants/productAttributes';
import { formatRupiah } from '../services/publicApi';

export default function ProductCard({ product, featuredLabel = 'Unggulan' }) {
  const imageSrc = product?.image || fallbackProductImg;
  const detailPath = `/produk/${product?.slug || product?.id || ''}`;
  const badgeLabel =
    product?.badge || (product?.isFeatured || product?.featured ? featuredLabel : '');
  const description =
    product?.shortDescription ||
    product?.description ||
    'Informasi lengkap tersedia pada halaman detail produk.';
  const attributeTags = getCardAttributeTags(product);
  const hasPrice = product?.price !== undefined && product?.price !== null;

  return (
    <Link to={detailPath} className="edu-product-card">
      <div className="edu-product-media">
        <img
          src={imageSrc}
          alt={product?.name || 'Produk Eduwisata Belik Ayu'}
          className="edu-product-img"
          loading="lazy"
          decoding="async"
          onError={(event) => {
            if (event.currentTarget.src !== fallbackProductImg) {
              event.currentTarget.src = fallbackProductImg;
            }
          }}
        />
        {badgeLabel && <span className="edu-product-badge">{badgeLabel}</span>}
      </div>

      <div className="edu-product-body">
        <h3 className="edu-product-title">{product?.name || 'Produk Eduwisata'}</h3>
        {attributeTags.length > 0 && (
          <div className="edu-product-attrs" aria-label="Atribut utama produk">
            {attributeTags.map((tag, idx) => (
              <span key={`${tag}-${idx}`} className="edu-product-attr-chip">
                {tag}
              </span>
            ))}
          </div>
        )}
        {hasPrice && (
          <div className="edu-product-price">
            {formatRupiah(product.price)}
            {product?.unit ? (
              <span className="edu-product-price-unit"> / {product.unit}</span>
            ) : null}
          </div>
        )}
        <p className="edu-product-desc">{description}</p>
        <span className="edu-product-action">Lihat Detail &rarr;</span>
      </div>
    </Link>
  );
}
