const ZONA_WAKTU = "+07:00";
const DURASI_MENIT = 150;   // perkiraan lama satu pertandingan

const GAME = {
  mlbb: {
    nama: "Mobile Legends",
    minPemain: 5, maksPemain: 6, kuota: 16, hadiah: 20000000,
    lokasi: "Arena Utama, GOR Serang",
    aturan: ["Mode Draft Pick 5 vs 5", "Babak gugur best of 3", "Hadir 30 menit sebelum bertanding"]
  },
  valorant: {
    nama: "Valorant",
    minPemain: 5, maksPemain: 6, kuota: 8, hadiah: 15000000,
    lokasi: "Hall B, GOR Serang",
    aturan: ["Mode kompetitif 5 vs 5", "Peta dipilih bergantian", "Dilarang memakai program curang"]
  },
  pubgm: {
    nama: "PUBG Mobile",
    minPemain: 4, maksPemain: 5, kuota: 16, hadiah: 10000000,
    lokasi: "Hall C, GOR Serang",
    aturan: ["Mode squad", "Juara dari total poin semua ronde", "Hanya boleh memakai ponsel"]
  }
};

const HARI = {
  "2026-12-14": "Senin, 14 Des 2026",
  "2026-12-15": "Selasa, 15 Des 2026",
  "2026-12-16": "Rabu, 16 Des 2026",
  "2026-12-17": "Kamis, 17 Des 2026",
  "2026-12-18": "Jumat, 18 Des 2026",
  "2026-12-19": "Sabtu, 19 Des 2026"
};

const JADWAL = [
  { id: 1,  game: "mlbb",     tanggal: "2026-12-14", jam: "10:00", babak: "Penyisihan 1", tim: ["Garuda Muda", "Badak Hitam"],
    hasil: { skor: [2, 0] } },
  { id: 2,  game: "mlbb",     tanggal: "2026-12-14", jam: "13:00", babak: "Penyisihan 2", tim: ["Naga Digital", "Macan Kumbang"],
    hasil: { skor: [2, 1] } },
  { id: 3,  game: "valorant", tanggal: "2026-12-14", jam: "14:00", babak: "Penyisihan 1", tim: ["Elang Pixel", "Komodo Strike"],
    hasil: { skor: [2, 0] } },
  { id: 4,  game: "pubgm",    tanggal: "2026-12-14", jam: "16:30", babak: "Ronde 1", tim: ["Semua tim"],
    hasil: { urutan: [["Rajawali Squad", 24], ["Harimau Cyber", 21], ["Elang Salju", 18]] } },

  { id: 5,  game: "mlbb",     tanggal: "2026-12-15", jam: "10:00", babak: "Penyisihan 3", tim: ["Srigala Neon", "Phoenix Banten"],
    hasil: { skor: [1, 2] } },
  { id: 6,  game: "mlbb",     tanggal: "2026-12-15", jam: "13:00", babak: "Penyisihan 4", tim: ["Kraken Squad", "Titan Nusa"],
    hasil: { skor: [2, 0] } },
  { id: 7,  game: "valorant", tanggal: "2026-12-15", jam: "14:00", babak: "Penyisihan 2", tim: ["Raven Core", "Cobra Byte"],
    hasil: { skor: [1, 2] } },
  { id: 8,  game: "pubgm",    tanggal: "2026-12-15", jam: "16:30", babak: "Ronde 2", tim: ["Semua tim"],
    hasil: { urutan: [["Harimau Cyber", 26], ["Rajawali Squad", 22], ["Kobra Merah", 19]] } },

  { id: 9,  game: "valorant", tanggal: "2026-12-16", jam: "13:00", babak: "Semifinal 1", tim: ["Pemenang Penyisihan 1", "Lynx Static"],
    hasil: { tim: ["Elang Pixel", "Lynx Static"], skor: [2, 0] } },
  { id: 10, game: "valorant", tanggal: "2026-12-16", jam: "15:30", babak: "Semifinal 2", tim: ["Pemenang Penyisihan 2", "Orca Void"],
    hasil: { tim: ["Cobra Byte", "Orca Void"], skor: [0, 2] } },

  { id: 11, game: "mlbb",     tanggal: "2026-12-17", jam: "10:00", babak: "Semifinal 1", tim: ["Pemenang Penyisihan 1", "Pemenang Penyisihan 2"],
    hasil: { tim: ["Garuda Muda", "Naga Digital"], skor: [2, 1] } },
  { id: 12, game: "mlbb",     tanggal: "2026-12-17", jam: "13:00", babak: "Semifinal 2", tim: ["Pemenang Penyisihan 3", "Pemenang Penyisihan 4"],
    hasil: { tim: ["Phoenix Banten", "Kraken Squad"], skor: [1, 2] } },
  { id: 13, game: "pubgm",    tanggal: "2026-12-17", jam: "16:30", babak: "Ronde 3", tim: ["Semua tim"],
    hasil: { urutan: [["Rajawali Squad", 28], ["Banteng Sakti", 20], ["Harimau Cyber", 19]] } },

  { id: 14, game: "valorant", tanggal: "2026-12-18", jam: "14:00", babak: "Grand Final", tim: ["Finalis 1", "Finalis 2"],
    lokasi: "Arena Utama, GOR Serang", final: true,
    hasil: { tim: ["Elang Pixel", "Orca Void"], skor: [3, 1] } },
  { id: 15, game: "pubgm",    tanggal: "2026-12-18", jam: "16:30", babak: "Ronde 4", tim: ["Semua tim"],
    hasil: { urutan: [["Elang Salju", 25], ["Rajawali Squad", 23], ["Lumba Lumba", 20]] } },

  { id: 16, game: "pubgm",    tanggal: "2026-12-19", jam: "10:00", babak: "Ronde Final", tim: ["Semua tim"],
    lokasi: "Arena Utama, GOR Serang", final: true,
    hasil: { urutan: [["Rajawali Squad", 31], ["Harimau Cyber", 27], ["Elang Salju", 22]] } },
  { id: 17, game: "mlbb",     tanggal: "2026-12-19", jam: "15:00", babak: "Grand Final", tim: ["Finalis 1", "Finalis 2"],
    final: true,
    hasil: { tim: ["Garuda Muda", "Kraken Squad"], skor: [3, 2] } }
];

const TIM_AWAL = [
  { id: "T1",  nama: "Garuda Muda",    game: "mlbb",     kapten: "Raka",   asal: "SMK Gemilang Serang",       anggota: ["RakaGG", "Vino", "Dimz", "Lintang", "Bayu"] },
  { id: "T2",  nama: "Badak Hitam",    game: "mlbb",     kapten: "Fajar",  asal: "Komunitas Cilegon",       anggota: ["Fjr", "Kiki", "Oman", "Reza", "Tio"] },
  { id: "T3",  nama: "Naga Digital",   game: "mlbb",     kapten: "Dewi",   asal: "Kampus Cakrawala Banten",    anggota: ["DewiX", "Arka", "Nino", "Sam", "Yuda"] },
  { id: "T4",  nama: "Macan Kumbang",  game: "mlbb",     kapten: "Hadi",   asal: "SMA Pandawara Pandeglang",   anggota: ["HadiPro", "Rio", "Dani", "Eka", "Gilang"] },
  { id: "T5",  nama: "Srigala Neon",   game: "mlbb",     kapten: "Mira",   asal: "Komunitas Tangerang",     anggota: ["MiraNeon", "Joko", "Lutfi", "Ucup", "Wawan"] },
  { id: "T6",  nama: "Phoenix Banten", game: "mlbb",     kapten: "Yusuf",  asal: "SMK Sejuta Jiwa Cilegon",      anggota: ["Yus", "Bagas", "Ferdi", "Haikal", "Dito"] },
  { id: "T7",  nama: "Kraken Squad",   game: "mlbb",     kapten: "Tama",   asal: "Kampus Bintang Harapan Serang",    anggota: ["TamaK", "Rafi", "Nabil", "Ical", "Dika"] },
  { id: "T8",  nama: "Titan Nusa",     game: "mlbb",     kapten: "Surya",  asal: "Komunitas Lebak",         anggota: ["SuryaT", "Bram", "Galih", "Ilham", "Panji"] },

  { id: "T9",  nama: "Elang Pixel",    game: "valorant", kapten: "Salsa",  asal: "Kampus Sumpah Pemuda Banten",    anggota: ["Sals", "Nox", "Miro", "Zed", "Aji"] },
  { id: "T10", nama: "Komodo Strike",  game: "valorant", kapten: "Bima",   asal: "Komunitas Tangerang",     anggota: ["Bimz", "Ray", "Hex", "Duta", "Ilo"] },
  { id: "T11", nama: "Raven Core",     game: "valorant", kapten: "Citra",  asal: "SMA Pertiwi Serang",       anggota: ["CitraV", "Lux", "Orin", "Pax", "Kai"] },
  { id: "T12", nama: "Cobra Byte",     game: "valorant", kapten: "Andre",  asal: "Kampus BIC Cilegon",   anggota: ["AndreC", "Zio", "Neo", "Vex", "Rin"] },
  { id: "T13", nama: "Lynx Static",    game: "valorant", kapten: "Putri",  asal: "Komunitas Serang",        anggota: ["PutriL", "Ash", "Dex", "Fay", "Gio"] },
  { id: "T14", nama: "Orca Void",      game: "valorant", kapten: "Kevin",  asal: "SMK Ankt Pandeglang",   anggota: ["KevOrca", "Ryu", "Tao", "Uzi", "Wex"] },

  { id: "T15", nama: "Rajawali Squad", game: "pubgm",    kapten: "Nanda",  asal: "SMA Segar Alam Pandeglang",   anggota: ["Ndaa", "Pace", "Yoga", "Wira"] },
  { id: "T16", nama: "Harimau Cyber",  game: "pubgm",    kapten: "Aldi",   asal: "SMK Science Holic Serang",       anggota: ["AldiH", "Ben", "Cio", "Dex"] },
  { id: "T17", nama: "Elang Salju",    game: "pubgm",    kapten: "Vina",   asal: "Kampus MoC Serang",    anggota: ["VinaE", "Eko", "Fio", "Gus"] },
  { id: "T18", nama: "Kobra Merah",    game: "pubgm",    kapten: "Rendi",  asal: "Komunitas Cilegon",       anggota: ["Rend", "Han", "Ivo", "Jek"] },
  { id: "T19", nama: "Banteng Sakti",  game: "pubgm",    kapten: "Joni",   asal: "SMA Wawasan Lebak",        anggota: ["JoniB", "Kus", "Lim", "Mus"] },
  { id: "T20", nama: "Lumba Lumba",    game: "pubgm",    kapten: "Sari",   asal: "Kampus Lentera Tangerang", anggota: ["SariL", "Nur", "Opi", "Pur"] }
];

const TIKET = {
  reguler: { nama: "Reguler", harga: 25000,  stok: 200, fasilitas: "Tribun umum" },
  vip:     { nama: "VIP",     harga: 60000,  stok: 60,  fasilitas: "Kursi depan panggung dan stiker" },
  vvip:    { nama: "VVIP",    harga: 120000, stok: 20,  fasilitas: "Kursi terdepan, kaos, dan foto bersama" }
};
