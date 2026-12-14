// tik leert: opzoeken (Wikipedia en Wiktionary, zonder sleutel), korte notities, overhoren met herhalen, leren van correcties.
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
// Alles wat van internet komt wordt alleen als tekst behandeld (nooit als HTML).
import { normaliseer, schoonTekst } from "./tik.js";

export const INTERVALLEN = [1, 2, 4, 8, 16];
export const DAG = 86400000;
export class OfflineFout extends Error {}
export class BronFout extends Error {}

const STOP = new Set(["de", "het", "een", "van", "en", "of", "in", "op", "aan", "met", "voor", "dat", "die", "dit", "deze", "is", "zijn", "was", "waren", "wordt", "worden", "werd", "ook", "naar", "bij", "als", "door", "over", "uit", "tot", "om", "te", "er", "maar", "niet", "wel", "nog", "dan", "ik", "je", "jij", "mij", "mijn", "we", "wij", "wat", "wie", "hoe", "waar", "waarom", "wanneer", "heb", "hebben", "heeft", "had", "kan", "kun", "wil", "zou", "meer", "veel", "alle", "onder", "tussen", "tegen", "zoals", "zodat", "omdat", "terwijl", "tijdens", "vooral", "meestal", "hierbij", "waarbij", "waarin", "daarmee", "hiervan"]);
const COMMANDO = new Set(["oercode", "tiktaal", "betekenis", "bestudeer", "bestuderen", "studeer", "overhoor", "overhoren", "artikel", "wetboek", "strafrecht", "hallo", "help", "vergadering", "vergaderingen", "notulen", "besproken", "afgesproken", "terug", "opzoeken", "zoek"]);

export const sleutelVan = (o) => normaliseer(o).replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim().replace(/^(?:de|het|een) /, "");
export const stam = (w) => (w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 3)));
export const tokensVan = (t, extraStop) => [...new Set(normaliseer(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOP.has(w) && !(extraStop && extraStop.has(w))))];

// ---------- tekst schoonmaken en in zinnen knippen ----------
export function schoonBrontekst(t) {
  let s = schoonTekst(t, 20000).replace(/\s+/g, " ");
  for (let i = 0; i < 3; i++) s = s.replace(/\([^()]*\)/g, " ");
  s = s.replace(/\[[^\]]{0,40}\]/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
  return s;
}
const AFKORTING = /(?:^|\s)(?:bijv|o\.a|d\.w\.z|enz|ca|nr|dr|ir|mr|prof|st|vs|blz|jr|sr|resp|m\.b\.t|t\.o\.v|nov|dec|jan|feb|apr|aug|sept|okt)\.$/i;
export function zinnen(t) {
  const uit = []; let start = 0;
  for (const m of t.matchAll(/[.!?](?=\s+[\p{Lu}\d"„'‘“])/gu)) {
    const eind = m.index + 1, stuk = t.slice(start, eind);
    if (AFKORTING.test(stuk) || /(?:^|\s)\p{L}\.$/u.test(stuk) || /\d\.$/.test(stuk)) continue;
    uit.push(stuk.trim()); start = eind;
  }
  const rest = t.slice(start).trim(); if (rest) uit.push(rest);
  return uit.filter(Boolean);
}
export function kortAntwoord(t, max = 320) {
  const z = zinnen(schoonBrontekst(t)); let uit = "";
  for (const s of z) { if (uit && (uit + " " + s).length > max) break; uit = uit ? uit + " " + s : s; }
  if (uit.length > max) uit = uit.slice(0, uit.lastIndexOf(" ", max) > 40 ? uit.lastIndexOf(" ", max) : max) + "…";
  return uit;
}

// ---------- internet (alleen Wikipedia en Wiktionary, geen sleutels, geen cookies) ----------
export async function haalJson(url, haal) {
  let r;
  try { r = await haal(url, { credentials: "omit", referrerPolicy: "no-referrer", redirect: "follow" }); }
  catch (e) { throw new OfflineFout(String(e && e.message || e)); }
  if (!r.ok) throw new BronFout("De bron gaf een fout (" + r.status + ").");
  try { return await r.json(); } catch { throw new BronFout("De bron gaf iets onleesbaars."); }
}
const veiligeUrl = (u, host) => { try { const x = new URL(u); return x.protocol === "https:" && x.hostname === host ? x.href : ""; } catch { return ""; } };
const zoekVraag = (v) => schoonTekst(v, 300).replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);

function relevant(tokens, titel, tekst) {
  if (!tokens.length) return true;
  const hooi = normaliseer(titel + " " + tekst.slice(0, 400)).split(/[^a-z0-9]+/);
  const n = tokens.filter((t) => hooi.some((w) => w.startsWith(stam(t)))).length;
  return n >= Math.ceil(tokens.length / 2);
}

export async function wikipediaZoek(vraag, haal, n = 3) {
  const q = zoekVraag(vraag); if (!q) return [];
  const u = "https://nl.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&generator=search&gsrlimit=" + n +
    "&gsrsearch=" + encodeURIComponent(q) + "&prop=extracts%7Cinfo&inprop=url&exintro=1&explaintext=1&exsentences=6&exlimit=" + n;
  const d = await haalJson(u, haal);
  const paginas = Array.isArray(d && d.query && d.query.pages) ? d.query.pages : [];
  const tokens = tokensVan(q);
  return paginas.filter((p) => p && typeof p.title === "string" && typeof p.extract === "string" && p.extract.trim())
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
    .map((p) => ({ naam: "Wikipedia", titel: schoonTekst(p.title, 200), tekst: schoonBrontekst(p.extract), url: veiligeUrl(p.fullurl, "nl.wikipedia.org") }))
    .filter((p) => p.tekst.length > 20 && !/kan verwijzen naar|verwijst naar:|zie ook:$/i.test(p.tekst.slice(0, 200)) && relevant(tokens, p.titel, p.tekst));
}

const SOORTEN = "Zelfstandig naamwoord|Werkwoord|Bijvoeglijk naamwoord|Bijwoord|Voornaamwoord|Voorzetsel|Telwoord|Voegwoord|Tussenwerpsel|Lidwoord|Eigennaam|Hulpwerkwoord";
export function parseWiktionary(extract) {
  const t = schoonTekst(extract, 60000);
  const nl = t.indexOf("== Nederlands =="); if (nl < 0) return null;
  let deel = t.slice(nl + 16); const volgende = deel.search(/\n== [^=]/); if (volgende >= 0) deel = deel.slice(0, volgende);
  const kop = new RegExp("^={3,5}\\s*(" + SOORTEN + ")\\s*={3,5}\\s*$", "mi").exec(deel); if (!kop) return null;
  let rest = deel.slice(kop.index + kop[0].length); const einde = rest.search(/^={3,5}\s*\S/m); if (einde >= 0) rest = rest.slice(0, einde);
  const regels = rest.split("\n").map((r) => r.trim()).filter(Boolean); regels.shift(); // eerste regel = woordvorm
  const defs = [];
  for (const r of regels) {
    if (r.startsWith("▸") || r.startsWith("[") || /^\p{Lu}/u.test(r)) continue;
    const s = schoonBrontekst(r.replace(/^(?:\([^)]*\)[,\s]*)+/, "").replace(/^(?:in|on)?ergatief\s+|^(?:on)?overgankelijk\s+|^[,\s]+/i, "")).replace(/\s+$/, "");
    if (s.length >= 8 && s.length <= 220) defs.push(s);
    if (defs.length >= 3) break;
  }
  return defs.length ? { soort: kop[1].toLowerCase(), betekenissen: defs } : null;
}
export async function wiktionaryOpzoeken(woord, haal) {
  const w = zoekVraag(woord); if (!w || w.split(" ").length > 1) return null;
  const u = "https://nl.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&explaintext=1&titles=" + encodeURIComponent(w);
  const d = await haalJson(u, haal);
  const p = d && d.query && Array.isArray(d.query.pages) ? d.query.pages[0] : null;
  if (!p || p.missing || typeof p.extract !== "string") return null;
  const r = parseWiktionary(p.extract); if (!r) return null;
  return { naam: "Wiktionary", titel: schoonTekst(p.title, 100), soort: r.soort, betekenissen: r.betekenissen, url: "https://nl.wiktionary.org/wiki/" + encodeURIComponent(p.title) };
}
export async function wikipediaPaginaTekst(titel, haal) {
  const u = "https://nl.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&exintro=1&explaintext=1&exsentences=6&titles=" + encodeURIComponent(titel);
  const d = await haalJson(u, haal);
  const p = d && d.query && Array.isArray(d.query.pages) ? d.query.pages[0] : null;
  return p && !p.missing && typeof p.extract === "string" ? schoonBrontekst(p.extract) : null;
}

// ---------- korte notities maken ----------
export function maakNotities(bronnen) {
  const punten = [], gezien = new Set(), lijst = [];
  const toe = (tekst, bron) => { const k = normaliseer(tekst).slice(0, 40); if (!gezien.has(k) && punten.length < 7) { gezien.add(k); punten.push({ tekst, bron }); } };
  let wi = 0;
  for (const b of bronnen) {
    lijst.push({ naam: b.naam, titel: b.titel, url: b.url || "" });
    if (b.naam === "Wikipedia") {
      const max = [3, 2, 1][wi++] ?? 1;
      zinnen(b.tekst).filter((z) => z.length >= 25 && z.length <= 220).slice(0, max).forEach((z) => toe(z, "Wikipedia"));
    } else if (b.naam === "Wiktionary") {
      b.betekenissen.slice(0, 2).forEach((m) => toe(b.titel + " (" + b.soort + "): " + m.replace(/[.\s]+$/, "") + ".", "Wiktionary"));
    }
  }
  return { punten, bronnen: lijst };
}

// ---------- overhoren ----------
export function maakCloze(punt) {
  const w = [...String(punt).matchAll(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu)];
  let beste = null;
  for (const m of w) {
    const x = m[0], cijfers = /^\d{3,}$/.test(x), woord = /^[\p{L}-]{5,}$/u.test(x) && !STOP.has(normaliseer(x)) && m.index > 0;
    if (!cijfers && !woord) continue;
    const prio = cijfers ? 2 : 1;
    if (!beste || prio > beste.prio || (prio === beste.prio && x.length >= beste.x.length)) beste = { x, i: m.index, prio };
  }
  if (!beste) return null;
  return { vraag: punt.slice(0, beste.i) + "_____" + punt.slice(beste.i + beste.x.length), antwoord: beste.x };
}
function afstand(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
export function controleerAntwoord(gegeven, goed) {
  const n = (s) => normaliseer(s).replace(/[^a-z0-9]+/g, "");
  const a = n(gegeven), b = n(goed);
  if (!a) return false;
  if (a === b) return true;
  return b.length >= 6 && afstand(a, b) <= (b.length >= 10 ? 2 : 1);
}
export function planHerhaling(h, goed, nu) {
  const stap = goed ? Math.min(h.stap + 1, 50) : 0;
  const dagen = INTERVALLEN[Math.min(stap, INTERVALLEN.length - 1)];
  return { stap, volgende: new Date(nu + dagen * DAG).toISOString(), laatst: new Date(nu).toISOString(), goed: h.goed + (goed ? 1 : 0), fout: h.fout + (goed ? 0 : 1), dagen };
}
export const isTeLaat = (n, nu) => Date.parse(n.herhaling.volgende) <= nu;

export function datumKort(iso) {
  try { return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long" }).format(new Date(iso)); } catch { return iso.slice(0, 10); }
}

// ---------- onderwerp kiezen en vragen herkennen ----------
export function kiesOnderwerp(berichten, notities) {
  const gedaan = new Set(notities.map((n) => n.onderwerp));
  const stats = new Map(); let i = 0;
  for (const b of berichten.slice(-300)) {
    i++;
    if (b.wie !== "terri" || /^(?:oercode|terug|tiktaal|betekenis|naam|alle namen|help|bestudeer|studeer|overhoor|artikel|wet|nee|hallo|ja|stop|weet ik niet)/i.test(b.tekst.trim())) continue;
    for (const w of normaliseer(b.tekst).split(/[^a-z0-9]+/)) {
      if (w.length < 5 || STOP.has(w) || COMMANDO.has(w) || gedaan.has(w)) continue;
      const s = stats.get(w) || { n: 0, laatst: 0 }; s.n++; s.laatst = i; stats.set(w, s);
    }
  }
  let beste = null;
  for (const [w, s] of stats) if (!beste || s.n > beste.s.n || (s.n === beste.s.n && s.laatst > beste.s.laatst)) beste = { w, s };
  return beste ? beste.w : null;
}

export function vraagOnderwerp(tekst) {
  const t = String(tekst).trim().replace(/[?!.]+$/, "").trim(), l = t.toLowerCase();
  let m = l.match(/^(?:wat betekent|wat is de betekenis van|betekenis van|wat wil zeggen)\s+(?:het woord\s+)?(.+)$/);
  if (m) return { soort: "woord", onderwerp: m[1].trim() };
  m = l.match(/^(?:wat is|wat zijn|wie is|wie was|wie waren|wat was|waar ligt|waar is|vertel(?: me)?(?: iets| meer)? over|wat weet je (?:over|van)|leg uit:?|zoek op:?|zoek)\s+(?:een |de |het )?(.+)$/);
  if (m) return { soort: "wiki", onderwerp: m[1].trim() };
  if (t.length >= 3 && t.length <= 80 && t.split(/\s+/).length <= 9) return { soort: "wiki", onderwerp: t };
  return null;
}

export function correctieHerkennen(tekst, heeftOnderwerp) {
  const t = String(tekst).trim();
  const schoon = (s) => schoonTekst(s.trim(), 800).replace(/[\s.!]+$/, "").trim();
  let m = t.match(/^(?:nee|neen|nope|fout|onjuist|dat klopt niet|klopt niet|dat is niet zo|dat is niet juist)[\s,.:!;-]+(?:maar\s+)?(?:het\s+(?:is|was|moet|wordt)|dat\s+(?:is|moet)|het juiste antwoord is)\s+(?:juist\s+)?([\s\S]{2,})$/i);
  if (m) return schoon(m[1]) || null;
  if (heeftOnderwerp) { m = t.match(/^(?:nee|neen|fout|onjuist)[\s,.:!;-]+([\s\S]{4,})$/i); if (m) return schoon(m[1]) || null; }
  return null;
}

// ---------- zoeken in eigen geheugen (vergaderingen, persoonlijk, geleerd) ----------
const GEHEUGEN_STOP = new Set(["vergadering", "vergaderingen", "notulen", "besproken", "afgesproken", "afspraak", "afspraken", "gezegd", "gedaan", "besluit", "besluiten", "hebben", "onze", "weet", "heb", "jij", "over", "mij", "mijn"]);
export function zoekGeheugen(G, vraag, soorten = ["vergaderingen", "persoonlijk", "feiten", "notities"], max = 3) {
  const tokens = tokensVan(vraag, GEHEUGEN_STOP).map(stam);
  if (!tokens.length) return [];
  const items = [];
  if (soorten.includes("vergaderingen")) for (const v of G.vergaderingen) items.push({ soort: "vergadering", titel: v.titel, datum: v.datum, regels: v.punten });
  if (soorten.includes("persoonlijk")) for (const p of G.persoonlijk) items.push({ soort: "persoonlijk", titel: p.onderwerp, regels: [p.tekst] });
  if (soorten.includes("feiten")) for (const f of G.feiten) items.push({ soort: "feit", titel: f.titel, regels: [f.tekst] });
  if (soorten.includes("notities")) for (const n of G.notities) items.push({ soort: "notitie", titel: n.titel, regels: n.punten.map((p) => p.tekst) });
  const uit = [];
  for (const it of items) {
    const woorden = normaliseer(it.titel + " " + it.regels.join(" ")).split(/[^a-z0-9]+/);
    const titelN = normaliseer(it.titel);
    let gevonden = 0, score = 0;
    for (const t of tokens) { const k = woorden.filter((w) => w.startsWith(t)).length; if (k) { gevonden++; score += Math.min(k, 4) + (titelN.includes(t) ? 3 : 0); } }
    if (gevonden >= Math.min(2, tokens.length) && gevonden >= Math.ceil(tokens.length / 2)) {
      const goede = it.regels.filter((r) => { const rn = normaliseer(r); return tokens.some((t) => rn.includes(t)); });
      uit.push({ ...it, gevonden, score, regels: (goede.length ? goede : it.regels).slice(0, 3) });
    }
  }
  uit.sort((a, b) => b.gevonden - a.gevonden || b.score - a.score);
  return uit.slice(0, max);
}
