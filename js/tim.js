const formTim = document.getElementById("formTim");
const pilihanGame = document.getElementById("gameTim");
const filterPeserta = document.getElementById("filterPeserta");
const cariPeserta = document.getElementById("cariPeserta");

isiPilihan(pilihanGame, GAME, function (game) { return game.nama; });
isiPilihan(filterPeserta, GAME, function (game) { return game.nama; });

function nilai(id) {
  return document.getElementById(id).value.trim();
}

// Memecah isi textarea menjadi array nickname
function ambilAnggota() {
  return nilai("anggota").split("\n")
    .map(function (baris) { return baris.trim(); })
    .filter(function (baris) { return baris !== ""; });
}

function validasiTim(data) {
  const galat = {};

  if (data.nama.length < 3) {
    galat.namaTim = "Nama tim minimal 3 karakter.";
  } else if (semuaTim().some(function (t) {
    return t.game === data.game && t.nama.toLowerCase() === data.nama.toLowerCase();
  })) {
    galat.namaTim = "Nama tim sudah terdaftar di game ini.";
  }

  if (!data.game) {
    galat.gameTim = "Pilih salah satu game.";
  } else {
    const game = GAME[data.game];
    const terisi = semuaTim().filter(function (t) { return t.game === data.game; }).length;
    if (terisi >= game.kuota) galat.gameTim = "Kuota game ini sudah penuh.";

    const unik = new Set(data.anggota.map(function (n) { return n.toLowerCase(); }));
    if (data.anggota.length < game.minPemain || data.anggota.length > game.maksPemain) {
      galat.anggota = "Isi " + game.minPemain + " sampai " + game.maksPemain + " nickname.";
    } else if (unik.size !== data.anggota.length) {
      galat.anggota = "Nickname pemain tidak boleh sama.";
    }
  }
  if (!data.game && data.anggota.length === 0) galat.anggota = "Daftar pemain wajib diisi.";

  if (!/^[A-Za-z .']{3,}$/.test(data.kapten)) galat.kapten = "Nama kapten minimal 3 huruf, tanpa angka.";
  if (data.asal.length < 3) galat.asal = "Asal sekolah/kampus wajib diisi.";
  if (!POLA_EMAIL.test(data.email)) galat.email = "Format email belum benar.";
  if (!POLA_HP.test(data.hp)) galat.hp = "Nomor diawali 08, terdiri dari 10–13 angka.";
  if (!document.getElementById("setuju").checked) galat.setuju = "Centang persetujuan terlebih dahulu.";

  return galat;
}

function tampilkanPeserta() {
  const game = filterPeserta.value;
  const kata = cariPeserta.value.trim().toLowerCase();
  const wadah = document.getElementById("daftarPeserta");
  wadah.innerHTML = "";

  const hasil = semuaTim().filter(function (tim) {
    const cocokGame = game === "semua" || tim.game === game;
    const cocokKata = (tim.nama + " " + tim.asal).toLowerCase().includes(kata);
    return cocokGame && cocokKata;
  });

  let totalPemain = 0;
  for (const tim of hasil) {
    totalPemain += tim.anggota.length;

    const kartu = buatElemen("article", "kartu " + tim.game);
    const detail = document.createElement("details");
    const daftar = document.createElement("ol");
    tim.anggota.forEach(function (nick) { daftar.appendChild(buatElemen("li", "", nick)); });
    detail.append(buatElemen("summary", "", tim.anggota.length + " pemain"), daftar);

    kartu.append(
      buatElemen("span", "lencana", GAME[tim.game].nama),
      buatElemen("h3", "", tim.nama),
      buatElemen("p", "", "Kapten: " + tim.kapten),
      buatElemen("p", "keterangan", tim.asal),
      detail
    );

    // Tim contoh tidak bisa dihapus (ID-nya tidak diawali "U")
    if (tim.id.startsWith("U")) {
      const hapus = buatElemen("button", "tombol tombol-hapus", "Batalkan pendaftaran");
      hapus.type = "button";
      hapus.dataset.id = tim.id;
      kartu.appendChild(hapus);
    }
    wadah.appendChild(kartu);
  }

  if (hasil.length === 0) wadah.appendChild(buatElemen("p", "kosong", "Tim tidak ditemukan."));
  document.getElementById("ringkasanPeserta").textContent =
    hasil.length + " tim • " + totalPemain + " pemain";
}

formTim.addEventListener("submit", function (event) {
  event.preventDefault();   // halaman tidak dimuat ulang

  const data = {
    id: "U" + Date.now(),
    nama: nilai("namaTim"),
    game: pilihanGame.value,
    kapten: nilai("kapten"),
    asal: nilai("asal"),
    email: nilai("email"),
    hp: nilai("hp"),
    anggota: ambilAnggota()
  };

  if (!tampilkanGalat(formTim, validasiTim(data))) return;

  const daftar = ambilData("timEsport");
  daftar.push(data);
  if (!simpanData("timEsport", daftar)) return;

  formTim.reset();
  document.getElementById("infoAnggota").textContent = "";
  filterPeserta.value = "semua";
  cariPeserta.value = "";
  tampilkanPeserta();
  tampilNotifikasi("Tim " + data.nama + " berhasil didaftarkan!");
});

pilihanGame.addEventListener("change", function () {
  const game = GAME[pilihanGame.value];
  document.getElementById("infoAnggota").textContent =
    game ? game.nama + ": " + game.minPemain + "–" + game.maksPemain + " pemain" : "";
});

// Satu listener untuk semua tombol hapus (event delegation)
document.getElementById("daftarPeserta").addEventListener("click", function (event) {
  const id = event.target.dataset.id;
  if (!id || !confirm("Batalkan pendaftaran tim ini?")) return;

  simpanData("timEsport", ambilData("timEsport").filter(function (t) { return t.id !== id; }));
  tampilkanPeserta();
  tampilNotifikasi("Pendaftaran tim dibatalkan.");
});

filterPeserta.addEventListener("change", tampilkanPeserta);
cariPeserta.addEventListener("input", tampilkanPeserta);
tampilkanPeserta();
