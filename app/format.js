// format.js — one job: turn numbers into readable Indonesian rupiah text
// and back again. No other module formats money.

function fmtIDR(n) {
  var v = Math.round(Number(n) || 0);
  var neg = v < 0 ? "-" : "";
  var s = String(Math.abs(v));
  var out = "";
  while (s.length > 3) { out = "." + s.slice(-3) + out; s = s.slice(0, -3); }
  return neg + "Rp" + s + out;
}

function fmtShort(n) {
  var v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return "Rp" + (v / 1000000).toFixed(1).replace(".", ",").replace(",0", "") + " jt";
  if (Math.abs(v) >= 1000) return "Rp" + Math.round(v / 1000) + " rb";
  return fmtIDR(v);
}

function fmtDate(iso) {
  var parts = String(iso).split("-");
  if (parts.length !== 3) return String(iso);
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, Number(n) || 0));
}
