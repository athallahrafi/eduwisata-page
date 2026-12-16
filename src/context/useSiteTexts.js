import { createContext, useContext } from 'react';
import { DEFAULT_PAGE_TEXTS } from '../constants/defaultPageTexts.js';

export const SiteTextContext = createContext(DEFAULT_PAGE_TEXTS);

export function useSiteTexts() {
  return useContext(SiteTextContext);
}
