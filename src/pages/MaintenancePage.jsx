import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logoBrand from '../assets/eduwisata.png';
import maintenanceCat3d from '../assets/maintenance-cat-3d.webp';
import './MaintenancePage.css';

const DEFAULT_MESSAGE =
  'Kami sedang melakukan pemeliharaan dan peningkatan server agar layanan Eduwisata Belik Ayu kembali lebih cepat, aman, dan nyaman. Mohon tunggu beberapa saat lalu muat ulang halaman.';

function GearSvg({ teeth = 10, outerR = 46, innerR = 35, holeR = 14, colorStart, colorEnd, gradId }) {
  const angles = Array.from({ length: teeth }, (_, i) => (360 / teeth) * i);
  const toothW = (Math.PI * 2 * outerR) / (teeth * 2.25);

  return (
    <svg viewBox="-52 -52 104 104" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colorStart} />
          <stop offset="100%" stopColor={colorEnd} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradId})`}>
        {angles.map((angle) => (
          <rect
            key={angle}
            x={-toothW / 2}
            y={-outerR}
            width={toothW}
            height={outerR - innerR + 6}
            rx="3"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r={innerR + 1} />
      </g>
      <circle cx="0" cy="0" r={holeR + 9} fill="rgba(255,255,255,0.18)" />
      <circle cx="0" cy="0" r={holeR} fill="#faf7f2" stroke={colorEnd} strokeWidth="2.5" />
      <circle cx="0" cy="0" r={Math.max(4, holeR * 0.42)} fill={colorEnd} opacity="0.3" />
    </svg>
  );
}

function BgGearIcon({ gradId }) {
  return (
    <GearSvg
      teeth={12}
      outerR={48}
      innerR={36}
      holeR={15}
      colorStart="currentColor"
      colorEnd="currentColor"
      gradId={gradId}
    />
  );
}

function WrenchSvg() {
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="edu-maint-wrench-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="45%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="edu-maint-wrench-hi" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g>
        <path
          d="M42.8 18.2a22 22 0 0 0-24.6 24.6L32 29l9 9-13.8 13.8a22 22 0 0 0 24.6-24.6l46 46a10.5 10.5 0 0 1-14.8 14.8l-46-46z"
          transform="translate(2 2)"
          fill="url(#edu-maint-wrench-grad)"
          stroke="#334155"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <line
          x1="49"
          y1="45"
          x2="86"
          y2="82"
          stroke="url(#edu-maint-wrench-hi)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="92.5" cy="92.5" r="4.2" fill="#faf7f2" stroke="#475569" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

function SparkSvg() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      <path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6L12 1z" />
    </svg>
  );
}

export default function MaintenancePage({
  message = '',
  estimate = '',
  isActiveMaintenance = true,
  onRetry,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Server is Under Maintenance — Eduwisata Belik Ayu';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleStageMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 8).toFixed(2)),
      ry: Number((px * 9).toFixed(2)),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleRetryClick = () => {
    if (typeof onRetry === 'function') {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  const displayMessage = (typeof message === 'string' && message.trim()) || DEFAULT_MESSAGE;
  const displayEstimate = typeof estimate === 'string' ? estimate.trim() : '';

  return (
    <div className="maint-page" role="main">
      <div className="maint-bg-gear maint-bg-gear--top">
        <BgGearIcon gradId="edu-maint-bg-gear-top" />
      </div>
      <div className="maint-bg-gear maint-bg-gear--bottom">
        <BgGearIcon gradId="edu-maint-bg-gear-bottom" />
      </div>

      <section className="maint-card" aria-labelledby="maint-heading">
        <div className="maint-brand">
          <img src={logoBrand} alt="" className="maint-brand-logo" aria-hidden="true" />
          <div>
            <span className="maint-brand-name">Eduwisata Belik Ayu</span>
            <span className="maint-brand-sub">Wisata Edukasi &amp; UMKM</span>
          </div>
        </div>

        <div className="maint-grid">
          {/* Visual 3D Animated Stage */}
          <div className="maint-stage-wrap">
            <div
              className="maint-stage"
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <div className="maint-stage-halo" aria-hidden="true" />

              {/* Interlocking Spinning Gears */}
              <div className="maint-gear maint-gear--lg">
                <GearSvg
                  teeth={12}
                  outerR={48}
                  innerR={36}
                  holeR={14}
                  colorStart="#3e6b52"
                  colorEnd="#223d2e"
                  gradId="edu-page-gear-lg"
                />
              </div>
              <div className="maint-gear maint-gear--md">
                <GearSvg
                  teeth={8}
                  outerR={47}
                  innerR={34}
                  holeR={13}
                  colorStart="#f0b429"
                  colorEnd="#b87103"
                  gradId="edu-page-gear-md"
                />
              </div>
              <div className="maint-gear maint-gear--sm">
                <GearSvg
                  teeth={6}
                  outerR={47}
                  innerR={33}
                  holeR={12}
                  colorStart="#aa629a"
                  colorEnd="#6e3562"
                  gradId="edu-page-gear-sm"
                />
              </div>

              {/* Animated Wrench */}
              <div className="maint-wrench">
                <WrenchSvg />
              </div>

              {/* Twinkling Sparks */}
              <div className="maint-spark maint-spark--1">
                <SparkSvg />
              </div>
              <div className="maint-spark maint-spark--2">
                <SparkSvg />
              </div>
              <div className="maint-spark maint-spark--3">
                <SparkSvg />
              </div>

              {/* 3D Cat Mechanic Illustration */}
              <div className="maint-cat-container">
                <img
                  src={maintenanceCat3d}
                  alt="Animasi 3D kucing memakai topi proyek kuning sedang memperbaiki server dengan kunci pas"
                  className="maint-cat-img"
                  draggable="false"
                />
                <div className="maint-cat-shadow" aria-hidden="true" />
              </div>

              <div className="maint-stage-badge">
                <span className="maint-stage-badge-dot" aria-hidden="true" />
                Sedang Memperbaiki Server...
              </div>
            </div>
          </div>

          {/* Text & Actions */}
          <div className="maint-content">
            <div className="maint-status-pill">
              <span className="maint-status-dot" aria-hidden="true" />
              503 &bull; Maintenance Mode
            </div>

            <h1 id="maint-heading" className="maint-title">
              Server is Under Maintenance
            </h1>
            <p className="maint-subtitle">
              Kami sedang melakukan pemeliharaan &amp; peningkatan sistem.
            </p>
            <p className="maint-desc">{displayMessage}</p>

            <div className="maint-estimate-box">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="maint-estimate-icon"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <div>
                <div className="maint-estimate-label">
                  {displayEstimate ? 'Estimasi Selesai' : 'Informasi Pemulihan'}
                </div>
                <div className="maint-estimate-value">
                  {displayEstimate ||
                    'Layanan akan segera kembali normal secara otomatis setelah pemeliharaan selesai.'}
                </div>
              </div>
            </div>

            <div className="maint-progress" aria-hidden="true">
              <div className="maint-progress-bar" />
            </div>

            <div className="maint-actions">
              <button
                type="button"
                className="maint-btn maint-btn--primary"
                onClick={handleRetryClick}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                  <path d="M8 16H3v5" />
                </svg>
                Muat Ulang Halaman
              </button>

              {!isActiveMaintenance && (
                <Link to="/" className="maint-btn maint-btn--secondary">
                  Kembali ke Beranda
                </Link>
              )}
            </div>

            <p className="maint-footer-note">
              Terima kasih atas kesabaran Anda. Tim teknis kami sedang bekerja keras menyelesaikan
              pemeliharaan ini.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
