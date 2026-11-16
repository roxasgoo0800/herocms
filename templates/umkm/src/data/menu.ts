export interface UmkmMenuItem {
  id: string;
  category: 'kopi' | 'roti' | 'paket';
  categoryLabel: string;
  name: string;
  desc: string;
  priceText: string;
  availability: string;
  imageUrl: string;
  imageAlt: string;
}

export const UMKM_MENU: UmkmMenuItem[] = [
  {
    id: 'es-kopi-gula-aren',
    category: 'kopi',
    categoryLabel: 'Kopi Seduh',
    name: 'Kopi Susu Gula Aren Jawa Barat',
    desc: 'Espresso sangrai medium dipadukan susu segar lokal dan sirup gula aren organik.',
    priceText: 'Rp 24.000',
    availability: 'Tersedia Harian',
    imageUrl: './images/menu-kopi.jpg',
    imageAlt: 'Seduhan kopi artisan dengan teko keramik di meja kayu Kedai Sinar Pagi'
  },
  {
    id: 'seduh-manual-v60',
    category: 'kopi',
    categoryLabel: 'Kopi Seduh',
    name: 'Seduh Manual V60 Single Origin',
    desc: 'Pilihan biji Priangan, Gayo, atau Flores yang digiling langsung saat dipesan.',
    priceText: 'Rp 28.000',
    availability: 'Tersedia Harian',
    imageUrl: './images/menu-kopi.jpg',
    imageAlt: 'Penyeduh V60 keramik di kedai kopi pagi'
  },
  {
    id: 'roti-gandum-ragi',
    category: 'roti',
    categoryLabel: 'Roti Panggang',
    name: 'Roti Gandum Fermentasi 18 Jam',
    desc: 'Tekstur renyah di luar dan lembut di dalam, dipanggang tanpa bahan pengawet.',
    priceText: 'Rp 38.000 / loaf',
    availability: 'Matang Pukul 07.00 & 14.00',
    imageUrl: './images/menu-roti.jpg',
    imageAlt: 'Roti gandum ragi alami yang baru dipanggang di rak kuningan'
  },
  {
    id: 'roti-mentega-kayumanis',
    category: 'roti',
    categoryLabel: 'Roti Panggang',
    name: 'Roti Gulung Kayu Manis & Mentega',
    desc: 'Disajikan hangat dengan taburan kayu manis Jambi dan gula kelapa halus.',
    priceText: 'Rp 22.000',
    availability: 'Tersedia Harian',
    imageUrl: './images/menu-roti.jpg',
    imageAlt: 'Hidangan roti panggang hangat pagi hari'
  },
  {
    id: 'paket-rapat-pagi',
    category: 'paket',
    categoryLabel: 'Paket Acara & Katering',
    name: 'Paket Kopi Literan & 10 Roti Panggang',
    desc: 'Cocok untuk rapat kantor atau acara keluarga. Termasuk 2 botol kopi 1 liter dan 10 potong roti.',
    priceText: 'Rp 340.000 / paket',
    availability: 'Pre-Order H-1',
    imageUrl: './images/menu-paket.jpg',
    imageAlt: 'Etalase paket kopi dan roti panggang acara Kedai Sinar Pagi'
  },
  {
    id: 'paket-hantaran-akhir-pekan',
    category: 'paket',
    categoryLabel: 'Paket Acara & Katering',
    name: 'Hantaran Biji Kopi 250g + Loaf Roti',
    desc: 'Dikemas dalam kotak karton daur ulang lengkap dengan kartu catatan ucapan.',
    priceText: 'Rp 145.000 / kotak',
    availability: 'Pre-Order H-1',
    imageUrl: './images/menu-paket.jpg',
    imageAlt: 'Kemasan hantaran kopi sangrai dan roti artisan'
  }
];
