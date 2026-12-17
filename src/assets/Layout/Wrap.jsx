import { useEffect, useState } from 'react';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Link, NavLink, useLocation } from 'react-router-dom';
import SiteFooter from '../../components/SiteFooter';
import logoEduwisata from '../eduwisata.png';

const HEADER_HEIGHT_PX = 64;
const TOP_MEDIA_PATHS = new Set(['/', '/produk', '/artikel', '/tentang', '/kemitraan']);

function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function Wrap({ children, name }) {
  const { pathname } = useLocation();
  const normalizedPath = normalizePathname(pathname);
  const hasTopMedia = TOP_MEDIA_PATHS.has(normalizedPath);

  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [menuExpanded, setMenuExpanded] = useState(false);

  useEffect(() => {
    if (!hasTopMedia) return undefined;

    const updateScrollState = () => {
      const heroEl = document.querySelector('.edu-hero-bleed, .edu-banner-bleed');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        setScrolledPastHero(rect.bottom <= HEADER_HEIGHT_PX);
      } else {
        setScrolledPastHero(window.scrollY > HEADER_HEIGHT_PX);
      }
    };

    const rafId = window.requestAnimationFrame(updateScrollState);
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [hasTopMedia, normalizedPath]);

  const isOverHero = hasTopMedia && !scrolledPastHero && !menuExpanded;

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar
        collapseOnSelect
        expand="lg"
        fixed="top"
        expanded={menuExpanded}
        onToggle={(nextExpanded) => setMenuExpanded(nextExpanded)}
        className={`edu-navbar${isOverHero ? ' edu-navbar--over-hero' : ''}`}
      >
        <div className="edu-container d-flex flex-wrap align-items-center justify-content-between">
          <Navbar.Brand
            as={Link}
            to="/"
            className="edu-navbar-brand"
            onClick={() => setMenuExpanded(false)}
          >
            <img src={logoEduwisata} alt="" className="edu-navbar-logo" aria-hidden="true" />
            <span>{name}</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse id="main-navbar">
            <Nav className="ms-auto gap-lg-1">
              <Nav.Link as={NavLink} to="/" end>
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/produk">
                Produk
              </Nav.Link>
              <Nav.Link as={NavLink} to="/artikel">
                Artikel
              </Nav.Link>
              <Nav.Link as={NavLink} to="/tentang">
                Tentang
              </Nav.Link>
              <Nav.Link as={NavLink} to="/alamat">
                Alamat
              </Nav.Link>
              <Nav.Link as={NavLink} to="/kemitraan">
                Kemitraan
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </div>
      </Navbar>

      <main className="flex-grow-1 edu-main-offset">
        <div className="edu-container">{children}</div>
      </main>

      <SiteFooter name={name} />
    </div>
  );
}

export default Wrap;
