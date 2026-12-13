/* Instellingen voor de website. Copyright (c) 13 december 2026 Terri Van der Wende */
window.STUDIO_CFG = {
  naam: "site",
  knopKlasse: "hulpknop",
  kleuren: [["babyblauw", "Babyblauw", "#90D8FC"], ["wit", "Helder Wit", "#ffffff"], ["donkerblauw", "Donkerblauw", "#A9BCF7"], ["zand", "Warm Zand", "#F2C46D"], ["groen", "Zacht Groen", "#8FE0B0"], ["grijs", "Zacht Grijs", "#C6D0DE"]],
  kleur: function (id) { if (window.TipsSite) window.TipsSite.kleur(id); },
  huidigeKleur: function () { return document.body.getAttribute("data-kleur") || "babyblauw"; },
  prikKnop: "#knopPrikkel",
  tempo: {
    lijst: [["rustig", "Rustig"], ["gewoon", "Gewoon"], ["snel", "Snel"], ["meteen", "Alles meteen"]],
    standaard: "rustig",
    huidig: function () { var s = document.getElementById("tempo"); return s ? s.value : "rustig"; },
    zet: function (v) { var s = document.getElementById("tempo"); if (s) { s.value = v; s.dispatchEvent(new Event("change")); } }
  },
  plaats: function (knop, teller, welkom, groet) {
    var nav = document.querySelector("nav.knoppen");
    nav.insertBefore(knop, nav.firstChild);
    nav.appendChild(teller); nav.appendChild(groet);
    if (welkom) nav.parentNode.insertBefore(welkom, nav);
  },
  voorKlik: function (t) {
    var tb = 0; try { tb = (JSON.parse(localStorage.getItem("tipsVoorkeuren") || "{}").terugblik) | 0; } catch (e) {}
    var b = t.closest ? t.closest("#kaartInhoud button") : null;
    return { tb: tb, keuze: !!(t.closest && t.closest("#kaartInhoud .keuze")) && document.getElementById("kaartTitel").textContent === "Terugblik", tip: !!(b && /Nog een tip/.test(b.textContent)), ja: !!(b && b.textContent === "Ja, wissen") };
  },
  direct: function (t, v) {
    var b = t.closest("#taalKnop, #verbKnop");
    if (b) { var z = document.getElementById(b.id === "taalKnop" ? "taalZin" : "verbTekst"); return z && z.value.trim() ? b.closest(".proefblok") : null; }
    if (t.closest("#knopTip") || (v && v.tip)) return document.querySelector("#kaartScherm .kaart");
    var k = t.closest(".zin .kopieer"); if (k) return k.closest(".zin");
    return null;
  },
  later: function (t, v) {
    if (!v || !v.keuze) return null;
    var tb = 0; try { tb = (JSON.parse(localStorage.getItem("tipsVoorkeuren") || "{}").terugblik) | 0; } catch (e) {}
    return tb > v.tb ? document.querySelector("#kaartScherm .kaart") : null;
  },
  wis: function (t, v) { return !!(v && v.ja); }
};
/* Blauw 467 Studio: thema's, startscherm "Kies jouw uiterlijk", lichtdeeltjes en blije beloning.
   Copyright (c) 13 december 2026 Terri Van der Wende. Alles blijft op je eigen toestel, 0 persoonsgegevens. */
(function () {
  "use strict";
  var C = window.STUDIO_CFG;
  if (!C) return;
  var SLEUTEL = "blauw467.uiterlijk." + C.naam;
  var THEMAS = [
    ["standaard", "Terri's standaard (Stoer & Blij Babyblauw)", "Nachtblauw met babyblauw licht en een warme blos.", "linear-gradient(135deg,#060D1A,#0F2444 55%,#90D8FC 140%)"],
    ["blos", "Warme Blos", "Hartverwarmend: diep paars-blauw met een zachte perzik-roze gloed.", "linear-gradient(135deg,#140A18,#331735 55%,#FFB4A2 140%)"],
    ["dag", "Rustig Daglicht", "Licht en fris, met zachte glaskaarten.", "linear-gradient(135deg,#F7FBFE,#D8ECF9 60%,#90D8FC 140%)"],
    ["nacht", "Diep Nacht", "Bijna zwart met heldere lichtjes. Sterk contrast.", "linear-gradient(135deg,#010308,#081428 60%,#8FA8F2 160%)"],
    ["natuur", "Zacht Natuur", "Diep bosgroen met een zonnige gloed.", "linear-gradient(135deg,#04120E,#0E3127 55%,#FFD682 150%)"]
  ];
  var STERREN = [["ram","Ram","Eerst doen, dan denken. En het werkt vaak nog ook.","M5 9c0-3 3-4 5-2l2 3 2-3c2-2 5-1 5 2|M12 10v10","linear-gradient(135deg,#1A0806,#4A1A10 55%,rgb(255,120,90) 150%)"],["stier","Stier","Rustig aan, maar wel met iets lekkers erbij.","M6 4c0 4 3 6 6 6s6-2 6-6|M7 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0","linear-gradient(135deg,#0D140A,#2B3A1E 55%,rgb(255,170,170) 150%)"],["tweelingen","Tweelingen","Twee ideeën tegelijk? Dat is pas een begin.","M6 4h12M6 20h12|M9 4v16M15 4v16","linear-gradient(135deg,#0A1418,#1D3A40 55%,rgb(255,230,120) 150%)"],["kreeft","Kreeft","Een warme deken, thee en je eigen plekje. Perfect.","M4 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0|M14 14a3 3 0 1 0 6 0a3 3 0 1 0-6 0|M7 7c3-3 9-3 12 1|M17 17c-3 3-9 3-12-1","linear-gradient(135deg,#0B1020,#232E50 55%,rgb(230,220,255) 150%)"],["leeuw","Leeuw","Even stralen mag. Jij doet het gewoon goed.","M5 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0|M11 16V9a4 4 0 1 1 8 0c0 4-3 6-3 9a2 2 0 0 0 3 1","linear-gradient(135deg,#160C02,#40260A 55%,rgb(255,170,80) 150%)"],["maagd","Maagd","Alles netjes op een rij. Ook deze zin.","M4 6v12|M4 8c0-2 4-2 4 0v10|M8 8c0-2 4-2 4 0v10|M12 8c0-2 4-2 4 0v7c0 3 2 4 4 3|M16 14c2-1 4 0 4 2","linear-gradient(135deg,#0C1410,#24362A 55%,rgb(230,215,170) 150%)"],["weegschaal","Weegschaal","Nog even twijfelen tussen twee fijne keuzes. Heerlijk.","M4 19h16|M4 15h5a3 3 0 1 1 6 0h5","linear-gradient(135deg,#140C1C,#331E42 55%,rgb(255,170,210) 150%)"],["schorpioen","Schorpioen","Stil van buiten, een vulkaan van binnen.","M4 6v12|M4 8c0-2 4-2 4 0v10|M8 8c0-2 4-2 4 0v10|M12 8c0-2 4-2 4 0v9c0 2 2 2 4 2|M18 17l2 2-2 2","linear-gradient(135deg,#120208,#360A1E 55%,rgb(255,90,130) 150%)"],["boogschutter","Boogschutter","Altijd op weg naar het volgende avontuur. Pak je jas!","M5 19L19 5|M12 5h7v7|M8 12l4 4","linear-gradient(135deg,#0E0820,#2C1C52 55%,rgb(255,150,170) 150%)"],["steenbok","Steenbok","Stap voor stap naar de top. Met een plan, natuurlijk.","M4 6l3 10 3-10v8a3 3 0 0 0 6 0a3 3 0 1 1 3 3c-2 0-3 2-5 3","linear-gradient(135deg,#0A0D10,#222B36 55%,rgb(210,200,190) 150%)"],["waterman","Waterman","Net even anders dan de rest. En daar ben je trots op.","M3 10l3-2 3 2 3-2 3 2 3-2 3 2|M3 16l3-2 3 2 3-2 3 2 3-2 3 2","linear-gradient(135deg,#031216,#0A3540 55%,rgb(120,240,255) 150%)"],["vissen","Vissen","Half hier, half in je eigen fijne dromenwereld.","M6 4c4 4 4 12 0 16|M18 4c-4 4-4 12 0 16|M5 12h14","linear-gradient(135deg,#06101C,#13304A 55%,rgb(170,160,255) 150%)"]];
  var STANDAARD = { thema: "standaard", gekozen: false, teller: 0 };
  function laad() {
    try { var v = JSON.parse(localStorage.getItem(SLEUTEL) || "{}"); var u = {}; for (var k in STANDAARD) u[k] = (v && k in v) ? v[k] : STANDAARD[k]; return u; }
    catch (e) { return { thema: "standaard", gekozen: false, teller: 0 }; }
  }
  var st = laad();
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(st)); } catch (e) {} }
  function geldigThema(t) { return THEMAS.concat(STERREN).some(function (x) { return x[0] === t; }) ? t : "standaard"; }
  function ster(t) { for (var i = 0; i < STERREN.length; i++) if (STERREN[i][0] === t) return STERREN[i]; return null; }
  function zetThema(t) {
    st.thema = geldigThema(t);
    if (st.thema === "standaard") document.documentElement.removeAttribute("data-thema");
    else document.documentElement.setAttribute("data-thema", st.thema);
    if (groet) toonGroet();
  }
  zetThema(st.thema);
  function isPrik() { return document.body.classList.contains("prikkelarm") || document.documentElement.getAttribute("data-prik") === "aan"; }
  function kalm() { return isPrik() || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function el(tag, klasse, tekst) { var e = document.createElement(tag); if (klasse) e.className = klasse; if (tekst) e.textContent = tekst; return e; }
  var NS = "http://www.w3.org/2000/svg";
  function icoon(pad) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "studio-ic"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    pad.split("|").forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  var IC_THEMA = "M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2-.5-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z|M7.5 11h.01|M10 7.5h.01|M14.5 7.5h.01";
  var IC_START = "M8 5l11 7-11 7z";
  var IC_ZELF = "M4 7h10M18 7h2M4 17h4M12 17h8|M16 5v4|M10 15v4";

  // ---------- lucht en lichtdeeltjes ----------
  var lucht = el("div", "studio-lucht"); lucht.setAttribute("aria-hidden", "true");
  var doek = el("canvas", "studio-deeltjes"); doek.setAttribute("aria-hidden", "true");
  document.body.insertBefore(doek, document.body.firstChild);
  document.body.insertBefore(lucht, document.body.firstChild);
  var cx = doek.getContext && doek.getContext("2d"), B = 0, H = 0, R = 1, deeltjes = [], vonken = [], kleuren = [], loopt = false, beeld = 0;
  function leesKleuren() {
    var cs = getComputedStyle(document.body);
    var a = (cs.getPropertyValue("--s-a-rgb") || "144,216,252").trim(), b = (cs.getPropertyValue("--s-blos-rgb") || "255,164,150").trim(), z = (cs.getPropertyValue("--s-zon-rgb") || "255,202,122").trim();
    var f = parseFloat(cs.getPropertyValue("--s-deeltjes")) || 1;
    kleuren = [a, a, a, b, z]; return f;
  }
  var sterkte = 1;
  function maat() {
    if (!cx) return;
    R = Math.min(window.devicePixelRatio || 1, 1.5); B = window.innerWidth; H = window.innerHeight;
    doek.width = Math.round(B * R); doek.height = Math.round(H * R); doek.style.width = B + "px"; doek.style.height = H + "px";
    cx.setTransform(R, 0, 0, R, 0, 0);
    var n = Math.round(Math.min(46, Math.max(18, B * H / 26000)));
    deeltjes = [];
    for (var i = 0; i < n; i++) deeltjes.push(nieuwDeeltje(true));
  }
  function nieuwDeeltje(overal) {
    return { x: Math.random() * B, y: overal ? Math.random() * H : H + 10, r: 0.6 + Math.random() * 1.9, v: 0.12 + Math.random() * 0.35, w: Math.random() * 6.28, k: Math.floor(Math.random() * 5) };
  }
  function teken() {
    if (!loopt) return;
    beeld++;
    if (beeld % 2 === 0) {
      cx.clearRect(0, 0, B, H);
      for (var i = 0; i < deeltjes.length; i++) {
        var d = deeltjes[i]; d.y -= d.v; d.w += 0.03; d.x += Math.sin(d.w) * 0.25;
        // vangnet: een lichtje dat uit beeld raakt of vastloopt komt onderaan opnieuw terug
        if (d.y < -10 || d.x < -20 || d.x > B + 20 || d.y !== d.y) deeltjes[i] = d = nieuwDeeltje(false);
        var al = (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(d.w * 1.7))) * sterkte;
        cx.beginPath(); cx.fillStyle = "rgba(" + kleuren[d.k] + "," + al.toFixed(3) + ")"; cx.arc(d.x, d.y, d.r, 0, 6.283); cx.fill();
      }
      for (var j = vonken.length - 1; j >= 0; j--) {
        var s = vonken[j]; s.x += s.vx; s.y += s.vy; s.vy += 0.06; s.l -= 1;
        if (s.l <= 0) { vonken.splice(j, 1); continue; }
        cx.beginPath(); cx.fillStyle = "rgba(" + s.c + "," + (s.l / 34).toFixed(3) + ")"; cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill();
      }
    }
    requestAnimationFrame(teken);
  }
  function startStop() {
    sterkte = leesKleuren();
    var moet = !!cx && !kalm() && !document.hidden;
    if (moet && !loopt) { loopt = true; requestAnimationFrame(teken); }
    else if (!moet && loopt) { loopt = false; if (cx) cx.clearRect(0, 0, B, H); vonken = []; }
  }
  if (cx) { maat(); window.addEventListener("resize", maat); document.addEventListener("visibilitychange", startStop); }
  new MutationObserver(startStop).observe(document.body, { attributes: true, attributeFilter: ["class", "data-kleur"] });
  new MutationObserver(startStop).observe(document.documentElement, { attributes: true, attributeFilter: ["data-prik", "data-kleur", "data-thema"] });

  // ---------- teller: hoeveel je al uitgeprobeerd hebt ----------
  var teller = el("span", "studio-teller"); teller.setAttribute("title", "Telt alleen op dit toestel hoe vaak je iets hebt uitgeprobeerd.");
  var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  var c1 = document.createElementNS(NS, "circle"); c1.setAttribute("cx", "12"); c1.setAttribute("cy", "12"); c1.setAttribute("r", "9"); c1.setAttribute("class", "spoor");
  var c2 = document.createElementNS(NS, "circle"); c2.setAttribute("cx", "12"); c2.setAttribute("cy", "12"); c2.setAttribute("r", "9"); c2.setAttribute("class", "ring");
  c2.setAttribute("stroke-dasharray", "56.55"); svg.appendChild(c1); svg.appendChild(c2);
  var tellerTekst = el("span");
  teller.appendChild(svg); teller.appendChild(tellerTekst);
  function toonTeller() {
    var n = st.teller | 0, deel = n % 10;
    c2.setAttribute("stroke-dashoffset", String(56.55 * (1 - (n > 0 && deel === 0 ? 1 : deel / 10))));
    tellerTekst.textContent = "";
    tellerTekst.appendChild(document.createTextNode("Al "));
    tellerTekst.appendChild(el("b", "", String(n)));
    tellerTekst.appendChild(document.createTextNode(n === 1 ? " keer uitgeprobeerd" : " keer uitgeprobeerd"));
  }
  toonTeller();
  var groet = el("span", "studio-groet"); groet.setAttribute("role", "status"); groet.hidden = true;
  function toonGroet() {
    var s = ster(st.thema); groet.textContent = "";
    if (!s) { groet.hidden = true; return; }
    groet.appendChild(icoon(s[3])); groet.appendChild(el("span", "", s[1] + ": " + s[2])); groet.hidden = false;
  }
  toonGroet();

  function vonk(x, y) {
    if (!loopt) return;
    for (var i = 0; i < 16; i++) {
      var h = Math.random() * 6.283, s = 1 + Math.random() * 2.6;
      vonken.push({ x: x, y: y, vx: Math.cos(h) * s, vy: Math.sin(h) * s - 1.2, r: 1 + Math.random() * 1.8, l: 26 + Math.random() * 10, c: kleuren[Math.floor(Math.random() * kleuren.length)] });
    }
  }
  function beloon(kaart, x, y) {
    st.teller = (st.teller | 0) + 1; bewaar(); toonTeller();
    if (kalm()) return;
    teller.classList.remove("pop"); void teller.offsetWidth; teller.classList.add("pop");
    if (kaart) { kaart.classList.remove("studio-puls"); void kaart.offsetWidth; kaart.classList.add("studio-puls"); setTimeout(function () { kaart.classList.remove("studio-puls"); }, 950); }
    if (typeof x === "number") vonk(x, y);
  }
  window.Blauw467Studio = { beloon: beloon };

  // ---------- startscherm "Kies jouw uiterlijk" ----------
  var scherm = el("div", "studio-scherm"); scherm.hidden = true; scherm.setAttribute("role", "dialog"); scherm.setAttribute("aria-modal", "true"); scherm.setAttribute("aria-labelledby", "studio-titel"); scherm.id = "studio-scherm";
  var paneel = el("div", "studio-paneel"); scherm.appendChild(paneel);
  var vorige = null;
  function radio(groep, lijst, huidig, maakInhoud, kies) {
    var g = el("div", "studio-keuzes"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", groep);
    lijst.forEach(function (x) {
      var b = el("button", "studio-k"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", x[0] === huidig ? "true" : "false"); b.setAttribute("data-studio", x[0]);
      maakInhoud(b, x);
      b.addEventListener("click", function () { kies(x[0]); g.querySelectorAll(".studio-k").forEach(function (o) { o.setAttribute("aria-checked", o === b ? "true" : "false"); }); });
      g.appendChild(b);
    });
    return g;
  }
  function bouwPaneel() {
    paneel.textContent = "";
    var h = el("h2", "", "Kies jouw uiterlijk"); h.id = "studio-titel"; paneel.appendChild(h);
    paneel.appendChild(el("p", "", "Kies in een paar klikjes wat bij jou past. Alles blijft op je eigen toestel, en je kunt het altijd weer veranderen."));
    var start = el("button", "studio-hoofd groot"); start.type = "button"; start.id = "studio-meteen"; start.appendChild(icoon(IC_START)); start.appendChild(document.createTextNode("Meteen starten (standaard van Terri)"));
    start.addEventListener("click", meteenStarten); paneel.appendChild(start);
    paneel.appendChild(el("h3", "", "1. Thema"));
    paneel.appendChild(radio("Thema", THEMAS, st.thema, function (b, x) {
      var p = el("span", "proef"); p.style.background = x[3]; b.appendChild(p);
      var t = el("span", "", x[1]); t.appendChild(el("small", "", x[2])); b.appendChild(t);
    }, function (id) { zetThema(id); bewaar(); startStop(); }));
    paneel.appendChild(el("h3", "", "Of kies jouw sterrenbeeld als thema"));
    paneel.appendChild(el("p", "studio-noot", "Speelse sfeerthema's voor de lol — geen voorspellingen."));
    var sg = radio("Sterrenbeeld", STERREN, st.thema, function (b, x) {
      var p = el("span", "teken"); p.style.background = x[4]; p.appendChild(icoon(x[3])); b.appendChild(p);
      var t = el("span", "", x[1]); t.appendChild(el("small", "", x[2])); b.appendChild(t);
    }, function (id) { zetThema(id); bewaar(); startStop(); verbind(); });
    paneel.appendChild(sg);
    function verbind() { paneel.querySelectorAll(".studio-k[data-studio]").forEach(function (o) { var id = o.getAttribute("data-studio"); if (THEMAS.concat(STERREN).some(function (x) { return x[0] === id; })) o.setAttribute("aria-checked", id === st.thema ? "true" : "false"); }); }
    paneel.querySelectorAll(".studio-k").forEach(function (o) { o.addEventListener("click", function () { if (THEMAS.some(function (x) { return x[0] === o.getAttribute("data-studio"); })) setTimeout(verbind, 0); }); });
    paneel.appendChild(el("h3", "", "2. Kleur"));
    paneel.appendChild(radio("Kleur", C.kleuren, C.huidigeKleur(), function (b, x) {
      var s = el("span", "stip"); s.style.background = x[2]; s.style.color = x[2]; b.appendChild(s); b.appendChild(el("span", "", x[1]));
    }, function (id) { C.kleur(id); startStop(); }));
    paneel.appendChild(el("h3", "", "3. Beweging"));
    paneel.appendChild(radio("Beweging", [["gloed", "Met beweging en gloed"], ["rustig", "Prikkelarm (helemaal rustig)"]], isPrik() ? "rustig" : "gloed", function (b, x) {
      b.appendChild(el("span", "", x[1]));
    }, function (id) { zetPrik(id === "rustig"); }));
    paneel.appendChild(el("h3", "", "4. Tempo van tik"));
    if (C.tempo) {
      paneel.appendChild(radio("Tempo", C.tempo.lijst, C.tempo.huidig(), function (b, x) { b.appendChild(el("span", "", x[1])); }, function (id) { C.tempo.zet(id); }));
    } else if (C.afstem) {
      paneel.appendChild(el("p", "", "tik volgt jouw eigen ritme. Wil je het tempo zelf rustig afstemmen?"));
      var af = el("button", "studio-gewoon"); af.type = "button"; af.textContent = "Tempo van tik afstemmen";
      af.addEventListener("click", function () { sluit(); var k = document.querySelector(C.afstem); if (k) k.click(); });
      paneel.appendChild(af);
    }
    var rij = el("div", "studio-rij"); rij.style.marginTop = "18px";
    var klaar = el("button", "studio-hoofd"); klaar.type = "button"; klaar.id = "studio-klaar"; klaar.textContent = "Klaar, zo is het fijn";
    klaar.addEventListener("click", function () { st.gekozen = true; bewaar(); verbergWelkom(); sluit(); });
    rij.appendChild(klaar); paneel.appendChild(rij);
  }
  function zetPrik(aan) { if (isPrik() !== aan) { var k = document.querySelector(C.prikKnop); if (k) k.click(); } setTimeout(startStop, 30); }
  function open() { vorige = document.activeElement; bouwPaneel(); scherm.hidden = false; var s = document.getElementById("studio-meteen"); if (s) s.focus(); }
  function sluit() { if (scherm.hidden) return; scherm.hidden = true; if (vorige && vorige.focus && document.contains(vorige)) vorige.focus(); }
  scherm.addEventListener("click", function (e) { if (e.target === scherm) sluit(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !scherm.hidden) sluit(); });
  document.body.appendChild(scherm);
  function meteenStarten() {
    zetThema("standaard"); C.kleur("babyblauw"); zetPrik(false); if (C.tempo) C.tempo.zet(C.tempo.standaard);
    st.gekozen = true; bewaar(); verbergWelkom(); sluit(); startStop();
  }

  // ---------- Thema & uiterlijk-knop en welkomstkaart ----------
  var knop = el("button", C.knopKlasse || "studio-gewoon"); knop.type = "button"; knop.id = "studio-thema-knop";
  knop.setAttribute("aria-haspopup", "dialog"); knop.setAttribute("aria-controls", "studio-scherm");
  knop.appendChild(icoon(IC_THEMA)); var kt = el("span", "", "Thema & uiterlijk"); knop.appendChild(kt);
  knop.addEventListener("click", open);
  var welkom = null;
  function verbergWelkom() { if (welkom && welkom.parentNode) welkom.parentNode.removeChild(welkom); welkom = null; }
  function maakWelkom() {
    welkom = el("section", "studio-welkom"); welkom.id = "studio-welkom"; welkom.setAttribute("aria-label", "Kies jouw uiterlijk");
    welkom.appendChild(el("h2", "", "Welkom! Kies jouw uiterlijk"));
    welkom.appendChild(el("p", "", "Start meteen in de stijl van Terri, of kies zelf een thema, kleur en tempo."));
    var rij = el("div", "studio-rij");
    var a = el("button", "studio-hoofd"); a.type = "button"; a.id = "studio-welkom-start"; a.appendChild(icoon(IC_START)); a.appendChild(document.createTextNode("Meteen starten (standaard van Terri)"));
    a.addEventListener("click", meteenStarten);
    var b = el("button", "studio-gewoon"); b.type = "button"; b.appendChild(icoon(IC_ZELF)); b.appendChild(document.createTextNode("Zelf kiezen"));
    b.addEventListener("click", open);
    rij.appendChild(a); rij.appendChild(b); welkom.appendChild(rij);
    return welkom;
  }
  C.plaats(knop, teller, st.gekozen ? null : maakWelkom(), groet);

  // ---------- blije beloning bij elke gelukte actie ----------
  var voor = null;
  document.addEventListener("click", function (e) { voor = C.voorKlik ? C.voorKlik(e.target) : null; }, true);
  document.addEventListener("click", function (e) {
    var t = e.target, x = e.clientX, y = e.clientY;
    if (!t || !t.closest) return;
    if (C.wis && C.wis(t, voor)) { st = { thema: "standaard", gekozen: st.gekozen, teller: 0 }; zetThema("standaard"); bewaar(); toonTeller(); startStop(); return; }
    var k = C.direct ? C.direct(t, voor) : null;
    if (k) { beloon(k, x, y); return; }
    if (C.later) { var v = voor; setTimeout(function () { var k2 = C.later(t, v); if (k2) beloon(k2, x, y); }, 80); }
  });
  if (C.bijVerzenden) document.addEventListener("submit", function (e) { var k = C.bijVerzenden(e.target); if (k) { var r = k.getBoundingClientRect(); setTimeout(function () { beloon(k, r.left + r.width / 2, r.top + 30); }, 30); } }, true);
  startStop();
})();
