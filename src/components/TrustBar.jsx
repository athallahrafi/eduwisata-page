import { useSiteTexts } from '../context/useSiteTexts';

const TRUST_ITEMS = [
  {
    id: 'segar',
    textKey: 'trustBar1',
    fallbackLabel: 'Panen Langsung dari Kebun',
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    id: 'edukasi',
    textKey: 'trustBar2',
    fallbackLabel: 'Wisata Edukasi Keluarga',
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    id: 'harga',
    textKey: 'trustBar3',
    fallbackLabel: 'Harga Ramah Petani Lokal',
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
        <circle cx="7.5" cy="7.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'aman',
    textKey: 'trustBar4',
    fallbackLabel: 'Budidaya Terawat & Bersih',
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'lokasi',
    textKey: 'trustBar5',
    fallbackLabel: 'Kebun Wilayah DIY',
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
];

export default function TrustBar() {
  const { home } = useSiteTexts();

  return (
    <section className="edu-trust-bar" aria-label="Keunggulan Eduwisata Belik Ayu">
      {TRUST_ITEMS.map((item) => (
        <div key={item.id} className="edu-trust-item">
          <span className="edu-trust-icon">{item.icon}</span>
          <span className="edu-trust-text">{home?.[item.textKey] || item.fallbackLabel}</span>
        </div>
      ))}
    </section>
  );
}
