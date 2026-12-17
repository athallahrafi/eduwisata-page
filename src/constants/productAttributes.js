export const ORCHID_LABELS = {
  orchidType: {
    spesies: 'Spesies',
    hibrida: 'Hibrida',
  },
  flowerColor: {
    putih: 'Putih',
    ungu: 'Ungu',
    kuning: 'Kuning',
    merah_muda: 'Merah Muda',
    merah: 'Merah',
    oranye: 'Oranye',
    hijau: 'Hijau',
    multiwarna: 'Multiwarna',
    lainnya: 'Lainnya',
  },
  flowerPattern: {
    polos: 'Polos',
    bintik: 'Bintik',
    garis: 'Bergaris',
    gradasi: 'Gradasi',
  },
  growthStage: {
    seedling: 'Seedling',
    remaja: 'Remaja',
    dewasa: 'Dewasa',
    siap_berbunga: 'Siap Berbunga',
  },
  bloomStatus: {
    berbunga: 'Sedang Berbunga',
    kuncup: 'Kuncup',
    belum_berbunga: 'Belum Berbunga',
  },
  careDifficulty: {
    pemula: 'Pemula',
    menengah: 'Menengah',
    ahli: 'Ahli',
  },
  lightRequirement: {
    rendah: 'Rendah (Teduh)',
    sedang: 'Sedang',
    tinggi: 'Tinggi (Terang)',
  },
}

export const HONEY_LABELS = {
  color: {
    kuning_bening: 'Kuning Bening',
    kuning_keemasan: 'Kuning Keemasan',
    cokelat: 'Cokelat',
    cokelat_tua: 'Cokelat Tua',
  },
  taste: {
    asam_segar: 'Asam Segar',
    manis_asam: 'Manis Asam',
    manis: 'Manis',
  },
  packageType: {
    botol_kaca: 'Botol Kaca',
    botol_plastik: 'Botol Plastik',
    sachet: 'Sachet',
  },
}

export function resolveCategoryType(category) {
  if (!category) return null
  if (category.type === 'anggrek' || category.type === 'madu_lanceng') {
    return category.type
  }
  const slug = String(category.slug || category.name || '').toLowerCase()
  if (slug.includes('anggrek')) return 'anggrek'
  if (slug.includes('madu')) return 'madu_lanceng'
  return null
}

export function getCardAttributeTags(product) {
  if (product?.orchidAttribute) {
    const oa = product.orchidAttribute
    return [
      oa.flowerColor ? ORCHID_LABELS.flowerColor[oa.flowerColor] || oa.flowerColor : null,
      oa.growthStage ? ORCHID_LABELS.growthStage[oa.growthStage] || oa.growthStage : null,
      oa.careDifficulty ? ORCHID_LABELS.careDifficulty[oa.careDifficulty] || oa.careDifficulty : null,
    ].filter(Boolean)
  }

  if (product?.honeyAttribute) {
    const ha = product.honeyAttribute
    return [
      ha.packageVolumeMl ? `${ha.packageVolumeMl} ml` : null,
      ha.nectarSource || null,
      ha.beeSpecies || null,
    ].filter(Boolean)
  }

  return []
}
