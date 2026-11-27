// tracker.js — one job: the Catatan Kas page. Renders the transaction
// table with search / filter / sort, and handles the add / edit / delete
// form plus CSV export. Every change re-renders the dashboard too.

var LumbungTracker = (function () {
  var editingId = null;

  function el(id) { return document.getElementById(id); }

  function catOptions() {
    var sel = el("tx-cat");
    if (!sel || sel.options.length) return;
    LUMBUNG_DATA.categories.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.label;
      sel.appendChild(o);
    });
  }

  function visibleRows() {
    var s = LumbungStore.load();
    var q = (el("tx-search").value || "").toLowerCase();
    var f = el("tx-filter").value;
    var sort = el("tx-sort").value;
    var rows = s.transactions.filter(function (t) {
      if (f !== "all" && t.kind !== f) return false;
      if (q && t.note.toLowerCase().indexOf(q) === -1 &&
          LumbungStore.catById(t.cat).label.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    rows.sort(function (a, b) {
      if (sort === "date-asc") return a.date < b.date ? -1 : 1;
      if (sort === "amount-desc") return b.amount - a.amount;
      if (sort === "amount-asc") return a.amount - b.amount;
      return a.date > b.date ? -1 : 1; // date-desc
    });
    return rows;
  }

  function renderSummary() {
    var t = LumbungStore.totals();
    var saving = LUMBUNG_DATA.household.monthlySaving;
    var cards = [
      { label: "Pemasukan", value: fmtIDR(t.income), note: "Gaji Rp10.500.000 + freelance Rp2.000.000" },
      { label: "Pengeluaran", value: fmtIDR(t.out), note: LumbungStore.load().transactions.filter(function (x) { return x.kind === "out"; }).length + " transaksi tercatat" },
      { label: "Sisa bulan ini", value: fmtIDR(t.left), note: "Sebelum tabungan dipindah" },
      { label: "Sisa setelah tabungan", value: fmtIDR(t.left - saving), note: "Tabungan Rp2.500.000 sudah dipindah 1 Nov" }
    ];
    el("tracker-summary").innerHTML = cards.map(function (c) {
      return '<article class="stat"><p class="stat-label">' + c.label + '</p><p class="stat-value">' + c.value + '</p><p class="stat-note">' + c.note + '</p></article>';
    }).join("");
  }

  function renderTable() {
    var rows = visibleRows();
    var body = el("tx-body");
    el("tx-count").textContent = "(" + rows.length + " transaksi)";
    el("tx-empty").hidden = rows.length > 0;
    body.innerHTML = rows.map(function (t) {
      var c = LumbungStore.catById(t.cat);
      return '<tr><td>' + fmtDate(t.date) + '</td><td>' + escapeHtml(t.note) + '</td>' +
        '<td><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</td>' +
        '<td>' + (t.kind === "in" ? '<span class="tag tag-in">Masuk</span>' : '<span class="tag tag-out">Keluar</span>') + '</td>' +
        '<td class="num">' + (t.kind === "in" ? "+" : "−") + fmtIDR(t.amount) + '</td>' +
        '<td><button class="btn btn-small" type="button" data-edit="' + t.id + '">Ubah</button> ' +
        '<button class="btn btn-small btn-danger" type="button" data-del="' + t.id + '">Hapus</button></td></tr>';
    }).join("");
    body.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { startEdit(Number(b.getAttribute("data-edit"))); });
    });
    body.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () { removeTx(Number(b.getAttribute("data-del"))); });
    });
    renderSummary();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function readForm() {
    return {
      date: el("tx-date").value,
      note: el("tx-note").value.trim(),
      kind: el("tx-kind").value,
      cat: el("tx-cat").value,
      amount: Math.round(Number(el("tx-amount").value))
    };
  }

  function startEdit(id) {
    var s = LumbungStore.load();
    var t = null;
    s.transactions.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;
    editingId = id;
    el("tx-date").value = t.date;
    el("tx-note").value = t.note;
    el("tx-kind").value = t.kind;
    el("tx-cat").value = t.cat;
    el("tx-amount").value = t.amount;
    el("form-title").textContent = "Ubah transaksi";
    el("tx-submit").textContent = "Simpan perubahan";
    el("tx-cancel").hidden = false;
    el("tx-msg").textContent = "Mengubah: " + t.note + " (" + fmtIDR(t.amount) + ").";
    el("tx-note").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    editingId = null;
    el("tx-form").reset();
    el("tx-date").value = "2026-11-27";
    el("form-title").textContent = "Tambah transaksi baru";
    el("tx-submit").textContent = "Simpan transaksi";
    el("tx-cancel").hidden = true;
    el("tx-msg").textContent = "";
  }

  function removeTx(id) {
    var s = LumbungStore.load();
    var t = null;
    s.transactions.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;
    if (!window.confirm("Hapus transaksi “" + t.note + "” (" + fmtIDR(t.amount) + ")?")) return;
    LumbungStore.deleteTx(id);
    if (editingId === id) cancelEdit();
    el("tx-msg").textContent = "Transaksi dihapus: " + t.note + ".";
    renderTable();
    if (window.LumbungApp) window.LumbungApp.renderDashboard();
  }

  function exportCSV() {
    var rows = visibleRows();
    var lines = ["Tanggal,Keterangan,Kategori,Jenis,Jumlah (Rp)"];
    rows.forEach(function (t) {
      lines.push([t.date, '"' + t.note.replace(/"/g, '""') + '"', LumbungStore.catById(t.cat).label, t.kind === "in" ? "Masuk" : "Keluar", t.amount].join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "catatan-kas-november-2026.csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    el("tx-msg").textContent = "CSV diunduh: " + rows.length + " transaksi.";
  }

  function init() {
    catOptions();
    el("tx-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var tx = readForm();
      if (!tx.note || !tx.date || !(tx.amount >= 1000)) {
        el("tx-msg").textContent = "Lengkapi isian: keterangan, tanggal, dan jumlah minimal Rp1.000.";
        return;
      }
      if (editingId !== null) {
        LumbungStore.updateTx(editingId, tx);
        el("tx-msg").textContent = "Transaksi diubah: " + tx.note + " (" + fmtIDR(tx.amount) + ").";
        cancelEdit();
      } else {
        LumbungStore.addTx(tx);
        el("tx-msg").textContent = "Transaksi disimpan: " + tx.note + " (" + fmtIDR(tx.amount) + ").";
        el("tx-form").reset();
        el("tx-date").value = "2026-11-27";
      }
      renderTable();
      if (window.LumbungApp) window.LumbungApp.renderDashboard();
    });
    el("tx-cancel").addEventListener("click", cancelEdit);
    el("tx-search").addEventListener("input", renderTable);
    el("tx-filter").addEventListener("change", renderTable);
    el("tx-sort").addEventListener("change", renderTable);
    el("tx-export").addEventListener("click", exportCSV);
    el("tx-reset").addEventListener("click", function () {
      if (!window.confirm("Kembalikan 27 transaksi contoh keluarga Wijaya? Perubahanmu akan hilang.")) return;
      LumbungStore.reset();
      cancelEdit();
      renderTable();
      if (window.LumbungApp) window.LumbungApp.renderDashboard();
      el("tx-msg").textContent = "Data contoh dikembalikan.";
    });
    renderTable();
  }

  return { init: init, renderTable: renderTable, renderSummary: renderSummary };
})();
