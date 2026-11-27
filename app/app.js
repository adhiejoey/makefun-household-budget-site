// app.js — one job: wire the site together. Hash routing for the five
// pages, the dashboard render (summary cards, donut, envelope bars,
// weekly chart, due bills), and the bill list on the Tips page.

var LumbungApp = (function () {
  var PAGES = ["dashboard", "tracker", "planner", "goals", "tips"];

  function el(id) { return document.getElementById(id); }

  function currentPage() {
    var h = (window.location.hash || "#/dashboard").replace("#/", "");
    return PAGES.indexOf(h) >= 0 ? h : "dashboard";
  }

  function show(page) {
    PAGES.forEach(function (p) {
      var sec = el("page-" + p);
      if (sec) sec.hidden = p !== page;
    });
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (page === "dashboard") renderDashboard();
    if (page === "tracker" && window.LumbungTracker) LumbungTracker.renderTable();
    if (page === "planner" && window.LumbungPlanner) LumbungPlanner.renderSplit();
    if (page === "goals" && window.LumbungGoals) {
      LumbungGoals.renderEnvelopes();
      LumbungGoals.renderGoals();
      LumbungGoals.renderChallenge();
    }
    window.scrollTo(0, 0);
  }

  function renderSummaryCards() {
    var t = LumbungStore.totals();
    var saving = LUMBUNG_DATA.household.monthlySaving;
    var cards = [
      { label: "Pemasukan November", value: fmtIDR(t.income), note: "Gaji + freelance" },
      { label: "Pengeluaran", value: fmtIDR(t.out), note: pct(t.out, t.income) + "% dari pemasukan" },
      { label: "Sisa bulan ini", value: fmtIDR(t.left), note: "Sebelum tabungan" },
      { label: "Tabungan bulan ini", value: fmtIDR(saving), note: pct(saving, t.income) + "% · target 20% tercapai" }
    ];
    el("summary-cards").innerHTML = cards.map(function (c) {
      return '<article class="stat"><p class="stat-label">' + c.label + '</p><p class="stat-value">' + c.value + '</p><p class="stat-note">' + c.note + '</p></article>';
    }).join("");
  }

  function renderDonut() {
    var byCat = LumbungStore.byCategory();
    var slices = LUMBUNG_DATA.categories
      .filter(function (c) { return c.group !== "income"; })
      .map(function (c) { return { id: c.id, label: c.label, color: c.color, value: byCat[c.id] || 0 }; });
    var legend = el("donut-legend");
    var picked = null;
    LumbungChart.drawDonut(el("donut"), slices, function (slice) {
      picked = slice;
      legend.querySelectorAll("li").forEach(function (li) {
        li.classList.toggle("picked", li.getAttribute("data-cat") === slice.id);
      });
    });
    legend.innerHTML = slices.map(function (s) {
      return '<li data-cat="' + s.id + '"><span class="dot" style="background:' + s.color + '"></span>' +
        s.label + ' — <strong>' + fmtIDR(s.value) + '</strong> (' + pct(s.value, LumbungStore.totals().out) + '%)</li>';
    }).join("");
    void picked;
  }

  function renderEnvelopes() {
    var byCat = LumbungStore.byCategory();
    el("envelope-list").innerHTML = LUMBUNG_DATA.envelopes.map(function (env) {
      var c = LumbungStore.catById(env.cat);
      var spent = byCat[env.cat] || 0;
      var p = clamp(Math.round((spent / env.budget) * 100), 0, 100);
      var left = env.budget - spent;
      return '<div class="env-row"><span class="env-name"><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</span>' +
        '<div class="progress"><div class="progress-fill" style="width:' + p + '%;background:' + c.color + '"></div></div>' +
        '<span class="env-num">' + fmtShort(spent) + ' / ' + fmtShort(env.budget) + ' · ' + (left < 0 ? "jebol " + fmtShort(-left) : "sisa " + fmtShort(left)) + '</span></div>';
    }).join("");
  }

  function renderDueSoon() {
    var s = LumbungStore.load();
    var unpaid = s.bills.filter(function (b) { return !b.paid; });
    var paidCount = s.bills.length - unpaid.length;
    el("due-soon").innerHTML =
      '<p class="muted">' + paidCount + ' dari ' + s.bills.length + ' tagihan bulan ini sudah dibayar.</p>' +
      (unpaid.length ? unpaid.map(function (b) {
        return '<p class="due-row"><strong>' + b.name + '</strong><span>' + fmtIDR(b.amount) + ' · jatuh tempo ' + fmtDate(b.due) + '</span></p>';
      }).join("") : '<p class="verdict">Semua tagihan bulan ini lunas.</p>');
  }

  function renderWeekNote() {
    var t = LumbungStore.totals();
    el("week-note").textContent = "Total 4 minggu: " + fmtIDR(t.out) + ". Rata-rata " + fmtIDR(Math.round(t.out / 4)) + " per minggu.";
  }

  function renderBills() {
    var s = LumbungStore.load();
    var total = 0;
    s.bills.forEach(function (b) { total += b.amount; });
    el("bill-list").innerHTML = s.bills.map(function (b) {
      return '<li><label><input type="checkbox" data-bill="' + b.id + '"' + (b.paid ? " checked" : "") + '> ' +
        '<strong>' + b.name + '</strong> — ' + fmtIDR(b.amount) + ' · ' + fmtDate(b.due) +
        (b.paid ? ' <span class="under">lunas</span>' : ' <span class="over">belum dibayar</span>') + '</label></li>';
    }).join("") + '<li class="bill-total">Total tagihan tetap bulan ini: <strong>' + fmtIDR(total) + '</strong></li>';
    el("bill-list").querySelectorAll("[data-bill]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        LumbungStore.toggleBill(cb.getAttribute("data-bill"));
        renderBills();
        renderDueSoon();
      });
    });
  }

  function renderDashboard() {
    renderSummaryCards();
    renderDonut();
    renderEnvelopes();
    LumbungChart.drawWeekBars(el("weekbars"), LUMBUNG_DATA.weeks);
    renderWeekNote();
    renderDueSoon();
    if (window.LumbungGoals) LumbungGoals.renderChallenge();
  }

  function init() {
    window.addEventListener("hashchange", function () { show(currentPage()); });
    LumbungTracker.init();
    LumbungPlanner.init();
    LumbungGoals.init();
    renderBills();
    show(currentPage());
  }

  return { init: init, renderDashboard: renderDashboard, show: show };
})();

document.addEventListener("DOMContentLoaded", function () { LumbungApp.init(); });
