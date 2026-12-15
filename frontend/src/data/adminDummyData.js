import { DUMMY_CATEGORIES, DUMMY_JOURNALS } from './dummyJournals';

export const ADMIN_DUMMY_JOURNALS = DUMMY_JOURNALS.map((j, index) => ({
  ...j,
  status_publikasi: index % 5 === 4 ? 'Draf' : 'Terbit',
  nama_file_pdf: j.daftar_dokumen?.[0]?.nama_file || `jurnal-${j.id}.pdf`,
  cover_url: '',
}));

export const ADMIN_DUMMY_CATEGORIES = DUMMY_CATEGORIES.map((k) => ({
  id: k.id,
  nama_kategori: k.nama_kategori,
  deskripsi: k.deskripsi,
  jumlah_jurnal: k.jumlah_jurnal,
}));

export const ADMIN_DUMMY_USERS = [
  {
    id: 1,
    nama: 'Administrator Perpustakaan',
    email: 'admin@metamedia.ac.id',
    role: 'Administrator',
    status: 'Aktif',
    tanggal_daftar: '2024-01-10',
  },
  {
    id: 2,
    nama: 'Dr. Hendra Wijaya, S.Kom., M.Kom.',
    email: 'hendra.wijaya@metamedia.ac.id',
    role: 'Dosen',
    status: 'Aktif',
    tanggal_daftar: '2024-03-15',
  },
  {
    id: 3,
    nama: 'Dr. Rina Marlina, S.E., M.M.',
    email: 'rina.marlina@metamedia.ac.id',
    role: 'Dosen',
    status: 'Aktif',
    tanggal_daftar: '2024-04-22',
  },
  {
    id: 4,
    nama: 'Prof. Dr. Ahmad Fauzi, M.Pd.',
    email: 'ahmad.fauzi@metamedia.ac.id',
    role: 'Dosen',
    status: 'Aktif',
    tanggal_daftar: '2024-05-08',
  },
  {
    id: 5,
    nama: 'Andi Pratama',
    email: '2211500001@mahasiswa.metamedia.ac.id',
    role: 'Mahasiswa',
    status: 'Aktif',
    tanggal_daftar: '2025-02-01',
  },
  {
    id: 6,
    nama: 'Siti Rahmawati',
    email: '2211500002@mahasiswa.metamedia.ac.id',
    role: 'Mahasiswa',
    status: 'Aktif',
    tanggal_daftar: '2025-02-03',
  },
  {
    id: 7,
    nama: 'Budi Hermawan',
    email: '2311500010@mahasiswa.metamedia.ac.id',
    role: 'Mahasiswa',
    status: 'Nonaktif',
    tanggal_daftar: '2025-06-19',
  },
];

export const ADMIN_DUMMY_AUTHORS = [
  {
    id: 1,
    nama: 'Dr. Hendra Wijaya, S.Kom., M.Kom.',
    afiliasi: 'Program Studi Teknik Informatika',
    email: 'hendra.wijaya@metamedia.ac.id',
    bidang: 'Teknologi Informasi',
    jumlah_jurnal: 3,
  },
  {
    id: 2,
    nama: 'Dr. Rina Marlina, S.E., M.M.',
    afiliasi: 'Program Studi Manajemen',
    email: 'rina.marlina@metamedia.ac.id',
    bidang: 'Manajemen',
    jumlah_jurnal: 2,
  },
  {
    id: 3,
    nama: 'Prof. Dr. Ahmad Fauzi, M.Pd.',
    afiliasi: 'Fakultas Keguruan & Ilmu Pendidikan',
    email: 'ahmad.fauzi@metamedia.ac.id',
    bidang: 'Pendidikan',
    jumlah_jurnal: 2,
  },
  {
    id: 4,
    nama: 'Ns. Dewi Kartika, S.Kep., M.Kes.',
    afiliasi: 'Program Studi Ilmu Keperawatan',
    email: 'dewi.kartika@metamedia.ac.id',
    bidang: 'Kesehatan',
    jumlah_jurnal: 1,
  },
  {
    id: 5,
    nama: 'Ir. Budi Santoso, M.T.',
    afiliasi: 'Program Studi Teknik Elektro',
    email: 'budi.santoso@metamedia.ac.id',
    bidang: 'Sains dan Teknologi',
    jumlah_jurnal: 1,
  },
  {
    id: 6,
    nama: 'Maya Putri Lestari, S.H., M.H.',
    afiliasi: 'Fakultas Hukum & Humaniora',
    email: 'maya.lestari@metamedia.ac.id',
    bidang: 'Lainnya',
    jumlah_jurnal: 2,
  },
];

export const JURNAL_PER_BULAN = [
  { bulan: 'Jan', jumlah: 4 },
  { bulan: 'Feb', jumlah: 6 },
  { bulan: 'Mar', jumlah: 5 },
  { bulan: 'Apr', jumlah: 8 },
  { bulan: 'Mei', jumlah: 7 },
  { bulan: 'Jun', jumlah: 10 },
  { bulan: 'Jul', jumlah: 9 },
  { bulan: 'Agu', jumlah: 11 },
  { bulan: 'Sep', jumlah: 8 },
  { bulan: 'Okt', jumlah: 12 },
  { bulan: 'Nov', jumlah: 10 },
  { bulan: 'Des', jumlah: 14 },
];

export const AKTIVITAS_TERBARU = [
  {
    id: 1,
    aktor: 'Administrator Perpustakaan',
    aksi: 'Mempublikasikan jurnal baru',
    target: 'Implementasi Arsitektur Transformer untuk Deteksi Anomali Lalu Lintas Jaringan Kampus',
    waktu: '10 menit yang lalu',
  },
  {
    id: 2,
    aktor: 'Dr. Rina Marlina',
    aksi: 'Mengunggah revisi naskah PDF',
    target: 'Analisis Pengaruh Transformasi Digital Terhadap Kinerja UMKM',
    waktu: '1 jam yang lalu',
  },
  {
    id: 3,
    aktor: 'Administrator Perpustakaan',
    aksi: 'Menambahkan pengguna baru (Mahasiswa)',
    target: 'Andi Pratama (2211500001)',
    waktu: '3 jam yang lalu',
  },
  {
    id: 4,
    aktor: 'Administrator Perpustakaan',
    aksi: 'Memperbarui kategori koleksi',
    target: 'Sains dan Teknologi',
    waktu: 'Kemarin, 15.40 WIB',
  },
];

export const STATISTIK_AKTIVITAS_PENGGUNA = [
  { peran: 'Mahasiswa', login_bulan_ini: 412, baca_online: 1280 },
  { peran: 'Dosen', login_bulan_ini: 145, baca_online: 520 },
  { peran: 'Administrator', login_bulan_ini: 48, baca_online: 94 },
];
