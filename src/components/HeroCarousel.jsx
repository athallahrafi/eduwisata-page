import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteAppearance } from '../context/useSiteAppearance';

const AUTOPLAY_INTERVAL_MS = 5000;
const SWIPE_THRESHOLD_PX = 48;

function SlideImageWrapper({ href, onClick, children }) {
  if (!href) {
    return <div className="edu-hero-slide-link">{children}</div>;
  }

  if (href.startsWith('/')) {
    return (
      <Link to={href} className="edu-hero-slide-link" onClick={onClick}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className="edu-hero-slide-link"
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export default function HeroCarousel() {
  const { carousel } = useSiteAppearance();
  const slides = Array.isArray(carousel) ? carousel : [];
  const total = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoverOrFocus, setIsHoverOrFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef(0);
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const safeIndex = total > 0 ? activeIndex % total : 0;

  const goToNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || isPaused || isHoverOrFocus || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [total, isPaused, isHoverOrFocus, prefersReducedMotion, safeIndex]);

  const handlePointerDown = (event) => {
    if (total <= 1 || event.button !== 0) return;
    draggingRef.current = true;
    suppressClickRef.current = false;
    dragStartXRef.current = event.clientX;
    setIsDragging(true);
    setDragOffset(0);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return;
    const delta = event.clientX - dragStartXRef.current;
    if (Math.abs(delta) > 6) {
      suppressClickRef.current = true;
    }
    setDragOffset(delta);
  };

  const finishDrag = (clientX) => {
    if (!draggingRef.current) return;
    const delta = clientX - dragStartXRef.current;
    draggingRef.current = false;
    setIsDragging(false);
    setDragOffset(0);

    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      suppressClickRef.current = true;
      if (delta < 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  const handlePointerUp = (event) => {
    finishDrag(event.clientX);
  };

  const handlePointerCancel = () => {
    draggingRef.current = false;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handleSlideLinkClick = (event) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      suppressClickRef.current = false;
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
    }
  };

  if (total === 0) return null;

  const trackStyle = {
    transform: `translateX(calc(-${safeIndex * 100}% + ${dragOffset}px))`,
    transition: isDragging || prefersReducedMotion ? 'none' : undefined,
  };

  return (
    <section
      className="edu-hero-bleed"
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri utama Eduwisata Belik Ayu"
      onMouseEnter={() => setIsHoverOrFocus(true)}
      onMouseLeave={() => setIsHoverOrFocus(false)}
      onFocus={() => setIsHoverOrFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsHoverOrFocus(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="edu-hero-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div className="edu-hero-track" style={trackStyle}>
          {slides.map((slide, index) => (
            <div
              key={slide.id || index}
              className="edu-hero-slide"
              aria-hidden={index !== safeIndex}
            >
              <SlideImageWrapper href={slide.href} onClick={handleSlideLinkClick}>
                <img
                  src={slide.url}
                  alt={slide.alt || slide.title || `Slide ${index + 1}`}
                  className="edu-hero-slide-img"
                  draggable={false}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  onError={(event) => {
                    if (slide.fallbackUrl && event.currentTarget.src !== slide.fallbackUrl) {
                      event.currentTarget.src = slide.fallbackUrl;
                    }
                  }}
                />
              </SlideImageWrapper>
            </div>
          ))}
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            className="edu-hero-arrow edu-hero-arrow--prev"
            aria-label="Slide sebelumnya"
            onClick={goToPrev}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            type="button"
            className="edu-hero-arrow edu-hero-arrow--next"
            aria-label="Slide berikutnya"
            onClick={goToNext}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      <div className="edu-hero-control-pill">
        {total > 1 && (
          <button
            type="button"
            className="edu-hero-pause-btn"
            aria-label={isPaused ? 'Jalankan pergantian otomatis' : 'Jeda pergantian otomatis'}
            aria-pressed={isPaused}
            onClick={() => setIsPaused((prev) => !prev)}
          >
            {isPaused ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            )}
          </button>
        )}
        <span aria-live="polite">
          {safeIndex + 1}/{total}
        </span>
      </div>
    </section>
  );
}
