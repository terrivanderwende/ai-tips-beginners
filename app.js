// AI-tips: kopieerknoppen, installeren en offline. Copyright (c) 2026 Terri Van der Wende. Alle rechten voorbehouden.
(function () {
  "use strict";

  // Kopieerknoppen bij de startzinnen
  function kopieerTekst(tekst) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(tekst);
    }
    return new Promise(function (ok, fout) {
      var t = document.createElement("textarea");
      t.value = tekst;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy") ? ok() : fout(); } catch (e) { fout(e); }
      document.body.removeChild(t);
    });
  }
  document.querySelectorAll(".kopieer").forEach(function (knop) {
    knop.addEventListener("click", function () {
      var q = knop.parentElement.querySelector("q");
      kopieerTekst(q ? q.textContent : "").then(function () {
        knop.textContent = "Gekopieerd";
        knop.classList.add("gelukt");
        setTimeout(function () { knop.textContent = "Kopieer"; knop.classList.remove("gelukt"); }, 1800);
      }, function () {
        knop.textContent = "Houd de zin ingedrukt om te kopiëren";
      });
    });
  });

  // Installeren op Android (en Chrome op de computer)
  var instalknop = document.getElementById("instalknop");
  var status = document.getElementById("installstatus");
  var uitgesteld = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    uitgesteld = e;
    instalknop.hidden = false;
  });
  instalknop.addEventListener("click", function () {
    if (!uitgesteld) return;
    uitgesteld.prompt();
    uitgesteld.userChoice.then(function () { uitgesteld = null; instalknop.hidden = true; });
  });
  window.addEventListener("appinstalled", function () {
    status.textContent = "De tips staan nu op je beginscherm.";
  });
  var los = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (los) status.textContent = "Je gebruikt de tips nu als app vanaf je beginscherm.";

  // Offline: service worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
