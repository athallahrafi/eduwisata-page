import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useSiteTexts } from '../context/useSiteTexts.js';
import { createFetchError } from '../services/fetchError.js';
import './LokasiMapsSection.css';

const DEFAULT_CENTER = [-7.9815444, 110.4883077];
const DEFAULT_ZOOM = 16;
const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const API_ROOT = RAW_BASE_URL.replace(/\/api\/v1$/, '');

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
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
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
  const safePhoto = getSafeUrl(store.photoUrl);
  const safeRoute = escapeHtml(buildRouteUrl(store));
  const safeName = escapeHtml(store.name);
  const safeAddress = escapeHtml(store.address);
  const safeHours = escapeHtml(store.openingHours);

  return `
    <div class="edu-popup-card">
      ${
        safePhoto
          ? `<img src="${escapeHtml(safePhoto)}" alt="${safeName}" class="edu-popup-img" />`
          : ''
      }
      <span class="edu-popup-badge">Lokasi Resmi</span>
      <p class="edu-popup-title">${safeName}</p>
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

function TeardropPin({ number, selected = false }) {
  return (
    <span
      className={`edu-pin edu-pin--brand edu-pin--list${selected ? ' edu-pin--selected' : ''}`}
      aria-hidden="true"
    >
      <span>{number}</span>
    </span>
  );
}

async function fetchStoresData(signal) {
  let response;
  try {
    response = await fetch(`${API_ROOT}/api/stores`, { signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw await createFetchError(
      err,
      API_ROOT || (typeof window !== 'undefined' ? window.location.origin : ''),
    );
  }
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
  const { address } = useSiteTexts();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [mapMode, setMapMode] = useState('satellite');

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState(null);

  const mapSectionRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const satelliteGroupRef = useRef(null);
  const streetLayerRef = useRef(null);
  const markerLayerRef = useRef(null);
  const markersByIdRef = useRef({});

  const handleRetryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    fetchStoresData()
      .then((items) => {
        setStores(items.slice(0, 1));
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
        setStores(items.slice(0, 1));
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

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    const satelliteImagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        maxNativeZoom: 18,
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
      },
    );
    const satelliteLabels = L.tileLayer(
      'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        maxNativeZoom: 18,
        opacity: 0.9,
        attribution: '',
      },
    );
    const satelliteGroup = L.layerGroup([satelliteImagery, satelliteLabels]);
    const streetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    satelliteGroup.addTo(map);
    satelliteGroupRef.current = satelliteGroup;
    streetLayerRef.current = streetLayer;

    const layerGroup = L.layerGroup().addTo(map);
    map.on('popupopen', (event) => {
      const popupEl = event.popup?.getElement?.();
      const img = popupEl?.querySelector?.('.edu-popup-img');
      if (img) {
        img.addEventListener(
          'error',
          () => {
            img.style.display = 'none';
          },
          { once: true },
        );
      }
    });
    mapRef.current = map;
    markerLayerRef.current = layerGroup;

    requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      map.remove();
      mapRef.current = null;
      satelliteGroupRef.current = null;
      streetLayerRef.current = null;
      markerLayerRef.current = null;
      markersByIdRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const satelliteGroup = satelliteGroupRef.current;
    const streetLayer = streetLayerRef.current;
    if (!map || !satelliteGroup || !streetLayer) return;

    if (mapMode === 'satellite') {
      if (map.hasLayer(streetLayer)) map.removeLayer(streetLayer);
      if (!map.hasLayer(satelliteGroup)) satelliteGroup.addTo(map);
    } else {
      if (map.hasLayer(satelliteGroup)) map.removeLayer(satelliteGroup);
      if (!map.hasLayer(streetLayer)) streetLayer.addTo(map);
    }
  }, [mapMode]);

  useEffect(() => {
    if (!loading && mapRef.current) {
      mapRef.current.invalidateSize();
    }
  }, [loading]);

  const cities = useMemo(() => {
    const unique = new Set(stores.map((s) => s.city).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'id'));
  }, [stores]);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markerLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersByIdRef.current = {};

    if (stores.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      return;
    }

    const bounds = [];

    stores.forEach((store, idx) => {
      const seqNumber = idx + 1;
      const icon = L.divIcon({
        className: 'edu-pin-wrapper',
        html: `<div class="edu-pin edu-pin--brand" aria-label="${escapeHtml(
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
      });

      marker.addTo(layerGroup);
      markersByIdRef.current[store.id] = marker;
      bounds.push([store.lat, store.lng]);
    });

    if (stores.length === 1) {
      map.setView([stores[0].lat, stores[0].lng], DEFAULT_ZOOM);
    } else {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [stores]);

  useEffect(() => {
    Object.entries(markersByIdRef.current).forEach(([id, marker]) => {
      const pinEl = marker.getElement()?.querySelector('.edu-pin');
      if (pinEl) {
        pinEl.classList.toggle('edu-pin--selected', String(id) === String(selectedId));
      }
    });
  }, [selectedId, stores]);

  const focusStoreOnMap = useCallback((store) => {
    setSelectedId(store.id);
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const map = mapRef.current;
    const marker = markersByIdRef.current[store.id];
    if (map && marker) {
      const targetZoom = Math.max(map.getZoom(), 15);
      map.setView([store.lat, store.lng], targetZoom, { animate: true });
      marker.openPopup();
    }
  }, []);

  const handleFindNearest = (event) => {
    event?.stopPropagation();
    setGeoNotice(null);
    if (stores.length === 0) {
      setGeoNotice({
        variant: 'warning',
        message: 'Belum ada data lokasi wisata untuk dihitung jaraknya.',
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
        stores.forEach((store) => {
          const dist = haversineDistanceKm(latitude, longitude, store.lat, store.lng);
          if (dist < minDistance) {
            minDistance = dist;
            nearestStore = store;
          }
        });

        if (!nearestStore) return;

        const distanceLabel =
          minDistance < 1
            ? `${Math.round(minDistance * 1000)} m`
            : `${minDistance.toFixed(1).replace('.', ',')} km`;

        setGeoNotice({
          variant: 'success',
          message: `Jarak ke ${nearestStore.name} dari posisi Anda sekitar ${distanceLabel}.`,
        });

        focusStoreOnMap(nearestStore);
      },
      (geoErr) => {
        setGeoLoading(false);
        let msg = 'Gagal mendapatkan lokasi Anda saat ini. Silakan coba lagi.';
        if (geoErr?.code === 1) {
          msg =
            'Izin akses lokasi ditolak. Aktifkan izin lokasi pada peramban untuk menghitung jarak ke lokasi eduwisata.';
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
    <section className="lokasi-maps-section mb-5" aria-label="Peta Lokasi Eduwisata Belik Ayu">
      <div className="lokasi-map-bleed" ref={mapSectionRef}>
        <div
          ref={mapContainerRef}
          className="lokasi-map-canvas"
          role="region"
          aria-label="Peta lokasi Eduwisata Belik Ayu"
        />

        {!loading && !error && (
          <>
            <div className="lokasi-map-stats" aria-live="polite">
              <div className="lokasi-map-stats-items">
                <span className="lokasi-map-stat-item">
                  <span className="edu-dot edu-dot--brand" aria-hidden="true" />
                  <span className="edu-stat-number">{stores.length}</span>
                  <span className="edu-caption">Lokasi Eduwisata</span>
                </span>
                {cities.length > 0 && (
                  <span className="lokasi-map-stat-item">
                    <span className="edu-dot edu-dot--accent" aria-hidden="true" />
                    <span className="edu-stat-number">{cities.length}</span>
                    <span className="edu-caption">Wilayah</span>
                  </span>
                )}
              </div>
            </div>

            <div
              className="lokasi-map-switcher"
              role="group"
              aria-label="Pilih mode tampilan peta"
            >
              <button
                type="button"
                className={`lokasi-map-switcher-btn${mapMode === 'satellite' ? ' is-active' : ''}`}
                aria-pressed={mapMode === 'satellite'}
                onClick={() => setMapMode('satellite')}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>Satelit</span>
              </button>
              <button
                type="button"
                className={`lokasi-map-switcher-btn${mapMode === 'street' ? ' is-active' : ''}`}
                aria-pressed={mapMode === 'street'}
                onClick={() => setMapMode('street')}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                  <line x1="8" y1="2" x2="8" y2="18" />
                  <line x1="16" y1="6" x2="16" y2="22" />
                </svg>
                <span>Peta Jalan</span>
              </button>
            </div>
          </>
        )}

        {loading && (
          <div className="lokasi-map-overlay">
            <div className="d-flex flex-column align-items-center gap-2">
              <Spinner animation="border" className="edu-spinner" />
              <span className="edu-section-subtitle">Memuat peta lokasi eduwisata...</span>
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="lokasi-map-overlay">
            <div className="edu-surface-card p-4 rounded-3 shadow-sm" style={{ maxWidth: 460 }}>
              <p className="edu-h2-sm text-danger mb-2">Gagal Memuat Peta Lokasi</p>
              <p className="edu-section-subtitle mb-3">{error}</p>
              <Button size="sm" onClick={handleRetryLoad} className="btn-edu-cta">
                Coba Muat Ulang
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4">
        <div className="mb-3">
          <h1 className="edu-h1 mb-2">{address.mapTitle}</h1>
          <p className="edu-section-subtitle mb-0">{address.mapSubtitle}</p>
        </div>

        {geoNotice && (
          <Alert
            variant={geoNotice.variant}
            dismissible
            onClose={() => setGeoNotice(null)}
            className="mb-3 py-2"
          >
            {geoNotice.message}
          </Alert>
        )}

        {error ? (
          <Alert
            variant="danger"
            className="d-flex flex-wrap justify-content-between align-items-center gap-2"
          >
            <span>{error}</span>
            <Button variant="outline-danger" size="sm" onClick={handleRetryLoad}>
              Muat Ulang
            </Button>
          </Alert>
        ) : loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" className="edu-spinner" />
            <p className="edu-section-subtitle mt-2 mb-0 text-center">
              Memuat lokasi eduwisata...
            </p>
          </div>
        ) : (
          <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 className="edu-h2-marketing mb-0">Lokasi Resmi Eduwisata</h2>
            </div>

            {stores.length === 0 ? (
              <div className="text-center py-5 edu-surface-soft rounded-3">
                <p className="fw-bold mb-1 text-center">Data lokasi eduwisata belum tersedia</p>
                <p className="edu-section-subtitle mb-3 text-center">
                  Silakan muat ulang halaman untuk memeriksa ketersediaan lokasi.
                </p>
                <Button size="sm" onClick={handleRetryLoad} className="btn-edu-cta">
                  Muat Ulang
                </Button>
              </div>
            ) : (
              <div className="lokasi-cards-grid mb-4">
                {stores.map((store, idx) => {
                  const seqNumber = idx + 1;
                  const isSelected = selectedId === store.id;

                  return (
                    <div
                      key={store.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => focusStoreOnMap(store)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          focusStoreOnMap(store);
                        }
                      }}
                      className={`lokasi-store-card w-100${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                    >
                      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                        <div className="d-flex align-items-start gap-3 flex-grow-1 min-w-0">
                          <TeardropPin number={seqNumber} selected={isSelected} />

                          <div className="flex-grow-1 min-w-0">
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                              <span className="lokasi-type-badge">Lokasi Resmi</span>
                              {store.city && <span className="edu-caption">{store.city}</span>}
                            </div>

                            <h3 className="edu-card-title mb-2">{store.name}</h3>

                            {store.address && (
                              <p className="edu-card-desc mb-2">{store.address}</p>
                            )}

                            <div className="d-flex flex-wrap gap-3">
                              {store.phone && (
                                <div className="edu-meta">
                                  <span className="edu-spec-label">Telepon:</span>{' '}
                                  <span className="edu-spec-value">{store.phone}</span>
                                </div>
                              )}
                              {store.openingHours && (
                                <div className="edu-meta">
                                  <span className="edu-spec-label">Jam buka:</span>{' '}
                                  <span className="edu-spec-value">{store.openingHours}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                          <a
                            href={buildRouteUrl(store)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-edu-cta"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Lihat Rute
                          </a>
                          <Button
                            type="button"
                            className="btn-edu-outline"
                            onClick={handleFindNearest}
                            disabled={geoLoading}
                          >
                            {geoLoading ? 'Mencari posisi...' : 'Cek Jarak Lokasi'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default LokasiMapsSection;
