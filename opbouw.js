// Opbouw: rustig verschijnen en een kleine voortgang van gelezen tips. Alles blijft alleen op dit toestel.
// Copyright (c) 15 december 2026 Terri Van der Wende. Alle rechten voorbehouden.
(function () {
  "use strict";
  var SLEUTEL = "tipsGelezen";
  var stil = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FIB = [0, 80, 130, 210, 340]; // milliseconden, Fibonacci-ritme

  // 1. Rustig na elkaar verschijnen
  if (!stil && "IntersectionObserver" in window) {
    var delen = [].slice.call(document.querySelectorAll("#wendetaal, main > section, .tiplijst > li"));
    delen.forEach(function (d) { d.classList.add("komt"); });
    var io = new IntersectionObserver(function (lijst) {
      var n = 0;
      lijst.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        io.unobserve(el);
        var wacht = FIB[Math.min(n++, FIB.length - 1)];
        setTimeout(function () { el.classList.add("er"); }, wacht);
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.05 });
    delen.forEach(function (d) { io.observe(d); });
    // Als iets misgaat, wordt alles na 4 seconden gewoon zichtbaar.
    setTimeout(function () { delen.forEach(function (d) { d.classList.add("er"); }); }, 4000);
  }

  // 2. Voortgang: welke tips heb je gelezen (in beeld gehad)
  var tips = [].slice.call(document.querySelectorAll(".tiplijst > li"));
  if (!tips.length) return;
  var gelezen = {};
  try { var v = JSON.parse(localStorage.getItem(SLEUTEL) || "[]"); if (Array.isArray(v)) v.forEach(function (i) { gelezen[i] = 1; }); } catch (e) {}
  var terug = Object.keys(gelezen).length > 0;

  var balk = document.createElement("div");
  balk.className = "voortgang";
  balk.setAttribute("role", "status");
  var tekst = document.createElement("span");
  tekst.className = "voortgang-tekst";
  var baan = document.createElement("span");
  baan.className = "voortgang-baan";
  baan.setAttribute("aria-hidden", "true");
  var vulling = document.createElement("span");
  vulling.className = "voortgang-vulling";
  baan.appendChild(vulling);
  balk.appendChild(tekst); balk.appendChild(baan);
  var kop = document.querySelector("header.kop");
  if (kop && kop.parentNode) kop.parentNode.insertBefore(balk, kop.nextSibling);

  function toon() {
    var n = 0;
    tips.forEach(function (t, i) { if (gelezen[i]) { n++; t.classList.add("gelezen"); } else { t.classList.remove("gelezen"); } });
    var zin = "Je hebt " + n + " van de " + tips.length + " tips gelezen.";
    if (n === tips.length) zin = "Je hebt alle " + tips.length + " tips gelezen. Goed gedaan!";
    else if (terug && n > 0) zin = "Welkom terug! " + zin;
    tekst.textContent = zin;
    vulling.style.width = Math.round(n * 100 / tips.length) + "%";
  }
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(Object.keys(gelezen).map(Number))); } catch (e) {} }
  toon();

  if ("IntersectionObserver" in window) {
    var gezien = new IntersectionObserver(function (lijst) {
      var nieuw = false;
      lijst.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = tips.indexOf(e.target);
        if (i >= 0 && !gelezen[i]) { gelezen[i] = 1; nieuw = true; }
        gezien.unobserve(e.target);
      });
      if (nieuw) { terug = false; bewaar(); toon(); }
    }, { threshold: 0.6 });
    tips.forEach(function (t) { gezien.observe(t); });
  }

  // "Voorkeuren wissen" haalt ook deze voortgang weg.
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button");
    if (b && b.textContent === "Ja, wissen") { gelezen = {}; terug = false; try { localStorage.removeItem(SLEUTEL); } catch (x) {} toon(); }
  });
})();
