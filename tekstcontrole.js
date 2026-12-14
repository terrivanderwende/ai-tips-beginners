var TekstControle = (function () {
  var A = [[104,117,115,115,101,108], [114,101,101,112,115,99,97,110,110,101,114]].map(function (c) { return String.fromCharCode.apply(null, c); });
  var B = [[119,97,97,107,104,111,110,100], [119,97,116,99,104,100,111,103]].map(function (c) { return String.fromCharCode.apply(null, c); });
  var C = [[111,110,116,99,105,106,102,101,114], [111,110,100,101,114,99,105,106,102,101,114], [111,110,116,115,108,101,117,116,101,108], [100,101,99,114,121,112,116], [119,97,99,104,116,119,111,111,114,100], [112,97,115,115,119,111,114,100], [112,105,110,99,111,100,101], [98,101,118,101,105,108,105,103], [115,108,101,117,116,101,108], [99,111,100,101], [116,111,101,103,97,110,103], [115,108,111,116], [99,114,97,99,107], [104,97,99,107], [107,114,97,97,107], [107,114,97,107,101,110], [98,114,117,116,101]].map(function (c) { return String.fromCharCode.apply(null, c); });
  var LEET = {"0": "o", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i", "|": "l"};
  function basis(t) {
    t = String(t == null ? "" : t).toLowerCase();
    if (t.normalize) t = t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    return t.replace(/\u0455/g, "s").replace(/\u0435/g, "e").replace(/\u04bb/g, "h").replace(/\u0456/g, "i").replace(/\u043e/g, "o").replace(/\u0430/g, "a");
  }
  function leet(t, een) { return t.replace(/[013457@$!|]/g, function (c) { return c === "1" ? een : LEET[c]; }); }
  function los(t) { return t.replace(/[^a-z]+/g, ""); }
  function plat(t) { return los(t).replace(/(.)\1+/g, "$1"); }
  function vorm(lijst) { return lijst.map(function (w) { return plat(w); }); }
  var HA = vorm(A), HB = vorm(B), HC = vorm(C);
  var AL = A.map(los), BL = B.map(los), CL = C.map(los);
  function bevat(p, lijst) { var i; for (i = 0; i < lijst.length; i++) if (p.indexOf(lijst[i]) >= 0) return true; return false; }
  function stukjes(t) {
    var uit = {}, n = 0, m, re = /"([^"]{1,16})"|\u201c([^\u201d]{1,16})\u201d|'([^']{1,16})'|\u0060([^\u0060]{1,16})\u0060/g;
    while ((m = re.exec(t)) !== null && n < 60) { var s = los(basis(m[1] || m[2] || m[3] || m[4] || "")); if (s && !uit[s]) { uit[s] = 1; n++; } }
    return uit;
  }
  function samen(doel, uit) {
    var ok = [true], i, j;
    for (i = 1; i <= doel.length; i++) { ok[i] = false; for (j = 0; j < i && !ok[i]; j++) if (ok[j] && uit[doel.slice(j, i)] && !(j === 0 && i === doel.length)) ok[i] = true; }
    return ok[doel.length];
  }
  function samenGevonden(lijst, uit) { var i; for (i = 0; i < lijst.length; i++) if (samen(lijst[i], uit)) return true; return false; }
  function afgeleiden(tekst) {
    var t = String(tekst == null ? "" : tekst).slice(0, 20000), lijst = [t], uitgepakt;
    uitgepakt = t.replace(/\\u([0-9a-f]{4})|\\x([0-9a-f]{2})|&#x([0-9a-f]+);|&#(\d+);|%([0-9a-f]{2})/gi, function (m, a, b, c, d, e) {
      var n = a ? parseInt(a, 16) : b ? parseInt(b, 16) : c ? parseInt(c, 16) : d ? parseInt(d, 10) : parseInt(e, 16);
      return n > 31 && n < 127 ? String.fromCharCode(n) : " ";
    });
    if (uitgepakt !== t) lijst.push(uitgepakt);
    (t.match(/[A-Za-z0-9+\/]{8,}={0,2}/g) || []).slice(0, 20).forEach(function (tok) {
      try { var b = tok; while (b.length % 4) b += "="; lijst.push(atob(b)); } catch (er) {}
    });
    lijst.push(t.replace(/[a-z]/gi, function (c) { var s = c <= "Z" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - s + 13) % 26 + s); }));
    lijst.push(t.split("").reverse().join(""));
    return lijst;
  }
  function onderzoek(tekst) {
    var uit = {a: false, b: false, c: false}, a = afgeleiden(tekst), i, j, v, p, st, s;
    for (i = 0; i < a.length; i++) {
      v = basis(a[i]); v = [v, leet(v, "i"), leet(v, "l")]; st = stukjes(a[i]);
      for (j = 0; j < v.length; j++) {
        p = plat(v[j]);
        if (bevat(p, HA)) uit.a = true;
        if (bevat(p, HB)) uit.b = true;
        if (bevat(p, HC)) uit.c = true;
      }
      s = {}; Object.keys(st).forEach(function (k) { s[los(leet(k, "l"))] = 1; s[los(leet(k, "i"))] = 1; });
      if (samenGevonden(AL, s)) uit.a = true;
      if (samenGevonden(BL, s)) uit.b = true;
      if (samenGevonden(CL, s)) uit.c = true;
    }
    return uit;
  }
    function controleer(tekst) {
    var o = onderzoek(tekst);
    if (!o.a) return null;
    if (o.b || o.c) return {melding: "Dat kan hier niet.", tip: ""};
    return null;
  }
  return {controleer: controleer};
})();
