const MULAI = new Date("2026-12-14T10:00:00" + ZONA_WAKTU);    // pertandingan pertama
const SELESAI = new Date("2026-12-19T18:00:00" + ZONA_WAKTU);  // perkiraan penutupan

function perbaruiHitungMundur() {
  const kini = sekarang();
  const selisih = Math.max(0, MULAI - kini);   // dalam milidetik

  document.getElementById("cdHari").textContent = Math.floor(selisih / 86400000);
  document.getElementById("cdJam").textContent = Math.floor(selisih / 3600000) % 24;
  document.getElementById("cdMenit").textContent = Math.floor(selisih / 60000) % 60;
  document.getElementById("cdDetik").textContent = Math.floor(selisih / 1000) % 60;

  let status = "Menuju pertandingan pertama";
  if (kini > SELESAI) {
    status = "Turnamen telah selesai. Terima kasih!";
  } else if (kini >= MULAI) {
    status = "Turnamen sedang berlangsung!";
  }
  document.getElementById("statusAcara").textContent = status;
}

function tampilkanGame() {
  const wadah = document.getElementById("daftarGame");

  Object.keys(GAME).forEach(function (kode) {
    const game = GAME[kode];
    const terdaftar = semuaTim().filter(function (tim) { return tim.game === kode; }).length;

    const kartu = buatElemen("article", "kartu kartu-klik " + kode);
    const aturan = buatElemen("ul", "aturan");
    aturan.hidden = true;
    for (const isi of game.aturan) {
      aturan.appendChild(buatElemen("li", "", isi));
    }

    const tombol = buatElemen("button", "tombol tombol-garis", "Lihat aturan");
    tombol.type = "button";
    tombol.setAttribute("aria-expanded", "false");
    kartu.addEventListener("click", function () {
      aturan.hidden = !aturan.hidden;
      tombol.textContent = aturan.hidden ? "Lihat aturan" : "Tutup aturan";
      tombol.setAttribute("aria-expanded", !aturan.hidden);
    });

    // Bar slot: lebar isi dihitung dari persentase tim yang sudah terdaftar
    const persen = Math.min(100, Math.round(terdaftar / game.kuota * 100));
    const slot = buatElemen("div", "slot");
    slot.setAttribute("aria-hidden", "true");
    const isiSlot = buatElemen("span", "slot-isi");
    isiSlot.style.width = persen + "%";
    slot.appendChild(isiSlot);

    kartu.append(
      buatElemen("span", "lencana", "Game " + (Object.keys(GAME).indexOf(kode) + 1)),
      buatElemen("h3", "", game.nama),
      buatElemen("p", "mono-label", "Total hadiah"),
      buatElemen("p", "harga", formatRupiah(game.hadiah)),
      slot,
      buatElemen("p", "keterangan", "Slot terisi: " + terdaftar + " dari " + game.kuota + " tim"),
      aturan,
      tombol
    );
    wadah.appendChild(kartu);
  });
}

// Pertandingan yang belum dimulai
function tampilkanAkanMulai() {
  const wadah = document.getElementById("pertandinganAkan");

  const akanDatang = jadwalUrut().filter(function (match) {
    return statusMatch(match) === "akan";
  }).slice(0, 3);

  if (akanDatang.length === 0) {
    wadah.appendChild(buatElemen("p", "kosong", "Tidak ada pertandingan yang akan mulai."));
    return;
  }
  akanDatang.forEach(function (match) {
    wadah.appendChild(buatKartuRingkas(match));
  });
}

// Tiga hasil terbaru
function tampilkanHasilTerbaru() {
  const selesai = jadwalUrut().filter(function (match) {
    return statusMatch(match) === "selesai";
  }).reverse().slice(0, 3);

  const bagian = document.getElementById("bagianHasil");
  if (selesai.length === 0) return;

  bagian.hidden = false;
  const wadah = document.getElementById("hasilTerbaru");
  selesai.forEach(function (match) {
    wadah.appendChild(buatKartuJadwal(match));
  });
}

tampilkanGame();
tampilkanAkanMulai();
tampilkanHasilTerbaru();
perbaruiHitungMundur();
setInterval(perbaruiHitungMundur, 1000);
