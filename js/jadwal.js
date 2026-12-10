
$(function () {
  isiPilihan($("#filterGame")[0], GAME, function (game) { return game.nama; });
  isiPilihan($("#filterHari")[0], HARI, function (label) { return label; });

  function tampilkanJadwal() {
    const game = $("#filterGame").val();
    const hari = $("#filterHari").val();
    const status = $("#filterStatus").val();
    const kata = $("#cariTim").val().trim().toLowerCase();

    const hasil = jadwalUrut().filter(function (match) {
      const cocokGame = game === "semua" || match.game === game;
      const cocokHari = hari === "semua" || match.tanggal === hari;
      const cocokStatus = status === "semua" || statusMatch(match) === status;
      const cocokKata = namaTampil(match).join(" ").toLowerCase().includes(kata);
      return cocokGame && cocokHari && cocokStatus && cocokKata;
    });

    const $daftar = $("#daftarJadwal").empty();
    $.each(hasil, function (indeks, match) {
      $(buatKartuJadwal(match)).hide().appendTo($daftar).fadeIn(300);
    });

    if (hasil.length === 0) {
      $daftar.append($("<p>").addClass("kosong").text("Jadwal tidak ditemukan. Coba ubah filternya."));
    }
    $("#jumlahJadwal").text("Menampilkan " + hasil.length + " dari " + JADWAL.length + " pertandingan");
  }

  $("#filterGame, #filterHari, #filterStatus").on("change", tampilkanJadwal);
  $("#cariTim").on("input search", tampilkanJadwal);
  $("#filterJadwal")
    .on("reset", function () { setTimeout(tampilkanJadwal, 0); })   // tunggu form kosong
    .on("submit", function (event) { event.preventDefault(); });

  tampilkanJadwal();
});
