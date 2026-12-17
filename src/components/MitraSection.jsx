import { useEffect, useMemo, useRef, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import Spinner from 'react-bootstrap/Spinner';
import { Link } from 'react-router-dom';
import { DEFAULT_PARTNERS } from '../constants/defaultPartners.js';
import { publicApi } from '../services/publicApi.js';

export default function MitraSection() {
  const [partners, setPartners] = useState(DEFAULT_PARTNERS);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedField, setSelectedField] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightId, setSpotlightId] = useState('');
  const [activePartnerModal, setActivePartnerModal] = useState(null);

  const showcaseRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    publicApi
      .getPartners()
      .then((res) => {
        if (!mounted) return;
        if (Array.isArray(res?.items) && res.items.length > 0) {
          setPartners(res.items);
        }
      })
      .catch(() => {
        // Fallback ke daftar mitra default FAANG bila server API tidak terjangkau
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const cooperationFields = useMemo(() => {
    const fields = new Set();
    for (const item of partners) {
      if (item.cooperationField) fields.add(item.cooperationField);
    }
    return Array.from(fields);
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return partners.filter((item) => {
      if (selectedField !== 'all' && item.cooperationField !== selectedField) {
        return false;
      }
      if (!q) return true;
      const hay = [
        item.name,
        item.sector,
        item.cooperationField,
        item.cooperationScope,
        item.story,
        item.impactMetric,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [partners, selectedField, searchQuery]);

  const spotlightPartner = useMemo(() => {
    if (filteredPartners.length === 0) return null;
    if (spotlightId) {
      const matched = filteredPartners.find((item) => item.id === spotlightId);
      if (matched) return matched;
    }
    return filteredPartners[0];
  }, [filteredPartners, spotlightId]);

  const openDetailShowcase = (partnerId = '') => {
    setShowDetails(true);
    if (partnerId) {
      setSpotlightId(partnerId);
      setSelectedField('all');
      setSearchQuery('');
    }
    window.requestAnimationFrame(() => {
      showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const renderLogoGroup = (isClone = false) => (
    <div
      className={`edu-logobar-group${isClone ? ' edu-logobar-group--clone' : ''}`}
      aria-hidden={isClone || undefined}
    >
      {partners.map((partner) => (
        <button
          key={`${isClone ? 'clone-' : ''}${partner.id}`}
          type="button"
          tabIndex={isClone ? -1 : 0}
          className={`edu-logobar-item${spotlightId === partner.id ? ' is-selected' : ''}`}
          title={`${partner.name} — ${partner.cooperationField}`}
          onClick={() => openDetailShowcase(partner.id)}
        >
          {partner.logoUrl ? (
            <img
              src={partner.logoUrl}
              alt={isClone ? '' : `Logo ${partner.name}`}
              className="edu-logobar-img"
              loading="lazy"
            />
          ) : (
            <span className="fw-bold text-dark">{partner.name}</span>
          )}
          <span className="edu-logobar-caption">{partner.cooperationField}</span>
        </button>
      ))}
    </div>
  );

  return (
    <section className="mb-5" aria-label="Mitra dan Kerja Sama CSR">
      {/* Tampilan 1: Marquee bergerak ala GitHub Primer LogoSuite */}
      <div className="edu-mitra-marquee-box">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div>
            <div className="edu-eyebrow mb-1">Mitra &amp; Kolaborasi CSR</div>
            <h2 className="edu-h2-marketing mb-1">
              Dipercaya oleh Perusahaan &amp; Mitra Kolaboratif
            </h2>
            <p className="edu-section-subtitle mb-0">
              Kolaborasi strategis bersama perusahaan mitra untuk edukasi wisata, konservasi, dan
              pemberdayaan UMKM warga sekitar.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            {loading && <Spinner animation="border" size="sm" className="edu-spinner" />}
            <Button
              type="button"
              className={showDetails ? 'btn-edu-outline' : 'btn-edu-cta'}
              onClick={() => {
                if (showDetails) {
                  setShowDetails(false);
                } else {
                  openDetailShowcase();
                }
              }}
            >
              {showDetails ? 'Tutup Detail' : 'Lihat Detail →'}
            </Button>
          </div>
        </div>

        <div
          className="edu-logobar"
          role="region"
          aria-label="Deretan logo mitra bergerak Eduwisata Belik Ayu"
        >
          <div className="edu-logobar-track">
            {renderLogoGroup(false)}
            {renderLogoGroup(true)}
          </div>
        </div>
      </div>

      {/* Tampilan 2: Showcase kisah mitra & CSR ala Google Cloud Customers saat Lihat Detail ditekan */}
      {showDetails && (
        <div ref={showcaseRef} id="mitra-detail-showcase" className="edu-mitra-showcase">
          <div className="edu-surface-soft p-4 mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
              <div>
                <div className="edu-eyebrow mb-1">Kisah Mitra &amp; Dampak CSR</div>
                <h2 className="edu-h2-content mb-1">
                  Bagaimana Mitra Berkolaborasi Bersama Kami
                </h2>
                <p className="edu-section-subtitle mb-0">
                  Telusuri bentuk kerja sama, bidang program CSR, dan dampak nyata di kawasan
                  Taman Edukasi Belik Ayu.
                </p>
              </div>
              <div style={{ minWidth: '240px', maxWidth: '320px', width: '100%' }}>
                <Form.Control
                  type="search"
                  placeholder="Cari perusahaan atau program CSR..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Cari perusahaan atau program kerja sama CSR"
                />
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2" role="group" aria-label="Filter bidang kerja sama">
              <Button
                size="sm"
                className={`btn-edu-filter${selectedField === 'all' ? ' is-active' : ''}`}
                onClick={() => setSelectedField('all')}
              >
                Semua Bidang ({partners.length})
              </Button>
              {cooperationFields.map((field) => (
                <Button
                  key={field}
                  size="sm"
                  className={`btn-edu-filter${selectedField === field ? ' is-active' : ''}`}
                  onClick={() => setSelectedField(field)}
                >
                  {field}
                </Button>
              ))}
            </div>
          </div>

          {spotlightPartner && (
            <div className="edu-mitra-spotlight">
              <div className="edu-mitra-spotlight-logo">
                {spotlightPartner.logoUrl ? (
                  <img
                    src={spotlightPartner.logoUrl}
                    alt={`Logo ${spotlightPartner.name}`}
                  />
                ) : (
                  <span className="fw-bold fs-5">{spotlightPartner.name}</span>
                )}
                <span className="edu-badge-soft">{spotlightPartner.cooperationField}</span>
                {spotlightPartner.period && (
                  <span className="edu-caption">{spotlightPartner.period}</span>
                )}
              </div>

              <div>
                <div className="edu-caption fw-semibold mb-1">
                  SOROTAN KOLABORASI CSR &middot; {spotlightPartner.sector}
                </div>
                <h3 className="edu-h2-sm mb-2">
                  {spotlightPartner.name}: {spotlightPartner.cooperationScope}
                </h3>
                <p className="edu-quote-text mb-3">{spotlightPartner.story}</p>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  {spotlightPartner.impactMetric ? (
                    <span className="edu-badge-official">{spotlightPartner.impactMetric}</span>
                  ) : (
                    <span />
                  )}
                  <Button
                    type="button"
                    size="sm"
                    className="btn-edu-outline"
                    onClick={() => setActivePartnerModal(spotlightPartner)}
                  >
                    Baca Kisah Lengkap &rarr;
                  </Button>
                </div>
              </div>
            </div>
          )}

          {filteredPartners.length === 0 ? (
            <p className="edu-section-subtitle py-4 text-center">
              Tidak ada mitra yang cocok dengan kata kunci atau filter bidang tersebut.
            </p>
          ) : (
            <div className="edu-mitra-cards-grid">
              {filteredPartners.map((partner) => (
                <button
                  key={partner.id}
                  type="button"
                  className="edu-mitra-card"
                  onClick={() => setActivePartnerModal(partner)}
                >
                  <div className="edu-mitra-card-top">
                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={`Logo ${partner.name}`}
                        className="edu-mitra-card-logo"
                        loading="lazy"
                      />
                    ) : (
                      <span className="fw-bold">{partner.name}</span>
                    )}
                    <span className="edu-badge-soft">{partner.cooperationField}</span>
                  </div>

                  <h3 className="edu-card-title mb-1">{partner.name}</h3>
                  <div className="edu-caption mb-2">
                    {partner.sector}
                    {partner.period ? ` · ${partner.period}` : ''}
                  </div>

                  <p className="edu-mitra-card-scope fw-semibold">
                    {partner.cooperationScope}
                  </p>
                  <p className="edu-mitra-card-story">{partner.story}</p>

                  <div className="edu-mitra-card-footer">
                    <span className="edu-mitra-impact">
                      {partner.impactMetric || 'Program CSR Aktif'}
                    </span>
                    <span className="edu-mitra-readmore">Detail &rarr;</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Detail Kisah Mitra / CSR */}
      <Modal
        show={Boolean(activePartnerModal)}
        onHide={() => setActivePartnerModal(null)}
        centered
        size="lg"
      >
        {activePartnerModal && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="d-flex align-items-center gap-3 flex-wrap">
                {activePartnerModal.logoUrl && (
                  <img
                    src={activePartnerModal.logoUrl}
                    alt={`Logo ${activePartnerModal.name}`}
                    style={{ height: '30px', maxWidth: '130px', objectFit: 'contain' }}
                  />
                )}
                <span>{activePartnerModal.name}</span>
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="edu-badge-soft">{activePartnerModal.cooperationField}</span>
                {activePartnerModal.sector && (
                  <span className="edu-caption">{activePartnerModal.sector}</span>
                )}
                {activePartnerModal.period && (
                  <span className="edu-badge-official">{activePartnerModal.period}</span>
                )}
              </div>

              <div className="mb-3">
                <div className="edu-filter-label mb-1">Kerja Sama Dalam Bidang</div>
                <p className="fw-semibold mb-0">{activePartnerModal.cooperationScope}</p>
              </div>

              <div className="mb-3">
                <div className="edu-filter-label mb-1">Cerita &amp; Dampak Kolaborasi CSR</div>
                <p className="edu-prose mb-0">{activePartnerModal.story}</p>
              </div>

              {activePartnerModal.impactMetric && (
                <div className="edu-surface-soft p-3 d-flex align-items-center justify-content-between gap-2 flex-wrap">
                  <span className="edu-spec-label">Dampak Terukur</span>
                  <span className="edu-spec-value">{activePartnerModal.impactMetric}</span>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                {activePartnerModal.websiteUrl && (
                  <Button
                    as="a"
                    href={activePartnerModal.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-edu-outline"
                    size="sm"
                  >
                    Kunjungi Profil Perusahaan &rarr;
                  </Button>
                )}
              </div>
              <div className="d-flex gap-2">
                <Button as={Link} to="/alamat" className="btn-edu-cta" size="sm">
                  Hubungi untuk Kolaborasi CSR
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setActivePartnerModal(null)}
                >
                  Tutup
                </Button>
              </div>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </section>
  );
}
