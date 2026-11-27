// store.js — one job: hold the household state, persist it in this browser
// only (localStorage, guarded), and answer every totals question the other
// modules ask. Nothing here touches the network.

var LumbungStore = (function () {
  var KEY = "lumbung-keluarga-v1";
  var state = null;

  function freshState() {
    return {
      transactions: JSON.parse(JSON.stringify(LUMBUNG_DATA.transactions)),
      goals: JSON.parse(JSON.stringify(LUMBUNG_DATA.goals)),
      bills: JSON.parse(JSON.stringify(LUMBUNG_DATA.bills)),
      challengeDone: LUMBUNG_DATA.challengeTasks
        .filter(function (t) { return t.day <= LUMBUNG_DATA.challenge.day; })
        .map(function (t) { return t.day; }),
      nextId: 100
    };
  }

  function load() {
    if (state) return state;
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions) && parsed.transactions.length) {
          state = parsed;
          return state;
        }
      }
    } catch (e) { /* storage unavailable: keep working in memory */ }
    state = freshState();
    return state;
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function reset() {
    state = freshState();
    save();
    return state;
  }

  function catById(id) {
    for (var i = 0; i < LUMBUNG_DATA.categories.length; i++) {
      if (LUMBUNG_DATA.categories[i].id === id) return LUMBUNG_DATA.categories[i];
    }
    return { id: id, label: id, color: "#718096", group: "wants" };
  }

  function totals() {
    var s = load();
    var income = 0, out = 0;
    s.transactions.forEach(function (t) {
      if (t.kind === "in") income += t.amount; else out += t.amount;
    });
    return { income: income, out: out, left: income - out };
  }

  function byCategory() {
    var s = load();
    var map = {};
    LUMBUNG_DATA.categories.forEach(function (c) { map[c.id] = 0; });
    s.transactions.forEach(function (t) {
      if (t.kind === "out" && map[t.cat] !== undefined) map[t.cat] += t.amount;
    });
    return map;
  }

  function byGroup() {
    var byCat = byCategory();
    var g = { needs: 0, wants: 0 };
    LUMBUNG_DATA.categories.forEach(function (c) {
      if (c.group === "needs") g.needs += byCat[c.id] || 0;
      if (c.group === "wants") g.wants += byCat[c.id] || 0;
    });
    return g;
  }

  function addTx(tx) {
    var s = load();
    tx.id = s.nextId++;
    s.transactions.push(tx);
    save();
    return tx;
  }

  function updateTx(id, tx) {
    var s = load();
    for (var i = 0; i < s.transactions.length; i++) {
      if (s.transactions[i].id === id) {
        s.transactions[i] = { id: id, date: tx.date, note: tx.note, kind: tx.kind, cat: tx.cat, amount: tx.amount };
        save();
        return true;
      }
    }
    return false;
  }

  function deleteTx(id) {
    var s = load();
    var before = s.transactions.length;
    s.transactions = s.transactions.filter(function (t) { return t.id !== id; });
    if (s.transactions.length !== before) { save(); return true; }
    return false;
  }

  function toggleBill(id) {
    var s = load();
    for (var i = 0; i < s.bills.length; i++) {
      if (s.bills[i].id === id) { s.bills[i].paid = !s.bills[i].paid; save(); return s.bills[i].paid; }
    }
    return false;
  }

  function addToGoal(id, amount) {
    var s = load();
    for (var i = 0; i < s.goals.length; i++) {
      if (s.goals[i].id === id) {
        s.goals[i].saved = Math.min(s.goals[i].target, s.goals[i].saved + amount);
        save();
        return s.goals[i].saved;
      }
    }
    return 0;
  }

  function toggleChallengeDay(day) {
    var s = load();
    var idx = s.challengeDone.indexOf(day);
    if (idx >= 0) s.challengeDone.splice(idx, 1); else s.challengeDone.push(day);
    save();
    return s.challengeDone.slice();
  }

  return {
    load: load, save: save, reset: reset, catById: catById,
    totals: totals, byCategory: byCategory, byGroup: byGroup,
    addTx: addTx, updateTx: updateTx, deleteTx: deleteTx,
    toggleBill: toggleBill, addToGoal: addToGoal,
    toggleChallengeDay: toggleChallengeDay
  };
})();
