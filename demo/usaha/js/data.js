/* Data cadangan (dipakai saat MODE DEMO / API belum terhubung).
   Data asli diambil dari Google Sheets: sheet "Produk", "Layanan", "Pengaturan". */
window.BI_FALLBACK = {
  pengaturan: {
    NAMA_USAHA: 'Tirta Contoh',
    PEMILIK: 'Pak Budi',
    WHATSAPP: '6280000000000',
    EMAIL: '',
    ALAMAT: 'Kalimantan Barat (alamat contoh)',
    JAM_OPERASIONAL: 'Senin–Sabtu, 08.00–17.00 WIB',
    BANK_INFO: 'Isi di sheet Pengaturan: Bank – No. Rekening – a.n. Pak Budi'
  },
  layanan: [
    { id: 'L01', nama: 'Konsultasi Dasar', harga: 0, satuan: 'gratis', durasi: '±20 menit', metode: 'Online', populer: false,
      fitur: ['Chat WhatsApp atau form', 'Diagnosa awal dari foto/keluhan', 'Saran produk & langkah awal'] },
    { id: 'L02', nama: 'Konsultasi Mendalam Online', harga: 150000, satuan: 'per sesi', durasi: '60 menit', metode: 'Online', populer: true,
      fitur: ['Video call 1 jam', 'Analisis foto, video & hasil uji air', 'Rekomendasi tertulis (PDF)', 'Estimasi biaya (RAB) sederhana', 'Gratis tanya-jawab 7 hari'] },
    { id: 'L03', nama: 'Survei & Analisis Lokasi', harga: 350000, satuan: 'per kunjungan', durasi: '2–3 jam', metode: 'Kunjungan', populer: false,
      fitur: ['Kunjungan ke lokasi', 'Uji TDS, pH & zat besi di tempat', 'Desain sistem & RAB lengkap', 'Biaya dipotong dari instalasi jika lanjut', 'Transport luar kota menyesuaikan'] },
    { id: 'L04', nama: 'Uji Lab Kualitas Air', harga: 450000, satuan: 'per sampel', durasi: '5–10 hari kerja', metode: 'Kunjungan', populer: false,
      fitur: ['Pengambilan & pengiriman sampel', 'Uji parameter fisika-kimia di lab mitra', 'Penjelasan hasil uji', 'Rekomendasi pengolahan'] },
    { id: 'L05', nama: 'Konsultan Proyek', harga: 1500000, satuan: 'mulai per proyek', durasi: 'Sesuai proyek', metode: 'Kunjungan', populer: false,
      fitur: ['Depot air minum, sekolah, perumahan, desa', 'Perencanaan IPA / sanitasi komunal', 'Gambar kerja & RAB', 'Pendampingan sampai serah terima'] },
    { id: 'L06', nama: 'Konsultasi Kebun Sawit Online', harga: 250000, satuan: 'per sesi', durasi: '90 menit', metode: 'Online', populer: false,
      fitur: ['Video call dengan pemilik/manajer kebun', 'Analisis peta, foto & data curah hujan', 'Rekomendasi tata air & kualitas air semprot', 'Laporan tertulis (PDF)'] },
    { id: 'L07', nama: 'Survei Tata Air Kebun Sawit', harga: 1250000, satuan: 'mulai per kunjungan', durasi: '1 hari', metode: 'Kunjungan', populer: false,
      fitur: ['Survei kanal, pintu air & muka air tanah', 'Uji pH & kualitas air di lokasi', 'Desain tata air & RAB', 'Untuk kebun mandiri, plasma & perusahaan', 'Transport luar kota menyesuaikan'] }
  ],
  produk: [
    { id: 'P01', nama: 'Filter Air Gambut 2 Tabung', kategori: 'Filter & Penjernih', deskripsi: 'Menjernihkan air coklat/gambut dan menetralkan pH asam. Tabung FRP + media karbon aktif & penetral.', harga: 4500000, satuan: 'paket', ikon: 'leaf', unggulan: true },
    { id: 'P02', nama: 'Filter Air Sumur (Anti Besi)', kategori: 'Filter & Penjernih', deskripsi: 'Menghilangkan bau karat, air kuning & noda besi. Tabung FRP 1054 + manganese greensand.', harga: 2750000, satuan: 'paket', ikon: 'filter', unggulan: true },
    { id: 'P03', nama: 'Water Softener', kategori: 'Filter & Penjernih', deskripsi: 'Mengurangi kesadahan/kapur penyebab kerak putih di keran, kloset & pemanas air.', harga: 3250000, satuan: 'paket', ikon: 'drop', unggulan: false },
    { id: 'P04', nama: 'Filter Housing 3 Tahap 20"', kategori: 'Filter & Penjernih', deskripsi: 'Sedimen + karbon blok + karbon granul untuk jalur air utama rumah.', harga: 850000, satuan: 'set', ikon: 'filter', unggulan: false },
    { id: 'P05', nama: 'RO Rumahan 5 Tahap 75 GPD', kategori: 'Air Minum', deskripsi: 'Air siap minum langsung dari keran dapur. Lengkap tangki & kran khusus.', harga: 2100000, satuan: 'unit', ikon: 'glass', unggulan: true },
    { id: 'P06', nama: 'UV Sterilizer 12 GPM', kategori: 'Air Minum', deskripsi: 'Membunuh bakteri E. coli & mikroba tanpa bahan kimia.', harga: 1350000, satuan: 'unit', ikon: 'sun', unggulan: false },
    { id: 'P07', nama: 'Paket Depot Air Minum Isi Ulang', kategori: 'Paket Usaha', deskripsi: 'Sistem RO/ultrafiltrasi + UV + ozon untuk usaha depot. Termasuk pelatihan operasional.', harga: 38000000, satuan: 'mulai dari', ikon: 'store', unggulan: true },
    { id: 'P08', nama: 'Septic Tank Biofilter 1,2 m³', kategori: 'Sanitasi & MCK', deskripsi: 'Septic ramah lingkungan, tidak mencemari sumur. Cocok untuk tanah gambut & air tanah dangkal.', harga: 4800000, satuan: 'unit', ikon: 'home', unggulan: true },
    { id: 'P09', nama: 'Paket Renovasi MCK Sehat', kategori: 'Sanitasi & MCK', deskripsi: 'Kloset, saluran, septic biofilter & instalasi air bersih untuk 1 kamar mandi.', harga: 8500000, satuan: 'mulai dari', ikon: 'home', unggulan: false },
    { id: 'P10', nama: 'Penampungan Air Hujan (PAH)', kategori: 'Penampungan & Pompa', deskripsi: 'Talang, saringan awal (first-flush), filter & toren. Solusi musim kemarau.', harga: 3900000, satuan: 'paket', ikon: 'rain', unggulan: false },
    { id: 'P11', nama: 'Toren Air 1.050 Liter', kategori: 'Penampungan & Pompa', deskripsi: 'Tangki air food grade, tahan UV.', harga: 1650000, satuan: 'unit', ikon: 'tank', unggulan: false },
    { id: 'P12', nama: 'Pompa Pendorong Otomatis', kategori: 'Penampungan & Pompa', deskripsi: 'Menjaga tekanan air stabil ke seluruh keran rumah.', harga: 1200000, satuan: 'unit', ikon: 'pump', unggulan: false },
    { id: 'P13', nama: 'Media Karbon Aktif 25 kg', kategori: 'Media & Suku Cadang', deskripsi: 'Menghilangkan bau, warna & rasa. Untuk isi ulang tabung filter.', harga: 450000, satuan: 'karung', ikon: 'box', unggulan: false },
    { id: 'P14', nama: 'Media Manganese Greensand 25 kg', kategori: 'Media & Suku Cadang', deskripsi: 'Media penghilang zat besi (Fe) & mangan (Mn).', harga: 1100000, satuan: 'karung', ikon: 'box', unggulan: false },
    { id: 'P15', nama: 'Pasir Silika 25 kg', kategori: 'Media & Suku Cadang', deskripsi: 'Media penyaring kotoran & lumpur.', harga: 75000, satuan: 'karung', ikon: 'box', unggulan: false },
    { id: 'P16', nama: 'Alat Uji TDS & pH Digital', kategori: 'Media & Suku Cadang', deskripsi: 'Cek sendiri kualitas air sebelum & sesudah filter.', harga: 185000, satuan: 'set', ikon: 'meter', unggulan: false },
    { id: 'P17', nama: 'Paket Penyiraman Bibitan Sawit', kategori: 'Perkebunan Sawit', deskripsi: 'Pompa, pipa utama & sprinkler/irigasi tetes untuk pembibitan sawit (main nursery).', harga: 6500000, satuan: 'mulai dari', ikon: 'palm', unggulan: true },
    { id: 'P18', nama: 'Pintu Air Kanal Kebun Gambut', kategori: 'Perkebunan Sawit', deskripsi: 'Pintu air / sekat kanal untuk menjaga muka air tanah gambut tetap ideal sepanjang tahun.', harga: 4500000, satuan: 'mulai dari', ikon: 'tank', unggulan: false },
    { id: 'P19', nama: 'Paket Air Bersih Mess Kebun', kategori: 'Perkebunan Sawit', deskripsi: 'Sumur/penampungan, filter air gambut & toren untuk mess karyawan atau kantor kebun.', harga: 15000000, satuan: 'mulai dari', ikon: 'home', unggulan: false }
  ]
};

/* Peta gejala → penyebab & solusi (untuk fitur "Cek Masalah Air") */
window.BI_GEJALA = [
  { id: 'coklat', label: 'Air coklat / seperti teh', sebab: 'Air gambut (zat organik & asam humat)', produk: ['P01', 'P16'], paket: 'L02' },
  { id: 'kuning', label: 'Air kuning setelah didiamkan', sebab: 'Kandungan zat besi (Fe) tinggi', produk: ['P02', 'P14'], paket: 'L02' },
  { id: 'karat', label: 'Bau karat / amis logam', sebab: 'Zat besi & mangan', produk: ['P02', 'P14'], paket: 'L02' },
  { id: 'asam', label: 'Air terasa asam / sabun tidak berbusa', sebab: 'pH rendah (umum di daerah gambut)', produk: ['P01', 'P16'], paket: 'L03' },
  { id: 'keruh', label: 'Air keruh / berlumpur', sebab: 'Sedimen, lumpur, partikel halus', produk: ['P04', 'P15'], paket: 'L01' },
  { id: 'kerak', label: 'Kerak putih di keran & panci', sebab: 'Kesadahan tinggi (kapur)', produk: ['P03'], paket: 'L01' },
  { id: 'telur', label: 'Bau telur busuk', sebab: 'Gas H₂S / bakteri sulfur', produk: ['P13', 'P02'], paket: 'L03' },
  { id: 'payau', label: 'Air terasa asin / payau', sebab: 'Intrusi air laut / TDS sangat tinggi', produk: ['P05'], paket: 'L04' },
  { id: 'diare', label: 'Sering sakit perut setelah minum', sebab: 'Kemungkinan kontaminasi bakteri', produk: ['P06', 'P05'], paket: 'L04' },
  { id: 'septic', label: 'Septic cepat penuh / bau di WC', sebab: 'Septic tidak kedap / tanah jenuh air', produk: ['P08', 'P09'], paket: 'L03' },
  { id: 'kering', label: 'Air habis saat kemarau', sebab: 'Sumber air tidak stabil', produk: ['P10', 'P11'], paket: 'L03' },
  { id: 'sawit-banjir', label: 'Kebun sawit sering tergenang', sebab: 'Drainase & tata air kebun belum optimal', produk: ['P18'], paket: 'L07' },
  { id: 'sawit-kering', label: 'Bibit/tanaman sawit layu saat kemarau', sebab: 'Muka air tanah turun / penyiraman kurang', produk: ['P17', 'P18'], paket: 'L07' },
  { id: 'sawit-semprot', label: 'Semprot herbisida/pupuk kurang efektif', sebab: 'Air semprot keruh, sadah, atau pH tidak sesuai', produk: ['P04', 'P16'], paket: 'L06' },
  { id: 'lemah', label: 'Aliran air lemah', sebab: 'Tekanan kurang / pipa tersumbat', produk: ['P12'], paket: 'L01' }
];
