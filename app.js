// Tips voor beginners: knoppen, voorproefjes, tik-ritme, installeren en offline.
// Copyright (c) 13 december 2026 Terri Van der Wende. Alle rechten voorbehouden.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  // ---------- tik: eigen voorkeuren, alleen op dit toestel ----------
  var SLEUTEL = "tipsVoorkeuren";
  var STANDAARD = { kleur: "babyblauw", prikkelarm: false, tempo: "rustig", terugblik: 0 };
  function laad() {
    try {
      var v = JSON.parse(localStorage.getItem(SLEUTEL) || "{}");
      var uit = {};
      for (var k in STANDAARD) uit[k] = (v && k in v) ? v[k] : STANDAARD[k];
      return uit;
    } catch (e) { return Object.assign({}, STANDAARD); }
  }
  var voorkeur = laad();
  function bewaar() { try { localStorage.setItem(SLEUTEL, JSON.stringify(voorkeur)); } catch (e) {} }

  var KLEUREN = [
    ["babyblauw", "Babyblauw", "#90D8FC"],
    ["wit", "Helder Wit", "#ffffff"],
    ["donkerblauw", "Donkerblauw", "#16324f"],
    ["zand", "Warm Zand", "#e9d8b4"],
    ["groen", "Zacht Groen", "#cfe8d5"],
    ["grijs", "Zacht Grijs", "#e3e6e8"]
  ];
  function pasToe() {
    var geldig = KLEUREN.some(function (k) { return k[0] === voorkeur.kleur; });
    if (!geldig) voorkeur.kleur = STANDAARD.kleur;
    document.body.setAttribute("data-kleur", voorkeur.kleur);
    document.body.classList.toggle("prikkelarm", !!voorkeur.prikkelarm);
    $("knopPrikkel").setAttribute("aria-pressed", voorkeur.prikkelarm ? "true" : "false");
    $("tempo").value = voorkeur.tempo;
  }

  // Rustig ritme: laat stukjes een voor een verschijnen
  var WACHT = { rustig: 900, gewoon: 500, snel: 200, meteen: 0 };
  var lopend = [];
  function stopRitme() { lopend.forEach(clearTimeout); lopend = []; }
  function toonInRitme(doos, stukjes) {
    stopRitme();
    doos.textContent = "";
    var wacht = voorkeur.prikkelarm ? 0 : (WACHT[voorkeur.tempo] || 0);
    stukjes.forEach(function (s, i) {
      var maak = function () {
        var p = document.createElement("p");
        p.textContent = s.tekst;
        if (s.soort) p.className = s.soort;
        if (wacht) p.classList.add("verschijn");
        doos.appendChild(p);
      };
      if (!wacht) maak(); else lopend.push(setTimeout(maak, i * wacht));
    });
  }

  // ---------- kaartje ----------
  var scherm = $("kaartScherm"), vorigeFocus = null;
  function openKaart(titel, vul) {
    vorigeFocus = document.activeElement;
    $("kaartTitel").textContent = titel;
    var inhoud = $("kaartInhoud");
    inhoud.textContent = "";
    vul(inhoud);
    scherm.hidden = false;
    $("kaartSluit").focus();
  }
  function sluitKaart() {
    scherm.hidden = true;
    if (vorigeFocus && vorigeFocus.focus) vorigeFocus.focus();
  }
  function el(tag, tekst, klasse) {
    var e = document.createElement(tag);
    if (tekst) e.textContent = tekst;
    if (klasse) e.className = klasse;
    return e;
  }
  $("kaartSluit").addEventListener("click", sluitKaart);
  scherm.addEventListener("click", function (e) { if (e.target === scherm) sluitKaart(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !scherm.hidden) sluitKaart(); });

  // ? naast de titel: precies 2 korte zinnen
  $("vraagknop").addEventListener("click", function () {
    openKaart("Wat is deze site?", function (d) {
      d.appendChild(el("p", "Op deze site leer je in gewone taal hoe je slim een chatbot gebruikt."));
      d.appendChild(el("p", "Je kunt hier ook gratis een klein voorproefje van twee nieuwe apps proberen."));
    });
  });

  // Kleur kiezen
  $("knopKleur").addEventListener("click", function () {
    openKaart("Kleur kiezen", function (d) {
      d.appendChild(el("p", "Kies de kleur die jij fijn vindt. Je kunt dit altijd weer veranderen."));
      var lijst = el("div", "", "keuzes");
      KLEUREN.forEach(function (k) {
        var b = el("button", "", "keuze");
        b.type = "button";
        b.setAttribute("data-kleur", k[0]);
        b.setAttribute("aria-pressed", voorkeur.kleur === k[0] ? "true" : "false");
        var stip = el("span", "", "stip");
        stip.style.background = k[2];
        b.appendChild(stip);
        b.appendChild(el("span", k[1]));
        b.addEventListener("click", function () {
          voorkeur.kleur = k[0]; bewaar(); pasToe();
          lijst.querySelectorAll(".keuze").forEach(function (x) {
            x.setAttribute("aria-pressed", x === b ? "true" : "false");
          });
        });
        lijst.appendChild(b);
      });
      d.appendChild(lijst);
    });
  });

  // Prikkelarm
  $("knopPrikkel").addEventListener("click", function () {
    voorkeur.prikkelarm = !voorkeur.prikkelarm; bewaar(); pasToe();
  });
  $("tempo").addEventListener("change", function () {
    voorkeur.tempo = this.value in WACHT ? this.value : "rustig"; bewaar();
  });

  // Tip
  var TIPS = Array.prototype.map.call(document.querySelectorAll(".tiplijst > li"), function (li) {
    var h = li.querySelector("h3"), p = li.querySelector("p");
    return [h ? h.textContent : "", p ? p.textContent : ""];
  });
  var tipNr = -1;
  function toonTip(d) {
    d.textContent = "";
    tipNr = (tipNr + 1 + Math.floor(Math.random() * (TIPS.length - 1))) % TIPS.length;
    var t = TIPS[tipNr];
    d.appendChild(el("h3", t[0]));
    d.appendChild(el("p", t[1]));
    var b = el("button", "Nog een tip", "kopieer");
    b.type = "button";
    b.addEventListener("click", function () { toonTip(d); });
    d.appendChild(b);
  }
  $("knopTip").addEventListener("click", function () { openKaart("Tip", toonTip); });

  // Terugblik: rustige vragen, zonder klok, twijfelen mag
  var VRAGEN = [
    ["Wat doe je met een belangrijk antwoord van een chatbot?", ["Zelf nakijken bij een tweede bron", "Meteen geloven", "Doorsturen naar iedereen"], 0, "Een chatbot kan fouten maken. Kijk het dus na."],
    ["Wat typ je nooit in een chatbot?", ["Een vraag over een recept", "Je persoonlijke of geheime gegevens", "Een vraag over het weer"], 1, "Denk aan privégegevens. Die houd je voor jezelf."],
    ["Hoeveel vragen stel je het liefst per keer?", ["Tien vragen tegelijk", "Zo veel mogelijk", "Eén vraag"], 2, "Rustig aan werkt het best."],
    ["Iemand belt met een bekende stem en vraagt met haast om geld. Wat doe je?", ["Meteen geld overmaken", "Ophangen en zelf terugbellen met een nummer dat je al kent", "Je geheime gegevens noemen"], 1, "Haast en geld samen is vaak oplichting."],
    ["Wat is een goede eerste stap als je iets niet snapt?", ["Vragen om uitleg in gewone woorden", "Het antwoord negeren", "Dezelfde vraag tien keer sturen"], 0, "Je mag altijd om een makkelijkere uitleg vragen."]
  ];
  var FELICITATIE = "Gefeliciteerd, je bent geslaagd! Groetjes, Terri Van der Wende \u2014 de ontwerper.";
  function toonVraag(d) {
    d.textContent = "";
    var nr = Math.max(0, Math.min(voorkeur.terugblik | 0, VRAGEN.length));
    if (nr >= VRAGEN.length) {
      d.appendChild(el("p", FELICITATIE, "felicitatie"));
      var opnieuw = el("button", "Nog een keer terugkijken", "kopieer");
      opnieuw.type = "button";
      opnieuw.addEventListener("click", function () { voorkeur.terugblik = 0; bewaar(); toonVraag(d); });
      d.appendChild(opnieuw);
      return;
    }
    var v = VRAGEN[nr];
    d.appendChild(el("p", "Vraag " + (nr + 1) + " van " + VRAGEN.length + ". Neem rustig de tijd.", "klein"));
    d.appendChild(el("p", v[0]));
    var lijst = el("div", "", "keuzes");
    var bericht = el("p", "");
    bericht.setAttribute("aria-live", "polite");
    v[1].forEach(function (antwoord, i) {
      var b = el("button", antwoord, "keuze");
      b.type = "button";
      b.addEventListener("click", function () {
        if (i === v[2]) {
          voorkeur.terugblik = nr + 1; bewaar();
          bericht.textContent = "Goed zo.";
          var verder = function () { toonVraag(d); };
          if (voorkeur.prikkelarm || voorkeur.tempo === "meteen") verder(); else setTimeout(verder, 700);
        } else {
          bericht.textContent = "Nog niet helemaal. Geen probleem, probeer het rustig nog eens. Hint: " + v[3];
        }
      });
      lijst.appendChild(b);
    });
    d.appendChild(lijst);
    var twijfel = el("button", "Ik twijfel", "hulpknop");
    twijfel.type = "button";
    twijfel.addEventListener("click", function () { bericht.textContent = "Twijfelen mag. Hint: " + v[3]; });
    d.appendChild(twijfel);
    d.appendChild(bericht);
  }
  $("knopTerug").addEventListener("click", function () { openKaart("Terugblik", toonVraag); });

  // Wat is wat?
  var UITLEG = [
    ["Thema & uiterlijk", "Kies je thema, kleur, beweging en tempo in een paar klikjes. Met Meteen starten krijg je de standaard van Terri."],
    ["Kleur kiezen", "Kies een kleur voor de site. Je keuze blijft op je eigen toestel."],
    ["Teller", "Telt op je eigen toestel hoe vaak je iets hebt uitgeprobeerd. Gewoon voor de lol."],
    ["Prikkelarm", "Zet met 1 klik alle beweging, lichtjes en gloed uit, voor meer rust."],
    ["Tip", "Laat een tip zien uit de lijst op deze site."],
    ["Terugblik", "Een paar rustige vragen over wat je net gelezen hebt. Zonder klok, en twijfelen mag."],
    ["Voorkeuren wissen", "Haalt je kleur, prikkelarm, tempo en voortgang weg van dit toestel."],
    ["Tempo", "Bepaalt hoe snel de uitleg in de voorproefjes verschijnt."],
    ["tik", "Het rustige ritme van deze site. Je gaat op je eigen tempo, fouten geven geen straf en je keuzes blijven op je eigen toestel."],
    ["Chatbot", "Een programma waar je tegen typt en dat antwoord geeft."],
    ["Kunstmatige intelligentie", "Computerprogramma's die leren van heel veel voorbeelden, zodat ze taal en vragen kunnen begrijpen."],
    ["Taalhulp app", "Legt straattaal en moeilijke woorden uit in gewoon Nederlands."],
    ["Software Verbeteren app", "Kijkt stap voor stap of een tekst of programma veilig, rustig en duidelijk is."]
  ];
  $("knopWat").addEventListener("click", function () {
    openKaart("Wat is wat?", function (d) {
      var dl = el("dl");
      UITLEG.forEach(function (u) { dl.appendChild(el("dt", u[0])); dl.appendChild(el("dd", u[1])); });
      d.appendChild(dl);
    });
  });

  // Voorkeuren wissen (eerst rustig vragen)
  $("knopWis").addEventListener("click", function () {
    openKaart("Voorkeuren wissen", function (d) {
      d.appendChild(el("p", "Wil je je kleur, prikkelarm, tempo en voortgang van dit toestel weghalen?"));
      var rij = el("div", "", "rij");
      var ja = el("button", "Ja, wissen", "kopieer");
      ja.type = "button";
      var nee = el("button", "Nee, laten staan", "hulpknop");
      nee.type = "button";
      ja.addEventListener("click", function () {
        try { localStorage.removeItem(SLEUTEL); } catch (e) {}
        voorkeur = Object.assign({}, STANDAARD); pasToe();
        d.textContent = "";
        d.appendChild(el("p", "Klaar. Alles staat weer zoals in het begin."));
      });
      nee.addEventListener("click", sluitKaart);
      rij.appendChild(ja); rij.appendChild(nee);
      d.appendChild(rij);
    });
  });

  // ---------- Taalhulp app (voorproefje) ----------
  var ZINNEN = [
    "ten behoeve van|voor", "met betrekking tot|over", "in het kader van|bij", "naar aanleiding van|door",
    "op grond van|volgens", "te retourneren|terug te sturen"
  ].map(function (r) { return r.split("|"); });
  var WOORDEN = {
    doekoe: "geld", mattie: "vriend", osso: "huis", waggie: "auto", fittie: "ruzie", skeer: "zonder geld",
    chill: "rustig en fijn", chillen: "rustig ontspannen", flexen: "opscheppen", patta: "sportschoenen",
    swag: "stijl", bro: "vriend", faya: "heel goed", jatten: "stelen", lit: "heel leuk", cringe: "gênant",
    sowieso: "in elk geval", bangelijk: "geweldig", ewa: "hallo", tantoe: "heel erg", scammer: "oplichter",
    derhalve: "daarom", middels: "met", teneinde: "om", inzake: "over", alsmede: "en ook", onverwijld: "meteen",
    retourneren: "terugsturen", verstrekken: "geven", aanvangen: "beginnen", woonachtig: "wonend",
    uiterlijk: "op zijn laatst", gelieve: "graag", ingevolge: "volgens", thans: "nu", tevens: "ook",
    reeds: "al", indien: "als", omtrent: "over", trachten: "proberen", verzoeken: "vragen", nadien: "daarna",
    aanstonds: "zo meteen"
  };
  var TAAL_VOORBEELDEN = [
    "Mattie, ik ben skeer, geen doekoe voor de waggie.",
    "Wij verzoeken u het formulier uiterlijk vrijdag te retourneren.",
    "Indien u reeds betaald heeft, hoeft u verder niets te doen.",
    "Die patta zijn echt faya, bro.",
    "Wij verzoeken u middels deze brief onverwijld contact op te nemen."
  ];
  function hoofdletter(bron, nieuw) {
    return bron.charAt(0) !== bron.charAt(0).toLowerCase() ? nieuw.charAt(0).toUpperCase() + nieuw.slice(1) : nieuw;
  }
  function legUit(zin) {
    var uitleg = [], nieuw = zin;
    ZINNEN.forEach(function (z) {
      var re = new RegExp("\\b" + z[0] + "\\b", "gi");
      if (re.test(nieuw)) {
        uitleg.push("\u201c" + z[0] + "\u201d betekent: " + z[1]);
        nieuw = nieuw.replace(re, function (m) { return hoofdletter(m, z[1]); });
      }
    });
    nieuw = nieuw.replace(/[A-Za-zÀ-ÿ]+/g, function (w) {
      var k = w.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(WOORDEN, k)) {
        var tekst = "\u201c" + k + "\u201d betekent: " + WOORDEN[k];
        if (uitleg.indexOf(tekst) < 0) uitleg.push(tekst);
        return hoofdletter(w, WOORDEN[k]);
      }
      return w;
    });
    return { uitleg: uitleg, nieuw: nieuw };
  }
  var taalKeuze = $("taalVoorbeeld");
  TAAL_VOORBEELDEN.forEach(function (z) { var o = el("option", z); o.value = z; taalKeuze.appendChild(o); });
  $("taalZin").value = TAAL_VOORBEELDEN[0];
  taalKeuze.addEventListener("change", function () { $("taalZin").value = taalKeuze.value; });
  $("taalKnop").addEventListener("click", function () {
    var zin = $("taalZin").value.trim();
    var doos = $("taalUit");
    if (!zin) { toonInRitme(doos, [{ tekst: "Typ eerst een zin, of kies een voorbeeld. Geen haast." }]); return; }
    var hr = window.TekstControle && window.TekstControle.controleer(zin);
    if (hr) { toonInRitme(doos, [{ tekst: "Dat kan hier niet.", soort: "let" }]); return; }
    var r = legUit(zin);
    var stukjes = [{ tekst: "Jouw zin: " + zin }];
    if (!r.uitleg.length) {
      stukjes.push({ tekst: "In deze zin vond ik geen lastige woorden die ik ken. Dat is niet erg: probeer een ander voorbeeld.", soort: "let" });
    } else {
      r.uitleg.forEach(function (u) { stukjes.push({ tekst: u }); });
      stukjes.push({ tekst: "In gewoon Nederlands: " + r.nieuw, soort: "goed slot" });
    }
    toonInRitme(doos, stukjes);
  });

  // ---------- Software Verbeteren app (kleine controle) ----------
  var VERB_VOORBEELDEN = [
    "Klik meteen!!! Vul hier je geheime gegevens in, anders is alles weg.",
    "Welkom. Hier kun je rustig je eigen kleur kiezen. Je kunt alles later nog veranderen.",
    "Om de gegevens te verwerken wordt de invoer na validatie via de interface naar de backend gestuurd waarna de gebruiker na een korte tijd een bevestiging krijgt van het systeem dat alles goed is gegaan."
  ];
  var VAKTAAL = ["validatie", "interface", "backend", "frontend", "input", "output", "cache", "server", "database", "configureren", "optimaliseren", "parameter", "script", "debuggen"];
  function controleer(t) {
    var veilig = [], rust = [], duidelijk = [];
    if (/geheime gegevens|inlogcode|creditcard|bankpas/i.test(t)) veilig.push("Er wordt om geheime gegevens gevraagd. Deel die nooit.");
    if (/\b[A-Z]{2}\d{2}[A-Z]{4}\d{6,}\b/.test(t.replace(/\s/g, ""))) veilig.push("Er staat een lang nummer in dat bij een rekening kan horen. Haal dat weg.");
    if (/[\w.-]+@[\w-]+\.[a-z]{2,}/i.test(t)) veilig.push("Er staat een e-mailadres in. Haal dat weg als het van iemand anders is.");
    if (/(^|\D)\d{9,}(\D|$)/.test(t)) veilig.push("Er staat een lang nummer in. Controleer of dat geen privénummer is.");
    if (/\beval\s*\(|innerHTML\s*=|document\.write/.test(t)) veilig.push("Er staat programmacode in die onveilig kan zijn. Laat dit rustig nakijken.");
    if (/http:\/\//i.test(t)) veilig.push("Er staat een link zonder beveiliging in. Gebruik liever een link die met https begint.");
    if (/!{2,}/.test(t)) rust.push("Er staan veel uitroeptekens. Eén is genoeg, of geen.");
    if (/\b[A-Z]{4,}\b/.test(t)) rust.push("Er staan woorden in hoofdletters. Dat voelt als schreeuwen.");
    if (/\bmeteen\b|\bnu direct\b|\bhaast\b|laatste kans|aftellen|anders is alles weg|anders ben je/i.test(t)) rust.push("De tekst geeft druk of haast. Geef de lezer rustig de tijd.");
    var zinnen = t.split(/[.!?]+/).map(function (z) { return z.trim(); }).filter(Boolean);
    var lang = zinnen.filter(function (z) { return z.split(/\s+/).length > 20; }).length;
    if (lang) duidelijk.push("Er " + (lang === 1 ? "is 1 zin" : "zijn " + lang + " zinnen") + " met meer dan 20 woorden. Maak er kortere zinnen van.");
    var vak = VAKTAAL.filter(function (w) { return new RegExp("\\b" + w + "\\b", "i").test(t); });
    if (vak.length) duidelijk.push("Lastige woorden: " + vak.join(", ") + ". Zeg het in gewone taal.");
    if (/(^|\s)(bijv|enz|etc|ca|nr|o\.a|d\.w\.z)\.(\s|$)|\b[A-Z]{2,3}\b/.test(t)) duidelijk.push("Er staat een afkorting in. Schrijf het woord voluit.");
    return [["Stap 1: veilig", veilig], ["Stap 2: rustig", rust], ["Stap 3: duidelijk", duidelijk]];
  }
  var verbKeuze = $("verbVoorbeeld");
  ["Te veel druk", "Rustig en duidelijk", "Te lang en moeilijk"].forEach(function (naam, i) {
    var o = el("option", naam); o.value = String(i); verbKeuze.appendChild(o);
  });
  $("verbTekst").value = VERB_VOORBEELDEN[0];
  verbKeuze.addEventListener("change", function () { $("verbTekst").value = VERB_VOORBEELDEN[+verbKeuze.value] || ""; });
  $("verbKnop").addEventListener("click", function () {
    var t = $("verbTekst").value.trim();
    var doos = $("verbUit");
    if (!t) { toonInRitme(doos, [{ tekst: "Plak eerst een stukje tekst, of kies een voorbeeld. Geen haast." }]); return; }
    var hr = window.TekstControle && window.TekstControle.controleer(t);
    if (hr) { toonInRitme(doos, [{ tekst: "Dat kan hier niet.", soort: "let" }]); return; }
    var stappen = controleer(t), stukjes = [], goed = 0;
    stappen.forEach(function (s) {
      if (!s[1].length) { goed++; stukjes.push({ tekst: s[0] + ": in orde.", soort: "goed" }); }
      else stukjes.push({ tekst: s[0] + ": " + s[1].join(" "), soort: "let" });
    });
    stukjes.push({ tekst: "Uitslag: " + goed + " van de 3 stappen in orde. Verbeter één ding tegelijk, en sla eerst je werk op.", soort: "slot" });
    toonInRitme(doos, stukjes);
  });

  pasToe();
  window.TipsSite = { kleur: function (id) { voorkeur.kleur = id; bewaar(); pasToe(); } };

  // ---------- Kopieerknoppen bij de startzinnen ----------
  function kopieerTekst(tekst) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(tekst);
    return new Promise(function (ok, fout) {
      var t = document.createElement("textarea");
      t.value = tekst; t.setAttribute("readonly", "");
      t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy") ? ok() : fout(); } catch (e) { fout(e); }
      document.body.removeChild(t);
    });
  }
  document.querySelectorAll(".zin .kopieer").forEach(function (knop) {
    knop.addEventListener("click", function () {
      var q = knop.parentElement.querySelector("q");
      kopieerTekst(q ? q.textContent : "").then(function () {
        knop.textContent = "Gekopieerd"; knop.classList.add("gelukt");
        setTimeout(function () { knop.textContent = "Kopieer"; knop.classList.remove("gelukt"); }, 1800);
      }, function () { knop.textContent = "Houd de zin ingedrukt om te kopiëren"; });
    });
  });

  // ---------- Installeren op Android ----------
  var instalknop = $("instalknop"), status = $("installstatus"), uitgesteld = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); uitgesteld = e; instalknop.hidden = false; });
  instalknop.addEventListener("click", function () {
    if (!uitgesteld) return;
    uitgesteld.prompt();
    uitgesteld.userChoice.then(function () { uitgesteld = null; instalknop.hidden = true; });
  });
  window.addEventListener("appinstalled", function () { status.textContent = "De tips staan nu op je beginscherm."; });
  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true) {
    status.textContent = "Je gebruikt de tips nu als app vanaf je beginscherm.";
  }

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Automatische update zonder te storen: de pagina herlaadt nooit zelf terwijl iemand leest.
    // Een nieuwe versie wordt stil klaargezet en gebruikt bij het volgende openen of wanneer je terugkomt op de pagina.
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
        function kijk() { try { reg.update().catch(function () {}); } catch (e) {} }
        kijk();
        document.addEventListener("visibilitychange", function () { if (!document.hidden) kijk(); });
      }).catch(function () {});
    });
  }

  // ---------- Makkelijk Leren app (klein gratis voorproefje) ----------
  // De gekozen leeftijdsgroep en de voortgang worden alleen op dit toestel bewaard (localStorage); er gaat niets naar internet.
  (function () {
    var FEEST_ML = "Gefeliciteerd, je bent geslaagd! Groetjes, Terri Van der Wende — de ontwerper.";
    var NIVEAUS = {"kind": {"naam": "Kind (6–12 jaar)", "k": [{"v": "Wat is een chatbot?", "h": "Denk aan een gesprek, maar dan met een computer.", "a": "Een chatbot is een computerprogramma waar je gewoon tegen typt. Het leest wat jij schrijft en geeft een antwoord in gewone zinnen.", "vb": "Het is net een berichtje sturen naar een vriend. Alleen praat je nu met een slim computerprogramma en niet met een echt mens.", "o": "Een chatbot is een computer waar je tegen typt."}, {"v": "Wat doe je als je iets niet snapt?", "h": "Je mag altijd nog een keer vragen.", "a": "Dan typ je: leg het nog eens uit, maar makkelijker. Een chatbot wordt niet boos en heeft alle tijd voor je.", "vb": "Als je een som op school niet snapt, vraag je de juf om het nog een keer te laten zien. Dat mag hier ook.", "o": "Nog een keer vragen mag altijd."}, {"v": "Wat doe je als een antwoord raar klinkt?", "h": "Je hoeft het niet alleen uit te zoeken.", "a": "Dan vraag je het aan een groot mens dat je kent, zoals papa, mama of de juf. Een chatbot kan namelijk ook fouten maken.", "vb": "Stel dat de chatbot zegt dat een koe vijf poten heeft. Dan lach je even en vraag je aan mama of dat klopt.", "o": "Klinkt het raar? Vraag een groot mens."}], "t": [{"v": "Hoeveel vragen stel je het liefst per keer?", "o": ["Eén vraag", "Tien vragen tegelijk", "Geen enkele vraag"], "g": 0, "w": "Eén vraag per keer is het makkelijkst. Dan krijg je een kort antwoord dat je goed kunt lezen.", "h": "Denk aan een gesprek: je praat ook niet over tien dingen tegelijk. Kijk nog eens rustig en kies opnieuw."}, {"v": "Een antwoord klinkt heel gek. Wat doe je?", "o": ["Ik vraag een groot mens om mee te kijken", "Ik geloof het meteen", "Ik zeg tegen niemand iets"], "g": 0, "w": "Een groot mens kan met je meekijken. Dan weet je zeker of het klopt.", "h": "Je hoeft het niet alleen te weten. Wie kan er met je meekijken?"}]}, "jongere": {"naam": "Jongere (13–17 jaar)", "k": [{"v": "Waarom kijk je een antwoord van een chatbot na?", "h": "Zelfs slimme programma's vergissen zich weleens.", "a": "Een chatbot kan fouten maken, ook als het antwoord heel zeker klinkt. Daarom kijk je belangrijke dingen na bij een tweede bron, zoals een officiële website of je schoolboek.", "vb": "Je wilt voor een spreekbeurt weten hoe hoog een berg is. De chatbot noemt een getal. Jij zoekt het ook op in je schoolboek, voor de zekerheid.", "o": "Belangrijk? Kijk het na bij een tweede bron."}, {"v": "Hoe stel je een goede vraag?", "h": "Zeg wat je wilt, voor wie het is en hoe het eruit moet zien.", "a": "Zeg wat je wilt weten, voor wie het is en hoe het antwoord eruit moet zien, bijvoorbeeld een kort lijstje. Hoe duidelijker je vraag, hoe beter het antwoord.", "vb": "Niet: Vertel iets over vulkanen. Maar wel: Leg in vijf korte punten uit hoe een vulkaan werkt, voor een klasgenoot van veertien.", "o": "Zeg wat, voor wie en hoe, dan wordt het antwoord beter."}, {"v": "Wat doe je met een moeilijke tekst?", "h": "Je mag om een makkelijkere versie vragen.", "a": "Je vraagt om uitleg in gewone taal, stap voor stap, met een voorbeeld erbij. Snap je het dan nog niet, dan vraag je het gewoon nog een keer.", "vb": "Je krijgt een lastige tekst voor geschiedenis. Je typt: leg dit uit alsof ik twaalf ben, in drie stappen. Nu snap je het wel.", "o": "Lastige tekst? Vraag om gewone taal en een voorbeeld."}], "t": [{"v": "Wat doe je met een belangrijk antwoord van een chatbot?", "o": ["Zelf nakijken bij een tweede bron", "Meteen geloven", "Doorsturen zonder te lezen"], "g": 0, "w": "Een tweede bron geeft je zekerheid. Zo houd jij zelf de leiding over wat je gelooft en doorstuurt.", "h": "Een chatbot kan zich vergissen. Wat zou jij doen voordat je het gelooft?"}, {"v": "Je vraag is vaag en het antwoord past niet. Wat helpt het best?", "o": ["Meer vertellen: voor wie en hoe het moet zijn", "Dezelfde vraag tien keer sturen", "Opgeven"], "g": 0, "w": "Met meer uitleg snapt de chatbot beter wat je bedoelt. Dan past het antwoord meestal veel beter.", "h": "Een vage vraag geeft een vaag antwoord. Wat kun je erbij vertellen?"}]}, "volwassene": {"naam": "Volwassene (18+)", "k": [{"v": "Waar helpt een chatbot je bij?", "h": "Denk aan uitleg, schrijven, plannen en leren.", "a": "Een chatbot helpt bij uitleg, schrijven, plannen en leren. Jij blijft zelf de baas over wat je ermee doet.", "vb": "Je wilt een nette brief aan de gemeente schrijven. De chatbot maakt een eerste opzet. Jij leest hem door, past hem aan en bepaalt of je hem verstuurt.", "o": "De chatbot helpt, jij beslist."}, {"v": "Waarom vraag je om bronnen?", "h": "Met een bron kun je het zelf controleren.", "a": "Met een bron kun je zelf nakijken of het antwoord klopt. Een antwoord zonder bron is lastiger te controleren.", "vb": "Je leest een gezondheidstip. Je vraagt: op welke website staat dit? Dan open je die site en kijk je zelf.", "o": "Vraag om een bron, dan kun je het zelf nakijken."}, {"v": "Wat doe je als het eerste antwoord niet goed is?", "h": "Je hoeft niet helemaal opnieuw te beginnen.", "a": "Je vraagt door of je stelt de vraag anders. Je mag vertellen wat er niet klopte. Je hoeft niet opnieuw te beginnen.", "vb": "De chatbot maakt een reisplan dat te druk is. Je typt: maak het rustiger, met meer pauzes. Het plan wordt meteen beter.", "o": "Niet goed? Vraag door, begin niet opnieuw."}], "t": [{"v": "Wie beslist wat je met een antwoord van een chatbot doet?", "o": ["Jijzelf", "De chatbot", "Niemand"], "g": 0, "w": "Jij beslist. De chatbot geeft een voorstel en jij bepaalt wat je ermee doet.", "h": "Een chatbot geeft alleen een voorstel. Wie mag er kiezen?"}, {"v": "Je krijgt een antwoord met een getal of datum die je belangrijk vindt. Wat doe je?", "o": ["Controleren bij een betrouwbare bron", "Het zo opschrijven", "Het aan iedereen doorvertellen"], "g": 0, "w": "Getallen en data kunnen verkeerd zijn. Even controleren kost weinig tijd en voorkomt fouten.", "h": "Wat is verstandig voordat je iets belangrijks opschrijft of doorvertelt?"}]}};
    var ML_SLEUTEL = "makkelijkLerenVoortgang";
    var ml = { groep: null, i: 0, om: false, tb: 0, klaar: false, goed: 0, af: false, bekeken: [] };
    var groepen = document.querySelectorAll(".mlgroep");
    function getal(x, max) { x = parseInt(x, 10); return (isNaN(x) || x < 0) ? 0 : (x > max ? max : x); }
    function leesAlles() {
      try { var v = JSON.parse(localStorage.getItem(ML_SLEUTEL) || "null"); return (v && typeof v === "object") ? v : null; }
      catch (e) { return null; }
    }
    function schrijfAlles(v) { try { localStorage.setItem(ML_SLEUTEL, JSON.stringify(v)); } catch (e) {} }
    function instellingen() {
      var v = {};
      try { v = JSON.parse(localStorage.getItem(SLEUTEL) || "{}") || {}; } catch (e) { v = {}; }
      var thema = "";
      try { thema = localStorage.getItem("blauw467.uiterlijk.site") || ""; } catch (e) { thema = ""; }
      return { kleur: v.kleur || null, prikkelarm: !!v.prikkelarm, tempo: v.tempo || null, thema: thema };
    }
    function bewaarMl() {
      if (!ml.groep) return;
      var v = leesAlles() || {};
      if (!v.per || typeof v.per !== "object") v.per = {};
      v.groep = ml.groep;
      v.per[ml.groep] = { i: ml.i, om: !!ml.om, tb: ml.tb, klaar: !!ml.klaar, goed: ml.goed, af: !!ml.af, bekeken: ml.bekeken };
      v.instellingen = instellingen();
      schrijfAlles(v);
    }
    function alinea(tekst, klas) { var p = document.createElement("p"); p.textContent = tekst; if (klas) { p.className = klas; } return p; }
    function knop(tekst, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "kopieer"; b.textContent = tekst; b.addEventListener("click", fn); return b; }
    function toonKaart() {
      var n = NIVEAUS[ml.groep], k = n.k[ml.i], el = $("mlKaart");
      $("mlTeller").textContent = "Kaartje " + (ml.i + 1) + " van " + n.k.length + " · " + n.naam;
      el.textContent = ""; $("mlHintTekst").textContent = "";
      if (ml.om) {
        el.appendChild(alinea(k.a));
        el.appendChild(alinea("Een voorbeeld uit het gewone leven: " + k.vb));
        el.appendChild(alinea("Om te onthouden: " + k.o, "mlonthoud"));
      } else {
        el.appendChild(alinea(k.v));
      }
      $("mlHint").hidden = ml.om;
      $("mlDraai").textContent = ml.om ? "Terug naar de vraag" : "Draai om";
    }
    function zetOptiesUit(vak) {
      Array.prototype.forEach.call(vak.querySelectorAll("button"), function (b) { b.setAttribute("aria-disabled", "true"); });
    }
    function toonTerugblik() {
      var n = NIVEAUS[ml.groep].t.length;
      if (ml.af) {
        $("mlTbVolgende").hidden = true; $("mlTbOpties").textContent = ""; $("mlTbVraag").textContent = "Je hebt alle vragen gehad."; $("mlTbTip").textContent = ""; $("mlTbTeller").textContent = ""; $("mlTbTwijfel").hidden = true;
        $("mlFeest").hidden = false; $("mlFeest").textContent = FEEST_ML + " Je had " + ml.goed + " van de " + n + " vragen in één keer goed.";
        return;
      }
      var t = NIVEAUS[ml.groep].t[ml.tb], vak = $("mlTbOpties");
      $("mlTbTeller").textContent = "Vraag " + (ml.tb + 1) + " van " + n + ". Rustig aan.";
      $("mlTbVraag").textContent = t.v; $("mlFeest").hidden = true; $("mlTbTwijfel").hidden = false;
      vak.textContent = "";
      t.o.forEach(function (o, i) {
        vak.appendChild(knop(o, function () {
          if (ml.klaar) { return; }
          if (i === t.g) {
            ml.klaar = true;
            if (!ml.fout) ml.goed++;
            $("mlTbTip").textContent = "Goed zo! " + t.w;
            zetOptiesUit(vak);
            $("mlTbTwijfel").hidden = true;
            $("mlTbVolgende").textContent = ml.tb + 1 < n ? "Volgende vraag" : "Afronden";
            $("mlTbVolgende").hidden = false;
            bewaarMl();
          } else {
            ml.fout = true;
            $("mlTbTip").textContent = "Bijna. Kijk nog eens rustig, je mag opnieuw kiezen. Tip: " + t.h;
          }
        }));
      });
      if (ml.klaar) {
        $("mlTbTip").textContent = "Goed zo! " + t.w;
        zetOptiesUit(vak);
        $("mlTbTwijfel").hidden = true;
        $("mlTbVolgende").textContent = ml.tb + 1 < n ? "Volgende vraag" : "Afronden";
        $("mlTbVolgende").hidden = false;
      } else {
        $("mlTbTip").textContent = "";
        $("mlTbVolgende").hidden = true;
      }
    }
    function kiesGroep(g, uitOpslag) {
      var v = leesAlles(), p = (v && v.per && v.per[g]) ? v.per[g] : null;
      var n = NIVEAUS[g];
      ml.groep = g; ml.fout = false;
      ml.i = p ? getal(p.i, n.k.length - 1) : 0;
      ml.om = p ? !!p.om : false;
      ml.tb = p ? getal(p.tb, n.t.length - 1) : 0;
      ml.klaar = p ? !!p.klaar : false;
      ml.goed = p ? getal(p.goed, n.t.length) : 0;
      ml.af = p ? !!p.af : false;
      ml.bekeken = (p && p.bekeken instanceof Array) ? p.bekeken : [];
      Array.prototype.forEach.call(groepen, function (o) { o.setAttribute("aria-pressed", o.getAttribute("data-groep") === g ? "true" : "false"); });
      $("mlDeel").hidden = false;
      toonKaart(); toonTerugblik();
      bewaarMl();
      if (uitOpslag && $("mlBewaard")) {
        $("mlBewaard").hidden = false;
        $("mlBewaard").textContent = "Welkom terug. Je ging verder waar je was gebleven: " + n.naam + ", kaartje " + (ml.i + 1) + " van " + n.k.length + ".";
      }
    }
    Array.prototype.forEach.call(groepen, function (b) {
      b.addEventListener("click", function () {
        if ($("mlBewaard")) $("mlBewaard").hidden = true;
        kiesGroep(b.getAttribute("data-groep"), false);
      });
    });
    if ($("mlDraai")) {
      $("mlDraai").addEventListener("click", function () {
        if (!ml.groep) return;
        ml.om = !ml.om;
        if (ml.om && ml.bekeken.indexOf(ml.i) < 0) ml.bekeken.push(ml.i);
        toonKaart(); bewaarMl();
      });
      $("mlVolgende").addEventListener("click", function () { if (!ml.groep) return; ml.i = (ml.i + 1) % NIVEAUS[ml.groep].k.length; ml.om = false; toonKaart(); bewaarMl(); });
      $("mlHint").addEventListener("click", function () { if (!ml.groep) return; $("mlHintTekst").textContent = "Hint: " + NIVEAUS[ml.groep].k[ml.i].h; });
      $("mlTbTwijfel").addEventListener("click", function () { if (!ml.groep || ml.klaar) return; $("mlTbTip").textContent = "Geen probleem, twijfelen mag altijd. Tip: " + NIVEAUS[ml.groep].t[ml.tb].h + " Kies daarna rustig een antwoord."; });
      $("mlTbVolgende").addEventListener("click", function () {
        if (!ml.groep) return;
        if (ml.tb + 1 < NIVEAUS[ml.groep].t.length) { ml.tb++; ml.klaar = false; ml.fout = false; toonTerugblik(); }
        else { ml.af = true; toonTerugblik(); }
        bewaarMl();
      });
    }
    if ($("mlWis")) {
      $("mlWis").addEventListener("click", function () { $("mlWisVraag").hidden = false; $("mlWisKlaar").textContent = ""; $("mlWisJa").focus(); });
      $("mlWisNee").addEventListener("click", function () { $("mlWisVraag").hidden = true; $("mlWis").focus(); });
      $("mlWisJa").addEventListener("click", function () {
        try { localStorage.removeItem(ML_SLEUTEL); } catch (e) {}
        ml = { groep: null, i: 0, om: false, tb: 0, klaar: false, goed: 0, af: false, bekeken: [] };
        Array.prototype.forEach.call(groepen, function (o) { o.setAttribute("aria-pressed", "false"); });
        $("mlDeel").hidden = true;
        if ($("mlBewaard")) $("mlBewaard").hidden = true;
        $("mlWisVraag").hidden = true;
        $("mlWisKlaar").textContent = "Klaar. Je opgeslagen voortgang is gewist.";
        $("mlWis").focus();
      });
    }
    // Bij terugkomst: verder waar je was gebleven.
    (function () {
      var v = leesAlles();
      if (v && v.groep && NIVEAUS[v.groep]) kiesGroep(v.groep, true);
    })();
  })();
})();
