const MAKS_TIKET = 5;
const MIN_DISKON = 4;
const PERSEN_DISKON = 10;

// Stok tersisa = stok awal - tiket yang sudah dipesan pada hari itu
function sisaStok(hari, kategori) {
  const terjual = ambilData("tiketEsport")
    .filter(function (p) { return p.hari === hari && p.kategori === kategori; })
    .reduce(function (total, p) { return total + p.jumlah; }, 0);
  return TIKET[kategori].stok - terjual;
}

// Barcode hiasan: lebar tiap garis dihitung dari kode karakter kode tiket
function buatBarcode(kode) {
  const $barcode = $("<div>").addClass("barcode").attr("aria-hidden", "true");
  for (let i = 0; i < 30; i++) {
    const lebar = 1 + (kode.charCodeAt(i % kode.length) * (i + 3)) % 4;
    $("<span>").css("width", lebar + "px").appendTo($barcode);
  }
  return $barcode;
}

function hitungBiaya(kategori, jumlah) {
  const harga = TIKET[kategori] ? TIKET[kategori].harga : 0;
  const jumlahSah = Number.isInteger(jumlah) && jumlah >= 1 && jumlah <= MAKS_TIKET ? jumlah : 0;
  const subtotal = harga * jumlahSah;
  const diskon = jumlahSah >= MIN_DISKON ? subtotal * PERSEN_DISKON / 100 : 0;
  return { harga: harga, subtotal: subtotal, diskon: diskon, total: subtotal - diskon };
}

$(function () {
  const form = document.getElementById("formTiket");

  isiPilihan($("#hariTiket")[0], HARI, function (label) { return label; });

  // Hari yang sudah lewat dinonaktifkan (looping + selection)
  const hariIni = sekarang();
  $("#hariTiket option").each(function () {
    if (!this.value) return;
    const akhirHari = new Date(this.value + "T23:59:59" + ZONA_WAKTU);
    if (akhirHari < hariIni) {
      this.disabled = true;
      this.textContent += " (sudah lewat)";
    }
  });

  // Dari tombol "Beli tiket" di detail pertandingan: ?hari=2026-12-16
  const hariDipilih = new URLSearchParams(location.search).get("hari");
  if (hariDipilih && HARI[hariDipilih] && !$("#hariTiket option[value='" + hariDipilih + "']").prop("disabled")) {
    $("#hariTiket").val(hariDipilih);
  }
  isiPilihan($("#kategori")[0], TIKET, function (t) { return t.nama + " - " + formatRupiah(t.harga); });

  $.each(TIKET, function (kode, tiket) {
    const $tombol = $("<button>", { type: "button", "class": "tombol tombol-garis", text: "Pilih " + tiket.nama })
      .on("click", function () {
        $("#kategori").val(kode).trigger("change");
        form.scrollIntoView({ behavior: "smooth" });
      });

    $("<article>").addClass("kartu tier-" + kode).append(
      $("<span>").addClass("lencana").text("Tiket"),
      $("<h3>").text(tiket.nama),
      $("<p>").addClass("harga").text(formatRupiah(tiket.harga)),
      $("<p>").text(tiket.fasilitas),
      $tombol
    ).appendTo("#daftarKategori");
  });

  function perbaruiRingkasan() {
    const hari = $("#hariTiket").val();
    const kategori = $("#kategori").val();
    const biaya = hitungBiaya(kategori, Number($("#jumlah").val()));

    $("#rHarga").text(formatRupiah(biaya.harga));
    $("#rSubtotal").text(formatRupiah(biaya.subtotal));
    $("#rDiskon").text(formatRupiah(biaya.diskon));
    $("#rTotal").text(formatRupiah(biaya.total));
    $("#infoStok").text(hari && kategori ? "Stok tersisa: " + sisaStok(hari, kategori) : "");
  }

  function tampilkanRiwayat() {
    const daftar = ambilData("tiketEsport");
    const $wadah = $("#riwayatTiket").empty();

    if (daftar.length === 0) {
      $wadah.append($("<p>").addClass("kosong").text("Belum ada tiket yang dipesan."));
      return;
    }

    daftar.slice().reverse().forEach(function (p) {
      $("<article>").addClass("kartu e-tiket tier-" + p.kategori).append(
        $("<div>").addClass("holo"),
        $("<span>").addClass("lencana").text(TIKET[p.kategori].nama),
        $("<h3>").text(p.kode),
        $("<p>").text(p.nama),
        $("<p>").addClass("keterangan").text((HARI[p.hari] || p.hari) + " • " + p.jumlah + " tiket"),
        $("<p>").addClass("harga").text(formatRupiah(p.total)),
        $("<div>").addClass("barcode-wrap").append(
          buatBarcode(p.kode),
          $("<button>", { type: "button", "class": "tombol tombol-hapus", text: "Batalkan" }).attr("data-kode", p.kode)
        )
      ).appendTo($wadah);
    });
  }

  $("#formTiket").on("input change", perbaruiRingkasan);

  $("#formTiket").on("submit", function (event) {
    event.preventDefault();

    const pesanan = {
      nama: $("#pembeli").val().trim(),
      email: $("#emailTiket").val().trim(),
      hp: $("#hpTiket").val().trim(),
      hari: $("#hariTiket").val(),
      kategori: $("#kategori").val(),
      jumlah: Number($("#jumlah").val())
    };

    const galat = {};
    if (pesanan.nama.length < 3) galat.pembeli = "Nama minimal 3 karakter.";
    if (!POLA_EMAIL.test(pesanan.email)) galat.emailTiket = "Format email belum benar.";
    if (!POLA_HP.test(pesanan.hp)) galat.hpTiket = "Nomor diawali 08, terdiri dari 10–13 angka.";
    if (!pesanan.hari) galat.hariTiket = "Pilih hari.";
    if (!pesanan.kategori) galat.kategori = "Pilih kategori tiket.";

    if (!Number.isInteger(pesanan.jumlah) || pesanan.jumlah < 1 || pesanan.jumlah > MAKS_TIKET) {
      galat.jumlah = "Jumlah tiket 1 sampai " + MAKS_TIKET + ".";
    } else if (pesanan.hari && pesanan.kategori &&
               pesanan.jumlah > sisaStok(pesanan.hari, pesanan.kategori)) {
      galat.jumlah = "Stok tiket tidak cukup.";
    }

    if (!tampilkanGalat(form, galat)) return;

    pesanan.kode = "NAC-" + Date.now().toString(36).toUpperCase();
    pesanan.total = hitungBiaya(pesanan.kategori, pesanan.jumlah).total;

    const daftar = ambilData("tiketEsport");
    daftar.push(pesanan);
    if (!simpanData("tiketEsport", daftar)) return;

    form.reset();
    perbaruiRingkasan();
    tampilkanRiwayat();
    tampilNotifikasi("Pesanan berhasil! Kode tiket: " + pesanan.kode);
  });

  // Event delegation dengan jQuery untuk tombol "Batalkan"
  $("#riwayatTiket").on("click", "button[data-kode]", function () {
    const kode = $(this).attr("data-kode");
    if (!confirm("Batalkan tiket " + kode + "?")) return;

    simpanData("tiketEsport", ambilData("tiketEsport").filter(function (p) { return p.kode !== kode; }));
    tampilkanRiwayat();
    perbaruiRingkasan();
    tampilNotifikasi("Tiket dibatalkan.");
  });

  perbaruiRingkasan();
  tampilkanRiwayat();
});
