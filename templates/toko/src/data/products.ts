export type StoreCategoryId = 'tas' | 'pakaian' | 'kerja' | 'kuliner';

export interface ProductVariantOption {
  id: string;
  label: string;
  colorHex?: string;
  skuSuffix: string;
  stock: number;
  priceDelta?: number;
  imageUrl?: string;
}

export interface ProductGalleryImage {
  url: string;
  alt: string;
  caption: string;
}

export interface ProductCraftHighlight {
  label: string;
  detail: string;
}

export interface ProductFaqItem {
  q: string;
  a: string;
}

export interface ProductFieldNote {
  id: string;
  authorLabel: string;
  variantLabel: string;
  context: string;
  note: string;
}

export type ProductSampleNote = ProductFieldNote;

export interface ProductItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: StoreCategoryId;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  variants: ProductVariantOption[];
  summary: string;
  details: string;
  materialSpec: string;
  dimensions: string;
  careNote: string;
  originWorkshop: string;
  weightGrams: number;
  featured?: boolean;
  readyToShip?: boolean;
  leadTimeNote?: string;
  addedOrder?: number;
  brand?: string;
  badgeLabel?: string;
  toneColor: string;
  imageUrl: string;
  imageAlt: string;
  gallery: ProductGalleryImage[];
  searchKeywords: string[];
  craftStory?: string;
  craftHighlights?: ProductCraftHighlight[];
  faqs?: ProductFaqItem[];
  fieldNotes?: ProductFieldNote[];
  sampleReviews?: ProductSampleNote[];
}

export interface StoreCategoryMeta {
  id: StoreCategoryId;
  indexCode: string;
  title: string;
  subtitle: string;
  editorialIntro: string;
  materialHighlight: string;
  imageUrl: string;
  imageAlt: string;
}

export const STORE_CATEGORIES: StoreCategoryMeta[] = [
  {
    id: 'tas',
    indexCode: '01',
    title: 'Tas & Bawaan Harian',
    subtitle: 'Kanvas 16oz berlapis lilin & komuter tahan cuaca.',
    editorialIntro:
      'Dirancang untuk mobilitas harian di kota tropis dengan sekat laptop empuk, tali katun anyam padat, serta pengunci logam tahan karat.',
    materialHighlight: 'Kanvas katun 16oz waxed, kulit samak nabati, ritsleting kuningan YKK',
    imageUrl: './images/cat-tas.jpg',
    imageAlt: 'Tas selempang kanvas waxed hijau zaitun dengan gesper kulit dan kuningan'
  },
  {
    id: 'pakaian',
    indexCode: '02',
    title: 'Busana Linen Tropis',
    subtitle: 'Campuran linen-katun sejuk bertekstur alami.',
    editorialIntro:
      'Potongan longgar dengan sirkulasi udara tinggi untuk iklim lembap Indonesia, dijahit dari kain tenun pra-cuci agar bentuk tetap stabil.',
    materialHighlight: '55% linen alami, 45% katun sisir pra-cuci, kancing batok kelapa',
    imageUrl: './images/cat-pakaian.jpg',
    imageAlt: 'Kemeja dan overshirt linen tenun bertekstur di atas alas kulit meja kerja'
  },
  {
    id: 'kerja',
    indexCode: '03',
    title: 'Meja Kerja & Jurnal',
    subtitle: 'Kulit samak nabati, kuningan padat, dan kertas 100gsm.',
    editorialIntro:
      'Perangkat meja kerja yang menua dengan baik seiring pemakaian rutin, mulai dari alas meja kulit sapi penuh hingga alat tulis presisi.',
    materialHighlight: 'Kulit samak nabati 2,2mm, kuningan bubut CNC, kertas arsip bebas asam 100gsm',
    imageUrl: './images/cat-kerja.jpg',
    imageAlt: 'Alas meja kulit samak nabati dan pena kuningan di atas meja kayu ek'
  },
  {
    id: 'kuliner',
    indexCode: '04',
    title: 'Seduhan & Pantry',
    subtitle: 'Kopi panen tunggal Aceh Tengah & keramik seduh tangan.',
    editorialIntro:
      'Mendukung ritual seduh pagi yang tenang lewat biji kopi sangrai batch mingguan dan alat seduh keramik buatan studio lokal.',
    materialHighlight: 'Arabika Gayo 1.450 mdpl, keramik stoneware bakar suhu 1.240 C',
    imageUrl: './images/cat-kuliner.jpg',
    imageAlt: 'Perangkat seduh kopi V60 keramik di atas meja kayu dengan cahaya pagi'
  }
];

export const STORE_PRODUCTS: ProductItem[] = [
  {
    id: 'tas-kanvas-harian',
    slug: 'tas-kanvas-harian',
    sku: 'KL-TAS-01',
    name: 'Tas Selempang Kanvas Waxed 14 Inci',
    category: 'tas',
    categoryLabel: 'Tas & Bawaan',
    price: 385000,
    originalPrice: 460000,
    variants: [
      {
        id: 'pasir-alami',
        label: 'Pasir Alami',
        colorHex: '#9A8564',
        skuSuffix: 'PSR',
        stock: 9,
        imageUrl: './images/prod-tas-kanvas.jpg'
      },
      {
        id: 'hijau-zaitun',
        label: 'Hijau Zaitun',
        colorHex: '#4B5338',
        skuSuffix: 'ZTN',
        stock: 6,
        imageUrl: './images/detail-tas-kanvas-olive.jpg'
      },
      {
        id: 'cokelat-tanah',
        label: 'Cokelat Tanah (Batch Khusus)',
        colorHex: '#6F543D',
        skuSuffix: 'TNH',
        stock: 3,
        priceDelta: 25000,
        imageUrl: './images/detail-tas-kanvas-zipper.jpg'
      }
    ],
    summary: 'Kanvas katun 16oz berlapis lilin tahan percikan air dengan sekat laptop empuk.',
    details:
      'Dijahit ganda di bengkel Cihapit Bandung menggunakan ritsleting kuningan YKK nomor 8, tali selempang katun anyam lebar 38mm yang dapat disesuaikan, serta saku botol bagian dalam.',
    materialSpec: 'Kanvas Waxed 16oz | Kuningan YKK | Tali Anyam 38mm',
    dimensions: '36 x 27 x 11 cm (muat laptop hingga 14 inci)',
    careNote: 'Seka dengan kain lembap dingin. Jangan dicuci mesin atau disetrika agar lapisan lilin tetap rata.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 620,
    featured: true,
    badgeLabel: 'Seri Unggulan',
    toneColor: '#9a3412',
    imageUrl: './images/prod-tas-kanvas.jpg',
    imageAlt: 'Tas Selempang Kanvas Waxed 14 Inci warna pasir alami di atas batu kapur',
    gallery: [
      {
        url: './images/prod-tas-kanvas.jpg',
        alt: 'Tas Selempang Kanvas Waxed 14 Inci warna pasir alami tampak depan samping',
        caption: 'Varian Pasir Alami dengan pengait kuningan solid'
      },
      {
        url: './images/detail-tas-kanvas-olive.jpg',
        alt: 'Tas Selempang Kanvas Waxed varian hijau zaitun dengan tali kulit gelap',
        caption: 'Varian Hijau Zaitun dengan pengikat lidah kulit'
      },
      {
        url: './images/detail-tas-kanvas-zipper.jpg',
        alt: 'Detail ritsleting kuningan YKK dan cincin D samping pada kanvas waxed',
        caption: 'Detail ritsleting YKK dan sambungan tali samping'
      },
      {
        url: './images/detail-tas-kanvas-strap.jpg',
        alt: 'Detail tali anyam katun 38mm dengan gesper geser kuningan',
        caption: 'Tali katun anyam 38mm dan gesper penyetel kuningan'
      }
    ],
    craftStory:
      'Setiap tas dipotong dari gulungan kanvas katun 16oz yang dilapisi lilin parafin tipis agar percikan air hujan mengalir keluar tanpa membuat kain terasa kaku seperti terpal plastik.',
    craftHighlights: [
      { label: 'Konstruksi Jahitan', detail: 'Jahitan ganda nilon #20 pada area beban bahu serta bar-tack penguat di pangkal tali.' },
      { label: 'Kompartemen Laptop', detail: 'Sekat busa kepadatan tinggi 8mm dengan lapisan katun halus untuk laptop hingga 14 inci.' },
      { label: 'Perangkat Keras', detail: 'Gesper D-ring dan ritsleting YKK gigi kuningan #8 yang tahan karat.' }
    ],
    faqs: [
      { q: 'Apakah cukup untuk laptop 14 inci plus charger dan buku A5?', a: 'Ya. Ukuran dalam efektif 35 x 26 cm memuat laptop 14 inci standar, adaptor daya, satu buku catatan A5, dan botol minum 500ml di saku samping.' },
      { q: 'Apakah aman terkena hujan saat berkendara motor?', a: 'Lapisan lilin menahan gerimis dan percikan air selama sekitar 20-30 menit. Untuk hujan deras berkepanjangan disarankan memasukkan perangkat elektronik ke sleeve tambahan.' },
      { q: 'Bagaimana jika lapisan lilin mulai pudar setelah pemakaian 1-2 tahun?', a: 'Cukup panaskan ringan dengan pengering rambut jarak aman untuk meratakan kembali lilin, atau oleskan wax bar kanvas tipis.' }
    ],
    sampleReviews: [
      {
        id: 'sample-tas-1',
        authorLabel: 'Catatan Uji Pemakaian (Komuter Harian)',
        variantLabel: 'Hijau Zaitun',
        context: 'Mobilitas kerja 5 hari/minggu, muatan laptop 14 inci + buku A5',
        note: 'Tali katun 38mm terasa merata di bahu dan bukaan ritsleting utama tidak menyangkut saat mengambil laptop terburu-buru.'
      },
      {
        id: 'sample-tas-2',
        authorLabel: 'Catatan Uji Pemakaian (Kunjungan Lapangan)',
        variantLabel: 'Pasir Alami',
        context: 'Perjalanan antarkota 2 hari',
        note: 'Bekas lipatan pada kanvas waxed memberi tekstur karakter tanpa membuat bentuk dasar tas lembek.'
      }
    ],
    searchKeywords: ['tas', 'selempang', 'messenger', 'kanvas', 'waxed', 'laptop 14', 'bandung']
  },
  {
    id: 'kemeja-linen-harian',
    slug: 'kemeja-linen-harian',
    sku: 'KL-PKN-02',
    name: 'Kemeja Linen Campur Katun Kerah Terbuka',
    category: 'pakaian',
    categoryLabel: 'Busana Linen',
    price: 295000,
    originalPrice: 350000,
    variants: [
      {
        id: 'gading-m',
        label: 'Putih Gading (M)',
        colorHex: '#EFECE4',
        skuSuffix: 'GDG-M',
        stock: 8,
        imageUrl: './images/prod-kemeja-linen.jpg'
      },
      {
        id: 'gading-l',
        label: 'Putih Gading (L)',
        colorHex: '#EFECE4',
        skuSuffix: 'GDG-L',
        stock: 5,
        imageUrl: './images/prod-kemeja-linen.jpg'
      },
      {
        id: 'gading-xl',
        label: 'Putih Gading (XL)',
        colorHex: '#EFECE4',
        skuSuffix: 'GDG-XL',
        stock: 4,
        imageUrl: './images/prod-kemeja-linen.jpg'
      }
    ],
    summary: 'Kain tenun sejuk untuk iklim tropis dengan potongan santai dan kancing batok kelapa.',
    details:
      'Komposisi 55% linen dan 45% katun sisir. Sudah melalui proses pra-cuci enzim agar lembut di kulit sejak pemakaian pertama dan tidak menyusut setelah dicuci di rumah.',
    materialSpec: '55% Linen | 45% Katun Sisir | Pra-Cuci',
    dimensions: 'M (LD 108 cm, P 71 cm) | L (LD 114 cm, P 73 cm) | XL (LD 120 cm, P 75 cm)',
    careNote: 'Cuci terpisah dengan air dingin dan jemur teduh. Setrika suhu sedang saat kain masih agak lembap.',
    originWorkshop: 'Studio Tenun Linen Tropis, Pekalongan',
    weightGrams: 310,
    featured: true,
    badgeLabel: 'Edisi Tropis',
    toneColor: '#1e40af',
    imageUrl: './images/prod-kemeja-linen.jpg',
    imageAlt: 'Kemeja Linen Campur Katun warna putih gading bertekstur halus',
    gallery: [
      {
        url: './images/prod-kemeja-linen.jpg',
        alt: 'Kemeja Linen Campur Katun warna putih gading tampak datar menyeluruh',
        caption: 'Potongan santai kerah terbuka dengan saku dada kiri'
      },
      {
        url: './images/detail-kemeja-linen-pocket.jpg',
        alt: 'Detail saku dada, kerah terbuka, dan kancing batok kelapa alami',
        caption: 'Tekstur tenun linen-katun dan kancing batok kelapa'
      },
      {
        url: './images/cat-pakaian.jpg',
        alt: 'Lipatan seri busana linen di atas meja kulit bengkel',
        caption: 'Lipatan tenun pra-cuci dengan tekstur serat alami yang tenang'
      }
    ],
    craftStory:
      'Ditenun dengan campuran 55% serat rami linen dan 45% katun sisir agar jatuhnya kain rapi sekaligus tetap menyerap keringat di cuaca terik.',
    craftHighlights: [
      { label: 'Proses Pra-Cuci', detail: 'Kain dicuci enzim sebelum dipotong pola sehingga ukuran pas tidak menyusut lagi sesudah dicuci pembeli.' },
      { label: 'Detail Kancing', detail: 'Kancing batok kelapa alami 15mm dijahit silang dengan benang katun tebal.' },
      { label: 'Kerapian Dalam', detail: 'Kampuh dalam dijahit gulung bersih (French seam) tanpa tepian obras kasar menyentuh kulit.' }
    ],
    faqs: [
      { q: 'Apakah bahan putih gading mudah menerawang?', a: 'Gramasi tenunan 175gsm cukup padat untuk pemakaian harian tanpa kaos dalam tebal.' },
      { q: 'Bagaimana memilih ukuran antara M dan L?', a: 'Kemeja memiliki potongan santai (relaxed fit). Ambil ukuran M untuk lingkar dada hingga 96 cm atau L untuk kenyamanan ruang gerak ekstra.' }
    ],
    sampleReviews: [
      {
        id: 'sample-linen-1',
        authorLabel: 'Catatan Uji Pemakaian (Kerja Studio)',
        variantLabel: 'Putih Gading (L)',
        context: 'Pemakaian 8 jam di ruang kerja dan aktivitas luar ruang siang hari',
        note: 'Kerah terbuka terasa ringan dan setelah dicuci dingin tidak menyusut di panjang lengan.'
      }
    ],
    searchKeywords: ['kemeja', 'linen', 'katun', 'pakaian', 'baju', 'putih gading', 'tropis']
  },
  {
    id: 'alas-meja-kulit',
    slug: 'alas-meja-kulit',
    sku: 'KL-KRJ-03',
    name: 'Alas Meja Kerja Kulit Nabati 80x40 cm',
    category: 'kerja',
    categoryLabel: 'Meja Kerja',
    price: 420000,
    variants: [
      {
        id: 'tan-klasik',
        label: 'Tan Klasik',
        colorHex: '#9C542B',
        skuSuffix: 'TAN',
        stock: 7,
        imageUrl: './images/prod-alas-meja.jpg'
      },
      {
        id: 'cokelat-tua',
        label: 'Cokelat Tua',
        colorHex: '#4A2C1D',
        skuSuffix: 'CKT',
        stock: 4,
        imageUrl: './images/detail-alas-meja-roll.jpg'
      }
    ],
    summary: 'Kulit sapi samak nabati ketebalan 2,2mm dengan tepian rapi yang dilapis lilin lebah.',
    details:
      'Memberikan permukaan halus untuk tetikus dan penulisan di buku catatan sekaligus melindungi kayu meja kerja dari goresan serta noda kopi.',
    materialSpec: 'Full-Grain Samak Nabati 2,2mm | Tepian Lilin Lebah',
    dimensions: '80 x 40 cm, ketebalan kulit 2,2mm',
    careNote: 'Lap debu menggunakan kain kering lembut. Oleskan leather balm alami setiap 4 hingga 6 bulan.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 780,
    featured: true,
    toneColor: '#78350f',
    imageUrl: './images/prod-alas-meja.jpg',
    imageAlt: 'Alas Meja Kerja Kulit Nabati tergulung di atas meja kayu ek',
    gallery: [
      {
        url: './images/prod-alas-meja.jpg',
        alt: 'Alas Meja Kerja Kulit Nabati tan klasik di atas meja kayu ek',
        caption: 'Permukaan full-grain halus dengan tepi diburnish manual'
      },
      {
        url: './images/detail-alas-meja-roll.jpg',
        alt: 'Gulungan kulit samak nabati ketebalan 2,2mm memperlihatkan lapisan suede bawah',
        caption: 'Ketebalan 2,2mm dengan sisi bawah suede anti-geser'
      },
      {
        url: './images/cat-kerja.jpg',
        alt: 'Penataan alas meja kulit bersama pena kuningan di meja kerja harian',
        caption: 'Integrasi penataan keyboard dan permukaan tulis harian'
      }
    ],
    craftStory:
      'Kulit sapi bagian punggung disamak menggunakan ekstrak kulit kayu akasia tanpa pelapis vinil sintetis, sehingga goresan halus pemakaian justru membentuk kilau patina alami.',
    craftHighlights: [
      { label: 'Tepian Lilin Lebah', detail: 'Keempat sisi digosok tangan memakai kayu burnisher dan lilin lebah agar tidak berserabut.' },
      { label: 'Bantalan Tulis Ergonomis', detail: 'Ketebalan 2,2mm meredam pantulan keras meja saat menulis dengan buku lembaran tipis.' },
      { label: 'Tanpa Lapisan Plastik', detail: 'Permukaan natural full-grain tetap hangat di pergelangan tangan.' }
    ],
    faqs: [
      { q: 'Apakah alas meja datang dalam posisi tergulung?', a: 'Ya, dikemas dalam gulungan berikat pita katun. Cukup bentangkan 12-24 jam di atas meja atau gulung balik perlahan agar rata sempurna.' },
      { q: 'Apakah sensor mouse optik berjalan lancar di atasnya?', a: 'Permukaan full-grain rata telah diuji lancar dengan mouse optik kerja tanpa mousepad tambahan.' }
    ],
    sampleReviews: [
      {
        id: 'sample-deskmat-1',
        authorLabel: 'Catatan Uji Pemakaian (Meja Kerja Rumah)',
        variantLabel: 'Tan Klasik',
        context: 'Setup keyboard mekanikal 75% + buku catatan A5 + pena kuningan',
        note: 'Luas 80 x 40 cm memberi ruang cukup untuk mouse dan buku catatan tanpa ujung meja terasa dingin.'
      }
    ],
    searchKeywords: ['alas meja', 'desk mat', 'kulit', 'leather', 'meja kerja', 'samak nabati']
  },
  {
    id: 'kopi-bubuk-gayo',
    slug: 'kopi-bubuk-gayo',
    sku: 'KL-KLN-04',
    name: 'Biji Kopi Arabika Gayo Sangrai Medium 250g',
    category: 'kuliner',
    categoryLabel: 'Seduhan & Pantry',
    price: 98000,
    originalPrice: 115000,
    variants: [
      {
        id: 'biji-utuh',
        label: 'Biji Utuh (Whole Bean)',
        skuSuffix: 'WHL',
        stock: 20,
        imageUrl: './images/prod-kopi-gayo.jpg'
      },
      {
        id: 'giling-sedang',
        label: 'Giling Sedang (V60 / Pour Over)',
        skuSuffix: 'V60',
        stock: 15,
        imageUrl: './images/detail-kopi-gayo-beans.jpg'
      },
      {
        id: 'giling-halus',
        label: 'Giling Halus (Tubruk / Espresso)',
        skuSuffix: 'TBR',
        stock: 12,
        imageUrl: './images/detail-kopi-gayo-beans.jpg'
      }
    ],
    summary: 'Panen tunggal dataran tinggi Aceh Tengah dengan catatan rasa cokelat hitam dan rempah lembut.',
    details:
      'Disangrai tiap hari Senin dan Kamis dalam batch kecil 5 kilogram. Dikemas menggunakan kantong kraft berlapis aluminium dengan katup satu arah untuk menjaga aroma.',
    materialSpec: 'Single Origin Aceh Gayo 1.450 mdpl | Sangrai Medium',
    dimensions: 'Berat bersih 250g, kemasan 21 x 13 x 7 cm',
    careNote: 'Simpan di tempat sejuk, kering, dan tertutup rapat. Terbaik diseduh dalam 7 hingga 45 hari setelah tanggal sangrai.',
    originWorkshop: 'Koperasi Petani & Roastery, Aceh Tengah',
    weightGrams: 280,
    featured: false,
    badgeLabel: 'Batch Baru',
    toneColor: '#3f2e21',
    imageUrl: './images/prod-kopi-gayo.jpg',
    imageAlt: 'Kemasan kopi Arabika Gayo 250g bersama dripper keramik V60',
    gallery: [
      {
        url: './images/prod-kopi-gayo.jpg',
        alt: 'Kemasan kopi kraft katup satu arah 250g dan dripper keramik',
        caption: 'Kemasan 250g dengan katup aroma satu arah'
      },
      {
        url: './images/detail-kopi-gayo-beans.jpg',
        alt: 'Biji kopi Arabika Gayo sangrai medium di atas taplak linen',
        caption: 'Profil sangrai medium dengan tingkat keasaman seimbang'
      },
      {
        url: './images/cat-kuliner.jpg',
        alt: 'Persiapan seduh pagi V60 bersama biji kopi Gayo batch mingguan',
        caption: 'Rekomendasi rasio seduh 1:15 dengan air suhu 91 C'
      }
    ],
    craftStory:
      'Dipetik selektif dari kebun rakyat dataran tinggi 1.450 mdpl di Aceh Tengah dan diproses semi-washed untuk menghasilkan bodi penuh, manis karamel, dan akhir rasa bersih.',
    craftHighlights: [
      { label: 'Tanggal Sangrai Tercatat', detail: 'Setiap bungkus mencantumkan tanggal sangrai aktual agar kesegaran seduhan terjaga.' },
      { label: 'Opsi Giling Sesuai Alat', detail: 'Digiling sesaat sebelum kemas memakai burr datar agar partikel seragam.' }
    ],
    faqs: [
      { q: 'Ukuran gilingan mana yang cocok untuk V60 atau kalita?', a: 'Pilih varian Giling Sedang (V60 / Pour Over). Jika punya penggiling di rumah, pilih Biji Utuh agar aroma bertahan paling lama.' },
      { q: 'Berapa lama masa simpan terbaik?', a: 'Sebaiknya dinikmati dalam rentang 7 hingga 45 hari setelah tanggal sangrai dan ditutup rapat setelah dibuka.' }
    ],
    sampleReviews: [
      {
        id: 'sample-kopi-1',
        authorLabel: 'Catatan Seduh Harian (Pantry Bengkel)',
        variantLabel: 'Giling Sedang (V60)',
        context: 'Diseduh dengan rasio 15g kopi banding 225ml air suhu 91 derajat Celsius',
        note: 'Menghasilkan cangkir seimbang dengan keasaman ringan, dominan rasa cokelat gelap dan gula merah.'
      }
    ],
    searchKeywords: ['kopi', 'arabika', 'gayo', 'aceh', 'v60', 'biji kopi', 'kuliner']
  },
  {
    id: 'ransel-komuter',
    slug: 'ransel-komuter',
    sku: 'KL-TAS-05',
    name: 'Ransel Komuter Roll-Top 22 Liter',
    category: 'tas',
    categoryLabel: 'Tas & Bawaan',
    price: 540000,
    originalPrice: 620000,
    variants: [
      {
        id: 'arang-gelap',
        label: 'Arang Gelap',
        colorHex: '#334155',
        skuSuffix: 'ARG',
        stock: 7,
        imageUrl: './images/prod-ransel-komuter.jpg'
      },
      {
        id: 'arang-ekstra-raincover',
        label: 'Arang Gelap + Pelindung Hujan',
        colorHex: '#1E293B',
        skuSuffix: 'ARG-RC',
        stock: 4,
        priceDelta: 45000,
        imageUrl: './images/detail-ransel-komuter.jpg'
      }
    ],
    summary: 'Kapasitas fleksibel dengan akses ritsleting samping cepat ke kompartemen laptop 15 inci.',
    details:
      'Panel punggung berbusa jaring sirkulasi udara, dua saku samping elastis untuk botol minum dan payung lipat, serta gesper pengunci aluminium anodized.',
    materialSpec: 'Kanvas Anti-Air 22L | Gesper Aluminium Anodized',
    dimensions: '46 x 30 x 15 cm (ekspansi roll-top hingga 54 cm)',
    careNote: 'Bersihkan noda menggunakan sikat bulu halus dan air bersih. Keringkan dengan cara diangin-anginkan.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 840,
    featured: true,
    badgeLabel: 'Kapasitas 22L',
    toneColor: '#334155',
    imageUrl: './images/prod-ransel-komuter.jpg',
    imageAlt: 'Ransel Komuter Roll-Top warna arang gelap di atas blok beton',
    gallery: [
      {
        url: './images/prod-ransel-komuter.jpg',
        alt: 'Ransel Komuter Roll-Top 22 Liter berdiri tegak dengan saku botol samping',
        caption: 'Struktur roll-top tahan hujan ringan dengan dua saku samping'
      },
      {
        url: './images/detail-ransel-komuter.jpg',
        alt: 'Detail pengait aluminium anodized dan lipatan atas kanvas arang gelap',
        caption: 'Pengunci aluminium anodized dan saku depan beritsleting'
      },
      {
        url: './images/detail-tas-kanvas-strap.jpg',
        alt: 'Anyaman tali bahu padat dan pengatur geser tahan beban',
        caption: 'Konstruksi tali bahu tebal untuk pembagian beban merata'
      }
    ],
    craftStory:
      'Dibangun untuk penglaju harian yang membawa perangkat kerja sekaligus perlengkapan ganti tanpa terlihat menumpuk. Bagian atas roll-top menyesuaikan volume bawaan dari 18 hingga 24 liter.',
    craftHighlights: [
      { label: 'Akses Samping Laptop', detail: 'Kompartemen beritsleting tahan air di sisi kanan memungkinkan ambil laptop 15 inci tanpa membuka roll-top atas.' },
      { label: 'Gesper Aluminium', detail: 'Kait pengunci aluminium anodized bebas retak dibanding gesper plastik standar.' }
    ],
    faqs: [
      { q: 'Apakah cukup untuk laptop workstation 15,6 inci tebal?', a: 'Masuk nyaman untuk mayoritas laptop 15 inci dan MacBook 16 inci ramping pada sekat empuk bagian belakang.' },
      { q: 'Apakah aman sebagai bagasi kabin pesawat?', a: 'Dimensi 46 x 30 x 15 cm memenuhi ketentuan ukuran tas kabin maskapai domestik.' }
    ],
    sampleReviews: [
      {
        id: 'sample-ransel-1',
        authorLabel: 'Catatan Uji Pemakaian (Pengguna KRL & Sepeda)',
        variantLabel: 'Arang Gelap',
        context: 'Komuter harian membawa laptop 15 inci + botol 750ml + jas hujan lipat',
        note: 'Panel punggung tetap tegak saat diisi separuh penuh dan saku samping mencengkeram botol dengan aman.'
      }
    ],
    searchKeywords: ['ransel', 'backpack', 'roll top', 'komuter', 'laptop 15', 'tas punggung']
  },
  {
    id: 'buku-catatan-jurnal',
    slug: 'buku-catatan-jurnal',
    sku: 'KL-KRJ-06',
    name: 'Buku Catatan Kertas Gading 100gsm A5',
    category: 'kerja',
    categoryLabel: 'Meja Kerja',
    price: 85000,
    variants: [
      {
        id: 'titik-dotted',
        label: 'Titik (Dotted)',
        skuSuffix: 'DOT',
        stock: 18,
        imageUrl: './images/prod-buku-catatan.jpg'
      },
      {
        id: 'bergaris-ruled',
        label: 'Bergaris (Ruled)',
        skuSuffix: 'RLD',
        stock: 14,
        imageUrl: './images/detail-buku-catatan.jpg'
      },
      {
        id: 'polos-blank',
        label: 'Polos (Blank)',
        skuSuffix: 'BLK',
        stock: 11,
        imageUrl: './images/about-craft-journal.jpg'
      }
    ],
    summary: 'Jilid benang terbuka rata 180 derajat dengan 192 halaman ramah pena tinta basah.',
    details:
      'Sampul karton tebal berlaminasi kain linen tekstur halus, dilengkapi pita pembatas halaman tenun dan saku arsip di bagian sampul belakang.',
    materialSpec: 'Kertas Bebas Asam 100gsm | Jilid Benang Smyth-Sewn',
    dimensions: 'Format A5 (14,8 x 21 cm), 192 halaman',
    careNote: 'Hindari kelembapan tinggi agar lem punggung kain dan tekstur linen sampul tetap rapi.',
    originWorkshop: 'Bengkel Penjilidan Buku Mandiri, Bandung',
    weightGrams: 290,
    featured: false,
    toneColor: '#065f46',
    imageUrl: './images/prod-buku-catatan.jpg',
    imageAlt: 'Buku catatan terbuka rata dengan pita pembatas dan pena kuningan',
    gallery: [
      {
        url: './images/prod-buku-catatan.jpg',
        alt: 'Buku catatan A5 terbuka rata 180 derajat di atas batu kapur',
        caption: 'Jilid benang Smyth-Sewn terbuka rata tanpa menekan lipatan'
      },
      {
        url: './images/detail-buku-catatan.jpg',
        alt: 'Detail kertas gading 100gsm, pita pembatas, dan pena kuningan',
        caption: 'Kertas gading 100gsm bebas tembus untuk fountain pen dan tinta gel'
      },
      {
        url: './images/about-craft-journal.jpg',
        alt: 'Buku catatan terbuka rata dengan pita penanda halaman dan pena logam',
        caption: 'Varian layout polos/titik siap untuk sketsa dan catatan proyek'
      }
    ],
    craftStory:
      'Dijilid per kuras sebanyak 16 lembar lalu dijahit benang linen (Smyth-sewn) agar halaman tidak terlepas meski sering dibuka rata 180 derajat untuk membuat sketsa atau catatan rapat.',
    craftHighlights: [
      { label: 'Kertas Bebas Asam 100gsm', detail: 'Tahan terhadap tembusan tinta pena rollerball, fineliner 0.5mm, dan fountain pen nip F/M.' },
      { label: 'Sampul Berlapis Linen', detail: 'Melindungi sudut buku dari cepat terkelupas ketika disimpan di dalam tas kerja.' }
    ],
    faqs: [
      { q: 'Apakah kertasnya menerawang jika memakai spidol brush atau fountain pen?', a: 'Tidak mudah tembus (bleed-through) untuk tinta basah standar; bayangan tipis hanya muncul bila tinta digenang berlapis.' },
      { q: 'Apakah jarak titik varian Dotted nyaman untuk menulis bebas?', a: 'Jarak grid titik 5 mm dicetak abu-abu halus sehingga tetap jelas membimbing tulisan maupun tabel namun tidak mengganggu mata.' }
    ],
    sampleReviews: [
      {
        id: 'sample-buku-1',
        authorLabel: 'Catatan Uji Tulis (Desainer & Penulis)',
        variantLabel: 'Titik (Dotted)',
        context: 'Pemakaian harian bersama pena rollerball 0,5mm dan tinta berbasis air',
        note: 'Halaman terbuka penuh tanpa harus menahan sisi kiri dengan tangan.'
      }
    ],
    searchKeywords: ['buku catatan', 'notebook', 'jurnal', 'a5', '100gsm', 'dotted', 'alat tulis']
  },
  {
    id: 'overshirt-linen-berat',
    slug: 'overshirt-linen-berat',
    sku: 'KL-PKN-07',
    name: 'Overshirt Linen Tenun Berat Bengkel',
    category: 'pakaian',
    categoryLabel: 'Busana Linen',
    price: 365000,
    originalPrice: 425000,
    variants: [
      {
        id: 'batu-cokelat-m',
        label: 'Batu Cokelat (M)',
        colorHex: '#8F826E',
        skuSuffix: 'BTC-M',
        stock: 6,
        imageUrl: './images/detail-kemeja-linen-olive.jpg'
      },
      {
        id: 'batu-cokelat-l',
        label: 'Batu Cokelat (L)',
        colorHex: '#8F826E',
        skuSuffix: 'BTC-L',
        stock: 5,
        imageUrl: './images/detail-kemeja-linen-olive.jpg'
      },
      {
        id: 'batu-cokelat-xl',
        label: 'Batu Cokelat (XL)',
        colorHex: '#8F826E',
        skuSuffix: 'BTC-XL',
        stock: 2,
        imageUrl: './images/detail-kemeja-linen-olive.jpg'
      }
    ],
    summary: 'Luaran serbaguna dari tenunan linen-katun 260gsm yang tetap ringan saat dipakai berlapis.',
    details:
      'Dirancang sebagai lapisan luar ringan untuk ruang kerja berpendingin atau perjalanan harian. Jahitan rantai rangkap di bahu dan lengan memberi struktur rapi tanpa rasa kaku.',
    materialSpec: 'Linen-Katun Tenun 260gsm | Jahitan Rangkap | Pra-Cuci',
    dimensions: 'M (LD 112 cm, P 72 cm) | L (LD 118 cm, P 74 cm) | XL (LD 124 cm, P 76 cm)',
    careNote: 'Cuci lembut suhu rendah tanpa pemutih, gantung dengan gantungan kayu lebar saat pengeringan.',
    originWorkshop: 'Studio Tenun Linen Tropis, Pekalongan',
    weightGrams: 420,
    featured: true,
    badgeLabel: 'Stok Terbatas',
    toneColor: '#6b5e4c',
    imageUrl: './images/detail-kemeja-linen-olive.jpg',
    imageAlt: 'Overshirt linen tenun berat warna batu cokelat terlipat di atas alas meja kulit',
    gallery: [
      {
        url: './images/detail-kemeja-linen-olive.jpg',
        alt: 'Overshirt linen tenun berat terlipat memperlihatkan tekstur serat alami',
        caption: 'Tenun padat 260gsm yang seimbang sebagai luaran harian'
      },
      {
        url: './images/detail-kemeja-linen-pocket.jpg',
        alt: 'Detail jahitan saku dada dan kancing alami pada seri busana linen',
        caption: 'Detail jahitan tepi rapi dan kancing batok kelapa'
      },
      {
        url: './images/cat-pakaian.jpg',
        alt: 'Padanan pakaian linen bengkel di meja studio',
        caption: 'Tekstur berserat alami yang nyaman dipadu dengan kaos dalam tipis'
      }
    ],
    craftStory:
      'Dibuat dari kain linen-katun gramasi menengah 260gsm agar siluet bahu tetap tegas layaknya jaket kerja ringan, namun jauh lebih sejuk untuk dipakai sepanjang hari di kota tropis.',
    craftHighlights: [
      { label: 'Dua Saku Bawah Luas', detail: 'Menampung ponsel, buku saku, dan kacamata baca tanpa menarik bentuk depan baju.' },
      { label: 'Jahitan Rantai Bahu', detail: 'Memperkuat struktur garis bahu saat dipakai rutin bergantian antara dalam dan luar ruang.' }
    ],
    faqs: [
      { q: 'Apakah lebih pas dijadikan jaket luaran atau kemeja tunggal?', a: 'Keduanya bisa. Potongan longgar dengan lingkar dada ekstra 4 cm dirancang agar nyaman melapisi kaos katun.' }
    ],
    sampleReviews: [
      {
        id: 'sample-overshirt-1',
        authorLabel: 'Catatan Uji Pakai (Ruang Ber-AC & Lapangan)',
        variantLabel: 'Batu Cokelat (M)',
        context: 'Dikenakan di atas kaus polos katun saat bekerja di studio',
        note: 'Ketebalan 260gsm terasa pas menahan dingin ruangan tanpa membuat gerah saat berjalan kaki keluar.'
      }
    ],
    searchKeywords: ['overshirt', 'jaket linen', 'luaran', 'pakaian kerja', 'linen berat', 'batu cokelat']
  },
  {
    id: 'pena-kuningan-padat',
    slug: 'pena-kuningan-padat',
    sku: 'KL-KRJ-08',
    name: 'Set Pena Kuningan Padat & Penahan Meja',
    category: 'kerja',
    categoryLabel: 'Meja Kerja',
    price: 245000,
    originalPrice: 290000,
    variants: [
      {
        id: 'set-penahan',
        label: 'Pena + Penahan Meja Kuningan',
        colorHex: '#A68B4B',
        skuSuffix: 'SET',
        stock: 7,
        imageUrl: './images/prod-pena-kuningan.jpg'
      },
      {
        id: 'pena-saja',
        label: 'Pena Kuningan Saja',
        colorHex: '#A68B4B',
        skuSuffix: 'PEN',
        stock: 12,
        priceDelta: -65000,
        imageUrl: './images/detail-pena-kuningan.jpg'
      }
    ],
    summary: 'Pena rollerball kuningan mentah bermesin presisi dengan genggaman bergerigi anti-selip.',
    details:
      'Dibubut dari batang kuningan padat C36000 tanpa pelapis pernis sehingga permukaannya membentuk patina alami sesuai pola genggaman pemiliknya. Menggunakan isi ulang rollerball standar internasional.',
    materialSpec: 'Kuningan Padat C36000 | Isi Ulang Standar 0,5mm | Bobot 44g',
    dimensions: 'Panjang pena 13,6 cm, diameter 1,0 cm; penahan meja 11 x 2,2 cm',
    careNote: 'Biarkan patina terbentuk secara alami atau gosok ringan dengan kain mikrofiber untuk kilau awal.',
    originWorkshop: 'Bengkel Bubut Logam Kecil, Cimahi',
    weightGrams: 190,
    featured: false,
    toneColor: '#854d0e',
    imageUrl: './images/prod-pena-kuningan.jpg',
    imageAlt: 'Set pena kuningan padat bersama penahan meja geometris di atas alas kulit',
    gallery: [
      {
        url: './images/prod-pena-kuningan.jpg',
        alt: 'Set pena kuningan padat dan penahan meja di atas alas kulit cokelat',
        caption: 'Set lengkap dengan blok penahan meja kuningan padat'
      },
      {
        url: './images/detail-pena-kuningan.jpg',
        alt: 'Tampak dekat pena kuningan dengan klip saku dan ujung halus',
        caption: 'Bodi kuningan mentah dengan keseimbangan bobot terpusat'
      },
      {
        url: './images/detail-buku-catatan.jpg',
        alt: 'Pena kuningan dipadukan bersama buku catatan kertas gading 100gsm',
        caption: 'Isi ulang rollerball 0,5mm menulis halus di atas kertas tebal'
      }
    ],
    craftStory:
      'Setiap batang kuningan padat C36000 dibubut di bengkel kecil Cimahi dengan ulir tutup presisi agar pena tetap kokoh tanpa suara oblak setelah bertahun-tahun pemakaian.',
    craftHighlights: [
      { label: 'Kuningan Padat Tanpa Lapisan', detail: 'Warna keemasan cerah akan berangsur menjadi keemasan tua antik sesuai sentuhan jari.' },
      { label: 'Isi Ulang Universal', detail: 'Mendukung isi ulang rollerball gaya Euro ukuran standar 0,5mm yang mudah ditemukan di toko alat tulis.' }
    ],
    faqs: [
      { q: 'Apakah bobot 44 gram tidak cepat melelahkan saat menulis panjang?', a: 'Titik keseimbangan dipusatkan rendah ke arah ujung pena saat tutup dilepas sehingga jari tidak perlu menekan kertas terlalu keras.' }
    ],
    sampleReviews: [
      {
        id: 'sample-pena-1',
        authorLabel: 'Catatan Uji Tulis (Meja Kerja Arsitek)',
        variantLabel: 'Pena + Penahan Meja',
        context: 'Catatan proyek harian & sketsa blok cepat',
        note: 'Blok penahan kuningan menjaga pena mudah diraih di sudut meja dan alur gerigi bagian genggam terasa mantap.'
      }
    ],
    searchKeywords: ['pena', 'pulpen', 'kuningan', 'brass pen', 'alat tulis', 'meja kerja']
  },
  {
    id: 'set-seduh-keramik',
    slug: 'set-seduh-keramik',
    sku: 'KL-KLN-09',
    name: 'Dripper & Cangkir Seduh Keramik Tanah Liat',
    category: 'kuliner',
    categoryLabel: 'Seduhan & Pantry',
    price: 265000,
    originalPrice: 310000,
    variants: [
      {
        id: 'dripper-saja',
        label: 'Dripper V60 Ukuran 02',
        colorHex: '#C8B9A6',
        skuSuffix: 'DRP',
        stock: 8,
        imageUrl: './images/prod-seduh-keramik.jpg'
      },
      {
        id: 'set-stand-kayu',
        label: 'Set Seduh + Stand Kayu & Cangkir',
        colorHex: '#7A583B',
        skuSuffix: 'SET',
        stock: 4,
        priceDelta: 120000,
        imageUrl: './images/detail-seduh-keramik.jpg'
      }
    ],
    summary: 'Keramik stoneware bakar tinggi dengan alur spiral dalam untuk ekstraksi seduh tangan yang rata.',
    details:
      'Dibentuk manual di meja putar pengrajin Plered dan diglasir dengan bintik besi alami yang aman kontak makanan. Dinding keramik tebal menjaga suhu air seduhan lebih stabil selama proses ekstraksi.',
    materialSpec: 'Stoneware Bakar 1.240 C | Glasir Food-Grade | Kapasitas 1-4 Cangkir',
    dimensions: 'Dripper diameter 11,5 cm, tinggi 9,5 cm; kompatibel kertas V60 02',
    careNote: 'Bilas dengan air hangat segera setelah menyeduh. Aman dicuci tangan dengan spons lembut.',
    originWorkshop: 'Studio Keramik Batu Plered, Purwakarta',
    weightGrams: 540,
    featured: true,
    toneColor: '#7c2d12',
    imageUrl: './images/prod-seduh-keramik.jpg',
    imageAlt: 'Dripper kopi keramik stoneware glasir bintik di atas taplak linen',
    gallery: [
      {
        url: './images/prod-seduh-keramik.jpg',
        alt: 'Dripper V60 keramik tanah liat glasir bintik bersama filter kertas',
        caption: 'Varian Dripper V60 ukuran 02 berbahan stoneware padat'
      },
      {
        url: './images/detail-seduh-keramik.jpg',
        alt: 'Set seduh kopi keramik di atas dudukan kayu ek bersama cangkir senada',
        caption: 'Varian Set Lengkap dengan dudukan kayu dan cangkir cicip'
      },
      {
        url: './images/cat-kuliner.jpg',
        alt: 'Proses seduh manual keramik stoneware di sudut dapur hangat',
        caption: 'Stabilitas suhu penyeduhan berkat dinding keramik bakar 1.240 C'
      }
    ],
    craftStory:
      'Dibakar pada suhu 1.240 derajat Celsius untuk menutup pori tanah liat sehingga dripper tidak menyerap bau minyak kopi lama maupun berubah rasa dari hari ke hari.',
    craftHighlights: [
      { label: 'Rusuk Spiral Dalam', detail: 'Menjaga aliran kertas saring tidak menempel rapat ke dinding sehingga ekstraksi lancar.' },
      { label: 'Kemasan Busa & Kardus Ganda', detail: 'Setiap unit keramik dikirim dengan bantalan pelindung terukur di semua sisi.' }
    ],
    faqs: [
      { q: 'Kertas filter V60 ukuran berapa yang cocok?', a: 'Menggunakan kertas saring kerucut standar ukuran 02 (kapasitas 1 hingga 4 cangkir).' },
      { q: 'Bagaimana bila paket pecah di jalan ekspedisi?', a: 'Sertakan video unboxing dalam 24 jam sejak paket diterima, kami kirim unit pengganti baru tanpa biaya tambahan.' }
    ],
    sampleReviews: [
      {
        id: 'sample-keramik-1',
        authorLabel: 'Catatan Uji Seduh (Studio Plered & Bandung)',
        variantLabel: 'Set Seduh + Stand Kayu',
        context: 'Seduh kopi Gayo pagi 15g bubuk sedang dengan 225ml air',
        note: 'Setelah dibilas air panas, dinding stoneware menahan suhu jauh lebih konsisten dibanding dripper plastik tipis.'
      }
    ],
    searchKeywords: ['dripper', 'v60', 'keramik', 'cangkir', 'kopi', 'pour over', 'seduh']
  },
  {
    id: 'pouch-kanvas-serbaguna',
    slug: 'pouch-kanvas-serbaguna',
    sku: 'KL-TAS-10',
    name: 'Pouch Perlengkapan Harian Kanvas Waxed',
    category: 'tas',
    categoryLabel: 'Tas & Bawaan',
    price: 175000,
    readyToShip: true,
    addedOrder: 10,
    variants: [
      {
        id: 'pasir-alami',
        label: 'Pasir Alami',
        colorHex: '#9A8564',
        skuSuffix: 'PSR',
        stock: 11,
        imageUrl: './images/detail-tas-kanvas-strap.jpg'
      },
      {
        id: 'hijau-zaitun',
        label: 'Hijau Zaitun',
        colorHex: '#4B5338',
        skuSuffix: 'ZTN',
        stock: 9,
        imageUrl: './images/detail-tas-kanvas-zipper.jpg'
      }
    ],
    summary: 'Dompet penyimpanan kabel charger, pena, dan perlengkapan kerja berbahan kanvas 16oz tahan percikan air.',
    details:
      'Dilengkapi dua sekat jaring elastis di bagian dalam, tarikan ritsleting kulit samak nabati, dan gigi ritsleting kuningan YKK nomor 5 yang mulus.',
    materialSpec: 'Kanvas Waxed 16oz | Lapisan Katun Ripstop | Kuningan YKK',
    dimensions: '22 x 13 x 6 cm',
    careNote: 'Seka permukaan dengan kain kering atau lembap seperlunya. Hindari perendaman penuh.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 185,
    featured: false,
    badgeLabel: 'Ringkas',
    toneColor: '#9a3412',
    imageUrl: './images/detail-tas-kanvas-strap.jpg',
    imageAlt: 'Detail tali katun dan anyaman kanvas waxed seri pouch harian',
    gallery: [
      {
        url: './images/detail-tas-kanvas-strap.jpg',
        alt: 'Tekstur anyaman kanvas 16oz dan detail perangkat kuningan pouch',
        caption: 'Konstruksi kanvas 16oz dengan tarikan tali anyam katun'
      },
      {
        url: './images/detail-tas-kanvas-zipper.jpg',
        alt: 'Detail gigi ritsleting kuningan YKK pada pouch kanvas waxed',
        caption: 'Ritsleting kuningan YKK dan jahitan penguat tepi'
      }
    ],
    craftStory:
      'Memanfaatkan potongan panel kanvas 16oz pilihan agar efisiensi bahan baku bengkel tetap tinggi sekaligus menjaga standar daya tahan yang sama seperti tas utama.',
    craftHighlights: [
      { label: 'Bukaan Lebar 180 Derajat', detail: 'Memudahkan pencarian adaptor laptop atau kartu kecil di dasar pouch.' },
      { label: 'Lapisan Anti Gores', detail: 'Kain interior katun lembut menjaga bodi gadget dan pena kuningan.' }
    ],
    faqs: [
      { q: 'Apakah cukup untuk kepala charger GaN dan mouse nirkabel?', a: 'Ya, kompartemen 22 cm menampung mouse standar, charger laptop 65W, kabel Type-C, serta powerbank.' }
    ],
    sampleReviews: [
      {
        id: 'sample-pouch-1',
        authorLabel: 'Catatan Uji Kemas (Tim Studio)',
        variantLabel: 'Pasir Alami',
        context: 'Penataan perlengkapan di dalam Ransel Roll-Top',
        note: 'Ukuran 22 x 13 cm pas berdiri tegak di kompartemen utama ransel tanpa menumpuk barang.'
      }
    ],
    searchKeywords: ['pouch', 'kanvas', 'waxed', 'organizer', 'kabel', 'charger', 'dompet kerja']
  },
  {
    id: 'kemeja-linen-pendek',
    slug: 'kemeja-linen-pendek',
    sku: 'KL-PKN-11',
    name: 'Kemeja Lengan Pendek Linen Santai Tropis',
    category: 'pakaian',
    categoryLabel: 'Busana Linen',
    price: 260000,
    originalPrice: 310000,
    readyToShip: true,
    addedOrder: 11,
    variants: [
      {
        id: 'batu-gading-m',
        label: 'Ukuran M (Batu Gading)',
        colorHex: '#E5DDD0',
        skuSuffix: 'M',
        stock: 6,
        imageUrl: './images/detail-kemeja-linen-pocket.jpg'
      },
      {
        id: 'batu-gading-l',
        label: 'Ukuran L (Batu Gading)',
        colorHex: '#D8CFC0',
        skuSuffix: 'L',
        stock: 8,
        imageUrl: './images/prod-kemeja-linen.jpg'
      },
      {
        id: 'batu-gading-xl',
        label: 'Ukuran XL (Batu Gading)',
        colorHex: '#CBBFA9',
        skuSuffix: 'XL',
        stock: 3,
        imageUrl: './images/detail-kemeja-linen-pocket.jpg'
      }
    ],
    summary: 'Siluet santai berlengan pendek dengan saku dada simetris dan bahan campuran linen-katun sejuk.',
    details:
      'Menggunakan gramasi kain 165gsm yang ringan namun tidak menerawang, dilengkapi kancing batok kelapa berujung rata serta belahan lipat belakang untuk gerak bahu lega.',
    materialSpec: '55% Linen Alami 45% Katun | Kancing Batok Kelapa | Pra-Cuci',
    dimensions: 'M (LD 108 cm, P 70 cm) | L (LD 114 cm, P 72 cm) | XL (LD 120 cm, P 74 cm)',
    careNote: 'Cuci lembut bersuhu dingin, keringkan di tempat teduh, dan setrika dalam keadaan agak lembap.',
    originWorkshop: 'Studio Tenun & Jahit Pekalongan, Jawa Tengah',
    weightGrams: 265,
    featured: false,
    badgeLabel: 'Edisi Tropis',
    toneColor: '#7c2d12',
    imageUrl: './images/detail-kemeja-linen-pocket.jpg',
    imageAlt: 'Detail saku dada dan kancing batok pada kemeja linen lengan pendek',
    gallery: [
      {
        url: './images/detail-kemeja-linen-pocket.jpg',
        alt: 'Detail saku dada, anyaman linen-katun, dan kancing batok kelapa',
        caption: 'Anyaman kain pra-cuci 165gsm dan kancing batok alami'
      },
      {
        url: './images/prod-kemeja-linen.jpg',
        alt: 'Siluet potongan kemeja linen kerah terbuka bergaya bersih',
        caption: 'Tekstur jatuh kain lembut yang menyerap keringat dengan cepat'
      }
    ],
    craftStory:
      'Dirancang khusus untuk cuaca panas lembap sepanjang siang di perkotaan agar kulit tetap bernapas lega saat berpindah antara luar ruang dan ruang kerja.',
    craftHighlights: [
      { label: 'Kain Pra-Cuci Stabil', detail: 'Mengurangi risiko penyusutan ukuran drastis setelah pencucian rumah tangga.' },
      { label: 'Lipatan Punggung Ganda', detail: 'Menambah keleluasaan bahu saat bersepeda atau bekerja aktif di meja.' }
    ],
    faqs: [
      { q: 'Apakah kerahnya kaku?', a: 'Menggunakan kain pelapis tipis lemas agar mengikuti garis leher secara alami tanpa terasa panas.' }
    ],
    sampleReviews: [
      {
        id: 'sample-linen-pd-1',
        authorLabel: 'Catatan Uji Fitting (Tim Studio)',
        variantLabel: 'Ukuran L (Batu Gading)',
        context: 'Pemakaian luar ruang di siang hari',
        note: 'Potongan lengan agak longgar memberi sirkulasi udara baik di bahu tanpa terlihat kebesaran.'
      }
    ],
    searchKeywords: ['kemeja', 'linen', 'pendek', 'tropis', 'katun', 'baju kerja']
  },
  {
    id: 'gulungan-perkakas-kulit',
    slug: 'gulungan-perkakas-kulit',
    sku: 'KL-KRJ-12',
    name: 'Gulungan Simpan Pena & Perkakas Kulit Nabati',
    category: 'kerja',
    categoryLabel: 'Meja Kerja',
    price: 315000,
    readyToShip: false,
    leadTimeNote: 'Jahit Batch 2-3 Hari Kerja',
    addedOrder: 12,
    variants: [
      {
        id: 'tan-klasik',
        label: 'Tan Klasik',
        colorHex: '#A6633C',
        skuSuffix: 'TAN',
        stock: 4,
        imageUrl: './images/detail-alas-meja-roll.jpg'
      },
      {
        id: 'cokelat-tua',
        label: 'Cokelat Tua',
        colorHex: '#593A27',
        skuSuffix: 'CKT',
        stock: 3,
        imageUrl: './images/detail-pena-kuningan.jpg'
      }
    ],
    summary: 'Organizer gulung 6 kompartemen untuk pena kuningan, kuas gambar, dan perkakas studio presisi.',
    details:
      'Dibuat per pesanan batch kecil dari kulit sapi samak nabati lentur tebal 1,8mm dengan flap pelindung atas dan tali lilit pengikat kulit.',
    materialSpec: 'Kulit Sapi Samak Nabati 1,8mm | 6 Slot Terukur | Jahit Pelana',
    dimensions: 'Terbuka 28 x 21 cm | Terlipat diameter 6 cm',
    careNote: 'Olesi leather balm tipis tiap 6 bulan. Simpan tidak terlipat terlalu ketat bila sedang tidak dibawa.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 290,
    featured: false,
    badgeLabel: 'Batch 2-3 Hari',
    toneColor: '#9a3412',
    imageUrl: './images/detail-alas-meja-roll.jpg',
    imageAlt: 'Gulungan kulit samak nabati cokelat dengan tepian jahitan rapi',
    gallery: [
      {
        url: './images/detail-alas-meja-roll.jpg',
        alt: 'Serat belakang kulit nabati dan gulungan pelindung pena',
        caption: 'Kulit samak nabati lentur 1,8mm yang membentuk patina alami'
      },
      {
        url: './images/detail-pena-kuningan.jpg',
        alt: 'Keserasian gulungan kulit bersama instrumen tulis kuningan padat',
        caption: 'Dirancang pas menampung set pena kuningan dan pensil teknik'
      }
    ],
    craftStory:
      'Setiap gulungan disusun dalam batch kecil tiap 2-3 hari kerja agar bagian tutup pengaman kulit tetap pas menahan panjang instrumen tulis hingga 17 cm.',
    craftHighlights: [
      { label: 'Flap Pelindung Atas', detail: 'Mencegah ujung pena dan kuas bergeser atau bergesekan saat digulung.' },
      { label: 'Pengikat Tali Kulit Penuh', detail: 'Menyesuaikan ketebalan isi baik membawa 2 maupun 6 alat sekaligus.' }
    ],
    faqs: [
      { q: 'Mengapa status pengiriman tertulis Batch 2-3 Hari?', a: 'Produk ini difinishing serta dipotong tepiannya tiap pesanan masuk agar stok kulit nabati segar tetap terjaga kualitasnya.' }
    ],
    sampleReviews: [
      {
        id: 'sample-roll-1',
        authorLabel: 'Catatan Uji Meja Kerja (Studio Grafis)',
        variantLabel: 'Tan Klasik',
        context: 'Penyimpanan 4 pena fountain dan penggaris kuningan 15 cm',
        note: 'Slot terjahit rapi dengan jarak antar saku longgar untuk bodi pena agak gemuk.'
      }
    ],
    searchKeywords: ['gulungan', 'kulit', 'pena', 'case', 'perkakas', 'stationery', 'batch']
  },
  {
    id: 'paket-seduh-gayo-keramik',
    slug: 'paket-seduh-gayo-keramik',
    sku: 'KL-KLN-13',
    name: 'Paket Bundel Kopi Gayo 250g & Dripper Keramik',
    category: 'kuliner',
    categoryLabel: 'Seduhan & Pantry',
    price: 335000,
    originalPrice: 363000,
    readyToShip: true,
    addedOrder: 13,
    variants: [
      {
        id: 'biji-dripper',
        label: 'Biji Utuh 250g + Dripper 02',
        colorHex: '#6F543D',
        skuSuffix: 'BJI',
        stock: 6,
        imageUrl: './images/cat-kuliner.jpg'
      },
      {
        id: 'giling-dripper',
        label: 'Giling Sedang 250g + Dripper 02',
        colorHex: '#A6633C',
        skuSuffix: 'GLG',
        stock: 5,
        imageUrl: './images/detail-seduh-keramik.jpg'
      }
    ],
    summary: 'Paket lengkap seduh manual berisi satu kantong Arabika Gayo sangrai baru dan dripper stoneware Plered.',
    details:
      'Solusi praktis untuk memulai ritual seduh kopi di rumah atau hadiah kerja. Disertai kartu takaran dasar (rasio 1:15) dan kemasan kardus bersekat ganda.',
    materialSpec: 'Arabika Gayo 250g | Dripper Stoneware 1.240 C | Kartu Panduan',
    dimensions: 'Kotak bundel 24 x 16 x 14 cm',
    careNote: 'Simpan biji kopi jauh dari sinar matahari dan bilas dripper keramik segera seusai menyeduh.',
    originWorkshop: 'Takengon & Studio Keramik Plered',
    weightGrams: 820,
    featured: false,
    badgeLabel: 'Bundel Hemat',
    toneColor: '#7c2d12',
    imageUrl: './images/cat-kuliner.jpg',
    imageAlt: 'Paket kopi Gayo bersama dripper keramik stoneware siap seduh',
    gallery: [
      {
        url: './images/cat-kuliner.jpg',
        alt: 'Dripper keramik V60 dan cangkir di sudut seduh pagi',
        caption: 'Set seduh manual siap pakai untuk rumah dan studio kerja'
      },
      {
        url: './images/detail-seduh-keramik.jpg',
        alt: 'Tekstur stoneware glasir bintik buatan pengrajin Plered',
        caption: 'Dripper bakar suhu tinggi menjaga kestabilan panas air seduh'
      },
      {
        url: './images/detail-kopi-gayo-beans.jpg',
        alt: 'Biji kopi sangrai medium Arabika Gayo bersih tanpa cacat',
        caption: 'Sangrai batch mingguan tingkat kematangan medium seimbang'
      }
    ],
    craftStory:
      'Menyatukan hasil panen koperasi dataran tinggi Aceh Tengah bersama kerajinan keramik pembakaran tinggi Plered dalam satu paket yang lebih hemat ongkir dan harga.',
    craftHighlights: [
      { label: 'Rasio Seduh Teruji', detail: 'Disertakan kartu takaran praktis bagi pemula maupun penikmat seduh rutin.' },
      { label: 'Bantalan Kemasan Ganda', detail: 'Pemisah kardus tebal menjaga kantong kopi tidak menekan keramik saat ekspedisi.' }
    ],
    faqs: [
      { q: 'Apakah bundel sudah termasuk kertas saring?', a: 'Ya, paket bundel dilengkapi 20 lembar sampel kertas saring V60 02 ukuran awal.' }
    ],
    sampleReviews: [
      {
        id: 'sample-bundel-1',
        authorLabel: 'Catatan Uji Kemas (Tim Pantry)',
        variantLabel: 'Giling Sedang 250g + Dripper 02',
        context: 'Kiriman hadiah ke luar kota Bandung',
        note: 'Bantalan sekat ganda menampung kantong kopi dan keramik dengan kokoh tanpa gesekan.'
      }
    ],
    searchKeywords: ['paket', 'bundel', 'kopi gayo', 'dripper', 'keramik', 'hadiah', 'seduh']
  },
  {
    id: 'dompet-kartu-nabati',
    slug: 'dompet-kartu-nabati',
    sku: 'KL-TAS-14',
    name: 'Dompet Kartu Kulit Samak Nabati Slim',
    category: 'tas',
    categoryLabel: 'Tas & Bawaan',
    price: 195000,
    readyToShip: false,
    leadTimeNote: 'Batch Baru Dibuka Awal Pekan',
    addedOrder: 14,
    variants: [
      {
        id: 'tan-klasik',
        label: 'Tan Klasik',
        colorHex: '#A6633C',
        skuSuffix: 'TAN',
        stock: 0,
        imageUrl: './images/campaign-atelier.jpg'
      },
      {
        id: 'cokelat-tua',
        label: 'Cokelat Tua',
        colorHex: '#593A27',
        skuSuffix: 'CKT',
        stock: 0,
        imageUrl: './images/prod-alas-meja.jpg'
      }
    ],
    summary: 'Dompet saku ultra-tipis berkapasitas 5 kartu dan uang lipat dari kulit samak nabati full-grain.',
    details:
      'Dijahit tangan memakai tusuk pelana benang lilin agar setiap kantong kartu mengikuti kontur pemakaian. Batch berjalan baru saja habis terjual.',
    materialSpec: 'Kulit Full-Grain Nabati 1,4mm | Benang Lilin 0,6mm | Jahit Tangan',
    dimensions: '10,2 x 7,4 x 0,7 cm',
    careNote: 'Hindari mengisi kartu melebihi kapasitas awal agar jahitan benang lilin tetap kencang.',
    originWorkshop: 'Bengkel Jahit Kanvas & Kulit Cihapit, Bandung',
    weightGrams: 75,
    featured: false,
    badgeLabel: 'Tunggu Batch',
    toneColor: '#9a3412',
    imageUrl: './images/campaign-atelier.jpg',
    imageAlt: 'Meja potong bengkel kulit dan prototipe dompet kartu nabati tipis',
    gallery: [
      {
        url: './images/campaign-atelier.jpg',
        alt: 'Pengerjaan dompet kartu kulit nabati di meja bengkel',
        caption: 'Pemotongan kulit dan gosokan tepian lilin lebah manual'
      },
      {
        url: './images/prod-alas-meja.jpg',
        alt: 'Tekstur kulit nabati senada untuk seri meja dan saku',
        caption: 'Serat padat kulit full-grain dengan karakter patina alami'
      }
    ],
    craftStory:
      'Diproduksi dalam jumlah sangat terbatas mengikuti potongan kulit ketebalan 1,4mm kualitas terbaik di bengkel Cihapit.',
    craftHighlights: [
      { label: 'Jahit Pelana Tangan', detail: 'Tusuk tangan dua jarum tidak mudah terurai meski satu titik benang terputus.' }
    ],
    faqs: [
      { q: 'Kapan batch berikutnya tersedia kembali?', a: 'Anda dapat menghubungi WhatsApp bengkel untuk masuk daftar pengingat ketika batch penyamakan baru rampung.' }
    ],
    sampleReviews: [
      {
        id: 'sample-dompet-1',
        authorLabel: 'Catatan Uji Saku (Tim Bengkel)',
        variantLabel: 'Tan Klasik',
        context: 'Saku depan celana katun',
        note: 'Profil 0,7 cm nyaris tidak terasa mengganjal ketika diisi 4 kartu identitas dan uang lipat.'
      }
    ],
    searchKeywords: ['dompet', 'kartu', 'kulit', 'nabati', 'card holder', 'slim']
  }
];

export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export function getDiscountPercent(price: number, original?: number): number {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function getProductByIdOrSlug(idOrSlug: string): ProductItem | undefined {
  const clean = idOrSlug.trim().toLowerCase();
  if (!clean) return undefined;
  return STORE_PRODUCTS.find(p => p.id.toLowerCase() === clean || p.slug.toLowerCase() === clean);
}

export function getProductTotalStock(product: ProductItem): number {
  return product.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
}

export function getProductInStockVariants(product: ProductItem): ProductVariantOption[] {
  return product.variants.filter(v => v.stock > 0);
}

export function requiresExplicitVariantSelection(product: ProductItem): boolean {
  return getProductInStockVariants(product).length > 1;
}

export function isProductReadyToShip(product: ProductItem): boolean {
  return getProductTotalStock(product) > 0 && product.readyToShip !== false;
}

export function getProductSecondaryImage(product: ProductItem): string | null {
  const alt = product.gallery.find(g => g.url && g.url !== product.imageUrl);
  return alt ? alt.url : null;
}

export interface VariantFilterOption {
  token: string;
  label: string;
  count: number;
}

function slugToken(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function getProductVariantFilterTags(product: ProductItem): Array<{ token: string; label: string }> {
  const tags = new Map<string, string>();
  for (const v of product.variants) {
    if (/\bM\b/i.test(v.label)) tags.set('ukuran-m', 'Ukuran M');
    if (/\bL\b/i.test(v.label)) tags.set('ukuran-l', 'Ukuran L');
    if (/\bXL\b/i.test(v.label)) tags.set('ukuran-xl', 'Ukuran XL');

    if (/biji\s+utuh/i.test(v.label)) {
      tags.set('biji-utuh', 'Biji Utuh');
      continue;
    }
    if (/giling\s+sedang/i.test(v.label)) {
      tags.set('giling-sedang', 'Giling Sedang');
      continue;
    }

    const base = v.label
      .replace(/\s*\((?:M|L|XL|Batu Gading|Batch Khusus)\)\s*/gi, '')
      .replace(/^Ukuran\s+(?:M|L|XL)\s*/i, '')
      .trim();
    const token = slugToken(base);
    if (base && token && !/^ukuran/.test(token)) {
      tags.set(token, base);
    }
  }
  return Array.from(tags.entries()).map(([token, label]) => ({ token, label }));
}

export function productMatchesVariantToken(product: ProductItem, token: string): boolean {
  const clean = token.trim().toLowerCase();
  if (!clean) return true;
  return getProductVariantFilterTags(product).some(tag => tag.token === clean);
}

export function getVariantFilterOptions(products: ProductItem[]): VariantFilterOption[] {
  const counts = new Map<string, { label: string; productIds: Set<string> }>();
  for (const prod of products) {
    for (const tag of getProductVariantFilterTags(prod)) {
      const entry = counts.get(tag.token) || { label: tag.label, productIds: new Set<string>() };
      entry.productIds.add(prod.id);
      counts.set(tag.token, entry);
    }
  }
  return Array.from(counts.entries())
    .map(([token, info]) => ({
      token,
      label: info.label,
      count: info.productIds.size
    }))
    .filter(opt => opt.count >= 2)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'id'));
}

export function productMatchesSearch(product: ProductItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const variantSkus = product.variants.map(v => `${product.sku}-${v.skuSuffix}`);
  const haystack = [
    product.name,
    product.sku,
    ...variantSkus,
    product.categoryLabel,
    product.summary,
    product.details,
    product.materialSpec,
    product.originWorkshop,
    ...product.variants.map(v => v.label),
    ...product.searchKeywords
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}
