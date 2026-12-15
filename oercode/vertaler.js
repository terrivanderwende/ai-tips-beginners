/* Oercode-vertaler voor de website. Zet Oercode (QWERTY-vorm, Terri's eigen bitcode) om naar de code die je kiest.
   Overgezet uit /workspace/oercode/qwerty_tabel.py, /workspace/oercode/exoercode_omzetter.py en tik's /workspace/tik/oercode_omzetter.py.
   Copyright (c) 2026 Terri Van der Wende. Alles gebeurt in je eigen browser. */
(function (root) {
  "use strict";
  var ALFABET64 = "1234567890-qwertyuiopasdfghjklzxcvbnm_QWERTYUIOPASDFGHJKLZXCVBNM";
  var OUD_ALFABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  var PLEK = {}; for (var i = 0; i < 64; i++) PLEK[ALFABET64[i]] = i;
  var KOPPEN = { VWG: "u", VWGz: "u", GL1: "u", VWB: "u", PTB: "u", PT1: "s", PT2: "s" };
  var TIK = ["start", "tik", "piek", "stilte"];

  function Fout(m) { var e = new Error(m); e.oercodeFout = true; return e; }

  function bytesNaarTekst(b) {
    var uit = "", buf = 0, n = 0;
    for (var k = 0; k < b.length; k++) {
      buf = (buf << 8) | b[k]; n += 8;
      while (n >= 6) { n -= 6; uit += ALFABET64[(buf >> n) & 63]; }
      buf &= (1 << n) - 1;
    }
    if (n) uit += ALFABET64[(buf << (6 - n)) & 63];
    return uit;
  }
  function tekstNaarBytes(t) {
    if (t.length % 4 === 1) throw Fout("De code is afgekapt of beschadigd (onmogelijke lengte).");
    var buf = 0, n = 0, uit = [];
    for (var k = 0; k < t.length; k++) {
      var c = t[k];
      if (!(c in PLEK)) throw Fout("Dit is geen geldig Oercode-teken: " + c);
      buf = (buf << 6) | PLEK[c]; n += 6;
      if (n >= 8) { n -= 8; uit.push((buf >> n) & 255); buf &= (1 << n) - 1; }
    }
    if (buf) throw Fout("De code heeft restbits die niet nul zijn (beschadigd).");
    return uit;
  }
  function zonderSpaties(s) { return String(s).replace(/\s+/g, ""); }
  function leesKop(code) {
    var t = zonderSpaties(code);
    if (t.indexOf(":") < 0) throw Fout("Geen code: de kop (zoals VWBQ:) ontbreekt.");
    var p = t.indexOf(":");
    return [t.slice(0, p), t.slice(p + 1)];
  }
  function b64url(b) {
    var s = "", A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    return hercodeer(b, A).replace(/=+$/, "");
  }
  function hercodeer(b, A) {
    var uit = "", buf = 0, n = 0;
    for (var k = 0; k < b.length; k++) {
      buf = (buf << 8) | b[k]; n += 8;
      while (n >= 6) { n -= 6; uit += A[(buf >> n) & 63]; }
      buf &= (1 << n) - 1;
    }
    if (n) uit += A[(buf << (6 - n)) & 63];
    while (uit.length % 4) uit += "=";
    return uit;
  }
  // Oercode met kop (VWBQ: ...) -> Ex-oercode (VWB: ...), zoals qwerty_tabel.code_uit_qwerty
  function codeUitQwerty(code) {
    var kb = leesKop(code), kop = kb[0], body = kb[1];
    if (kop.length < 2 || kop[kop.length - 1] !== "Q" || !(kop.slice(0, -1) in KOPPEN))
      throw Fout("Geen Oercode met kop (verwacht een kop als VWBQ: of PTBQ:).");
    var oud = kop.slice(0, -1), b = tekstNaarBytes(body);
    if (!b.length) throw Fout("Lege code.");
    if (KOPPEN[oud] === "u") return oud + ":" + b64url(b);
    return oud + ":" + hercodeer(b, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/");
  }
  function naarBytesVanInvoer(invoer) {
    var t = zonderSpaties(invoer);
    if (!t) throw Fout("Typ eerst een Oercode.");
    if (/^EBQ:|^EB:/.test(t)) throw Fout("Dit is een ingepakte Oercode (EBQ: of EB:). Die kan deze vertaler niet uitpakken. Gebruik een gewone Oercode, zoals hsU.");
    var kop = null;
    if (t.indexOf(":") >= 0) {
      var kb = leesKop(t); kop = kb[0]; t = kb[1];
      if (kop[kop.length - 1] !== "Q" || !(kop.slice(0, -1) in KOPPEN)) throw Fout("Onbekende kop: " + kop + ": (verwacht bijvoorbeeld VWBQ: of PTBQ:).");
      if (!t) throw Fout("Lege code.");
    }
    return { bytes: tekstNaarBytes(t), kop: kop, kaal: t };
  }
  function hex(b) { return b.map(function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(" "); }
  function bin(b) { return b.map(function (x) { var s = x.toString(2); while (s.length < 8) s = "0" + s; return s; }).join(" "); }
  function naarTiktaal(kaal) {
    var uit = [];
    for (var k = 0; k < kaal.length; k++) {
      var v = PLEK[kaal[k]];
      uit.push(TIK[(v >> 4) & 3], TIK[(v >> 2) & 3], TIK[v & 3]);
    }
    return uit.join(" ");
  }
  function tekstVanBytes(b) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(b)); }
    catch (e) { throw Fout("Deze Oercode wordt geen leesbare tekst. Kies dan binair of hexadecimaal."); }
  }
  /* Vertaal een Oercode naar de gekozen code. doel: tekst | exoercode | binair | hex | tiktaal */
  function vertaal(invoer, doel) {
    var r = naarBytesVanInvoer(invoer);
    if (doel === "tekst") return tekstVanBytes(r.bytes);
    if (doel === "binair") return bin(r.bytes);
    if (doel === "hex") return hex(r.bytes);
    if (doel === "tiktaal") return naarTiktaal(r.kaal);
    if (doel === "exoercode") {
      if (r.kop) return codeUitQwerty(r.kop + ":" + r.kaal);
      var A = OUD_ALFABET, uit = "", buf = 0, n = 0;
      for (var k = 0; k < r.bytes.length; k++) {
        buf = (buf << 8) | r.bytes[k]; n += 8;
        while (n >= 6) { n -= 6; uit += A[(buf >> n) & 63]; }
        buf &= (1 << n) - 1;
      }
      if (n) uit += A[(buf << (6 - n)) & 63];
      return uit;
    }
    throw Fout("Onbekende keuze.");
  }
  function tekstNaarOercode(tekst) { return bytesNaarTekst(Array.from(new TextEncoder().encode(tekst))); }

  root.Oercode = { ALFABET64: ALFABET64, vertaal: vertaal, tekstNaarOercode: tekstNaarOercode, codeUitQwerty: codeUitQwerty };
})(typeof window !== "undefined" ? window : globalThis);
