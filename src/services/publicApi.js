import { createFetchError } from './fetchError.js'
import { extractMaintenanceInfo, isMaintenanceErrorPayload } from '../utils/maintenance.js'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5000/api/v1'

let maintenanceListener = null
export const onMaintenance = (listener) => {
  maintenanceListener = listener
}

async function fetchPublic(path) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`)
  } catch (err) {
    throw await createFetchError(err, API_BASE_URL)
  }
  let json
  try {
    json = await response.json()
  } catch {
    json = null
  }

  if (!response.ok || json?.error) {
    if (isMaintenanceErrorPayload(response.status, json) && maintenanceListener) {
      maintenanceListener(extractMaintenanceInfo(json))
    }
    throw new Error(json?.error?.message || `Gagal memuat data (${response.status})`)
  }

  return json?.data
}

export const publicApi = {
  getLanding: () => fetchPublic('/public/landing'),
  getCategories: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return fetchPublic(`/public/categories${qs ? `?${qs}` : ''}`)
  },
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return fetchPublic(`/public/products${qs ? `?${qs}` : ''}`)
  },
  getProductBySlug: (slug) => fetchPublic(`/public/products/${encodeURIComponent(slug)}`),
  getArticles: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return fetchPublic(`/public/articles${qs ? `?${qs}` : ''}`)
  },
  getArticleBySlug: (slug) => fetchPublic(`/public/articles/${encodeURIComponent(slug)}`),
  getTestimonials: () => fetchPublic('/public/testimonials'),
  getPageTexts: () => fetchPublic('/public/page-texts'),
  getAppearance: () => fetchPublic('/public/appearance'),
  getPartners: () => fetchPublic('/public/partners'),
  getOutlets: () => fetchPublic('/public/outlets'),
  getFooterSocials: () => fetchPublic('/public/footer-socials'),
};

export const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

export const formatDate = (isoString) => {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
