// ---------- LocalStorage ----------
function ambilData(kunci) {
  try {
    const hasil = JSON.parse(localStorage.getItem(kunci));
    return Array.isArray(hasil) ? hasil : [];
  } catch (error) {
    return [];
  }
}

function simpanData(kunci, data) {
  try {
    localStorage.setItem(kunci, JSON.stringify(data));
    return true;
  } catch (error) {
    tampilNotifikasi("Data gagal disimpan di browser ini.");
    return false;
  }
}

// Gabungan tim contoh dan tim yang didaftarkan pengguna
function semuaTim() {
  return TIM_AWAL.concat(ambilData("timEsport"));
}

// Waktu (bisa disimulasikan lewat "Mode demo" di footer) 
function ambilDemo() {
  try {
    const demo = JSON.parse(localStorage.getItem("waktuDemo"));
    return demo && demo.target ? demo : null;
  } catch (error) {
    return null;
  }
}

// Waktu "sekarang". Jika mode demo aktif, jam tetap berjalan dari waktu simulasi.
function sekarang() {
  const demo = ambilDemo();
  if (!demo) return new Date();
  return new Date(new Date(demo.target).getTime() + (Date.now() - demo.mulai));
}

function waktuMulai(match) {
  return new Date(match.tanggal + "T" + match.jam + ":00" + ZONA_WAKTU);
}

// Mengembalikan "akan" (belum dimulai), "berlangsung", atau "selesai"
function statusMatch(match) {
  const kini = sekarang().getTime();
  const mulai = waktuMulai(match).getTime();

  if (kini < mulai) return "akan";
  if (kini < mulai + DURASI_MENIT * 60000) return "berlangsung";
  return "selesai";
}

// Urutkan jadwal dari yang paling awal (tidak mengubah array asli)
function jadwalUrut() {
  return JADWAL.slice().sort(function (a, b) { return waktuMulai(a) - waktuMulai(b); });
}

// Nama tim yang tampil: setelah pertandingan dimulai, tampilkan tim sebenarnya
function namaTampil(match) {
  const sudahMulai = statusMatch(match) !== "akan";
  return sudahMulai && match.hasil && match.hasil.tim ? match.hasil.tim : match.tim;
}

function lokasiMatch(match) {
  return match.lokasi || GAME[match.game].lokasi;
}

// Indeks tim pemenang pada pertandingan satu lawan satu, atau -1 jika seri/tidak ada
function indeksMenang(match) {
  const skor = match.hasil && match.hasil.skor;
  if (!skor || skor[0] === skor[1]) return -1;
  return skor[0] > skor[1] ? 0 : 1;
}

// Nama juara dari sebuah pertandingan (untuk versus maupun battle royale)
function juaraMatch(match) {
  if (!match.hasil) return null;
  if (match.hasil.urutan) return match.hasil.urutan[0][0];
  const i = indeksMenang(match);
  return i === -1 ? null : (match.hasil.tim || match.tim)[i];
}

// Bantuan tampilan 
function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// Membuat elemen HTML. textContent dipakai agar input pengguna aman.
function buatElemen(tag, kelas, teks) {
  const elemen = document.createElement(tag);
  if (kelas) elemen.className = kelas;
  if (teks !== undefined) elemen.textContent = teks;
  return elemen;
}

// Baris "Tim A VS Tim B". Pemenang diberi kelas "menang" jika pertandingan sudah selesai.
function buatBarisLawan(match, kelas) {
  const lawan = buatElemen("h3", kelas || "lawan");
  const menang = statusMatch(match) === "selesai" ? indeksMenang(match) : -1;

  namaTampil(match).forEach(function (nama, i) {
    if (i > 0) lawan.appendChild(buatElemen("span", "vs", "VS"));
    lawan.appendChild(buatElemen("span", i === menang ? "menang" : "", nama));
  });
  return lawan;
}

// Membuat kartu bisa diklik dan bisa dipakai dengan keyboard (Enter / Spasi)
function jadikanKlik(kartu, match) {
  kartu.classList.add("kartu-klik");
  kartu.tabIndex = 0;
  kartu.setAttribute("role", "button");
  kartu.setAttribute("aria-haspopup", "dialog");
  kartu.setAttribute("aria-label", "Lihat detail " + GAME[match.game].nama + " " + match.babak);

  kartu.addEventListener("click", function () { bukaDetail(match); });
  kartu.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      bukaDetail(match);
    }
  });
}

// Kartu ringkas (beranda): hanya jenis game dan nama tim
function buatKartuRingkas(match) {
  const kartu = buatElemen("article", "kartu " + match.game);
  kartu.append(buatElemen("span", "lencana", GAME[match.game].nama), buatBarisLawan(match));
  jadikanKlik(kartu, match);
  return kartu;
}

// Kartu jadwal/hasil: lebih lengkap, ada skor jika sudah selesai
function buatKartuJadwal(match) {
  const status = statusMatch(match);
  const kartu = buatElemen("article", "kartu " + match.game);

  const atas = buatElemen("div", "baris");
  atas.append(buatElemen("span", "lencana", GAME[match.game].nama), buatElemen("span", "babak", match.babak));

  const waktu = buatElemen("p", "waktu");
  let utama;

  if (status === "selesai" && match.hasil && match.hasil.urutan) {
    utama = buatElemen("span", "juara-kecil", "★ " + juaraMatch(match));
  } else if (status === "selesai" && match.hasil && match.hasil.skor) {
    utama = buatElemen("span", "jam skor", match.hasil.skor.join(" – "));
  } else {
    utama = buatElemen("span", "jam", match.jam);
  }
  waktu.append(utama);
  if (status === "berlangsung") waktu.append(buatElemen("span", "chip chip-live", "Sedang berlangsung"));
  waktu.append(buatElemen("span", "", HARI[match.tanggal] + " • " + match.jam + " WIB"));

  kartu.append(atas, buatBarisLawan(match), waktu);
  jadikanKlik(kartu, match);
  return kartu;
}

// Mengisi <select> dari sebuah object (looping)
function isiPilihan(select, objek, ambilLabel) {
  for (const kunci in objek) {
    const opsi = buatElemen("option", "", ambilLabel(objek[kunci]));
    opsi.value = kunci;
    select.appendChild(opsi);
  }
}

let pewaktuNotifikasi;
function tampilNotifikasi(pesan) {
  const kotak = document.getElementById("notifikasi");
  kotak.textContent = pesan;
  kotak.classList.add("tampil");
  clearTimeout(pewaktuNotifikasi);
  pewaktuNotifikasi = setTimeout(function () {
    kotak.classList.remove("tampil");
  }, 3500);
}

// Modal detail pertandingan 
const modalDetail = document.getElementById("modalDetail");
const LABEL_STATUS = { akan: "Belum dimulai", berlangsung: "Sedang berlangsung", selesai: "Selesai" };

function bukaDetail(match) {
  const status = statusMatch(match);
  const isi = document.getElementById("isiDetail");
  isi.textContent = "";

  // Judul dan status
  const atas = buatElemen("div", "baris");
  atas.append(buatElemen("span", "lencana", GAME[match.game].nama), buatElemen("span", "chip chip-" + status, LABEL_STATUS[status]));

  const judul = buatBarisLawan(match, "lawan lawan-besar");
  judul.id = "judulDetail";

  // Data utama: dibuat dari array lalu di-loop
  const data = [
    ["Tanggal", HARI[match.tanggal]],
    ["Jam", match.jam + " WIB"],
    ["Lokasi", lokasiMatch(match)],
    ["Babak", match.babak]
  ];
  const daftar = buatElemen("dl", "detail");
  for (const [nama, nilai] of data) {
    const baris = buatElemen("div");
    baris.append(buatElemen("dt", "", nama), buatElemen("dd", "", nilai));
    daftar.appendChild(baris);
  }
  isi.append(atas, judul, daftar);

  // Hasil (hanya jika pertandingan sudah selesai)
  if (status === "selesai" && match.hasil) {
    const kotakHasil = buatElemen("div", "hasil-detail");
    kotakHasil.appendChild(buatElemen("p", "mono-label", "Hasil pertandingan"));

    if (match.hasil.urutan) {
      const urutan = buatElemen("ol", "urutan");
      match.hasil.urutan.forEach(function (baris) {
        urutan.appendChild(buatElemen("li", "", baris[0] + " — " + baris[1] + " poin"));
      });
      kotakHasil.appendChild(urutan);
    } else {
      const juara = juaraMatch(match);
      kotakHasil.appendChild(buatElemen("p", "skor-besar", match.hasil.skor.join(" – ")));
      kotakHasil.appendChild(buatElemen("p", "", juara ? "Pemenang: " + juara : "Hasil seri"));
    }
    if (match.final) kotakHasil.appendChild(buatElemen("p", "chip chip-juara", "★ Juara " + GAME[match.game].nama));
    isi.appendChild(kotakHasil);
  }

  // Tombol aksi
  const aksi = buatElemen("div", "aksi");
  const tutup = buatElemen("button", "tombol tombol-garis", "Tutup");
  tutup.type = "button";
  tutup.addEventListener("click", function () { modalDetail.close(); });
  aksi.appendChild(tutup);

  if (status !== "selesai") {
    const tiket = buatElemen("a", "tombol", "Beli tiket hari ini");
    tiket.href = "tiket.html?hari=" + match.tanggal;
    aksi.appendChild(tiket);
  }
  isi.appendChild(aksi);

  modalDetail.className = "modal " + match.game;   // warna aksen mengikuti game
  modalDetail.setAttribute("aria-labelledby", "judulDetail");
  modalDetail.showModal();
}

// Klik di luar kotak (area gelap) menutup modal
modalDetail.addEventListener("click", function (event) {
  if (event.target === modalDetail) modalDetail.close();
});
document.getElementById("tutupDetail").addEventListener("click", function () { modalDetail.close(); });

// Validasi form 
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POLA_HP = /^08\d{8,11}$/;

// Menampilkan pesan galat. Mengembalikan true jika form valid.
function tampilkanGalat(form, galat) {
  form.querySelectorAll(".galat").forEach(function (elemen) {
    const id = elemen.dataset.untuk;
    elemen.textContent = galat[id] || "";
    document.getElementById(id).setAttribute("aria-invalid", galat[id] ? "true" : "false");
  });

  const kolomSalah = Object.keys(galat);
  if (kolomSalah.length > 0) {
    document.getElementById(kolomSalah[0]).focus();
    return false;
  }
  return true;
}

// Menu untuk layar kecil 
const tombolMenu = document.getElementById("tombolMenu");
tombolMenu.addEventListener("click", function () {
  const terbuka = document.getElementById("menu").classList.toggle("buka");
  tombolMenu.setAttribute("aria-expanded", terbuka);
});

// Mode demo: simulasi waktu agar hasil pertandingan bisa dilihat
const pilihDemo = document.getElementById("waktuDemo");
const demoAktif = ambilDemo();
pilihDemo.value = demoAktif ? demoAktif.target : "";

pilihDemo.addEventListener("change", function () {
  try {
    if (pilihDemo.value === "") {
      localStorage.removeItem("waktuDemo");
    } else {
      localStorage.setItem("waktuDemo", JSON.stringify({ target: pilihDemo.value, mulai: Date.now() }));
    }
  } catch (error) { /* abaikan jika penyimpanan diblokir */ }
  location.reload();
});

// Pita pengingat di atas halaman selama mode demo aktif
if (demoAktif) {
  const pita = buatElemen("div", "banner-demo");
  const teks = sekarang().toLocaleString("id-ID", {
    weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta"
  });
  const kembali = buatElemen("button", "tautan-tombol", "Kembali ke waktu asli");
  kembali.type = "button";
  kembali.addEventListener("click", function () {
    pilihDemo.value = "";
    pilihDemo.dispatchEvent(new Event("change"));
  });
  pita.append(buatElemen("span", "", "Mode demo: waktu disimulasikan ke " + teks + " WIB"), kembali);
  document.querySelector(".header").after(pita);
}
