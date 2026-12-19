export async function diagnoseFetchError(fetchError, apiBaseUrl, deps = {}) {
  const nav = deps.navigator ?? (typeof navigator !== 'undefined' ? navigator : undefined)
  const loc = deps.location ?? (typeof window !== 'undefined' ? window.location : undefined)
  const fetchFn = deps.fetch ?? (typeof fetch === 'function' ? fetch : null)
  const probeTimeoutMs = deps.probeTimeoutMs ?? 4000

  if (fetchError?.name === 'AbortError') {
    return {
      code: 0,
      status: 'ABORTED',
      message: 'Permintaan ke server dibatalkan atau melebihi batas waktu.',
    }
  }

  if (nav && nav.onLine === false) {
    return {
      code: 0,
      status: 'NETWORK_OFFLINE',
      message:
        'Gangguan jaringan: perangkat sedang offline. Periksa koneksi internet Anda lalu coba lagi.',
    }
  }

  const currentOrigin = loc?.origin || ''
  let apiOrigin
  try {
    apiOrigin = new URL(apiBaseUrl, currentOrigin || 'http://localhost').origin
  } catch {
    apiOrigin = ''
  }
  const isCrossOrigin = Boolean(currentOrigin && apiOrigin && apiOrigin !== currentOrigin)

  if (isCrossOrigin && fetchFn) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), probeTimeoutMs)
    try {
      await fetchFn(`${apiOrigin}/health`, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      })
      return {
        code: 0,
        status: 'CORS_ERROR',
        message: `Diblokir oleh kebijakan CORS browser: server API (${apiOrigin}) aktif dan dapat dijangkau, tetapi origin ${currentOrigin} tidak diizinkan oleh CORS_ORIGINS di backend.`,
      }
    } catch {
      return {
        code: 0,
        status: 'NETWORK_ERROR',
        message: `Gangguan jaringan: gagal menjangkau server backend (${apiOrigin}). Periksa koneksi internet Anda atau pastikan server API sedang aktif.`,
      }
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    code: 0,
    status: 'NETWORK_ERROR',
    message: `Gangguan jaringan: tidak dapat terhubung ke server backend${apiOrigin ? ` (${apiOrigin})` : ''}. Pastikan koneksi internet lancar dan server API berjalan.`,
  }
}

export async function createFetchError(fetchError, apiBaseUrl, deps = {}) {
  const diagnosis = await diagnoseFetchError(fetchError, apiBaseUrl, deps)
  const error = new Error(diagnosis.message)
  error.code = diagnosis.code
  error.status = diagnosis.status
  return error
}
