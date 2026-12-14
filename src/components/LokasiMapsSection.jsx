import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LokasiMapsSection.css';

const DEFAULT_CENTER = [-7.8014, 110.3647];
const DEFAULT_ZOOM = 10;
const PAGE_SIZE = 10;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSafeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function buildRouteUrl(store) {
  const customRoute = getSafeUrl(store.routeUrl);
  if (customRoute) return customRoute;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${store.lat},${store.lng}`,
  )}`;
}

function buildPopupHtml(store) {
  const typeClass = store.type === 'mitra' ? 'mitra' : 'brand';
  const typeLabel = store.type === 'mitra' ? 'Lokasi Wisata Mitra' : 'Eduwisata Belik Ayu';
  const safePhoto = getSafeUrl(store.photoUrl);
  const safeRoute = escapeHtml(buildRouteUrl(store));
  const safeName = escapeHtml(store.name);
  const safeAddress = escapeHtml(store.address);
  const safeHours = escapeHtml(store.openingHours);

  return `
    <div class="edu-popup-card">
      ${
        safePhoto
          ? `<img src="${escapeHtml(safePhoto)}" alt="${safeName}" class="edu-popup-img" onerror="this.style.display='none'" />`
          : ''
      }
      <span class="edu-popup-badge edu-popup-badge--${typeClass}">${escapeHtml(typeLabel)}</span>
      <h6 class="edu-popup-title">${safeName}</h6>
      ${safeAddress ? `<p class="edu-popup-meta">${safeAddress}</p>` : ''}
      ${safeHours ? `<p class="edu-popup-meta"><strong>Jam buka:</strong> ${safeHours}</p>` : ''}
      <a href="${safeRoute}" target="_blank" rel="noopener noreferrer" class="edu-popup-route-btn">
        Lihat Rute
      </a>
    </div>
  `;
}

function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function TeardropPin({ number, type, selected = false }) {
  const variant = type === 'mitra' ? 'mitra' : 'brand';
  return (
    <span
      className={`edu-pin edu-pin--${variant} edu-pin--list${selected ? ' edu-pin--selected' : ''}`}
      aria-hidden="true"
    >
      <span>{number}</span>
    </span>
  );
}

async function fetchStoresData(signal) {
  const response = await fetch('/api/stores', { signal });
  let json;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    throw new Error(json?.error || `Gagal mengambil data lokasi (${response.status})`);
  }

  return Array.isArray(json?.data) ? json.data : [];
}

function LokasiMapsSection() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState(null);

  const mapSectionRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const markersByIdRef = useRef({});
  const storesRef = useRef([]);

  const handleRetryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    fetchStoresData()
      .then((items) => {
        setStores(items);
        setError('');
      })
      .catch((err) => {
        setError(
          err?.message ||
            'Tidak dapat terhubung ke server lokasi wisata. Pastikan server API sedang berjalan.',
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchStoresData(controller.signal)
      .then((items) => {
        setStores(items);
        setError('');
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setError(
          err?.message ||
            'Tidak dapat terhubung ke server lokasi wisata. Pastikan server API sedang berjalan.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => {
      controller.abort();
    };
  }, []);

  // Inisialisasi peta Leaflet sekali (aman untuk React StrictMode)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = layerGroup;

    requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      markersByIdRef.current = {};
    };
  }, []);

  // Re-measure map ketika selesai loading atau ukuran layar berubah
  useEffect(() => {
    if (!loading && mapRef.current) {
      mapRef.current.invalidateSize();
    }
  }, [loading]);

  const cities = useMemo(() => {
    const unique = new Set(stores.map((s) => s.city).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'));
  }, [stores]);

  const totalStats = useMemo(() => {
    const brandCount = stores.filter((s) => s.type !== 'mitra').length;
    const mitraCount = stores.filter((s) => s.type === 'mitra').length;
    return {
      brandCount,
      mitraCount,
      cityCount: cities.length,
    };
  }, [stores, cities.length]);

  // Hitung lokasi berdasarkan city & search (tanpa filter tipe) untuk angka pada pill toggle
  const storesByCityAndQuery = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return stores.filter((store) => {
      if (cityFilter && store.city !== cityFilter) return false;
      if (keyword) {
        const haystack = `${store.name} ${store.address} ${store.city}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });
  }, [stores, cityFilter, searchQuery]);

  const pillCounts = useMemo(() => {
    const brand = storesByCityAndQuery.filter((s) => s.type !== 'mitra').length;
    const mitra = storesByCityAndQuery.filter((s) => s.type === 'mitra').length;
    return { brand, mitra };
  }, [storesByCityAndQuery]);

  const filteredStores = useMemo(() => {
    if (!typeFilter) return storesByCityAndQuery;
    return storesByCityAndQuery.filter((store) =>
      typeFilter === 'mitra' ? store.type === 'mitra' : store.type !== 'mitra',
    );
  }, [storesByCityAndQuery, typeFilter]);

  useEffect(() => {
    storesRef.current = filteredStores;
  }, [filteredStores]);

  const totalPages = Math.max(1, Math.ceil(filteredStores.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStores = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStores.slice(start, start + PAGE_SIZE);
  }, [filteredStores, safePage]);

  // Gambar ulang marker & sesuaikan batas peta setiap hasil filter berubah
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markerLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersByIdRef.current = {};

    if (filteredStores.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      return;
    }

    const bounds = [];

    filteredStores.forEach((store, idx) => {
      const seqNumber = idx + 1;
      const typeClass = store.type === 'mitra' ? 'mitra' : 'brand';
      const icon = L.divIcon({
        className: 'edu-pin-wrapper',
        html: `<div class="edu-pin edu-pin--${typeClass}" aria-label="${escapeHtml(
          store.name,
        )}"><span>${seqNumber}</span></div>`,
        iconSize: [30, 38],
        iconAnchor: [15, 36],
        popupAnchor: [0, -34],
      });

      const marker = L.marker([store.lat, store.lng], {
        icon,
        title: store.name,
        alt: store.name,
      });

      marker.bindPopup(buildPopupHtml(store), { maxWidth: 280 });
      marker.on('click', () => {
        setSelectedId(store.id);
        setCurrentPage(Math.floor(idx / PAGE_SIZE) + 1);
      });

      marker.addTo(layerGroup);
      markersByIdRef.current[store.id] = marker;
      bounds.push([store.lat, store.lng]);
    });

    if (filteredStores.length === 1) {
      map.setView([filteredStores[0].lat, filteredStores[0].lng], 15);
    } else {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [filteredStores]);

  // Sinkronkan sorotan pin terpilih tanpa reset posisi/popup peta
  useEffect(() => {
    Object.entries(markersByIdRef.current).forEach(([id, marker]) => {
      const pinEl = marker.getElement()?.querySelector('.edu-pin');
      if (pinEl) {
        pinEl.classList.toggle('edu-pin--selected', String(id) === String(selectedId));
      }
    });
  }, [selectedId, filteredStores]);

  const handleToggleType = (nextType) => {
    setTypeFilter((prev) => (prev === nextType ? '' : nextType));
    setCurrentPage(1);
    setSelectedId(null);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
    setSelectedId(null);
  };

  const handleCityChange = (event) => {
    setCityFilter(event.target.value);
    setCurrentPage(1);
    setSelectedId(null);
  };

  const handleResetFilters = () => {
    setTypeFilter('');
    setCityFilter('');
    setSearchQuery('');
    setCurrentPage(1);
    setSelectedId(null);
    setGeoNotice(null);
  };

  const focusStoreOnMap = useCallback((store, indexInFiltered) => {
    setSelectedId(store.id);
    if (typeof indexInFiltered === 'number' && indexInFiltered >= 0) {
      setCurrentPage(Math.floor(indexInFiltered / PAGE_SIZE) + 1);
    }

    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const map = mapRef.current;
    const marker = markersByIdRef.current[store.id];
    if (map && marker) {
      const targetZoom = Math.max(map.getZoom(), 14);
      map.setView([store.lat, store.lng], targetZoom, { animate: true });
      marker.openPopup();
    }
  }, []);

  const handleFindNearest = () => {
    setGeoNotice(null);
    const pool = filteredStores.length > 0 ? filteredStores : stores;
    if (pool.length === 0) {
      setGeoNotice({
        variant: 'warning',
        message: 'Belum ada data lokasi wisata untuk dicari jarak terdekatnya.',
      });
      return;
    }

    if (!('geolocation' in navigator)) {
      setGeoNotice({
        variant: 'warning',
        message: 'Peramban Anda tidak mendukung fitur deteksi lokasi (Geolocation).',
      });
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        const { latitude, longitude } = position.coords;

        let nearestStore = null;
        let minDistance = Infinity;
        pool.forEach((store) => {
          const dist = haversineDistanceKm(latitude, longitude, store.lat, store.lng);
          if (dist < minDistance) {
            minDistance = dist;
            nearestStore = store;
          }
        });

        if (!nearestStore) return;

        const idxInFiltered = storesRef.current.findIndex((s) => s.id === nearestStore.id);
        const distanceLabel =
          minDistance < 1
            ? `${Math.round(minDistance * 1000)} m`
            : `${minDistance.toFixed(1).replace('.', ',')} km`;

        setGeoNotice({
          variant: 'success',
          message: `Lokasi terdekat dari posisi Anda: ${nearestStore.name} (sekitar ${distanceLabel}).`,
        });

        focusStoreOnMap(nearestStore, idxInFiltered);
      },
      (geoErr) => {
        setGeoLoading(false);
        let msg = 'Gagal mendapatkan lokasi Anda saat ini. Silakan coba lagi.';
        if (geoErr?.code === 1) {
          msg =
            'Izin akses lokasi ditolak. Aktifkan izin lokasi pada peramban untuk mencari lokasi wisata terdekat.';
        } else if (geoErr?.code === 2) {
          msg = 'Informasi posisi Anda sedang tidak tersedia. Pastikan GPS atau jaringan aktif.';
        } else if (geoErr?.code === 3) {
          msg = 'Waktu pencarian lokasi habis. Silakan coba beberapa saat lagi.';
        }
        setGeoNotice({ variant: 'warning', message: msg });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  return (
    <section className="lokasi-maps-section mb-5" aria-label="Peta Lokasi Wisata Eduwisata Belik Ayu">
      {/* Peta full-width di bagian atas halaman */}
      <div className="lokasi-map-bleed" ref={mapSectionRef}>
        <div
          ref={mapContainerRef}
          className="lokasi-map-canvas"
          role="region"
          aria-label="Peta sebaran lokasi Eduwisata Belik Ayu dan Mitra"
        />

        {/* Kartu statistik melayang kiri atas (tidak menutupi kontrol zoom) */}
        {!loading && !error && (
          <div className="lokasi-map-stats" aria-live="polite">
            <div className="lokasi-map-stats-items">
              <span className="lokasi-map-stat-item">
                <span className="edu-dot edu-dot--brand" aria-hidden="true" />
                {totalStats.brandCount} Lokasi Wisata
              </span>
              <span className="lokasi-map-stat-item">
                <span className="edu-dot edu-dot--mitra" aria-hidden="true" />
                {totalStats.mitraCount} Mitra
              </span>
              <span className="lokasi-map-stat-item">
                <span className="edu-dot edu-dot--city" aria-hidden="true" />
                {totalStats.cityCount} Wilayah
              </span>
            </div>
          </div>
        )}

        {loading && (
          <div className="lokasi-map-overlay">
            <div className="d-flex flex-column align-items-center gap-2">
              <Spinner animation="border" style={{ color: '#4b1d7a' }} />
              <span className="fw-semibold text-dark small">Memuat peta lokasi wisata...</span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="lokasi-map-overlay">
            <div className="bg-white p-4 rounded-3 shadow-sm border" style={{ maxWidth: 460 }}>
              <h6 className="fw-bold text-danger mb-2">Gagal Memuat Peta Lokasi</h6>
              <p className="small text-muted mb-3">{error}</p>
              <Button
                size="sm"
                onClick={handleRetryLoad}
                style={{ backgroundColor: '#4b1d7a', borderColor: '#4b1d7a' }}
              >
                Coba Muat Ulang
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Filter, pencarian, dan daftar di bawah peta */}
      <div className="pt-4">
        <div className="mb-3">
          <h1 className="h2 fw-bold mb-1" style={{ color: '#4b1d7a' }}>
            Peta Lokasi Eduwisata Belik Ayu &amp; Mitra
          </h1>
          <p className="text-muted small mb-0">
            Temukan titik kawasan Eduwisata Belik Ayu serta mitra UMKM dan wisata edukasi terdekat.
          </p>
        </div>

        <div className="lokasi-controls-card mb-3">
          {/* Pill toggle filter tipe */}
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <button
              type="button"
              className={`lokasi-pill-btn lokasi-pill-btn--brand${
                typeFilter === 'brand' ? ' is-active' : ''
              }`}
              onClick={() => handleToggleType('brand')}
              aria-pressed={typeFilter === 'brand'}
            >
              <span className="edu-dot edu-dot--brand" aria-hidden="true" />
              <span>Lokasi Wisata {pillCounts.brand}</span>
            </button>

            <button
              type="button"
              className={`lokasi-pill-btn lokasi-pill-btn--mitra${
                typeFilter === 'mitra' ? ' is-active' : ''
              }`}
              onClick={() => handleToggleType('mitra')}
              aria-pressed={typeFilter === 'mitra'}
            >
              <span className="edu-dot edu-dot--mitra" aria-hidden="true" />
              <span>Lokasi Wisata Mitra {pillCounts.mitra}</span>
            </button>
          </div>

          {/* Pencarian, dropdown kota, dan tombol lokasi terdekat */}
          <Row className="g-2 align-items-center">
            <Col xs={12} md={5}>
              <Form.Control
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Cari nama lokasi, alamat, atau kota..."
                aria-label="Cari lokasi wisata"
              />
            </Col>
            <Col xs={12} sm={6} md={4}>
              <Form.Select
                value={cityFilter}
                onChange={handleCityChange}
                aria-label="Filter berdasarkan kota atau kabupaten"
              >
                <option value="">Semua Kota</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12} sm={6} md={3} className="d-grid">
              <Button
                type="button"
                className="lokasi-nearest-btn"
                onClick={handleFindNearest}
                disabled={loading || Boolean(error) || geoLoading}
              >
                {geoLoading ? 'Mencari posisi...' : 'Lokasi wisata terdekat'}
              </Button>
            </Col>
          </Row>
        </div>

        {geoNotice && (
          <Alert
            variant={geoNotice.variant}
            dismissible
            onClose={() => setGeoNotice(null)}
            className="mb-3 py-2 small"
          >
            {geoNotice.message}
          </Alert>
        )}

        {error ? (
          <Alert variant="danger" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span>{error}</span>
            <Button variant="outline-danger" size="sm" onClick={handleRetryLoad}>
              Muat Ulang
            </Button>
          </Alert>
        ) : loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" style={{ color: '#4b1d7a' }} />
            <p className="text-muted small mt-2 mb-0">Memuat daftar lokasi wisata...</p>
          </div>
        ) : (
          <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 className="h5 fw-bold mb-0">Daftar {filteredStores.length} lokasi wisata</h2>
              {(typeFilter || cityFilter || searchQuery) && (
                <Button variant="link" size="sm" className="p-0 text-decoration-none" onClick={handleResetFilters}>
                  Tampilkan Semua Lokasi
                </Button>
              )}
            </div>

            {filteredStores.length === 0 ? (
              <div className="text-center py-5 bg-light rounded-3 border">
                <p className="fw-semibold mb-1">Tidak ada lokasi wisata yang cocok</p>
                <p className="text-muted small mb-3">
                  Coba ubah kata kunci pencarian, pilihan kota, atau filter tipe lokasi.
                </p>
                <Button
                  size="sm"
                  onClick={handleResetFilters}
                  style={{ backgroundColor: '#4b1d7a', borderColor: '#4b1d7a' }}
                >
                  Reset Filter
                </Button>
              </div>
            ) : (
              <>
                <div className="lokasi-cards-grid mb-4">
                  {paginatedStores.map((store, idx) => {
                    const globalIndex = (safePage - 1) * PAGE_SIZE + idx;
                    const seqNumber = globalIndex + 1;
                    const isMitra = store.type === 'mitra';
                    const isSelected = selectedId === store.id;

                    return (
                      <div
                        key={store.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => focusStoreOnMap(store, globalIndex)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            focusStoreOnMap(store, globalIndex);
                          }
                        }}
                        className={`lokasi-store-card${
                          isSelected ? (isMitra ? ' is-selected-mitra' : ' is-selected') : ''
                        }`}
                        aria-pressed={isSelected}
                      >
                        <div className="d-flex align-items-start gap-3">
                          <TeardropPin
                            number={seqNumber}
                            type={store.type}
                            selected={isSelected}
                          />

                          <div className="flex-grow-1 min-w-0">
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <span
                                className={`lokasi-type-badge lokasi-type-badge--${
                                  isMitra ? 'mitra' : 'brand'
                                }`}
                              >
                                {isMitra ? 'Mitra' : 'Eduwisata'}
                              </span>
                              {store.city && (
                                <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                  {store.city}
                                </span>
                              )}
                            </div>

                            <h3 className="h6 fw-bold mb-1 text-dark">{store.name}</h3>

                            {store.address && (
                              <p className="small text-muted mb-2" style={{ lineHeight: 1.5 }}>
                                {store.address}
                              </p>
                            )}

                            <div className="d-flex flex-column gap-1 small text-secondary">
                              {store.phone && (
                                <div>
                                  <strong>Telepon:</strong> {store.phone}
                                </div>
                              )}
                              {store.openingHours && (
                                <div>
                                  <strong>Jam buka:</strong> {store.openingHours}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    &larr; Sebelumnya
                  </Button>

                  <span className="small fw-semibold text-muted">
                    Halaman {safePage} dari {totalPages}
                  </span>

                  <Button
                    variant="outline-secondary"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Berikutnya &rarr;
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default LokasiMapsSection;
