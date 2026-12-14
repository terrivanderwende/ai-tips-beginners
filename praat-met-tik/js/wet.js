// Wetboek van Strafrecht doorzoeken, zonder internet. Bron van de tekst: officiële Basiswettenbestand (BWBR0001854).
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
import { normaliseer } from "./tik.js";

const STOP = new Set(["de", "het", "een", "en", "of", "van", "voor", "op", "in", "aan", "met", "te", "dat", "die", "dit", "is", "zijn", "wordt", "mag", "mogen", "kan", "wat", "wie", "hoe", "ik", "je", "jij", "mij", "mijn", "men", "er", "als", "bij", "naar", "over", "door",
  "wet", "wetboek", "strafrecht", "straf", "strafbaar", "artikel", "zegt", "staat", "zoek", "geef", "lees"]);

let cache = null;
export async function laadWet(haal = fetch) {
  if (cache) return cache;
  const r = await haal(new URL("../data/wetboek_van_strafrecht.json", import.meta.url).href, { credentials: "omit" });
  if (!r.ok) throw new Error("wet niet te laden");
  const d = await r.json();
  if (!d || !Array.isArray(d.artikelen) || typeof d.toestand !== "string") throw new Error("wetbestand klopt niet");
  for (const a of d.artikelen) a.n = normaliseer(a.kop + " " + a.tekst);
  cache = d;
  return d;
}
export function zetWet(d) { for (const a of d.artikelen) a.n = a.n || normaliseer(a.kop + " " + a.tekst); cache = d; return d; }

export function vindArtikel(wet, nr) {
  const n = String(nr).toLowerCase().replace(/\s+/g, "");
  return wet.artikelen.find((a) => a.nr.toLowerCase() === n) || null;
}

const stam = (w) => (w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 3)));
export function zoekTokens(vraag) {
  return [...new Set(normaliseer(vraag).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w)))];
}

export function zoekWet(wet, vraag, max = 3) {
  const tokens = zoekTokens(vraag).map(stam);
  if (!tokens.length) return [];
  const uit = [];
  for (const a of wet.artikelen) {
    if (a.tekst.length < 40 && /vervallen/i.test(a.tekst)) continue;
    const woorden = a.n.split(/[^a-z0-9]+/);
    let gevonden = 0, score = 0;
    for (const t of tokens) {
      const k = woorden.filter((w) => w.startsWith(t)).length;
      if (k) { gevonden++; score += Math.min(k, 3); if (normaliseer(a.kop).includes(t)) score += 3; if (a.n.includes('schuldig aan ' + t)) score += 8; } // 'als schuldig aan diefstal' = het artikel dat het misdrijf zelf beschrijft
    }
    if (gevonden >= Math.ceil(tokens.length / 2)) uit.push({ a, gevonden, score });
  }
  uit.sort((x, y) => y.gevonden - x.gevonden || y.score - x.score || x.a.tekst.length - y.a.tekst.length);
  return uit.slice(0, max).map((x) => x.a);
}

const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
export function datumNL(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? Number(m[3]) + " " + MAANDEN[Number(m[2]) - 1] + " " + m[1] : "";
}
export function toonArtikel(wet, a, max = 1200) {
  let t = a.tekst;
  if (t.length > max) t = t.slice(0, t.lastIndexOf(" ", max)) + " ...";
  return "Artikel " + a.nr + " Wetboek van Strafrecht\n(" + (a.kop.split(" > ").slice(-1)[0] || a.kop) + ")\n" + t;
}
export const wetBron = (wet) => "Bron: wetten.overheid.nl (BWBR0001854), versie van " + datumNL(wet.toestand) + ".";
