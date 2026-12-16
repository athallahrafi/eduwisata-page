import { useEffect, useState } from 'react';
import { DEFAULT_PAGE_TEXTS, mergePageTexts } from '../constants/defaultPageTexts.js';
import { publicApi } from '../services/publicApi.js';
import { SiteTextContext } from './useSiteTexts.js';

export function SiteTextProvider({ children }) {
  const [texts, setTexts] = useState(DEFAULT_PAGE_TEXTS);

  useEffect(() => {
    let mounted = true;
    publicApi
      .getPageTexts()
      .then((res) => {
        if (!mounted || !res?.texts) return;
        setTexts(mergePageTexts(res.texts));
      })
      .catch(() => {
        // Fallback ke teks default jika server API belum terjangkau
      });
    return () => {
      mounted = false;
    };
  }, []);

  return <SiteTextContext.Provider value={texts}>{children}</SiteTextContext.Provider>;
}
