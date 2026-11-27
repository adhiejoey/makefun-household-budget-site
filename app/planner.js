// planner.js — one job: the Perencana page. The 50/30/20 split from any
// income, the plan-vs-actual compare (computed live from the tracker),
// the savings-goal calculator, and the save-first vs instalment compare.

var LumbungPlanner = (function () {
  function el(id) { return document.getElementById(id); }

  function split(income) {
    return {
      needs: Math.round(income * 0.5),
      wants: Math.round(income * 0.3),
      save: Math.round(income * 0.2)
    };
  }

  function renderSplit() {
    var income = Number(el("pl-income").value);
    el("pl-income-out").textContent = fmtIDR(income);
    var s = split(income);
    var rows = [
      { label: "Kebutuhan (50%)", amount: s.needs, color: "#2e7d4f", hint: "Dapur, tagihan, transport, sekolah, kesehatan" },
      { label: "Keinginan (30%)", amount: s.wants, color: "#dd6b20", hint: "Makan di luar, hiburan, jajan, langganan" },
      { label: "Tabungan & utang (20%)", amount: s.save, color: "#2b6cb0", hint: "Dana darurat, target, cicilan di luar kebutuhan" }
    ];
    el("pl-split").innerHTML = rows.map(function (r) {
      return '<div class="split-row"><div class="split-head"><span><span class="dot" style="background:' + r.color + '"></span>' + r.label + '</span><strong>' + fmtIDR(r.amount) + '</strong></div>' +
        '<div class="progress"><div class="progress-fill" style="width:' + (r.amount / income * 100) + '%;background:' + r.color + '"></div></div>' +
        '<p class="muted small">' + r.hint + '</p></div>';
    }).join("");
    el("pl-saving-now").value = s.save;
    renderCompare(income, s);
  }

  function renderCompare(income, s) {
    var g = LumbungStore.byGroup();
    var saving = LUMBUNG_DATA.household.monthlySaving;
    function row(label, plan, actual) {
      var diff = actual - plan;
      var over = diff > 0;
      var cls = over ? "over" : "under";
      var note = diff === 0 ? "tepat sesuai jatah" : (over ? "lewat " + fmtIDR(diff) : "di bawah jatah " + fmtIDR(-diff));
      return '<div class="compare-row"><span>' + label + '</span><span>Jatah ' + fmtIDR(plan) + '</span><span>Nyata ' + fmtIDR(actual) + '</span><span class="' + cls + '">' + note + '</span></div>';
    }
    el("pl-compare").innerHTML =
      row("Kebutuhan", s.needs, g.needs) +
      row("Keinginan", s.wants, g.wants) +
      row("Tabungan", s.save, saving);
    var v = el("pl-verdict");
    if (g.needs > s.needs && g.wants < s.wants) {
      v.textContent = "Kesimpulan: kebutuhan lewat " + fmtIDR(g.needs - s.needs) + " (cicilan motor dan servis jatuh di bulan yang sama), tapi keinginan hemat " + fmtIDR(s.wants - g.wants) + " — totalnya masih di bawah penghasilan. Pindahkan selisih keinginan ke dana darurat, bukan ke belanja.";
    } else if (g.needs + g.wants + saving <= income) {
      v.textContent = "Kesimpulan: total pengeluaran dan tabungan masih di bawah penghasilan " + fmtIDR(income) + ". Sisa " + fmtIDR(income - g.needs - g.wants - saving) + " bisa masuk ke target berikutnya.";
    } else {
      v.textContent = "Kesimpulan: pengeluaran bulan ini melewati penghasilan. Potong dari keinginan dulu — itu amplop yang paling aman dipangkas.";
    }
  }

  function calcSavings() {
    var target = Math.round(Number(el("sv-target").value) || 0);
    var have = Math.round(Number(el("sv-have").value) || 0);
    var monthly = Math.round(Number(el("sv-monthly").value) || 0);
    var out = el("sv-result");
    if (target <= 0 || monthly <= 0) { out.textContent = "Isi target dan tabungan bulanan dengan angka di atas Rp0."; return; }
    if (have >= target) {
      out.innerHTML = "<strong>Target sudah tercapai.</strong> Kamu punya " + fmtIDR(have) + " dari target " + fmtIDR(target) + " — lebih " + fmtIDR(have - target) + ".";
      return;
    }
    var need = target - have;
    var months = Math.ceil(need / monthly);
    var finish = new Date(2026, 10 + months, 27); // dari November 2026
    var monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    out.innerHTML = "<strong>Kekurangan " + fmtIDR(need) + ".</strong> Dengan " + fmtIDR(monthly) + "/bulan, target tercapai dalam <strong>" + months + " bulan</strong> — sekitar <strong>" + monthNames[finish.getMonth()] + " " + finish.getFullYear() + "</strong>. " +
      "Menabung " + fmtIDR(Math.ceil(need / 12)) + "/bulan menyelesaikannya dalam 12 bulan.";
  }

  function calcCashVsCredit() {
    var price = Math.round(Number(el("cc-price").value) || 0);
    var save = Math.round(Number(el("cc-save").value) || 0);
    var out = el("cc-result");
    if (price <= 0 || save <= 0) { out.textContent = "Isi harga barang dan tabungan bulanan dengan angka di atas Rp0."; return; }
    var months = Math.ceil(price / save);
    var monthlyInst = Math.round(price * 1.15 / 12); // cicilan 12× dengan bunga total 15%
    var totalInst = monthlyInst * 12;
    out.innerHTML = "<strong>Menabung dulu:</strong> " + fmtIDR(save) + "/bulan → barang dibeli tunai dalam <strong>" + months + " bulan</strong>, tanpa bunga. " +
      "<strong>Cicilan 12×:</strong> " + fmtIDR(monthlyInst) + "/bulan, total " + fmtIDR(totalInst) + " — lebih mahal <strong>" + fmtIDR(totalInst - price) + "</strong>. " +
      "Keluarga Wijaya memilih menabung: laptop anak Rp4.200.000 dibeli tunai setelah 6 bulan menabung Rp700.000/bulan.";
  }

  function init() {
    el("pl-income").addEventListener("input", renderSplit);
    el("sv-calc").addEventListener("click", calcSavings);
    el("cc-calc").addEventListener("click", calcCashVsCredit);
    renderSplit();
    calcSavings();
    calcCashVsCredit();
  }

  return { init: init, renderSplit: renderSplit, split: split, calcSavings: calcSavings, calcCashVsCredit: calcCashVsCredit };
})();
