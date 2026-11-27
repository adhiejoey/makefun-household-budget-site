// goals.js — one job: the Target & Amplop page. Renders the envelope
// cards (budget vs live spending), the savings goals (add money works),
// and the 30-day challenge checklist (checking works and persists).

var LumbungGoals = (function () {
  function el(id) { return document.getElementById(id); }

  function renderEnvelopes() {
    var byCat = LumbungStore.byCategory();
    el("envelope-grid").innerHTML = LUMBUNG_DATA.envelopes.map(function (env) {
      var c = LumbungStore.catById(env.cat);
      var spent = byCat[env.cat] || 0;
      var left = env.budget - spent;
      var p = clamp(Math.round((spent / env.budget) * 100), 0, 100);
      var status = left < 0
        ? '<span class="over">Jebol ' + fmtIDR(-left) + '</span>'
        : '<span class="under">Sisa ' + fmtIDR(left) + '</span>';
      return '<article class="card envelope"><h3><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</h3>' +
        '<p class="env-amount">' + fmtIDR(spent) + ' <span class="muted">dari ' + fmtIDR(env.budget) + '</span></p>' +
        '<div class="progress"><div class="progress-fill" style="width:' + p + '%;background:' + c.color + '"></div></div>' +
        '<p class="env-status">' + p + '% terpakai · ' + status + '</p></article>';
    }).join("");
  }

  function renderGoals() {
    var s = LumbungStore.load();
    el("goal-grid").innerHTML = s.goals.map(function (g) {
      var p = pct(g.saved, g.target);
      return '<article class="card goal"><h3>' + g.name + '</h3>' +
        '<p class="env-amount">' + fmtIDR(g.saved) + ' <span class="muted">dari ' + fmtIDR(g.target) + '</span></p>' +
        '<div class="progress"><div class="progress-fill" style="width:' + p + '%"></div></div>' +
        '<p class="muted small">' + p + '% · kurang ' + fmtIDR(g.target - g.saved) + ' · ' + g.note + '</p>' +
        '<p class="form-actions"><input type="number" min="10000" step="10000" value="100000" data-goal-amount="' + g.id + '" aria-label="Jumlah untuk ' + g.name + '"> ' +
        '<button class="btn btn-small btn-primary" type="button" data-goal-add="' + g.id + '">+ Tambah dana</button></p></article>';
    }).join("");
    el("goal-grid").querySelectorAll("[data-goal-add]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-goal-add");
        var input = el("goal-grid").querySelector('[data-goal-amount="' + id + '"]');
        var amount = Math.round(Number(input.value) || 0);
        if (amount < 1000) { alert("Masukkan jumlah minimal Rp1.000."); return; }
        var saved = LumbungStore.addToGoal(id, amount);
        renderGoals();
        if (window.LumbungApp) window.LumbungApp.renderDashboard();
        var g = LUMBUNG_DATA.goals.filter(function (x) { return x.id === id; })[0];
        alert(fmtIDR(amount) + " ditambahkan ke " + g.name + ". Total kini " + fmtIDR(saved) + ".");
      });
    });
  }

  function renderChallenge() {
    var s = LumbungStore.load();
    var done = s.challengeDone;
    var saved = 0;
    LUMBUNG_DATA.challengeTasks.forEach(function (t) {
      if (done.indexOf(t.day) >= 0) saved += t.saving || 0;
    });
    // Keep the example's stated cumulative figure honest: recompute from the
    // checked tasks; the first 12 sum to Rp486.000.
    el("challenge-list").innerHTML = LUMBUNG_DATA.challengeTasks.map(function (t) {
      var checked = done.indexOf(t.day) >= 0;
      var saveTxt = t.saving ? " · hemat " + fmtIDR(t.saving) : "";
      return '<li><label><input type="checkbox" data-day="' + t.day + '"' + (checked ? " checked" : "") + '> ' +
        '<strong>Hari ' + t.day + ':</strong> ' + t.text + saveTxt + '</label></li>';
    }).join("");
    el("challenge-list").querySelectorAll("[data-day]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        LumbungStore.toggleChallengeDay(Number(cb.getAttribute("data-day")));
        renderChallenge();
        if (window.LumbungApp) window.LumbungApp.renderDashboard();
      });
    });
    var bar = el("challenge-bar");
    if (bar) bar.style.width = Math.round((done.length / 30) * 100) + "%";
    var dayEl = el("challenge-day");
    if (dayEl) dayEl.textContent = "Hari ke-" + (done.length + 1 > 30 ? 30 : done.length + 1);
    var note = el("challenge-note");
    if (note) note.textContent = done.length + " dari 30 misi harian selesai · hemat kumulatif " + fmtIDR(saved);
  }

  function init() {
    renderEnvelopes();
    renderGoals();
    renderChallenge();
  }

  return { init: init, renderEnvelopes: renderEnvelopes, renderGoals: renderGoals, renderChallenge: renderChallenge };
})();
