import imgLandscape1 from '../assets/Images/landscape1.jpeg';
import imgLandscape2 from '../assets/Images/landscape2.jpeg';
import imgPortrait1 from '../assets/Images/potrait1.jpeg';
import imgPortrait2 from '../assets/Images/potrait2.jpeg';
import { formatDate } from '../services/publicApi.js';
import { HONEY_LABELS, ORCHID_LABELS, resolveCategoryType } from './productAttributes.js';

/**
 * Data pelengkap & contoh [CONTOH] untuk halaman detail produk (ProductDetail).
 * Prioritas data: nilai langsung dari API backend (termasuk orchidAttribute & honeyAttribute),
 * lalu pelengkap default bila kolom terkait kosong.
 */

const OFFICIAL_WHATSAPP_NUMBER = '6281200000001';

// [CONTOH] Galeri pendukung bila API hanya mengirim 1 foto
const GALLERY_SUPPLEMENT_BY_TYPE = {
  anggrek: [imgLandscape1, imgPortrait1, imgLandscape2],
  madu_lanceng: [imgLandscape2, imgPortrait2, imgLandscape1],
  default: [imgLandscape1, imgLandscape2, imgPortrait1],
};

function buildPhotos(apiProduct, categoryType) {
  const candidates = [];
  if (Array.isArray(apiProduct?.images)) {
    candidates.push(...apiProduct.images);
  }
  if (Array.isArray(apiProduct?.gallery)) {
    candidates.push(...apiProduct.gallery);
  }
  if (apiProduct?.image) {
    candidates.push(apiProduct.image);
  }

  const supplement =
    GALLERY_SUPPLEMENT_BY_TYPE[categoryType] || GALLERY_SUPPLEMENT_BY_TYPE.default;

  const unique = [];
  for (const src of [...candidates, ...supplement]) {
    if (typeof src === 'string' && src.trim() && !unique.includes(src.trim())) {
      unique.push(src.trim());
    }
    if (unique.length >= 4) break;
  }

  return unique.length > 0 ? unique : [imgLandscape1];
}

function buildPurchaseChannels(apiProduct, outlets = null) {
  if (Array.isArray(apiProduct?.purchaseChannels) && apiProduct.purchaseChannels.length > 0) {
    return apiProduct.purchaseChannels.filter((ch) => ch?.label && ch?.href);
  }

  const productName = apiProduct?.name || 'Produk Eduwisata Belik Ayu';
  const waText = encodeURIComponent(
    `Halo Eduwisata Belik Ayu, saya ingin menanyakan informasi pemesanan "${productName}".`,
  );

  // If outlets were fetched from /api/v1/public/outlets, respect the exact CMS list (even if empty)
  if (Array.isArray(outlets)) {
    return outlets
      .filter((item) => item && item.isActive !== false && item.name && item.url)
      .map((item) => {
        const rawHref = String(item.url).trim();
        const isWa = item.brand === 'whatsapp' && rawHref.startsWith('https://wa.me/');
        const href = isWa && !rawHref.includes('?') ? `${rawHref}?text=${waText}` : rawHref;
        const external = /^https?:\/\//i.test(href);
        return {
          id: item.id || `${item.brand}-${item.name}`,
          brand: item.brand || 'custom',
          label: item.name,
          icon: item.brand || 'custom',
          logoUrl: typeof item.logoUrl === 'string' ? item.logoUrl.trim() : '',
          href,
          ariaLabel: isWa
            ? `Pesan ${productName} via ${item.name}`
            : item.brand === 'offline_store'
              ? `Lihat ${item.name} untuk ${productName}`
              : `Beli ${productName} di ${item.name}`,
          external,
        };
      });
  }

  const channels = [
    {
      id: 'whatsapp',
      brand: 'whatsapp',
      label: 'WhatsApp',
      icon: 'whatsapp',
      logoUrl: '',
      href: `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${waText}`,
      ariaLabel: `Pesan ${productName} via WhatsApp Resmi`,
      external: true,
    },
    {
      id: 'outlet',
      brand: 'offline_store',
      label: 'Outlet Belik Ayu',
      icon: 'offline_store',
      logoUrl: '',
      href: '/alamat',
      ariaLabel: `Lihat Lokasi Outlet Resmi untuk ${productName}`,
      external: false,
    },
  ];

  if (apiProduct?.shopeeUrl) {
    channels.push({
      id: 'shopee',
      brand: 'shopee',
      label: 'Shopee',
      icon: 'shopee',
      logoUrl: '',
      href: apiProduct.shopeeUrl,
      ariaLabel: `Beli ${productName} di Shopee`,
      external: true,
    });
  }
  if (apiProduct?.tokopediaUrl) {
    channels.push({
      id: 'tokopedia',
      brand: 'tokopedia',
      label: 'Tokopedia',
      icon: 'tokopedia',
      logoUrl: '',
      href: apiProduct.tokopediaUrl,
      ariaLabel: `Beli ${productName} di Tokopedia`,
      external: true,
    });
  }

  return channels;
}

function buildInfoStrip(categoryType, apiProduct) {
  const oa = apiProduct?.orchidAttribute;
  const ha = apiProduct?.honeyAttribute;
  const customStorage =
    typeof apiProduct?.storageLocation === 'string' ? apiProduct.storageLocation.trim() : '';
  const customSuitable =
    typeof apiProduct?.suitableFor === 'string' ? apiProduct.suitableFor.trim() : '';

  if (categoryType === 'anggrek' || oa) {
    const careDiff = oa?.careDifficulty
      ? ORCHID_LABELS.careDifficulty[oa.careDifficulty] || oa.careDifficulty
      : 'Mudah Dirawat';
    const light = oa?.lightRequirement
      ? ORCHID_LABELS.lightRequirement[oa.lightRequirement] || oa.lightRequirement
      : 'Cahaya Teduh';
    return {
      durabilityLabel: 'Perawatan',
      durabilityValue: careDiff,
      storageLabel: customStorage ? 'Simpan di' : 'Cahaya',
      storageValue: customStorage || light,
      suitableLabel: 'Cocok untuk',
      suitableValue: customSuitable || 'Hiasan Rumah & Koleksi',
    };
  }

  if (categoryType === 'madu_lanceng' || ha) {
    const pkgType = ha?.packageType
      ? HONEY_LABELS.packageType[ha.packageType] || ha.packageType
      : '';
    const volumeText = ha?.packageVolumeMl
      ? `${ha.packageVolumeMl} ml${pkgType ? ` · ${pkgType}` : ''}`
      : 'Madu Murni';
    return {
      durabilityLabel: 'Kemasan',
      durabilityValue: volumeText,
      storageLabel: 'Simpan di',
      storageValue: customStorage || 'Suhu Ruang Sejuk',
      suitableLabel: 'Cocok untuk',
      suitableValue: customSuitable || 'Konsumsi Harian',
    };
  }

  return {
    durabilityLabel: 'Kemasan',
    durabilityValue: 'Produk Segar Lokal',
    storageLabel: 'Simpan di',
    storageValue: customStorage || 'Suhu Ruang Sejuk',
    suitableLabel: 'Cocok untuk',
    suitableValue: customSuitable || 'Konsumsi Harian',
  };
}

function buildSpecRows(apiProduct) {
  const oa = apiProduct?.orchidAttribute;
  const ha = apiProduct?.honeyAttribute;

  if (oa) {
    return [
      { label: 'Nama Umum / Lokal', value: oa.localName },
      { label: 'Nama Ilmiah', value: oa.scientificName },
      {
        label: 'Tipe Anggrek',
        value: oa.orchidType ? ORCHID_LABELS.orchidType[oa.orchidType] || oa.orchidType : '',
      },
      {
        label: 'Warna Bunga',
        value: oa.flowerColor ? ORCHID_LABELS.flowerColor[oa.flowerColor] || oa.flowerColor : '',
      },
      {
        label: 'Corak Bunga',
        value: oa.flowerPattern
          ? ORCHID_LABELS.flowerPattern[oa.flowerPattern] || oa.flowerPattern
          : '',
      },
      {
        label: 'Fase Pertumbuhan',
        value: oa.growthStage ? ORCHID_LABELS.growthStage[oa.growthStage] || oa.growthStage : '',
      },
      {
        label: 'Status Bunga',
        value: oa.bloomStatus ? ORCHID_LABELS.bloomStatus[oa.bloomStatus] || oa.bloomStatus : '',
      },
      { label: 'Ukuran Pot', value: oa.potSize },
      {
        label: 'Tingkat Kesulitan',
        value: oa.careDifficulty
          ? ORCHID_LABELS.careDifficulty[oa.careDifficulty] || oa.careDifficulty
          : '',
      },
      {
        label: 'Kebutuhan Cahaya',
        value: oa.lightRequirement
          ? ORCHID_LABELS.lightRequirement[oa.lightRequirement] || oa.lightRequirement
          : '',
      },
      { label: 'Catatan Perawatan', value: oa.careNotes },
    ].filter((row) => Boolean(row.value));
  }

  if (ha) {
    return [
      { label: 'Spesies Lebah', value: ha.beeSpecies },
      { label: 'Sumber Nektar', value: ha.nectarSource },
      { label: 'Warna Madu', value: ha.color ? HONEY_LABELS.color[ha.color] || ha.color : '' },
      { label: 'Profil Rasa', value: ha.taste ? HONEY_LABELS.taste[ha.taste] || ha.taste : '' },
      {
        label: 'Volume Kemasan',
        value: ha.packageVolumeMl ? `${ha.packageVolumeMl} ml` : '',
      },
      {
        label: 'Jenis Kemasan',
        value: ha.packageType
          ? HONEY_LABELS.packageType[ha.packageType] || ha.packageType
          : '',
      },
      { label: 'Asal Kebun / Lokasi', value: ha.originLocation },
      { label: 'Tanggal Panen', value: ha.harvestDate ? formatDate(ha.harvestDate) : '' },
      { label: 'Kedaluwarsa / Best Before', value: ha.expiryDate ? formatDate(ha.expiryDate) : '' },
      { label: 'Izin PIRT / BPOM', value: ha.pirtNumber },
      {
        label: 'Status Halal',
        value: ha.halalStatus ? 'Tersertifikasi Halal' : 'Proses Sertifikasi',
      },
      { label: 'Aturan Konsumsi', value: ha.usageNote },
    ].filter((row) => Boolean(row.value));
  }

  return [];
}

export function normalizeProductDetail(apiProduct, outlets = null) {
  if (!apiProduct) return null;

  const isFeatured = Boolean(apiProduct.isFeatured || apiProduct.featured);
  const categoryName = apiProduct.category?.name || 'Eduwisata';
  const categorySlug = apiProduct.category?.slug || '';
  const categoryType = resolveCategoryType(apiProduct.category);

  return {
    id: apiProduct.id,
    name: apiProduct.name,
    slug: apiProduct.slug,
    category: {
      name: categoryName,
      slug: categorySlug,
      type: categoryType,
    },
    eyebrow: isFeatured ? 'PRODUK FAVORIT' : categoryName.toUpperCase(),
    featured: isFeatured,
    subtitle:
      apiProduct.shortDescription ||
      'Produk pilihan binaan kebun Eduwisata Belik Ayu Gunungkidul.',
    price: apiProduct.price,
    unit: apiProduct.unit,
    photos: buildPhotos(apiProduct, categoryType),
    infoStrip: buildInfoStrip(categoryType, apiProduct),
    specRows: buildSpecRows(apiProduct),
    purchaseChannels: buildPurchaseChannels(apiProduct, outlets),
    description:
      apiProduct.description ||
      apiProduct.shortDescription ||
      'Belum ada deskripsi lengkap untuk produk ini.',
    video: apiProduct.videoUrl
      ? {
          url: apiProduct.videoUrl,
          title: `Video ${apiProduct.name}`,
          poster: apiProduct.image || imgLandscape1,
        }
      : null,
  };
}
