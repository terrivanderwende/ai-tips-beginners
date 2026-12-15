/* Bezoekers - anonieme bezoekersinzicht, tips en foutmeldingen.
 * Copyright (c) 15 december 2026 Terri Van der Wende - Alle rechten voorbehouden.
 * Eigen code, geen code van anderen. Geen bibliotheken.
 *
 * Wat deze module doet:
 *  - telt grove gebeurtenissen (app geopend, onderdeel gebruikt) zonder persoonsgegevens;
 *  - laat bezoekers zelf een tip sturen (persoonsgegevens worden eerst weggehaald);
 *  - stuurt JavaScript-fouten door (bericht, pagina, versie, browsersoort);
 *  - bewaart een klein foutenlogboek op het eigen toestel van de bezoeker.
 * Wat deze module NOOIT doet: cookies zetten, een id bewaren, vingerafdrukken maken,
 * IP-adressen lezen of bewaren, sleutels of wachtwoorden in de pagina zetten.
 * Verzenden gaat naar GoatCounter (open source, zonder cookies) met de "tracking pixel":
 * een gewoon GET-verzoek, zonder cookies, zonder verwijzer. Alleen de eigenaar kan meekijken (inlog).
 */
(function (root) {
  "use strict";
  var cfg = {goatcounter: "", app: "app", versie: "0", sleutel: "bezoekers_foutenlog", maxLog: 20,
             maxFouten: 5, maxTips: 3, tellen: true, fouten: true, onderdelen: true,
             veilig: false,      // true: citaten uit foutmeldingen weg en korter (voor apps met privégegevens: tik, Shift)
             stuurNiet: null};   // functie: geeft true terug = er gaat NIETS naar internet (bijvoorbeeld Shift Privé)
  var gedaan = {}, nFouten = 0, nTips = 0, laatsteTip = 0, klaar = false;
  var MIN_TIP_MS = 20000;

  /* ---------- persoonsgegevens weghalen ---------- */
  function schoon(t, max) {
    t = String(t == null ? "" : t);
    var voor = t;
    t = t.replace(/[\w.+\-]+@[\w\-]+(?:\.[\w\-]+)+/g, "[mail]")
         .replace(/\bhttps?:\/\/\S+/gi, "[link]")
         .replace(/\bwww\.\S+/gi, "[link]")
         .replace(/\b[A-Za-z]{2}\d{2}[ ]?(?:[A-Za-z0-9]{4}[ ]?){2,7}[A-Za-z0-9]{1,4}\b/g, "[rekening]")
         .replace(/\b\d{4}[ ]?[A-Za-z]{2}\b/g, "[postcode]")
         .replace(/(?:\+|00)?\d[\d \-().]{5,}\d/g, "[nummer]")
         .replace(/\d{6,}/g, "[nummer]")
         .replace(/\b(?:wachtwoord|password|pincode|pin|inlogcode|sleutel|token|geheim)\b\s*(?:is|=|:)?\s*\S+/gi, "[geheim]")
         .replace(/\b[A-Za-z0-9_\-]{24,}\b/g, "[sleutel]");
    t = t.replace(/\s+/g, " ").trim();
    if (max && t.length > max) t = t.slice(0, max);
    return {tekst: t, gewijzigd: t !== voor.replace(/\s+/g, " ").trim().slice(0, max || voor.length)};
  }
  function kort(t, max) { return schoon(t, max).tekst; }

  function hasj(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); }
  function willekeur() {
    try { var a = new Uint32Array(2); root.crypto.getRandomValues(a); return a[0].toString(36) + a[1].toString(36); }
    catch (e) { return Math.random().toString(36).slice(2, 10); }
  }

  /* ---------- grove browsersoort (geen versienummers, geen volledige gebruikersnaam-tekst) ---------- */
  function browserSoort() {
    var u = ""; try { u = root.navigator.userAgent || ""; } catch (e) { return "onbekend"; }
    var b = /Edg\//.test(u) ? "Edge" : /OPR\/|Opera/.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung" :
            /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "andere";
    return b + (/Mobi|Android|iPhone|iPad/.test(u) ? " mobiel" : " computer");
  }

  /* ---------- niet volgen respecteren ---------- */
  function nietVolgen() {
    try {
      var n = root.navigator || {};
      return n.doNotTrack === "1" || n.doNotTrack === "yes" || root.doNotTrack === "1" || n.globalPrivacyControl === true;
    } catch (e) { return false; }
  }

  /* ---------- verzenden: gewoon GET, geen cookies, geen verwijzer ---------- */
  function adres(pad, titel) {
    return "https://" + cfg.goatcounter + ".goatcounter.com/count?e=true&p=" + encodeURIComponent(pad) +
           (titel ? "&t=" + encodeURIComponent(titel) : "") + "&rnd=" + willekeur();
  }
  function zend(pad, titel) {
    if (!cfg.goatcounter) return Promise.resolve(false);
    try { if (typeof cfg.stuurNiet === "function" && cfg.stuurNiet()) return Promise.resolve(false); } catch (e) { return Promise.resolve(false); }
    var url = adres(pad, titel);
    try {
      if (root.fetch) {
        return root.fetch(url, {method: "GET", mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true, cache: "no-store"})
          .then(function () { return true; }, function () { return false; });
      }
    } catch (e) { /* val terug op plaatje */ }
    return new Promise(function (ok) {
      var i = new root.Image(); i.referrerPolicy = "no-referrer";
      i.onload = function () { ok(true); }; i.onerror = function () { ok(false); }; i.src = url;
    });
  }

  /* ---------- klein foutenlogboek op het eigen toestel ---------- */
  /*LOKAAL-BEGIN*/
  function logLezen() { try { var l = JSON.parse(root.localStorage.getItem(cfg.sleutel) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function logSchrijf(l) { try { root.localStorage.setItem(cfg.sleutel, JSON.stringify(l.slice(-cfg.maxLog))); } catch (e) { /* vol of geblokkeerd: geen probleem */ } }
  function dag() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function logWis() { try { root.localStorage.removeItem(cfg.sleutel); } catch (e) { /* gewoon */ } }
  /*LOKAAL-EIND*/
  function logToevoegen(soort, tekst) {
    var l = logLezen(), i;
    for (i = 0; i < l.length; i++) if (l[i][1] === soort && l[i][2] === tekst) { l[i][3] = (l[i][3] || 1) + 1; l[i][0] = dag(); logSchrijf(l); return; }
    l.push([dag(), soort, tekst, 1]); logSchrijf(l);
  }

  /* ---------- tellen ---------- */
  function tel(naam) {
    naam = String(naam || "").replace(/[^a-z0-9\-]/gi, "").toLowerCase().slice(0, 40);
    if (!naam || !cfg.tellen || gedaan["t:" + naam] || nietVolgen()) return Promise.resolve(false);
    gedaan["t:" + naam] = 1;
    return zend(cfg.app + "-" + naam, "");
  }

  /* zelfde als tel(), maar met de volledige naam (voor een klik die pas op de volgende pagina geteld kan worden) */
  function telVolledig(naam) {
    naam = String(naam || "").replace(/[^a-z0-9\-]/gi, "").toLowerCase().slice(0, 40);
    if (!naam || !cfg.tellen || gedaan["t:" + naam] || nietVolgen()) return Promise.resolve(false);
    gedaan["t:" + naam] = 1;
    return zend(naam, "");
  }

  /* ---------- fouten ---------- */
  function meldFout(bericht, regel, bron) {
    var b = bericht || "fout";
    if (cfg.veilig) b = String(b).replace(/"[^"]*"|'[^']*'|`[^`]*`|“[^”]*”/g, "[tekst]").replace(/\b(position|positie)\s+\d+.*$/i, "").slice(0, 80);
    b = kort(b, cfg.veilig ? 80 : 150);
    if (!b) return Promise.resolve(false);
    var pagina = "";
    try { pagina = (root.location && root.location.pathname) || ""; } catch (e) { /* gewoon */ }
    pagina = kort(pagina, 60);
    var r = regel ? "r" + (parseInt(regel, 10) || 0) : "";
    var soort = browserSoort();
    logToevoegen("js", b + (r ? " " + r : ""));
    var sl = b + "|" + r;
    if (!cfg.fouten || !cfg.goatcounter || nietVolgen() || gedaan["f:" + sl] || nFouten >= cfg.maxFouten) return Promise.resolve(false);
    gedaan["f:" + sl] = 1; nFouten++;
    return zend("fout-" + cfg.app + "-" + hasj(sl), "v" + cfg.versie + " | " + pagina + " | " + soort + " | " + b + (r ? " | " + r : ""));
  }

  /* ---------- tips ---------- */
  function stuurTip(tekst) {
    var s = schoon(tekst, 500);
    if (s.tekst.length < 3) return Promise.resolve({ok: false, reden: "leeg"});
    if (!cfg.goatcounter) return Promise.resolve({ok: false, reden: "uit"});
    var nu = Date.now();
    if (nTips >= cfg.maxTips) return Promise.resolve({ok: false, reden: "genoeg"});
    if (nu - laatsteTip < MIN_TIP_MS) return Promise.resolve({ok: false, reden: "wacht"});
    laatsteTip = nu; nTips++;
    return zend("tip-" + cfg.app + "-" + nu.toString(36) + willekeur().slice(0, 4), s.tekst).then(function (ok) {
      return {ok: ok, reden: ok ? "" : "net", gewijzigd: s.gewijzigd};
    });
  }

  /* tipvak bouwen: eenvoudige, rustige tekst */
  function el(naam, klas, tekst) { var e = root.document.createElement(naam); if (klas) e.className = klas; if (tekst) e.textContent = tekst; return e; }
  function tipVak(houder, o) {
    o = o || {};
    var k = o.klassen || {};
    if (!houder || !cfg.goatcounter) return null;
    var d = el("details", k.vak || "bez-tip");
    var kop = el("summary", k.kop || "bez-kop", o.titel || "Heb je een tip voor ons?");
    var uit = el("p", k.uitleg || "bez-uitleg", o.uitleg || "Schrijf je tip hieronder. Schrijf geen naam, adres, telefoonnummer of wachtwoord. Je tip is anoniem. Alleen de maker leest hem.");
    var lab = el("label", k.label || "bez-label", "Mijn tip"); var id = "bez-tip-" + willekeur().slice(0, 5); lab.setAttribute("for", id);
    var veld = el("textarea", k.veld || "bez-veld"); veld.id = id; veld.maxLength = 500; veld.rows = 3;
    var val = el("input"); val.type = "text"; val.name = "website"; val.tabIndex = -1; val.autocomplete = "off"; val.setAttribute("aria-hidden", "true");
    val.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    var knop = el("button", k.knop || "bez-knop", o.knop || "Stuur mijn tip"); knop.type = "button";
    var melding = el("p", k.melding || "bez-melding"); melding.setAttribute("role", "status"); melding.setAttribute("aria-live", "polite");
    knop.addEventListener("click", function () {
      if (val.value) { return; }
      if (!veld.value.trim()) { melding.textContent = "Schrijf eerst je tip."; return; }
      knop.disabled = true;
      stuurTip(veld.value).then(function (r) {
        knop.disabled = false;
        if (r.ok) { veld.value = ""; melding.textContent = r.gewijzigd ? "Bedankt! Je tip is verstuurd. Wij hebben persoonlijke dingen weggehaald." : "Bedankt! Je tip is verstuurd."; }
        else if (r.reden === "wacht") melding.textContent = "Wacht even en probeer het dan nog eens.";
        else if (r.reden === "genoeg") melding.textContent = "Dank je wel. Je hebt al een paar tips gestuurd.";
        else if (r.reden === "leeg") melding.textContent = "Schrijf eerst je tip.";
        else melding.textContent = "Dat lukte nu niet. Probeer het later nog eens.";
      });
    });
    d.appendChild(kop); d.appendChild(uit); d.appendChild(lab); d.appendChild(veld); d.appendChild(val); d.appendChild(knop); d.appendChild(melding);
    houder.appendChild(d);
    return d;
  }

  /* ---------- klikken en onderdelen volgen (alleen grove namen) ---------- */
  function volgKlik(kiezer, naam) {
    root.document.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(kiezer) : null;
      if (t) tel(naam);
    }, true);
  }
  function volgOnderdelen(o) {
    if (!cfg.onderdelen || !root.document) return;
    var d = root.document;
    d.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest("[data-ga]") : null;
      if (t && t.dataset && /^[a-z]{2,14}$/.test(t.dataset.ga || "")) tel("deel-" + t.dataset.ga);
      var b = ev.target && ev.target.closest ? ev.target.closest("button") : null;
      if (b && /^\s*speel af\s*$/i.test(b.textContent || "")) tel("spel-gestart");
    }, true);
    var les = d.getElementById(o && o.lesId || "ls-les");
    if (les && root.MutationObserver) new root.MutationObserver(function () { if (!les.hidden) tel("les-geopend"); }).observe(les, {attributes: true, attributeFilter: ["hidden"]});
  }

  function init(o) {
    o = o || {}; var k;
    for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) cfg[k] = o[k];
    cfg.goatcounter = /^[a-z0-9\-]{2,50}$/.test(String(cfg.goatcounter || "")) ? cfg.goatcounter : "";
    cfg.app = String(cfg.app).replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 20) || "app";
    cfg.versie = kort(cfg.versie, 20);
    if (klaar) return api; klaar = true;
    if (cfg.fouten) {
      try {
        root.addEventListener("error", function (ev) { try { meldFout(ev.message || (ev.error && ev.error.message) || "fout", ev.lineno); } catch (e) { /* gewoon */ } });
        root.addEventListener("unhandledrejection", function (ev) { try { meldFout("belofte: " + ((ev.reason && ev.reason.message) || ev.reason || "fout")); } catch (e) { /* gewoon */ } });
      } catch (e) { /* oude browser */ }
    }
    return api;
  }

  var api = {init: init, tel: tel, telVolledig: telVolledig, volgKlik: volgKlik, volgOnderdelen: volgOnderdelen, meldFout: meldFout, stuurTip: stuurTip, tipVak: tipVak,
             logLezen: logLezen, logWis: logWis, schoon: kort, schoonMetInfo: schoon, browserSoort: browserSoort, aan: function () { return !!cfg.goatcounter; }};
  root.Bezoekers = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
