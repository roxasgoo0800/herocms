export interface WorkshopPartner {
  id: string;
  indexLabel: string;
  name: string;
  location: string;
  craftFocus: string;
  summary: string;
}

export interface ShippingZone {
  id: 'jawa' | 'sumatra_bali' | 'kalimantan_sulawesi' | 'indonesia_timur';
  label: string;
  etaDays: string;
  baseRateFirstKg: number;
  extraPerKg: number;
  courierNote: string;
}

export interface PaymentMethodInfo {
  id: string;
  label: string;
  badge: string;
  instruction: string;
}

export interface StoreBusinessInfo {
  brandName: string;
  brandMark: string;
  tagline: string;
  announcementText: string;
  announcementLinkLabel: string;
  announcementLinkTo: string;
  workshopAddress: string;
  city: string;
  postalCode: string;
  email: string;
  whatsappNumber: string;
  operatingHours: string;
  dispatchCutoff: string;
  freeShippingThreshold: number;
  returnWindowDays: number;
  copyrightText: string;
}

export const DEFAULT_BUSINESS_INFO: StoreBusinessInfo = {
  brandName: 'KaryaLoka Goods',
  brandMark: 'KL',
  tagline: 'Atelier Perlengkapan Harian & Kerajinan Pilihan dari Pengrajin Lokal',
  announcementText: 'Pengemasan hari yang sama untuk pesanan terkonfirmasi sebelum pukul 15.00 WIB dari Bandung.',
  announcementLinkLabel: 'Kebijakan Pengiriman',
  announcementLinkTo: '/shipping-policy/',
  workshopAddress: 'Jl. Bengawan No. 48, Cihapit',
  city: 'Bandung, Jawa Barat',
  postalCode: '40114',
  email: 'halo@karyaloka.id',
  whatsappNumber: '6281234567890',
  operatingHours: 'Senin - Sabtu, 09.00 - 17.00 WIB',
  dispatchCutoff: '15.00 WIB',
  freeShippingThreshold: 850000,
  returnWindowDays: 7,
  copyrightText: 'KaryaLoka Goods. Diproduksi dalam jumlah terukur di Bandung.'
};

export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: 'jawa',
    label: 'Pulau Jawa & Jabodetabek',
    etaDays: '1 - 3 hari kerja',
    baseRateFirstKg: 18000,
    extraPerKg: 9000,
    courierNote: 'Reguler darat atau kurir instan khusus area Kota Bandung'
  },
  {
    id: 'sumatra_bali',
    label: 'Sumatra, Bali & NTB',
    etaDays: '2 - 5 hari kerja',
    baseRateFirstKg: 28000,
    extraPerKg: 15000,
    courierNote: 'Layanan udara reguler dengan lapis pelindung tahan lembap'
  },
  {
    id: 'kalimantan_sulawesi',
    label: 'Kalimantan & Sulawesi',
    etaDays: '3 - 6 hari kerja',
    baseRateFirstKg: 38000,
    extraPerKg: 21000,
    courierNote: 'Kargo udara prioritas termasuk asuransi dasar paket'
  },
  {
    id: 'indonesia_timur',
    label: 'NTT, Maluku & Papua',
    etaDays: '5 - 9 hari kerja',
    baseRateFirstKg: 52000,
    extraPerKg: 29000,
    courierNote: 'Ekspedisi udara nasional dengan kemasan kotak kardus ganda'
  }
];

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'qris',
    label: 'QRIS Toko (Menunggu Konfirmasi Admin)',
    badge: 'Verifikasi Manual',
    instruction: 'Kode QRIS resmi toko dikirimkan melalui WhatsApp setelah admin mengonfirmasi ketersediaan batch.'
  },
  {
    id: 'bank_transfer',
    label: 'Transfer Bank BCA / Mandiri',
    badge: 'Transfer Langsung',
    instruction: 'Nomor rekening tujuan tertera pada balasan konfirmasi WhatsApp dan faktur digital pemesanan.'
  },
  {
    id: 'cod_bandung',
    label: 'Ambil di Bengkel Cihapit / Bayar di Tempat (Bandung)',
    badge: 'Khusus Bandung',
    instruction: 'Tersedia untuk pengambilan langsung di bengkel Jl. Bengawan No. 48 atau kurir lokal Kota Bandung.'
  }
];

export const WORKSHOP_PARTNERS: WorkshopPartner[] = [
  {
    id: 'bengkel-cihapit',
    indexLabel: '01',
    name: 'Bengkel Jahit Kanvas & Kulit Cihapit',
    location: 'Bandung, Jawa Barat',
    craftFocus: 'Tas kanvas waxed 16oz, ransel komuter, dan alas meja kulit samak nabati',
    summary: 'Menggunakan mesin jahit jarum tunggal tugas berat, benang nilon terikat, serta pengunci kuningan dan aluminium anodized.'
  },
  {
    id: 'studio-tenun-pekalongan',
    indexLabel: '02',
    name: 'Studio Tenun Linen Tropis',
    location: 'Pekalongan, Jawa Tengah',
    craftFocus: 'Kemeja dan overshirt campuran linen-katun sisir pra-cuci',
    summary: 'Setiap gulungan kain dicuci sebelum dipotong agar ukuran tidak menyusut setelah pencucian rumah tangga pertama.'
  },
  {
    id: 'sangrai-gayo',
    indexLabel: '03',
    name: 'Koperasi Petani & Roastery Dataran Tinggi',
    location: 'Takengon, Aceh Tengah',
    craftFocus: 'Biji Arabika panen tunggal ketinggian 1.450 mdpl',
    summary: 'Disangrai dalam batch kecil setiap hari Senin dan Kamis lalu dikemas memakai kantong katup satu arah.'
  },
  {
    id: 'keramik-plered',
    indexLabel: '04',
    name: 'Studio Keramik Batu Plered',
    location: 'Purwakarta, Jawa Barat',
    craftFocus: 'Dripper seduh V60 dan cangkir tanah liat glasir bintik',
    summary: 'Dibakar pada suhu 1.240 derajat Celsius agar dinding keramik padat, bebas pori berlebih, dan menjaga kestabilan suhu seduh.'
  }
];

export function calculateShippingFee(
  zoneId: string,
  totalWeightGrams: number,
  subtotal: number,
  freeThreshold = DEFAULT_BUSINESS_INFO.freeShippingThreshold
): {
  zone: ShippingZone;
  billableKg: number;
  fee: number;
  isFreeShipping: boolean;
  remainingForFree: number;
} {
  const zone = SHIPPING_ZONES.find(z => z.id === zoneId) || SHIPPING_ZONES[0];
  const billableKg = Math.max(1, Math.ceil(Math.max(0, totalWeightGrams) / 1000));
  const isFreeShipping = zone.id === 'jawa' && subtotal >= freeThreshold && subtotal > 0;
  const rawFee = zone.baseRateFirstKg + (billableKg - 1) * zone.extraPerKg;
  const fee = isFreeShipping ? 0 : rawFee;
  const remainingForFree = zone.id === 'jawa' ? Math.max(0, freeThreshold - subtotal) : 0;

  return {
    zone,
    billableKg,
    fee,
    isFreeShipping,
    remainingForFree
  };
}
