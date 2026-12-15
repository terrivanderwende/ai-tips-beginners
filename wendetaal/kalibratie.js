/* kalibratie.js — kalibratie en correctie: laat tekst netjes binnen een vorm passen.
   Zelf geschreven voor Terri Van der Wende, 15 december 2026. Geen code of lettertype van anderen.
   Copyright (c) 2026 Terri Van der Wende. Werkt alleen in de browser, bewaart niets en stuurt niets.
   Gebruik: Kalibratie.tekenInVorm(ctx, "Hallo", {vorm:"hart", x:300, y:200, grootte:150, kleur:"#fff"})
            Kalibratie.pasInVak(element) voor gewone tekst in een knop of vak. */
(function (root) {
  "use strict";
  var MIN_PX = 12;          // kleinste leesbare letter
  var REGEL = 1.2;          // regelafstand

  function bezier(p0, p1, p2, p3, n, uit) {
    for (var i = 1; i <= n; i++) {
      var t = i / n, u = 1 - t;
      uit.push([u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
                u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]);
    }
  }
  /* Omtrek van de vorm rond (0,0). r = grootte / 2. Precies dezelfde vormen als de leer-app tekent. */
  function omtrek(vorm, r) {
    var p = [], i, h, s;
    if (vorm === "hart") {
      p.push([0, r * 0.9]);
      bezier([0, r*0.9], [r*1.2, r*0.2], [r*0.9, -r*0.9], [0, -r*0.3], 60, p);
      bezier([0, -r*0.3], [-r*0.9, -r*0.9], [-r*1.2, r*0.2], [0, r*0.9], 60, p);
    } else if (vorm === "cirkel") {
      for (i = 0; i < 120; i++) { h = i / 120 * Math.PI * 2; p.push([Math.cos(h) * r, Math.sin(h) * r]); }
    } else if (vorm === "vierkant") {
      p = [[-r, -r], [r, -r], [r, r], [-r, r]];
    } else if (vorm === "ster") {
      for (i = 0; i < 10; i++) { h = -Math.PI / 2 + i * Math.PI / 5; s = i % 2 ? r * 0.45 : r; p.push([Math.cos(h) * s, Math.sin(h) * s]); }
    } else return null;
    return p;
  }
  function binnen(p, x, y) {
    var ok = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ok = !ok;
    }
    return ok;
  }
  function vakBinnen(p, x0, y0, x1, y1) {
    var n = 8, i;
    for (i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (!binnen(p, x, y0) || !binnen(p, x, y1) || !binnen(p, x0, y) || !binnen(p, x1, y)) return false;
    }
    return binnen(p, (x0 + x1) / 2, (y0 + y1) / 2);
  }
  /* Optisch midden: bij een hart iets boven het meetkundige midden. Geeft verschuiving t.o.v. (x, y) van de vorm. */
  function optischMidden(vorm, p) {
    var ys = p.map(function (q) { return q[1]; }), top = Math.min.apply(null, ys), bot = Math.max.apply(null, ys);
    var mid = (top + bot) / 2;
    if (vorm === "hart") mid -= (bot - top) * 0.08;
    return mid;
  }
  function meet(ctx, tekst, px, familie) {
    ctx.font = "bold " + px + "px " + familie;
    var m = ctx.measureText(tekst);
    var asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    if (!(asc > 0)) asc = px * 0.75;
    if (!(desc >= 0)) desc = px * 0.25;
    var links = m.actualBoundingBoxLeft || 0, rechts = m.actualBoundingBoxRight || m.width;
    return { breedte: Math.max(m.width, links + rechts), boven: asc, onder: desc, hoogte: asc + desc };
  }
  function splits(tekst, n) {
    var w = String(tekst).trim().split(/\s+/);
    if (w.length === 1) return [w[0]];
    n = Math.min(n, w.length);
    if (n <= 1) return [w.join(" ")];
    var best = null;
    function zoek(start, over, huidig) {
      if (over === 1) { var r = huidig.concat([w.slice(start).join(" ")]); var m = Math.max.apply(null, r.map(function (x) { return x.length; })); if (!best || m < best.m) best = { m: m, r: r }; return; }
      for (var i = start + 1; i <= w.length - over + 1; i++) zoek(i, over - 1, huidig.concat([w.slice(start, i).join(" ")]));
    }
    zoek(0, n, []);
    return best.r;
  }
  /* Rekent uit hoe de tekst past. Geeft regels, lettergrootte, plek en of het past. Tekent niets. */
  function kalibreer(ctx, tekst, opt) {
    opt = opt || {};
    var vorm = opt.vorm || "hart", grootte = opt.grootte || 100, r = grootte / 2;
    var p = omtrek(vorm, r);
    if (!p) return null;
    var familie = opt.lettertype || "system-ui, sans-serif";
    var start = opt.startPx || Math.max(MIN_PX, Math.round(grootte * 0.3));
    var cy = optischMidden(vorm, p);
    var marge = Math.max(2, r * 0.06);
    ctx.save();
    var beste = null;
    for (var n = 1; n <= 4 && !beste; n++) {
      var regels = splits(tekst, n);
      if (n > 1 && regels.length < n) continue;
      for (var px = start; px >= MIN_PX; px -= 1) {
        var breed = 0, boven = 0, onder = 0;
        var lw = [];
        regels.forEach(function (t) { var m = meet(ctx, t, px, familie); lw.push(m.breedte); breed = Math.max(breed, m.breedte); boven = Math.max(boven, m.boven); onder = Math.max(onder, m.onder); });
        var stap = px * REGEL;
        var h = (regels.length - 1) * stap + boven + onder;
        var y0 = cy - h / 2;                      // bovenkant van het tekstvak
        var ok = true;
        for (var k = 0; k < regels.length && ok; k++) {
          var mk = meet(ctx, regels[k], px, familie);
          var rt = y0 + k * stap, rb = rt + boven + onder;
          if (!vakBinnen(p, -mk.breedte / 2 - marge, rt - marge, mk.breedte / 2 + marge, rb + marge)) ok = false;
        }
        if (ok) { beste = { regels: regels, lijnbreedte: lw, px: px, breedte: breed, boven: boven, onder: onder, stap: stap, y0: y0, cy: cy, past: true }; break; }
      }
    }
    if (!beste) {
      var rg = splits(tekst, 4), b2 = 0, bo = 0, on = 0;
      var lw2 = [];
      rg.forEach(function (t) { var m = meet(ctx, t, MIN_PX, familie); lw2.push(m.breedte); b2 = Math.max(b2, m.breedte); bo = Math.max(bo, m.boven); on = Math.max(on, m.onder); });
      var st = MIN_PX * REGEL, hh = (rg.length - 1) * st + bo + on;
      beste = { regels: rg, lijnbreedte: lw2, px: MIN_PX, breedte: b2, boven: bo, onder: on, stap: st, y0: cy - hh / 2, cy: cy, past: false };
    }
    ctx.restore();
    beste.vorm = vorm; beste.familie = familie;
    return beste;
  }
  /* Zelfcontrole: blijft het tekstvak binnen de vorm? */
  function controleer(plan, grootte) {
    var p = omtrek(plan.vorm, grootte / 2), marge = 0;
    for (var k = 0; k < plan.regels.length; k++) {
      var rt = plan.y0 + k * plan.stap, rb = rt + plan.boven + plan.onder;
      var wb = (plan.lijnbreedte && plan.lijnbreedte[k]) || plan.breedte;
      if (!vakBinnen(p, -wb / 2 - marge, rt, wb / 2 + marge, rb)) return false;
    }
    return true;
  }
  /* Tekent de tekst passend in de vorm. ctx staat in logische pixels (bijv. 600 x 400). */
  function tekenInVorm(ctx, tekst, opt) {
    opt = opt || {};
    var plan = kalibreer(ctx, tekst, opt);
    if (!plan) return null;
    var dpr = opt.dpr || root.devicePixelRatio || 1;
    var schaal = 1;
    if (ctx.getTransform) { var t = ctx.getTransform(); schaal = Math.abs(t.a) || 1; }
    var px = Math.round(plan.px * schaal * dpr) / (schaal * dpr);   // scherp op hele beeldpunten
    if (px < MIN_PX && plan.px >= MIN_PX) px = plan.px;
    ctx.save();
    ctx.font = "bold " + px + "px " + plan.familie;
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    if (opt.kleur) ctx.fillStyle = opt.kleur;
    for (var k = 0; k < plan.regels.length; k++) {
      var basis = plan.y0 + k * plan.stap + plan.boven;
      ctx.fillText(plan.regels[k], opt.x || 0, (opt.y || 0) + basis);
    }
    ctx.restore();
    plan.binnen = controleer(plan, opt.grootte || 100);
    plan.pxGetekend = px;
    return plan;
  }
  /* Gewone tekst in een knop of vak: maakt de letter kleiner (tot minimaal 12px) als de tekst niet past. */
  function pasInVak(el, opt) {
    opt = opt || {};
    var min = opt.minPx || MIN_PX, cs = root.getComputedStyle(el);
    var px = parseFloat(el.dataset.kalibStart || cs.fontSize);
    el.dataset.kalibStart = px;
    el.style.fontSize = px + "px";
    var n = 0;
    while ((el.scrollWidth > el.clientWidth + 1) && px > min && n < 40) { px -= 0.5; el.style.fontSize = px + "px"; n++; }
    return { px: px, past: el.scrollWidth <= el.clientWidth + 1 };
  }

  root.Kalibratie = { kalibreer: kalibreer, tekenInVorm: tekenInVorm, controleer: controleer, omtrek: omtrek, pasInVak: pasInVak, MIN_PX: MIN_PX };
})(typeof window !== "undefined" ? window : globalThis);
