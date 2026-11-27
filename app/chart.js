// chart.js — one job: draw the two canvas charts (donut + weekly bars)
// with plain Canvas 2D. No library, no network, no images.

var LumbungChart = (function () {
  function setup(canvas) {
    if (!canvas) return null;
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.width, h = canvas.height;
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function drawDonut(canvas, slices, onPick) {
    var s = setup(canvas);
    if (!s) return;
    var ctx = s.ctx, total = 0;
    slices.forEach(function (x) { total += x.value; });
    var cx = 150, cy = 150, r = 105, inner = 62;
    ctx.clearRect(0, 0, s.w, s.h);
    if (!total) {
      ctx.fillStyle = "#718096"; ctx.font = "14px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.fillText("Belum ada pengeluaran", cx, cy);
      return;
    }
    var start = -Math.PI / 2;
    slices.forEach(function (x) {
      var a = (x.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + a);
      ctx.closePath();
      ctx.fillStyle = x.color;
      ctx.fill();
      start += a;
    });
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#1a202c"; ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(fmtShort(total), cx, cy - 4);
    ctx.fillStyle = "#718096"; ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("total keluar", cx, cy + 18);
    // Side labels with real figures.
    ctx.textAlign = "left";
    var y = 28;
    slices.forEach(function (x) {
      if (!x.value) return;
      ctx.fillStyle = x.color;
      ctx.fillRect(290, y - 10, 12, 12);
      ctx.fillStyle = "#1a202c"; ctx.font = "13px system-ui, sans-serif";
      ctx.fillText(x.label + "  " + pct(x.value, total) + "%", 308, y);
      ctx.fillStyle = "#718096";
      ctx.fillText(fmtIDR(x.value), 308, y + 15);
      y += 36;
    });
    if (onPick) {
      canvas.onclick = function (ev) {
        var rect = canvas.getBoundingClientRect();
        var mx = (ev.clientX - rect.left) * (canvas.width / rect.width);
        var my = (ev.clientY - rect.top) * (canvas.height / rect.height);
        var dx = mx - cx, dy = my - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < inner || dist > r) return;
        var ang = Math.atan2(dy, dx) + Math.PI / 2;
        if (ang < 0) ang += Math.PI * 2;
        var acc = 0, picked = null;
        slices.forEach(function (x) {
          var a = (x.value / total) * Math.PI * 2;
          if (!picked && ang >= acc && ang < acc + a) picked = x;
          acc += a;
        });
        if (picked) onPick(picked);
      };
    }
  }

  function drawWeekBars(canvas, weeks) {
    var s = setup(canvas);
    if (!s) return;
    var ctx = s.ctx;
    ctx.clearRect(0, 0, s.w, s.h);
    var max = 0;
    weeks.forEach(function (w) { max = Math.max(max, w.amount); });
    if (!max) return;
    var base = s.h - 42, barW = 72, gap = (s.w - barW * weeks.length) / (weeks.length + 1);
    var colors = ["#2e7d4f", "#2b6cb0", "#b7791f", "#c53030"];
    weeks.forEach(function (w, i) {
      var h = Math.round(((base - 40) * w.amount) / max);
      var x = gap + i * (barW + gap);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x, base - h, barW, h);
      ctx.fillStyle = "#1a202c"; ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(fmtShort(w.amount), x + barW / 2, base - h - 8);
      ctx.fillStyle = "#4a5568"; ctx.font = "12px system-ui, sans-serif";
      var lines = w.label.split("\n");
      ctx.fillText(lines[0], x + barW / 2, base + 16);
      ctx.fillText(lines[1], x + barW / 2, base + 32);
    });
  }

  return { drawDonut: drawDonut, drawWeekBars: drawWeekBars };
})();
