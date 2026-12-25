import DOMPurify from 'dompurify';

const VALID_ALIGNS = new Set(['left', 'float-left', 'center', 'float-right', 'right', 'full']);
const ALLOWED_FIGURE_CLASSES = new Set([
  'edu-article-figure',
  'edu-img-align-left',
  'edu-img-align-float-left',
  'edu-img-align-center',
  'edu-img-align-float-right',
  'edu-img-align-right',
  'edu-img-align-full',
]);

const IMG_STYLE_RULES = {
  'max-width': /^100%$/,
  width: /^(?:100|[2-9]\d)%$/,
  height: /^auto$/,
  'border-radius': /^\d+(?:\.\d+)?(?:px|rem)$/,
  margin: /^(?:0|\d+(?:\.\d+)?(?:px|rem)|auto)(?:\s+(?:0|\d+(?:\.\d+)?(?:px|rem)|auto)){0,3}$/,
};

const normalizeAlign = (raw = '') => {
  const clean = String(raw || '').trim().toLowerCase();
  return VALID_ALIGNS.has(clean) ? clean : 'center';
};

const clampWidth = (raw, align = 'center') => {
  if (align === 'full') return 100;
  const parsed = Number.parseInt(String(raw ?? ''), 10);
  const base = Number.isFinite(parsed) ? parsed : 75;
  const max = align === 'float-left' || align === 'float-right' ? 65 : 100;
  return Math.min(Math.max(base, 20), max);
};

const sanitizeImgStyle = (rawStyle = '') => {
  const kept = [];
  for (const decl of String(rawStyle).split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    const rule = IMG_STYLE_RULES[prop];
    if (rule && rule.test(val)) kept.push(`${prop}: ${val}`);
  }
  return kept.join('; ');
};

export function sanitizeArticleContent(raw = '') {
  const input = String(raw || '');
  if (typeof window === 'undefined' || typeof DOMPurify?.sanitize !== 'function') {
    return input;
  }

  const cleaned = DOMPurify.sanitize(input, {
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'style'],
    ADD_TAGS: ['figure', 'figcaption'],
    ADD_ATTR: ['data-align', 'data-width', 'loading'],
    ALLOW_DATA_ATTR: false,
  });

  if (typeof DOMParser === 'undefined' || !cleaned) return cleaned;
  const doc = new DOMParser().parseFromString(cleaned, 'text/html');

  doc.querySelectorAll('figure').forEach((fig) => {
    const alignFromClass = (fig.getAttribute('class') || '')
      .split(/\s+/)
      .find((cls) => cls.startsWith('edu-img-align-'))
      ?.replace('edu-img-align-', '');
    const align = normalizeAlign(fig.getAttribute('data-align') || alignFromClass);
    const widthMatch = String(fig.getAttribute('style') || '').match(
      /(?:^|;)\s*width\s*:\s*(\d{1,3})%/i,
    );
    const width = clampWidth(
      fig.getAttribute('data-width') || widthMatch?.[1] || (align === 'full' ? 100 : 75),
      align,
    );
    const nextClass = `edu-article-figure edu-img-align-${align}`
      .split(/\s+/)
      .filter((cls) => ALLOWED_FIGURE_CLASSES.has(cls))
      .join(' ');
    fig.setAttribute('class', nextClass);
    fig.setAttribute('data-align', align);
    fig.setAttribute('data-width', String(width));
    fig.setAttribute('style', `width: ${width}%;`);
  });

  doc.querySelectorAll('figcaption').forEach((cap) => {
    cap.setAttribute('class', 'edu-article-figcaption');
    cap.removeAttribute('style');
  });

  doc.querySelectorAll('img').forEach((img) => {
    const safeStyle = sanitizeImgStyle(img.getAttribute('style') || '');
    if (safeStyle) img.setAttribute('style', safeStyle);
    else img.removeAttribute('style');

    const loading = img.getAttribute('loading');
    if (loading && loading !== 'lazy' && loading !== 'eager') {
      img.removeAttribute('loading');
    }
    const rawClass = img.getAttribute('class') || '';
    if (rawClass) {
      const kept = rawClass.split(/\s+/).filter((cls) => cls === 'edu-article-img');
      if (kept.length > 0) img.setAttribute('class', kept.join(' '));
      else img.removeAttribute('class');
    }
  });

  return doc.body.innerHTML;
}
