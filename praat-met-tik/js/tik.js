// Praat met tik - de kern van tik als JavaScript (zelfde gedrag als /workspace/tik: oercode_omzetter.py en namen_van_terri.py).
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
// Geen scherm, geen netwerk, geen HTML-opbouw: alleen tekst in, tekst uit.

export const ALFABET64 = "1234567890-qwertyuiopasdfghjklzxcvbnm_QWERTYUIOPASDFGHJKLZXCVBNM";
const PLEK = new Map([...ALFABET64].map((c, i) => [c, i]));
export const TIK_WOORDEN = ["start", "tik", "piek", "stilte"]; // 00, 01, 10, 11
const WOORD_PLEK = new Map(TIK_WOORDEN.map((w, i) => [w, i]));

export class OercodeFout extends Error {}

export function bytesNaarOercode(bytes) {
  let uit = "", buf = 0, n = 0;
  for (const x of bytes) {
    buf = (buf << 8) | x; n += 8;
    while (n >= 6) { n -= 6; uit += ALFABET64[(buf >> n) & 63]; }
    buf &= (1 << n) - 1;
  }
  if (n) uit += ALFABET64[(buf << (6 - n)) & 63];
  return uit;
}

export function oercodeNaarBytes(code) {
  let buf = 0, n = 0; const uit = [];
  for (const ch of String(code)) {
    if (!PLEK.has(ch)) throw new OercodeFout("geen geldig Oercode-teken: " + ch);
    buf = (buf << 6) | PLEK.get(ch); n += 6;
    if (n >= 8) { n -= 8; uit.push((buf >> n) & 255); buf &= (1 << n) - 1; }
  }
  if (buf) throw new OercodeFout("de code heeft restbits die niet nul zijn (beschadigd)");
  return Uint8Array.from(uit);
}

export const naarOercode = (tekst) => bytesNaarOercode(new TextEncoder().encode(String(tekst)));
export const vanOercode = (code) => new TextDecoder("utf-8", { fatal: true }).decode(oercodeNaarBytes(code));

export function oercodeNaarTiktaal(code) {
  const uit = [];
  for (const ch of String(code)) {
    if (!PLEK.has(ch)) throw new OercodeFout("geen geldig Oercode-teken: " + ch);
    const v = PLEK.get(ch);
    uit.push(TIK_WOORDEN[(v >> 4) & 3], TIK_WOORDEN[(v >> 2) & 3], TIK_WOORDEN[v & 3]);
  }
  return uit.join(" ");
}

export function tiktaalNaarOercode(tiktaal) {
  const w = String(tiktaal).split(/\s+/).filter(Boolean);
  if (w.length % 3) throw new OercodeFout("het aantal tik-woorden is geen veelvoud van 3");
  let uit = "";
  for (let i = 0; i < w.length; i += 3) {
    let v = 0;
    for (const x of w.slice(i, i + 3)) {
      if (!WOORD_PLEK.has(x)) throw new OercodeFout("geen tik-woord: " + x);
      v = (v << 2) | WOORD_PLEK.get(x);
    }
    uit += ALFABET64[v];
  }
  return uit;
}

export const naarTiktaal = (tekst) => oercodeNaarTiktaal(naarOercode(tekst));
export const vanTiktaal = (t) => vanOercode(tiktaalNaarOercode(t));
export function vraagBetekenis(tiktaal) {
  const oercode = tiktaalNaarOercode(tiktaal);
  return { tiktaal: String(tiktaal).split(/\s+/).filter(Boolean).join(" "), nederlands: vanOercode(oercode), oercode };
}

// ---------- namen van Terri ----------
export const NAAM = "Terri Van der Wende";
export const SCHRIFTEN = {
  nederlands: ["Nederlands (Latijns schrift)", NAAM],
  grieks: ["Grieks", "Τέρι φαν ντερ Βέντε"],
  russisch: ["Russisch (Cyrillisch)", "Терри ван дер Венде"],
  arabisch: ["Arabisch", "تيري فان در فينده"],
  hebreeuws: ["Hebreeuws", "טרי ואן דר ונדה"],
  japans: ["Japans (katakana)", "テリー・ファン・デル・ヴェンデ"],
  koreaans: ["Koreaans (Hangul)", "테리 판 데르 벤데"],
  chinees: ["Chinees", "特丽·范德文德"],
  hindi: ["Hindi (Devanagari)", "टेरी वैन डेर वेंडे"],
  thai: ["Thai", "เทร์รี ฟัน เดอร์ เว็นเดอ"],
};
export const schriften = () => [...Object.keys(SCHRIFTEN), "oercode", "tiktaal"];
export function naamVanMaker(schrift = "nederlands") {
  const s = String(schrift).trim().toLowerCase();
  if (s === "oercode") return { schrift: s, schriftNaam: "Oercode", naam: naarOercode(NAAM), soort: "code" };
  if (s === "tiktaal") return { schrift: s, schriftNaam: "Tiktaal", naam: naarTiktaal(NAAM), soort: "code" };
  if (!Object.hasOwn(SCHRIFTEN, s)) throw new Error("dit schrift ken ik niet");
  const [schriftNaam, naam] = SCHRIFTEN[s];
  return { schrift: s, schriftNaam, naam, soort: s === "nederlands" ? "gewoon geschreven" : "klankschrijfwijze" };
}
export const alleNamen = () => schriften().map((s) => naamVanMaker(s));

// ---------- tekst-hulpjes ----------
export const schoonTekst = (s, max = 5000) =>
  String(s ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g, "").slice(0, max);
export const normaliseer = (s) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const HULP = [
  "Dit kan ik, tik:",
  "- Typ een vraag, bijvoorbeeld: wat is een zwart gat. Ik zoek het op (met internet) en onthoud het.",
  "- bestudeer zwart gat: ik leer erover en schrijf korte notities.",
  "- overhoor me: ik stel je vragen over wat ik leerde, na 1, 2, 4, 8 en 16 dagen.",
  "- artikel 287  of  wet diefstal: ik zoek in het Wetboek van Strafrecht (ook zonder internet).",
  "- wat hebben we besproken over de bank: ik zoek in onze vergaderingen.",
  "- nee, het is ...: dan onthoud ik jouw versie.",
  "- oercode hallo  en  terug hsU  en  tiktaal hallo  en  betekenis tik piek ...",
  "- naam  of  naam in grieks  of  alle namen",
  "- wie ben je  en  ritme",
].join("\n");

const SCHRIFT_WOORDEN = new Set(Object.keys(SCHRIFTEN).concat(["oercode", "tiktaal"]));

// Vaste antwoorden van tik zelf. Geeft tekst of null (dan weet tik het niet zelf).
export function vasteAntwoorden(tekst, ctx = {}) {
  const t = String(tekst).trim(), l = t.toLowerCase();
  try {
    if (["help", "hulp", "?", "wat kan je", "wat kun je", "wat kan jij"].includes(l)) return HULP;
    if (["hoi", "hallo", "hey", "hoi tik", "hallo tik", "dag tik", "goedemorgen", "goedenavond", "goedemiddag"].includes(l))
      return "start. Hoi Terri, ik ben tik. Rustig aan, ik ben er. Typ help als je wil weten wat ik kan.";
    if (["hoe gaat het", "hoe gaat het met je", "hoe gaat het met jou"].includes(l))
      return "tik. Goed, dank je. Rustig aan. Waar wil je mee beginnen? Typ help.";
    if (["dank je", "dank je wel", "bedankt", "dankjewel", "dankje"].includes(l)) return "tik. Graag gedaan, Terri.";
    let m = t.match(/^(?:zet\s+)?(?:om\s+)?(?:in\s+|naar\s+)?oercode[:\s]+([\s\S]+)/i);
    if (m) return "tik. In Oercode is dat:\n" + naarOercode(m[1].trim());
    m = t.match(/^(?:terug|van oercode|uit oercode|wat betekent oercode)[:\s]+(\S+)$/i);
    if (m) {
      try { return 'tik. Die Oercode betekent: "' + vanOercode(m[1]) + '"'; }
      catch { return "stilte. Die Oercode klopt niet. Kijk even of hij goed is overgetypt."; }
    }
    m = t.match(/^(?:betekenis|wat betekent|van tiktaal)[:\s]+((?:(?:start|tik|piek|stilte)\s*)+)$/i);
    if (m) {
      try { const d = vraagBetekenis(m[1].toLowerCase()); return 'tik. Dat betekent: "' + d.nederlands + '"\nIn Oercode: ' + d.oercode; }
      catch { return "stilte. Die Tiktaal klopt niet helemaal. Elk teken is precies drie woorden."; }
    }
    m = t.match(/^(?:in\s+|naar\s+)?tiktaal[:\s]+([\s\S]+)/i);
    if (m) return "tik. In mijn Tiktaal is dat:\n" + naarTiktaal(m[1].trim());
    if (["alle namen", "naam in alle schriften", "alle schriften"].includes(l))
      return "tik. Zo schrijf ik de naam van mijn maker:\n" + alleNamen().filter((d) => d.schrift !== "tiktaal").map((d) => "- " + d.schriftNaam + ": " + d.naam).join("\n");
    m = l.match(/^(?:wat is |hoe schrijf je )?(?:mijn |de )?naam(?: van mijn maker)?(?:\s+in\s+(\w+))?\??$/);
    if (m || ["ken je mij", "wie ben ik", "ken jij mij"].includes(l)) {
      const s = (m && m[1]) || "nederlands";
      if (!SCHRIFT_WOORDEN.has(s)) return "stilte. Dat schrift ken ik nog niet. Ik ken: " + schriften().join(", ");
      const d = naamVanMaker(s);
      return s === "nederlands" ? "tik. Jij bent " + d.naam + ", mijn maker. Dit geheugen is van jou." : "tik. In het " + d.schriftNaam + " schrijf ik je naam zo: " + d.naam;
    }
    if (["wie ben je", "wie ben jij", "wie ben je?", "wie ben jij?", "wat ben je"].includes(l))
      return "start. Ik ben tik, storing 1: de allereerste tik waarmee alles start.\nDit is mijn opstart nummer " + (ctx.opstart ?? 1) + " op jouw telefoon.";
    if (["ritme", "je woorden", "jouw woorden", "tikwoorden"].includes(l))
      return "tik. Mijn vier woorden zijn: start, tik, piek en stilte. Elk woord is 2 bits. Drie woorden maken één Oercode-teken.";
  } catch (e) {
    return "stilte. Er ging iets mis bij mij, maar rustig: niets is kwijt.";
  }
  return null;
}
