import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logoBrand from '../assets/eduwisata.png';
import { useSiteTexts } from '../context/useSiteTexts';
import { publicApi } from '../services/publicApi';

const SOCIAL_BASE_URLS = {
  instagram: 'https://instagram.com/',
  tiktok: 'https://tiktok.com/@',
  whatsapp: 'https://wa.me/',
  youtube: 'https://youtube.com/@',
  facebook: 'https://facebook.com/',
}

const DOMAIN_PREFIX_PATTERNS = {
  instagram: /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/+/i,
  tiktok: /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/+@?/i,
  whatsapp: /^(?:https?:\/\/)?(?:wa\.me\/+|api\.whatsapp\.com\/send\/?\?phone=)/i,
  youtube: /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/+@?/i,
  facebook: /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/+/i,
}

function extractSocialHandle(id, rawValue) {
  if (typeof rawValue !== 'string') return '';
  let cleaned = rawValue.trim();
  const pattern = DOMAIN_PREFIX_PATTERNS[id];
  if (pattern) {
    cleaned = cleaned.replace(pattern, '');
  }
  cleaned = cleaned.replace(/^\/+|\/+$/g, '');
  if (id === 'whatsapp') {
    return cleaned.split(/[/?#]/)[0].trim();
  }
  return cleaned.split(/[?#]/)[0].replace(/^@+/, '').replace(/\/+$/, '').trim();
}

function buildFixedSocialUrl(id, rawUsername, fallbackUrl = '') {
  const baseUrl = SOCIAL_BASE_URLS[id];
  if (!baseUrl) return fallbackUrl;
  const handle = extractSocialHandle(id, rawUsername);
  if (id === 'whatsapp') {
    const digits = handle.replace(/\D/g, '');
    if (!digits) return fallbackUrl;
    const intlDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    return `${baseUrl}${intlDigits}`;
  }
  const slug = handle.replace(/\s+/g, '');
  return slug ? `${baseUrl}${slug}` : fallbackUrl || baseUrl;
}

function formatSocialDisplayUsername(id, rawUsername) {
  const trimmed = typeof rawUsername === 'string' ? rawUsername.trim() : '';
  if (!trimmed) return '';
  if (id === 'instagram' || id === 'tiktok' || id === 'youtube') {
    const handle = extractSocialHandle(id, trimmed);
    return handle ? `@${handle}` : trimmed;
  }
  return extractSocialHandle(id, trimmed) || trimmed;
}

const DEFAULT_SOCIALS = [
  {
    id: 'instagram',
    label: 'Instagram',
    username: 'naraksaberdampak.uad2026',
    url: 'https://instagram.com/naraksaberdampak.uad2026',
    enabled: true,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    username: 'eduwisata.belikayu',
    url: 'https://tiktok.com/@eduwisata.belikayu',
    enabled: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    username: '0812-0000-0001',
    url: 'https://wa.me/6281200000001',
    enabled: true,
  },
];

const DEFAULT_FOOTER_CONFIG = {
  brandSubtitle: 'Wisata Edukasi & UMKM',
  navTitle: 'Navigasi',
  navLinks: [
    { label: 'Beranda', to: '/' },
    { label: 'Produk & Paket', to: '/produk' },
    { label: 'Artikel Edukasi', to: '/artikel' },
    { label: 'Tentang Kami', to: '/tentang' },
    { label: 'Kemitraan CSR', to: '/kemitraan' },
  ],
  visitTitle: 'Kunjungan & Alamat',
  visitAddress: '',
  visitHours: '',
  visitCtaLabel: 'Lihat Peta & Panduan Akses',
  socialTitle: 'Sosial Media',
  showSocials: true,
  copyrightText: 'Seluruh hak cipta dilindungi.',
  bottomLinks: [
    { label: 'Katalog', to: '/produk' },
    { label: 'Lokasi Resmi', to: '/alamat' },
    { label: 'Kemitraan', to: '/kemitraan' },
  ],
};

function SmartFooterLink({ to, className, children }) {
  if (!to) {
    return <span className={className}>{children}</span>;
  }
  if (to.startsWith('/')) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function PlatformIcon({ id }) {
  switch (id) {
    case 'instagram':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" />
        </svg>
      );
    case 'facebook':
    default:
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
  }
}

export default function SiteFooter({ name = 'Eduwisata Belik Ayu' }) {
  const { footer, address } = useSiteTexts();
  const [socials, setSocials] = useState(DEFAULT_SOCIALS);
  const [footerConfig, setFooterConfig] = useState(DEFAULT_FOOTER_CONFIG);

  useEffect(() => {
    let mounted = true;
    publicApi
      .getFooterSocials()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res?.items)) {
          setSocials(res.items);
        }
        if (res?.config && typeof res.config === 'object') {
          setFooterConfig({
            ...DEFAULT_FOOTER_CONFIG,
            ...res.config,
            navLinks: Array.isArray(res.config.navLinks)
              ? res.config.navLinks
              : DEFAULT_FOOTER_CONFIG.navLinks,
            bottomLinks: Array.isArray(res.config.bottomLinks)
              ? res.config.bottomLinks
              : DEFAULT_FOOTER_CONFIG.bottomLinks,
          });
        }
      })
      .catch(() => {
        // Fallback ke default footer bila API tidak terjangkau
      });
    return () => {
      mounted = false;
    };
  }, []);

  const enabledSocials = footerConfig.showSocials
    ? socials.filter((item) => item?.enabled !== false && item?.username)
    : [];
  const hasSocials = enabledSocials.length > 0;

  const visitLocationText = footerConfig.visitAddress || address?.detailLocation;
  const visitHoursText = footerConfig.visitHours || address?.detailHours;

  return (
    <footer className="edu-site-footer">
      <div className="edu-container">
        <div className={`edu-footer-grid${hasSocials ? '' : ' edu-footer-grid--compact'}`}>
          {/* Kolom 1: Identitas & Tagline */}
          <div>
            <div className="edu-footer-brand-head">
              <img src={logoBrand} alt={name} className="edu-footer-logo" />
              <div>
                <div className="edu-footer-brand-name">{name}</div>
                <div className="edu-footer-brand-sub">{footerConfig.brandSubtitle}</div>
              </div>
            </div>
            <p className="edu-footer-tagline">{footer.tagline}</p>
            <div className="edu-footer-hours">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{footer.contactInfo}</span>
            </div>
          </div>

          {/* Kolom 2: Navigasi */}
          <div>
            <h2 className="edu-footer-col-title">{footerConfig.navTitle}</h2>
            <ul className="edu-footer-links">
              {footerConfig.navLinks.map((link, idx) => (
                <li key={`${link.to}-${idx}`}>
                  <SmartFooterLink to={link.to}>{link.label}</SmartFooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Informasi Kunjungan & Lokasi */}
          <div>
            <h2 className="edu-footer-col-title">{footerConfig.visitTitle}</h2>
            <div className="edu-footer-info-list">
              {visitLocationText && (
                <div className="edu-footer-info-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="edu-footer-info-icon" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{visitLocationText}</span>
                </div>
              )}
              {visitHoursText && (
                <div className="edu-footer-info-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="edu-footer-info-icon" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>{visitHoursText}</span>
                </div>
              )}
              <div>
                <Link to="/alamat" className="edu-action-link">
                  {footerConfig.visitCtaLabel} &rarr;
                </Link>
              </div>
            </div>
          </div>

          {/* Kolom 4: Sosial Media (Username diatur lewat Dashboard & bisa dinonaktifkan) */}
          {hasSocials && (
            <div>
              <h2 className="edu-footer-col-title">{footerConfig.socialTitle}</h2>
              <div className="edu-footer-social-list">
                {enabledSocials.map((item) => (
                  <SmartFooterLink
                    key={item.id}
                    to={buildFixedSocialUrl(item.id, item.username, item.url)}
                    className="edu-footer-social-row"
                  >
                    <span className="edu-footer-social-icon">
                      <PlatformIcon id={item.id} />
                    </span>
                    <span className="edu-footer-social-meta">
                      <span className="edu-footer-social-platform">{item.label}</span>
                      <span className="edu-footer-social-username">
                        {formatSocialDisplayUsername(item.id, item.username)}
                      </span>
                    </span>
                  </SmartFooterLink>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="edu-footer-bottom">
          <p className="edu-footer-copy">
            &copy; {new Date().getFullYear()} {name}. {footerConfig.copyrightText}
          </p>
          <div className="edu-footer-bottom-links">
            {footerConfig.bottomLinks.map((link, idx) => (
              <SmartFooterLink key={`${link.to}-${idx}`} to={link.to}>
                {link.label}
              </SmartFooterLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
