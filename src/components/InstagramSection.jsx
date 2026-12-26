import { useCallback, useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import { fetchInstagramPosts, resolveInstagramMediaUrl } from '../services/instagramApi.js';
import InstagramGrid from './InstagramGrid.jsx';

const SKELETON_COUNT = 5;

export default function InstagramSection({ limit = 5 }) {
  const [visible, setVisible] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [source, setSource] = useState('contoh');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchInstagramPosts(limit)
      .then((data) => {
        if (!active) return;
        const isVisible = data?.visible !== false;
        setVisible(isVisible);
        if (!isVisible) return;
        setProfile(data?.profile || null);
        setPosts(Array.isArray(data?.posts) ? data.posts : []);
        setSource(data?.source || 'contoh');
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setVisible(true);
        setError(err?.message || 'Tidak dapat memuat galeri Instagram saat ini.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [limit]);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchInstagramPosts(limit);
      const isVisible = data?.visible !== false;
      setVisible(isVisible);
      setProfile(data?.profile || null);
      setPosts(Array.isArray(data?.posts) ? data.posts : []);
      setSource(data?.source || 'contoh');
    } catch (err) {
      setVisible(true);
      setError(err?.message || 'Tidak dapat memuat galeri Instagram saat ini.');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  if (visible === false || visible === null) {
    return null;
  }

  return (
    <section className="edu-home-section edu-ig-section" aria-label="Galeri Instagram">
      {profile && (
        <div className="edu-ig-profile-header">
          <div className="edu-ig-profile-identity">
            {profile.avatarUrl ? (
              <img
                src={resolveInstagramMediaUrl(profile.avatarUrl)}
                alt={`Avatar @${profile.username}`}
                className="edu-ig-avatar"
              />
            ) : (
              <div className="edu-ig-avatar edu-ig-avatar--fallback" aria-hidden="true">
                {(profile.username || 'IG').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="edu-ig-profile-meta">
              <div className="edu-ig-username">@{profile.username}</div>
              <div className="edu-ig-displayname">{profile.displayName}</div>
            </div>
          </div>

          <a
            href={profile.profileUrl || `https://www.instagram.com/${profile.username}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="edu-ig-follow-btn"
          >
            Follow
          </a>
        </div>
      )}

      {!profile && !loading && !error && (
        <div className="edu-section-header mb-3">
          <h2 className="edu-h2-marketing mb-0">Galeri Instagram</h2>
        </div>
      )}

      {loading ? (
        <div className="edu-ig-feed-grid" aria-busy="true" aria-label="Memuat galeri Instagram">
          {Array.from({ length: SKELETON_COUNT }).map((_, idx) => (
            <div key={idx} className="edu-ig-skeleton" />
          ))}
        </div>
      ) : error ? (
        <Alert
          variant="warning"
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-0"
        >
          <div>
            <strong>Gagal memuat galeri Instagram.</strong>
            <div className="small mt-1">{error}</div>
          </div>
          <Button type="button" size="sm" className="btn-edu-cta" onClick={handleRetry}>
            Coba lagi
          </Button>
        </Alert>
      ) : (
        <>
          <InstagramGrid posts={posts} />
          {source === 'contoh' && posts.length > 0 && (
            <p className="edu-caption mt-2 mb-0">
              * Menampilkan data contoh lokal — hubungkan akun Instagram Business/Creator melalui
              menu Instagram di dashboard agar postingan tampil otomatis.
            </p>
          )}
        </>
      )}
    </section>
  );
}
