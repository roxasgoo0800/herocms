# KaryaLoka Goods: Creative Direction & Storefront Architecture (Phase 02)

> Design Read: Reading this as a tactile Indonesian craft and everyday-utility retail storefront for discerning urban buyers, in a warm architectural editorial-commerce style, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

---

## 1. Brand Identity
- **Brand Name**: KaryaLoka Goods
- **Monogram Seal**: `KL` (clean typographic geometric seal in dark espresso or terracotta wax tone, replacing the legacy mismatched `KN` icon)
- **Positioning**: Atelier perlengkapan harian, tas kanvas waxed, busana linen tropis, alat meja kerja kulit samak nabati, dan seduhan kopi panen tunggal dari bengkel independen di Jawa Barat dan Aceh Tengah.
- **Origin & Operations**: Jl. Bengawan No. 48, Cihapit, Bandung 40114, Jawa Barat | Email: `halo@karyaloka.id` | WhatsApp Konfirmasi: `+62 812-3456-7890` | Jam Operasional: Senin sampai Sabtu, 09.00 hingga 17.00 WIB.

## 2. Target Market
- **Primary Shopper**: Pekerja profesional urban, arsitek, desainer, pekerja jarak jauh, dan pembeli hadiah di Indonesia (usia 24 sampai 45 tahun) yang menghargai ketahanan material, kejelasan spesifikasi berat/ukuran, serta kemudahan konsultasi dan pemesanan langsung melalui WhatsApp atau transfer bank.
- **Secondary Adopter (Stack Studio)**: Pemilik toko online retail, merek fashion lokal, kriya, dan UMKM yang mengadopsi template `toko` melalui Stack Studio Visual Editor untuk mengganti identitas merek, palet warna, tipografi, katalog produk, dan kontak penjual.

## 3. Brand Personality
- **Tactile & Specific**: Berbicara dengan bukti material nyata (kanvas 16oz berlapis lilin, kulit samak nabati 2,2mm, kertas arsip 100gsm bebas asam, elevasi 1.450 mdpl) dan bukan jargon pemasaran kosong.
- **Commercially Transparent**: Menampilkan stok varian secara eksplisit, berat per barang untuk perhitungan ongkos kirim akurat, rincian pajak/ongkir sebelum kirim order, serta status pesanan yang jujur (menunggu konfirmasi admin dan pembayaran manual/transfer, tanpa mengklaim transaksi payment gateway otomatis).
- **Editorial Calm**: Memberi ruang napas agar fotografi produk menjadi fokus utama di layar, didukung garis pembatas tipis arsitektural (`1px solid`) alih-alih kartu yang saling mengapung dengan bayangan tebal.

## 4. Visual Concept & Dials
- **Dials**:
  - **ENERGY 2 (Balanced Retail Authority)**: Pembuka halaman berkarakter editorial dengan tipografi serif berwibawa dan foto kampanye lebar, namun tetap langsung mengarahkan pembeli ke produk unggulan dan kategori tanpa jeda berlebih.
  - **RHYTHM 3 (Varied Asymmetric Composition)**: Setiap pita halaman memiliki komposisi berbeda: pita pengumuman operasional tipis -> hero split editorial -> indeks kategori visual 4 jalur -> sorotan produk utama asimetris (1 produk unggulan besar + kolom spesifikasi) -> katalog produk unggulan terfilter -> pita kampanye gelap (*espresso workshop band*) -> kisi kurasi material & garansi toko -> footer terstruktur.
  - **MOTION 2 (Purposeful Tactile Transitions)**: Hover zoom halus pada foto (`transform: scale(1.035)` selama `420ms cubic-bezier(0.22, 1, 0.36, 1)`), transisi buka-tutup laci keranjang mini dan modal pencarian, serta umpan balik aktif saat memilih varian atau menambah keranjang. Tanpa animasi mengambang (*float*) atau denyut tak berujung (*infinite pulse*).
- **Identity Motif**: *Atelier Spec Ledger*, yaitu perpaduan garis batas tipis `1px`, kode SKU berjarak tetap (`tabular-nums`), dan indeks angka editorial (`01`, `02`, `03`, `04`) untuk mengorganisasi kategori dan standar bengkel.

## 5. Typography System (Self-Hosted for Strict CSP & Offline PWA)
Seluruh berkas font di-hosting secara lokal di `public/fonts/` agar lolos kebijakan Content Security Policy preview (`font-src 'self'`) sekaligus tersedia 100% saat mode offline PWA:
- **Display & Section Headings (`--font-serif`)**: `'Lora'`, fallback `Georgia, 'Times New Roman', serif`. Alasan (`R-06`, `R-31`): lekuk serif humanis memberi karakter kerajinan tangan dan editorial ritel kelas atas, berbeda dari template SaaS sans-serif standar.
- **UI, Product Names, Copy & Prices (`--font-sans`)**: `'Plus Jakarta Sans'`, fallback `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`. Alasan: keterbacaan prima pada antarmuka belanja berbahasa Indonesia serta angka `font-variant-numeric: tabular-nums` agar nominal Rupiah rapi sejajar pada daftar produk, keranjang, dan checkout.
- **Technical Spec & SKU (`--font-mono`)**: `ui-monospace, SFMono-Regular, Menlo, monospace`. Dipakai hemat hanya untuk SKU produk (`KL-TAS-01`), kode referensi pesanan, dan dimensi fisik.
- **Fluid Scale**: Menggunakan `clamp()` agar judul hero (`clamp(2.1rem, 4vw, 3.35rem)`) dan jarak antar-seksi turun proporsional di ponsel tanpa memotong kata.

## 6. Color System (2 Core Neutrals + 1 Deliberate Accent, WCAG AA Verified)
Mengacu aturan `R-29` dan `R-25` (diverifikasi dengan `.agents/skills/antislop-human/contrast-check.py`):

| Token | Light Mode | Dark Mode | Rasio Kontras & Fungsi |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF7F2` (Warm Limestone) | `#141210` (Charcoal Bark) | Latar kanvas utama toko |
| `--bg-surface` | `#FFFFFF` (Crisp Paper) | `#1E1B18` (Smoked Timber) | Kartu produk, ringkasan, form |
| `--bg-cream` | `#EFEAE1` (Raw Linen) | `#28231E` (Deep Umber) | Pita pembeda seksi sekunder |
| `--bg-contrast-band` | `#221C18` (Dark Espresso) | `#0D0B0A` (Obsidian Roast) | Pita kampanye editorial (teks `#FAF7F2`, `15.75:1`) |
| `--text-primary` | `#1C1917` | `#F5F2EC` | Judul & harga (`16.37:1` light / `16.72:1` dark) |
| `--text-secondary` | `#44403C` | `#D6D0C6` | Paragraf pengantar & spec (`9.61:1` / `12.19:1`) |
| `--text-muted` | `#57534E` | `#A8A196` | Metadata, label kategori (`7.14:1` / `6.70:1`) |
| `--border-subtle` | `#DFD8CC` | `#352F29` | Hairline pemisah kartu dan tabel |
| `--border-strong` | `#857D73` | `#7C746B` | Batas input form & tombol sekunder (`>= 3.7:1` UI contrast) |
| `--accent` | `#B83B0A` (Burnt Terracotta) | `#B83B0A` (CTA fill) | Tombol CTA primer (`#FFFFFF` di atas `#B83B0A` = `5.73:1`) |
| `--accent-text` | `#B83B0A` | `#F07B4A` (Warm Terracotta) | Teks tautan & state varian aktif (`5.36:1` light / `6.23:1` dark) |
| `--sage` / `--sage-bg` | `#166534` / `#ECFDF5` | `#6EE7B7` / `#122B1E` | Indikator stok tersedia & hemat (`6.77:1` / `9.91:1`) |
| `--danger` / `--danger-bg` | `#991B1B` / `#FEF2F2` | `#FCA5A5` / `#2D1616` | Error validasi form & stok habis (`7.60:1` / `8.94:1`) |

**Penggunaan Aksen Terkontrol (`R-01`, Part 3)**: Warna aksen hanya dipakai pada CTA konversi utama (`Tambah ke Keranjang`, `Lanjut ke Checkout`, `Kirim Pesanan`), badge jumlah keranjang, tautan rute aktif, dan tepi varian terpilih. Tidak ada gradien biru-ungu, tidak ada neon, dan tidak ada glow dekoratif.

## 7. Photography Direction
- **Lighting & Surface**: Cahaya pagi/sore lembut (*diffused natural window light*) di atas batu kapur travertine, meja kayu ek hangat, beton arsitektural, dan kain linen alami. Tidak memakai foto stok latar putih murni klinik atau foto AI dengan kilau plastik.
- **Gallery Depth**: Setiap produk memiliki minimal 2 sampai 3 sudut pandang (tampak keseluruhan, detail jahitan/hardware kuningan/tekstur kain, dan foto pemakaian kontekstual).
- **Category & Campaign Imagery**: Foto khusus per kategori dan banner kampanye terpisah dari foto kartu produk tunggal agar beranda tidak terasa berulang.
- **Responsive Delivery**: Rasio gambar eksplisit (`aspect-ratio: 4 / 3`, `16 / 10`, atau `3 / 4` sesuai slot) dengan `object-fit: cover` serta `width`/`height` terdefinisi untuk menjaga CLS `< 0.05`.

## 8. Layout Principles
- **No Slop Templates (`R-05`)**: Menghindari pola Hero + 3 kartu fitur identik + grid bento generik + testimonial palsu.
- **2-Tier Header Navigation**: Bar pengumuman operasional ringkas di atas header sticky (`backdrop-filter` hanya di header dan drawer overlay sesuai batas dosis `R-10`), navigasi utama bersih (`Beranda`, `Katalog`, `Kategori`, `Tentang Kami`, `Kontak`), dilengkapi pemicu pencarian cepat, toggle tema Terang/Gelap, dan pemicu laci keranjang mini dengan badge jumlah item.
- **Progressive Breakpoints (`antislop-layoutmobile`)**:
  - Desktop (`> 1024px`): Max container `1280px`, grid katalog 3 atau 4 kolom, layout checkout 2 kolom asimetris (`1.2fr 0.8fr`).
  - Tablet (`640px - 1024px`): Grid 2 kolom seimbang, drawer filter katalog rapi tanpa memaksa kolom sempit.
  - Mobile (`< 640px`): Stack 1 kolom penuh atau grid katalog 2 kolom ringkas untuk kartu produk, seluruh target sentuh minimal `44px x 44px`, nol overflow horizontal (`overflow-x: hidden`), padding seksi diturunkan menjadi `36px - 44px`.

## 9. Component Appearance & Bespoke Iconography
- **Radius Scale (`R-11`)**: `4px` untuk badge SKU/tag spec, `8px` untuk tombol dan input form, `12px` untuk bingkai gambar produk dan modal. Bentuk lingkaran penuh (`50%`) khusus untuk swatch warna varian, monogram seal, dan badge angka keranjang.
- **Elevation (`R-12`)**: Permukaan katalog dan formulir duduk rata dengan batas `1px solid var(--border-subtle)`. Hanya overlay mengambang (mini-cart drawer, modal pencarian, toast feedback, dan popup PWA) yang memiliki bayangan lembut terarah.
- **Bespoke Retail SVG Icons (`R-04`)**: Ikon SVG kustom internal (`StoreIcon.vue`) dengan ketebalan garis `1.5px`, ujung siku tegas arsitektural (cari, keranjang, tutup, menu, matahari/bulan, centang, truk kirim, penggaris ukuran, WhatsApp, chevron) agar serasi dengan tipografi serif-sans toko dan bebas dari tampilan paket ikon AI default.

## 10. Proposed Multi-Page & CMS Architecture (Preview of Phases 04–07)

| Rute | Halaman | Peran Komersial & Komponen Utama | ID CMS Stabil (`data-cms-id`) |
| :--- | :--- | :--- | :--- |
| `/` | Beranda Toko | Announcement bar, Editorial Hero Split, Indeks 4 Kategori, Sorotan Produk Utama + Spec, Katalog Unggulan Terkurasi, Pita Kampanye Bengkel Gelap, Janji Material & Layanan, CTA Katalog/Kontak | `store_announcement`, `section_hero`, `section_categories`, `section_spotlight`, `section_featured_products`, `section_craft_story`, `section_service_pillars` |
| `/catalog/` | Katalog Lengkap | Pencarian teks penuh, filter kategori, filter rentang harga & stok tersedia, pengurutan, grid produk dengan quick-add & quick-view | `section_catalog_header`, `section_catalog_grid` |
| `/category/` & `/category/:slug/` | Halaman Kategori | Header editorial kategori, navigasi antar 4 lini kategori, produk terfilter kategori, panduan bahan lini terkait | `section_category_hero`, `section_category_products` |
| `/search/` | Pencarian Produk | Kotak pencarian besar, saran kata kunci cepat, riwayat pencarian lokal, hasil produk terfilter, empty state dengan alternatif populer | `section_search` |
| `/product/` & `/product/:slug/` | Detail Produk | Breadcrumb, galeri multi-foto + thumbnail + zoom modal, pemilih warna (swatch) & ukuran, indikator stok varian nyata, qty selector, tab Detail/Material/Perawatan/Pengiriman, produk terkait | `section_product_detail`, `section_related_products` |
| `/cart/` | Keranjang Belanja | Daftar item dengan tautan ke produk, ubah varian & qty langsung, ringkasan berat total & estimasi ongkir zona awal, progres gratis ongkir (jika aktif di config), tombol kosongkan keranjang berkonfirmasi | `section_cart` |
| `/checkout/` | Checkout & Pengiriman | Stepper terstruktur (Data Penerima -> Pengiriman Berbasis Berat & Zona -> Metode Bayar Manual -> Review Order), validasi nomor WA Indonesia, kode pos, ringkasan transparan | `section_checkout` |
| `/order-confirmation/` | Konfirmasi Pesanan | Menampilkan kode referensi order (`KRL-YYYYMMDD-XXXX`), rincian lengkap barang/ongkir, status jujur *"Menunggu Konfirmasi Penjual via WhatsApp / Transfer Manual"*, tombol kirim ke WhatsApp & salin rincian order | `section_order_confirmation` |
| `/about/` | Tentang KaryaLoka | Sejarah workshop Cihapit Bandung, 4 mitra bengkel & asal bahan, filosofi batch kecil, foto proses produksi | `section_about_hero`, `section_about_workshops` |
| `/contact/` | Hubungi Kami | Informasi alamat bengkel, jam operasional, kanal WhatsApp & email, formulir pesan dengan validasi & pratinjau kirim | `section_contact` |
| `/shipping-policy/` | Kebijakan Pengiriman | Jadwal cut-off kemas (`15.00 WIB`), tarif berbasis berat per 1 kg & 4 zona Indonesia, prosedur asuransi & resi | `section_shipping_policy` |
| `/return-policy/` | Kebijakan Pengembalian | Garansi tukar varian 7 hari, syarat barang belum dipakai, alur pengajuan klaim foto unboxing via WhatsApp/email | `section_return_policy` |
| `/offline/` | Mode Offline PWA | Status jujur konten tersimpan lokal vs transaksi online | `section_offline` |
