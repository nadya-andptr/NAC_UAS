$(function () {
  isiPilihan($("#filterGame")[0], GAME, function (game) { return game.nama; });

  // Kartu juara: muncul setelah pertandingan final game tersebut selesai
  function tampilkanJuara() {
    const $wadah = $("#daftarJuara").empty();

    Object.keys(GAME).forEach(function (kode) {
      const final = JADWAL.find(function (match) { return match.game === kode && match.final; });
      const sudahSelesai = final && statusMatch(final) === "selesai";

      const $kartu = $("<article>").addClass("kartu juara " + kode).append(
        $("<span>").addClass("lencana").text(GAME[kode].nama),
        $("<p>").addClass("mono-label").text("Juara")
      );
      if (sudahSelesai) {
        $kartu.append(
          $("<h3>").text("★ " + juaraMatch(final)),
          $("<p>").addClass("keterangan").text("Hadiah " + formatRupiah(GAME[kode].hadiah))
        );
      } else {
        $kartu.append(
          $("<h3>").addClass("belum").text("Belum ditentukan"),
          $("<p>").addClass("keterangan").text("Final: " + HARI[final.tanggal])
        );
      }
      $kartu.appendTo($wadah);
    });
  }

  function tampilkanHasil() {
    const game = $("#filterGame").val();
    const kata = $("#cariTim").val().trim().toLowerCase();

    // Hanya pertandingan yang sudah selesai, yang terbaru di paling atas
    const selesai = jadwalUrut().filter(function (match) {
      return statusMatch(match) === "selesai";
    }).reverse();

    const hasil = selesai.filter(function (match) {
      let nama = namaTampil(match).join(" ");
      if (match.hasil && match.hasil.urutan) {
        nama += " " + match.hasil.urutan.map(function (baris) { return baris[0]; }).join(" ");
      }
      return (game === "semua" || match.game === game) && nama.toLowerCase().includes(kata);
    });

    const $daftar = $("#daftarHasil").empty();
    $.each(hasil, function (indeks, match) {
      $(buatKartuJadwal(match)).hide().appendTo($daftar).fadeIn(300);
    });

    if (selesai.length === 0) {
      $daftar.append($("<p>").addClass("kosong").text("Belum ada pertandingan yang selesai. Turnamen dimulai 14 Des 2026."));
    } else if (hasil.length === 0) {
      $daftar.append($("<p>").addClass("kosong").text("Hasil tidak ditemukan. Coba ubah filternya."));
    }
    $("#jumlahHasil").text(selesai.length + " dari " + JADWAL.length + " pertandingan sudah selesai • menampilkan " + hasil.length);
  }

  $("#filterGame").on("change", tampilkanHasil);
  $("#cariTim").on("input search", tampilkanHasil);
  $("#filterHasil")
    .on("reset", function () { setTimeout(tampilkanHasil, 0); })
    .on("submit", function (event) { event.preventDefault(); });

  tampilkanJuara();
  tampilkanHasil();
});
