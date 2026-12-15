/* Lessen Oercode. Copyright (c) 15 december 2026 Terri Van der Wende. */
(function () {
  "use strict";
  var L = [{"t":"Wat is een bit?","u":["Een computer kent maar twee tekens: 0 en 1. Zo'n 0 of 1 heet een bit.","Met 8 bits samen heb je een byte. Eén letter, zoals de a, is in de computer één byte."],"v":"De letter a is in de computer: 01100001.","o":["kies","Hoeveel bits heeft één byte?",["8","6","2"],"8"],"h":"Een byte heeft 8 bits."},{"t":"Van tekst naar bits","u":["Elke letter heeft een eigen nummer. Dat nummer wordt in bits geschreven.","Zo wordt elk woord een rij van nullen en enen."],"v":"a = 01100001, b = 01100010, c = 01100011.","o":["typ","Welke letter is 01100010? Typ de letter.",["b"]],"h":"01100010 is de b."},{"t":"Wat is Oercode?","u":["Oercode is de eigen bitcode van Terri Van der Wende. Het is een manier om bits op te schrijven met tekens die je op het toetsenbord kunt typen.","Oercode pakt steeds 6 bits bij elkaar. Met 6 bits kun je 64 verschillende waarden maken, dus Oercode heeft 64 tekens."],"v":"Het woord ik wordt in Oercode: hsU","o":["kies","Hoeveel bits pakt Oercode per teken?",["6","8","2"],"6"],"h":"Oercode pakt 6 bits per teken."},{"t":"Het alfabet in toetsenbordvolgorde","u":["De 64 tekens van Oercode staan in de volgorde van het toetsenbord (QWERTY). Eerst de cijferrij, dan de rij met q, dan de rij met a, dan de rij met z. Daarna komen de hoofdletters.","Het hele alfabet is: 1234567890-qwertyuiopasdfghjklzxcvbnm_QWERTYUIOPASDFGHJKLZXCVBNM"],"v":"Plek 0 is 1, plek 1 is 2, en plek 11 is q.","o":["typ","Welk teken staat op plek 0? Typ het teken.",["1"]],"h":"Op plek 0 staat 1, het eerste teken van de cijferrij."},{"t":"Van woord naar Oercode","u":["Stap 1: elke letter wordt een byte van 8 bits.","Stap 2: zet alle bits achter elkaar.","Stap 3: knip de rij in stukjes van 6 bits. Elk stukje krijgt zijn Oercode-teken.","Blijven er aan het eind minder dan 6 bits over, dan worden ze met nullen aangevuld."],"v":"ik: i = 01101001, k = 01101011. Samen: 011010 010110 1011. Aangevuld: 011010 010110 101100. Dat geeft h s U.","o":["typ","Wat wordt ik in Oercode?",["hsU"]],"h":"ik wordt hsU. Let op de hoofdletter U."},{"t":"Oercode terug naar tekst","u":["Terugvertalen gaat andersom: elk Oercode-teken wordt weer 6 bits, en elke 8 bits worden weer een letter.","De vertaler op deze pagina doet dat voor je."],"v":"hsU wordt weer: ik","o":["typ","Welk woord is de Oercode hsU?",["ik"]],"h":"hsU is het woord ik."},{"t":"De Q achter de kop","u":["Sommige codes hebben een kop, zoals VWB: of PTB:. Een Q achter de kop betekent: dit is de nieuwe vorm, in toetsenbordvolgorde. Die nieuwe vorm heet Oercode.","Staat er geen Q, dan is het de oude vorm. Die heet Ex-oercode."],"v":"VWBQ:-dfy is Oercode. VWB:KXYQ is Ex-oercode.","o":["kies","Welke kop hoort bij Oercode, de nieuwe vorm?",["VWBQ:","VWB:","PTB:"],"VWBQ:"],"h":"De Q laat zien dat het Oercode is."},{"t":"Ex-oercode","u":["Ex-oercode gebruikt dezelfde bits, maar schrijft ze met een ander alfabet: eerst de hoofdletters, dan de kleine letters, dan de cijfers.","De bits blijven precies gelijk. Alleen het teken bij elke 6 bits is anders."],"v":"Oercode VWBQ:-dfy is Ex-oercode VWB:KXYQ. Allebei hebben ze dezelfde bits.","o":["kies","Wat is anders tussen Oercode en Ex-oercode?",["De tekens, niet de bits","De bits, niet de tekens","Niets"],"De tekens, niet de bits"],"h":"Alleen de tekens zijn anders. De bits blijven gelijk."},{"t":"De koppen van de codes","u":["Een kop zegt wat voor code het is. De koppen zijn: VWG, VWGz, GL1, VWB, PTB, PT1 en PT2.","In Oercode komt er een Q bij: VWGQ, VWGzQ, GL1Q, VWBQ, PTBQ, PT1Q en PT2Q.","VWB en PTB zijn korte codes: de gegevens zijn bit voor bit ingepakt."],"v":"PT1:AQF3AkEBdwKbFDwkAXcCQQF3AkHo wordt in Oercode PT1Q:1y6K1m52lA-j64Am1dk3yy6K1m8E.","o":["kies","Hoeveel koppen zijn er?",["7","3","10"],"7"],"h":"Er zijn 7 koppen: VWG, VWGz, GL1, VWB, PTB, PT1 en PT2."},{"t":"Terug naar binair en hexadecimaal","u":["Binair is de rij van nullen en enen zelf. Elke byte is 8 bits.","Hexadecimaal telt met 16 tekens: 0 tot en met 9 en a tot en met f. Elke byte wordt dan 2 tekens.","De vertaler kan Oercode naar allebei terugzetten."],"v":"ik is binair 01101001 01101011 en hexadecimaal 69 6b.","o":["typ","Hoeveel tekens heeft één byte in hexadecimaal? Typ het getal.",["2"]],"h":"Eén byte is 2 tekens in hexadecimaal."},{"t":"Tiktaal","u":["Tiktaal is de taal van tik, met vier woorden: start, tik, piek en stilte. Elk woord is 2 bits.","Elk Oercode-teken is 6 bits, dus elk Oercode-teken wordt precies 3 tik-woorden."],"v":"hsU wordt: tik piek piek tik tik piek piek stilte start","o":["kies","Hoeveel tik-woorden wordt één Oercode-teken?",["3","2","6"],"3"],"h":"Eén Oercode-teken wordt 3 tik-woorden."},{"t":"Als een code niet klopt","u":["Oercode is streng. Een teken dat niet in het alfabet staat, een afgekapte code of restbits die niet nul zijn, geeft een foutmelding. Er komt nooit stilletjes een andere code uit.","De tekens + / = en spaties horen niet bij Oercode."],"v":"hs+ geeft een fout, want + is geen Oercode-teken.","o":["kies","Wat doet Oercode bij een fout teken?",["Het geeft een foutmelding","Het raadt een code","Het slaat het teken over"],"Het geeft een foutmelding"],"h":"Oercode geeft een duidelijke foutmelding."}];
  var lijst = document.getElementById("lessenlijst");
  function el(tag, tekst, klasse) { var e = document.createElement(tag); if (tekst != null) e.textContent = tekst; if (klasse) e.className = klasse; return e; }
  L.forEach(function (les, i) {
    var d = el("div", null, "les");
    d.appendChild(el("h3", "Les " + (i + 1) + ": " + les.t));
    les.u.forEach(function (p) { d.appendChild(el("p", p)); });
    d.appendChild(el("p", les.v, "voorbeeld"));
    var o = el("div", null, "oefening");
    o.appendChild(el("p", les.o[1]));
    var melding = el("p", "", "melding");
    melding.setAttribute("role", "status");
    function klaar(goed) { melding.textContent = goed ? "Goed zo!" : "Nog niet. " + les.h; melding.className = "melding " + (goed ? "goed" : "fout"); }
    if (les.o[0] === "kies") {
      var k = el("div", null, "keuzes");
      les.o[2].forEach(function (opt) {
        var b = el("button", opt, "knop klein"); b.type = "button";
        b.addEventListener("click", function () { klaar(opt === les.o[3]); });
        k.appendChild(b);
      });
      o.appendChild(k);
    } else {
      var inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.setAttribute("aria-label", les.o[1]);
      var b2 = el("button", "Kijk na", "knop klein"); b2.type = "button"; b2.style.marginTop = "8px";
      b2.addEventListener("click", function () { klaar(inp.value.trim() === les.o[2][0]); });
      o.appendChild(inp); o.appendChild(document.createElement("br")); o.appendChild(b2);
    }
    o.appendChild(melding);
    d.appendChild(o);
    lijst.appendChild(d);
  });

  var invoer = document.getElementById("invoer"), doel = document.getElementById("doel"), uit = document.getElementById("uitkomst");
  function vertaal() {
    try { uit.textContent = window.Oercode.vertaal(invoer.value, doel.value); uit.className = "uitkomst"; }
    catch (e) { uit.textContent = e.message; uit.className = "uitkomst fout"; }
  }
  document.getElementById("vertaal").addEventListener("click", vertaal);
  doel.addEventListener("change", vertaal);
  var ti = document.getElementById("tekstin"), tu = document.getElementById("tekstuit");
  document.getElementById("maak").addEventListener("click", function () {
    tu.textContent = ti.value ? window.Oercode.tekstNaarOercode(ti.value) : "Typ eerst een tekst.";
  });
})();
