// Lumbung Keluarga — example household data.
// Every figure is a realistic, invented example for one fictional Jakarta
// household (Keluarga Wijaya, November 2026). Nothing here is official
// statistics. The tracker recomputes every total from these rows, so the
// dashboard, the charts and the planner always agree with each other.

var LUMBUNG_DATA = {
  household: {
    name: "Keluarga Wijaya",
    city: "Jakarta",
    month: "November 2026",
    members: "Ayah (guru honorer), Ibu (freelance desain), 1 anak (SD kelas 4)",
    income: 12500000,
    monthlySaving: 2500000
  },

  // Category order is the chart order. "needs" feeds the 50/30/20 compare.
  categories: [
    { id: "dapur",     label: "Belanja dapur",  color: "#2e7d4f", group: "needs" },
    { id: "tagihan",   label: "Tagihan tetap",  color: "#b7791f", group: "needs" },
    { id: "transport", label: "Transport",      color: "#2b6cb0", group: "needs" },
    { id: "pendidikan",label: "Pendidikan",     color: "#6b46c1", group: "needs" },
    { id: "kesehatan", label: "Kesehatan",      color: "#c53030", group: "needs" },
    { id: "makan",     label: "Makan di luar",  color: "#dd6b20", group: "wants" },
    { id: "hiburan",   label: "Hiburan",        color: "#d69e2e", group: "wants" },
    { id: "lainnya",   label: "Lainnya",        color: "#718096", group: "wants" },
    { id: "gaji",      label: "Gaji",           color: "#2e7d4f", group: "income" },
    { id: "pemasukan", label: "Pemasukan lain", color: "#38a169", group: "income" }
  ],

  // 2 pemasukan + 25 pengeluaran = 27 transaksi contoh.
  // Total pengeluaran Rp8.079.000; sisa Rp4.421.000 (tabungan Rp2.500.000
  // sudah dipindah tanggal 1, sisanya Rp1.921.000 belum dialokasikan).
  transactions: [
    { id: 1,  date: "2026-11-01", note: "Gaji bulanan Ayah",            kind: "in",  cat: "gaji",      amount: 10500000 },
    { id: 2,  date: "2026-11-02", note: "Belanja mingguan pasar",       kind: "out", cat: "dapur",     amount: 650000 },
    { id: 3,  date: "2026-11-03", note: "Cicilan motor",               kind: "out", cat: "tagihan",   amount: 850000 },
    { id: 4,  date: "2026-11-04", note: "Belanja bulanan supermarket", kind: "out", cat: "dapur",     amount: 465000 },
    { id: 5,  date: "2026-11-05", note: "Listrik PLN",                 kind: "out", cat: "tagihan",   amount: 420000 },
    { id: 6,  date: "2026-11-05", note: "Air PDAM",                    kind: "out", cat: "tagihan",   amount: 185000 },
    { id: 7,  date: "2026-11-06", note: "Internet rumah",              kind: "out", cat: "tagihan",   amount: 350000 },
    { id: 8,  date: "2026-11-07", note: "Bensin motor",                kind: "out", cat: "transport", amount: 200000 },
    { id: 9,  date: "2026-11-08", note: "Freelance desain Ibu",        kind: "in",  cat: "pemasukan", amount: 2000000 },
    { id: 10, date: "2026-11-09", note: "Belanja dapur minggu ke-2",   kind: "out", cat: "dapur",     amount: 580000 },
    { id: 11, date: "2026-11-10", note: "SPP sekolah anak",            kind: "out", cat: "pendidikan",amount: 750000 },
    { id: 12, date: "2026-11-11", note: "Makan keluarga akhir pekan",  kind: "out", cat: "makan",     amount: 320000 },
    { id: 13, date: "2026-11-12", note: "BPJS Kesehatan",              kind: "out", cat: "tagihan",   amount: 300000 },
    { id: 14, date: "2026-11-13", note: "Pulsa & paket data",          kind: "out", cat: "tagihan",   amount: 150000 },
    { id: 15, date: "2026-11-14", note: "Ojek online (hujan deras)",   kind: "out", cat: "transport", amount: 95000 },
    { id: 16, date: "2026-11-15", note: "Servis motor + ganti oli",    kind: "out", cat: "transport", amount: 275000 },
    { id: 17, date: "2026-11-16", note: "Belanja dapur minggu ke-3",   kind: "out", cat: "dapur",     amount: 610000 },
    { id: 18, date: "2026-11-17", note: "Jajan & bekal anak",          kind: "out", cat: "lainnya",   amount: 145000 },
    { id: 19, date: "2026-11-18", note: "Iuran RT & kebersihan",       kind: "out", cat: "tagihan",   amount: 100000 },
    { id: 20, date: "2026-11-20", note: "Obat & vitamin",              kind: "out", cat: "kesehatan", amount: 180000 },
    { id: 21, date: "2026-11-21", note: "Buku & alat tulis anak",      kind: "out", cat: "pendidikan",amount: 210000 },
    { id: 22, date: "2026-11-22", note: "Nonton bioskop keluarga",     kind: "out", cat: "hiburan",   amount: 190000 },
    { id: 23, date: "2026-11-23", note: "Belanja dapur minggu ke-4",   kind: "out", cat: "dapur",     amount: 520000 },
    { id: 24, date: "2026-11-24", note: "Bensin motor",                kind: "out", cat: "transport", amount: 180000 },
    { id: 25, date: "2026-11-25", note: "Langganan streaming",         kind: "out", cat: "hiburan",   amount: 149000 },
    { id: 26, date: "2026-11-26", note: "Laundry kiloan",              kind: "out", cat: "lainnya",   amount: 120000 },
    { id: 27, date: "2026-11-27", note: "Jajan anak sekolah",          kind: "out", cat: "lainnya",   amount: 85000 }
  ],

  // Weekly totals (computed from the rows above, shown on the dashboard):
  // Minggu 1 Rp3.120.000, Minggu 2 Rp2.195.000, Minggu 3 Rp1.520.000,
  // Minggu 4 Rp1.244.000.
  weeks: [
    { label: "Minggu 1\n(1–7 Nov)",  amount: 3120000 },
    { label: "Minggu 2\n(8–14 Nov)", amount: 2195000 },
    { label: "Minggu 3\n(15–21 Nov)",amount: 1520000 },
    { label: "Minggu 4\n(22–27 Nov)",amount: 1244000 }
  ],

  // Envelope budgets for November. "spent" is computed live from transactions.
  envelopes: [
    { cat: "dapur",      budget: 2900000 },
    { cat: "tagihan",    budget: 2100000 },
    { cat: "transport",  budget: 800000 },
    { cat: "pendidikan", budget: 1000000 },
    { cat: "kesehatan",  budget: 500000 },
    { cat: "makan",      budget: 600000 },
    { cat: "hiburan",    budget: 500000 },
    { cat: "lainnya",    budget: 500000 }
  ],

  goals: [
    { id: "darurat",  name: "Dana darurat",     target: 6000000, saved: 2400000, note: "Target 6 bulan pengeluaran pokok. Terisi dari amplop tabungan." },
    { id: "liburan",  name: "Liburan keluarga", target: 3500000, saved: 1150000, note: "Rencana ke Yogyakarta, Juni 2027. Sisa amplop bulan lalu masuk ke sini." },
    { id: "laptop",   name: "Laptop anak",      target: 4200000, saved: 800000,  note: "Untuk belajar dan tugas sekolah. Dibeli tunai, tanpa cicilan." },
    { id: "renovasi", name: "Renovasi dapur",   target: 8000000, saved: 1900000, note: "Ganti kompor dan rak piring. Target selesai Desember 2027." }
  ],

  bills: [
    { id: "b1",  name: "Cicilan motor",       amount: 850000, due: "2026-11-03", paid: true },
    { id: "b2",  name: "Listrik PLN",         amount: 420000, due: "2026-11-05", paid: true },
    { id: "b3",  name: "Air PDAM",            amount: 185000, due: "2026-11-05", paid: true },
    { id: "b4",  name: "Internet rumah",      amount: 350000, due: "2026-11-06", paid: true },
    { id: "b5",  name: "SPP sekolah anak",    amount: 750000, due: "2026-11-10", paid: true },
    { id: "b6",  name: "BPJS Kesehatan",      amount: 300000, due: "2026-11-12", paid: true },
    { id: "b7",  name: "Iuran RT & kebersihan", amount: 100000, due: "2026-11-18", paid: true },
    { id: "b8",  name: "Langganan streaming", amount: 149000, due: "2026-11-25", paid: true },
    { id: "b9",  name: "Iuran sampah",        amount: 50000,  due: "2026-11-28", paid: false },
    { id: "b10", name: "Les piano anak",      amount: 400000, due: "2026-11-29", paid: false }
  ],

  // Tantangan 30 Hari Hemat. Hari 1–12 selesai (hemat kumulatif Rp486.000).
  challenge: { day: 12, savedSoFar: 486000 },
  challengeTasks: [
    { day: 1,  text: "Catat semua pengeluaran hari ini", saving: 0 },
    { day: 2,  text: "Masak di rumah, jangan pesan antar", saving: 42000 },
    { day: 3,  text: "Bawa bekal & botol minum sendiri", saving: 35000 },
    { day: 4,  text: "Cek langganan: batalkan 1 yang tak terpakai", saving: 90000 },
    { day: 5,  text: "Belanja dapur pakai daftar, tanpa tambahan", saving: 58000 },
    { day: 6,  text: "Naik motor bareng, bukan ojek online", saving: 28000 },
    { day: 7,  text: "Minggu tanpa jajan: masak camilan sendiri", saving: 45000 },
    { day: 8,  text: "Bandingkan harga di 2 toko sebelum beli", saving: 31000 },
    { day: 9,  text: "Cabut colokan & matikan lampu siang hari", saving: 12000 },
    { day: 10, text: "Tahan 3 hari sebelum beli barang keinginan", saving: 85000 },
    { day: 11, text: "Cuci motor sendiri, bukan di steam", saving: 25000 },
    { day: 12, text: "Masak bekal, bukan beli makan siang", saving: 35000 },
    { day: 13, text: "Rencanakan menu seminggu ke depan", saving: 0 },
    { day: 14, text: "Jual 1 barang tak terpakai di rumah", saving: 0 },
    { day: 15, text: "Jalan kaki untuk jarak di bawah 1 km", saving: 0 },
    { day: 16, text: "Belanja sayur sore hari (harga turun)", saving: 0 },
    { day: 17, text: "Buat kopi di rumah, bukan beli di kafe", saving: 0 },
    { day: 18, text: "Cek tagihan listrik: ada yang bocor?", saving: 0 },
    { day: 19, text: "Libur hiburan berbayar: main board game keluarga", saving: 0 },
    { day: 20, text: "Siapkan dana darurat minggu ini", saving: 0 },
    { day: 21, text: "Masak porsi besar, simpan untuk besok", saving: 0 },
    { day: 22, text: "Gunakan kupon / promo yang sudah ada", saving: 0 },
    { day: 23, text: "Hitung total pengeluaran minggu ini", saving: 0 },
    { day: 24, text: "Tukar resep hemat dengan tetangga", saving: 0 },
    { day: 25, text: "Bersihkan kulkas: masak sisa bahan dulu", saving: 0 },
    { day: 26, text: "Tahan beli baju baru bulan ini", saving: 0 },
    { day: 27, text: "Evaluasi amplop: mana yang jebol?", saving: 0 },
    { day: 28, text: "Rencanakan anggaran bulan depan", saving: 0 },
    { day: 29, text: "Pindahkan sisa amplop ke tabungan", saving: 0 },
    { day: 30, text: "Rayakan: hitung total hemat 30 hari", saving: 0 }
  ]
};
