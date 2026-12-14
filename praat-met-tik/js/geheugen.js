// Het geheugen van tik: eigenaar Terri, JSON met versienummer, IndexedDB, versleuteling met PIN (AES-GCM + PBKDF2).
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
import { schoonTekst, NAAM } from "./tik.js";

export const FORMAAT = "helios-tik-geheugen";
export const FORMAAT_VERSLEUTELD = "helios-tik-geheugen-versleuteld";
export const VERSIE = 1;
export const EIGENAAR = NAAM;
export const MAX_BESTAND = 20 * 1024 * 1024;
export const ITERATIES = 600000;      // nieuw gemaakte sleutels
export const MIN_ITERATIES = 310000;  // alles daaronder weigeren we
export const MAX_ITERATIES = 5000000;
export const MAX_BERICHTEN = 2000;

export class GeheugenFout extends Error {}
export class PinFout extends Error {}

const LIJSTEN = ["berichten", "feiten", "notities", "correcties", "vergaderingen", "persoonlijk"];
const MAX_AANTAL = { berichten: 5000, feiten: 5000, notities: 1000, correcties: 2000, vergaderingen: 2000, persoonlijk: 1000 };

export function nieuwId(voorvoegsel = "") {
  const b = new Uint8Array(9); crypto.getRandomValues(b);
  return voorvoegsel + Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}
const nuIso = () => new Date().toISOString();

export function leeg(opstart = 0) {
  return { formaat: FORMAAT, versie: VERSIE, app: "Praat met tik", eigenaar: { naam: EIGENAAR }, gemaakt: nuIso(), bijgewerkt: nuIso(), opstart,
    berichten: [], feiten: [], notities: [], correcties: [], vergaderingen: [], persoonlijk: [] };
}

// ---------- controleren van een geheugen (ook bij elk bestand dat terugkomt) ----------
const TOEGESTANE_HOSTS = new Set(["nl.wikipedia.org", "nl.wiktionary.org", "wetten.overheid.nl"]);
function url(v) {
  if (v == null || v === "") return "";
  try { const u = new URL(String(v)); if (u.protocol === "https:" && TOEGESTANE_HOSTS.has(u.hostname) && !u.username && !u.password) return u.href.slice(0, 500); } catch {}
  return "";
}
function tekst(v, max, wat, mag_leeg = true) {
  if (typeof v !== "string") throw new GeheugenFout(wat + " moet tekst zijn");
  const s = schoonTekst(v, max + 1);
  if (s.length > max) throw new GeheugenFout(wat + " is te lang");
  if (!mag_leeg && !s.trim()) throw new GeheugenFout(wat + " is leeg");
  return s;
}
function iso(v, wat, mag_leeg = false) {
  if ((v == null || v === "") && mag_leeg) return "";
  if (typeof v !== "string" || v.length > 40 || !Number.isFinite(Date.parse(v))) throw new GeheugenFout(wat + " is geen datum");
  return v;
}
function getal(v, min, max, wat) {
  if (!Number.isInteger(v) || v < min || v > max) throw new GeheugenFout(wat + " is geen geldig getal");
  return v;
}
function idVan(v, wat) {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(v)) throw new GeheugenFout(wat + ": ongeldig nummer");
  return v;
}
function lijst(v, max, wat) {
  if (!Array.isArray(v) || v.length > max) throw new GeheugenFout(wat + " is geen lijst of te groot");
  return v;
}
function object(v, wat) {
  if (v === null || typeof v !== "object" || Array.isArray(v)) throw new GeheugenFout(wat + " klopt niet");
  return v;
}

const CHECK = {
  berichten(x) {
    const w = x.wie; if (w !== "terri" && w !== "tik") throw new GeheugenFout("bericht: wie klopt niet");
    const o = { id: idVan(x.id, "bericht"), tijd: iso(x.tijd, "bericht-tijd"), wie: w, tekst: tekst(x.tekst, 8000, "bericht") };
    if (x.onderwerp) o.onderwerp = tekst(x.onderwerp, 160, "onderwerp");
    if (x.bron) o.bron = tekst(x.bron, 60, "bron");
    if (x.url) o.url = url(x.url);
    return o;
  },
  feiten(x) {
    const o = { id: idVan(x.id, "feit"), tijd: iso(x.tijd, "feit-tijd"), onderwerp: tekst(x.onderwerp, 160, "onderwerp", false), titel: tekst(x.titel ?? x.onderwerp, 200, "titel"),
      tekst: tekst(x.tekst, 6000, "feit", false), bron: tekst(x.bron ?? "", 60, "bron"), url: url(x.url) };
    if (x.gecorrigeerd) o.gecorrigeerd = true;
    if (x.eerder !== undefined) o.eerder = lijst(x.eerder, 5, "eerder").map((e) => tekst(e, 6000, "eerder"));
    return o;
  },
  notities(x) {
    const h = object(x.herhaling, "herhaling");
    const o = { id: idVan(x.id, "notitie"), tijd: iso(x.tijd, "notitie-tijd"), onderwerp: tekst(x.onderwerp, 160, "onderwerp", false), titel: tekst(x.titel ?? x.onderwerp, 200, "titel"),
      punten: lijst(x.punten, 30, "punten").map((p) => { object(p, "punt"); return { tekst: tekst(p.tekst, 800, "punt", false), bron: tekst(p.bron ?? "", 60, "bron") }; }),
      bronnen: lijst(x.bronnen ?? [], 10, "bronnen").map((b) => { object(b, "bron"); return { naam: tekst(b.naam ?? "", 60, "bronnaam"), titel: tekst(b.titel ?? "", 200, "brontitel"), url: url(b.url) }; }),
      herhaling: { stap: getal(h.stap, 0, 50, "stap"), volgende: iso(h.volgende, "volgende"), laatst: iso(h.laatst, "laatst", true) || null, goed: getal(h.goed ?? 0, 0, 100000, "goed"), fout: getal(h.fout ?? 0, 0, 100000, "fout") } };
    if (x.gecontroleerd) o.gecontroleerd = iso(x.gecontroleerd, "gecontroleerd");
    if (x.geschiedenis !== undefined) o.geschiedenis = lijst(x.geschiedenis, 5, "geschiedenis").map((g) => { object(g, "geschiedenis"); return { tijd: iso(g.tijd, "tijd"), punten: lijst(g.punten, 30, "punten").map((p) => tekst(p, 800, "punt")) }; });
    return o;
  },
  correcties(x) {
    return { id: idVan(x.id, "correctie"), tijd: iso(x.tijd, "correctie-tijd"), onderwerp: tekst(x.onderwerp, 160, "onderwerp", false), vraag: tekst(x.vraag ?? "", 400, "vraag"), fout: tekst(x.fout ?? "", 2000, "fout"), goed: tekst(x.goed, 2000, "goed", false) };
  },
  vergaderingen(x) {
    return { id: idVan(x.id, "vergadering"), datum: iso(x.datum, "datum", true), titel: tekst(x.titel, 300, "titel", false),
      punten: lijst(x.punten, 300, "punten").map((p) => tekst(p, 3000, "punt")), bron: tekst(x.bron ?? "", 120, "bron") };
  },
  persoonlijk(x) {
    return { id: idVan(x.id, "persoonlijk"), onderwerp: tekst(x.onderwerp, 120, "onderwerp", false), tekst: tekst(x.tekst, 1500, "tekst", false) };
  },
};

export function valideer(invoer) {
  const d = object(invoer, "geheugen");
  if (d.formaat !== FORMAAT) throw new GeheugenFout("Dit is geen geheugenbestand van tik.");
  if (!Number.isInteger(d.versie) || d.versie < 1) throw new GeheugenFout("Het versienummer klopt niet.");
  if (d.versie > VERSIE) throw new GeheugenFout("Dit bestand komt van een nieuwere versie. Werk de app eerst bij.");
  const e = object(d.eigenaar, "eigenaar");
  if (typeof e.naam !== "string" || e.naam.trim().toLowerCase() !== EIGENAAR.toLowerCase()) throw new GeheugenFout("Dit geheugen is niet van " + EIGENAAR + ". Ik zet het niet terug.");
  const uit = { formaat: FORMAAT, versie: VERSIE, app: "Praat met tik", eigenaar: { naam: EIGENAAR }, gemaakt: iso(d.gemaakt ?? nuIso(), "gemaakt"), bijgewerkt: iso(d.bijgewerkt ?? nuIso(), "bijgewerkt"),
    opstart: getal(d.opstart ?? 0, 0, 1e9, "opstart") };
  for (const naam of LIJSTEN) {
    const bron = lijst(d[naam] ?? [], MAX_AANTAL[naam], naam), gezien = new Set();
    uit[naam] = bron.map((x, i) => {
      try { const o = CHECK[naam](object(x, naam)); if (gezien.has(o.id)) throw new GeheugenFout("dubbel nummer"); gezien.add(o.id); return o; }
      catch (f) { throw new GeheugenFout("Fout in " + naam + " nummer " + (i + 1) + ": " + (f.message || f)); }
    });
  }
  return uit;
}

export function voegSamen(huidig, nieuw) {
  const uit = structuredClone(huidig), stat = {};
  for (const naam of LIJSTEN) {
    const kaart = new Map(uit[naam].map((x) => [x.id, x]));
    let toe = 0;
    for (const x of nieuw[naam]) { if (!kaart.has(x.id)) toe++; kaart.set(x.id, x); }
    uit[naam] = [...kaart.values()];
    stat[naam] = { nieuw: toe, totaal: uit[naam].length };
  }
  uit.berichten.sort((a, b) => Date.parse(a.tijd) - Date.parse(b.tijd));
  if (uit.berichten.length > MAX_BERICHTEN) uit.berichten = uit.berichten.slice(-MAX_BERICHTEN);
  uit.opstart = Math.max(huidig.opstart, nieuw.opstart);
  uit.bijgewerkt = nuIso();
  return { geheugen: uit, stat };
}

// ---------- base64 ----------
export function naarB64(bytes) {
  let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function vanB64(b64) {
  if (typeof b64 !== "string" || b64.length > 40 * 1024 * 1024 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) throw new GeheugenFout("versleutelde data klopt niet");
  const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
}

// ---------- PIN: AES-256-GCM met sleutel uit PBKDF2-HMAC-SHA256 en een willekeurig zout ----------
const AAD = new TextEncoder().encode(FORMAAT + "|" + VERSIE);
export const nieuwZout = () => { const z = new Uint8Array(16); crypto.getRandomValues(z); return z; };

export async function leidSleutelAf(pin, zout, iteraties = ITERATIES) {
  if (!Number.isInteger(iteraties) || iteraties < MIN_ITERATIES || iteraties > MAX_ITERATIES) throw new GeheugenFout("Te weinig of te veel rondes in de versleuteling.");
  const basis = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(pin).normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: zout, iterations: iteraties }, basis, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function versleutel(sleutel, tekstIn) {
  const iv = new Uint8Array(12); crypto.getRandomValues(iv);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: AAD }, sleutel, new TextEncoder().encode(tekstIn)));
  return { iv: naarB64(iv), ct: naarB64(ct) };
}
export async function ontsleutel(sleutel, ivB64, ctB64) {
  const iv = vanB64(ivB64); if (iv.length !== 12) throw new GeheugenFout("versleutelde data klopt niet");
  try { return new TextDecoder("utf-8", { fatal: true }).decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: AAD }, sleutel, vanB64(ctB64))); }
  catch { throw new PinFout("De PIN klopt niet (of het bestand is beschadigd)."); }
}

// kluis = null (geen PIN) of { sleutel, kdf: { naam, iteraties, zout(b64) } }
export async function maakRecord(geheugen, kluis) {
  const json = JSON.stringify(geheugen);
  if (!kluis) return { v: 1, versleuteld: false, data: geheugen };
  const { iv, ct } = await versleutel(kluis.sleutel, json);
  return { v: 1, versleuteld: true, kdf: kluis.kdf, iv, ct };
}
export async function leesRecord(rec, kluis) {
  if (!rec.versleuteld) return valideer(rec.data);
  if (!kluis) throw new PinFout("PIN nodig");
  return valideer(JSON.parse(await ontsleutel(kluis.sleutel, rec.iv, rec.ct)));
}
export function kdfGeldig(k) {
  return k && k.naam === "PBKDF2-HMAC-SHA256" && Number.isInteger(k.iteraties) && k.iteraties >= MIN_ITERATIES && k.iteraties <= MAX_ITERATIES && typeof k.zout === "string" && vanB64(k.zout).length === 16;
}

// ---------- bestand om te bewaren en terug te zetten ----------
export async function maakBestand(geheugen, kluis) {
  const g = { ...geheugen, bijgewerkt: nuIso() };
  if (!kluis) return JSON.stringify(g, null, 1);
  const { iv, ct } = await versleutel(kluis.sleutel, JSON.stringify(g));
  return JSON.stringify({ formaat: FORMAAT_VERSLEUTELD, versie: VERSIE,
    versleuteling: { algoritme: "AES-256-GCM", kdf: "PBKDF2-HMAC-SHA256", iteraties: kluis.kdf.iteraties, zout: kluis.kdf.zout, iv }, data: ct }, null, 1);
}
export function bestandsnaam(versleuteld) {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return "tik-geheugen-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + (versleuteld ? "-met-pin" : "") + ".json";
}
// Eerste blik op een bestand: gewoon geheugen (al gecontroleerd) of versleuteld pakketje.
export function leesBestandTekst(inhoud) {
  if (typeof inhoud !== "string" || inhoud.length > MAX_BESTAND) throw new GeheugenFout("Het bestand is te groot of leeg.");
  let d; try { d = JSON.parse(inhoud); } catch { throw new GeheugenFout("Dit is geen geldig JSON-bestand."); }
  object(d, "bestand");
  if (d.formaat === FORMAAT_VERSLEUTELD) {
    if (d.versie !== VERSIE) throw new GeheugenFout("Onbekende versie van het versleutelde bestand.");
    const v = object(d.versleuteling, "versleuteling");
    if (v.algoritme !== "AES-256-GCM" || v.kdf !== "PBKDF2-HMAC-SHA256") throw new GeheugenFout("Onbekende versleuteling.");
    const kdf = { naam: "PBKDF2-HMAC-SHA256", iteraties: v.iteraties, zout: v.zout };
    if (!kdfGeldig(kdf)) throw new GeheugenFout("De versleuteling is niet sterk genoeg of klopt niet.");
    if (typeof v.iv !== "string" || typeof d.data !== "string") throw new GeheugenFout("Versleutelde data klopt niet.");
    return { soort: "versleuteld", kdf, iv: v.iv, ct: d.data };
  }
  return { soort: "gewoon", geheugen: valideer(d) };
}
export async function ontsleutelBestand(pakket, pinOfSleutel) {
  const sleutel = typeof pinOfSleutel === "string" ? await leidSleutelAf(pinOfSleutel, vanB64(pakket.kdf.zout), pakket.kdf.iteraties) : pinOfSleutel;
  return valideer(JSON.parse(await ontsleutel(sleutel, pakket.iv, pakket.ct)));
}

// ---------- IndexedDB ----------
export class Opslag {
  constructor(factory = globalThis.indexedDB, naam = "praat-met-tik") { this.f = factory; this.naam = naam; this.db = null; this.keten = Promise.resolve(); }
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((ok, fout) => {
      const r = this.f.open(this.naam, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("geheugen"); };
      r.onsuccess = () => { this.db = r.result; ok(this.db); };
      r.onerror = () => fout(r.error);
    });
  }
  async lees() { const db = await this.open(); return new Promise((ok, fout) => { const q = db.transaction("geheugen").objectStore("geheugen").get("terri"); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => fout(q.error); }); }
  schrijf(rec, sleutel = "terri") {
    const werk = this.keten.then(async () => { const db = await this.open(); await new Promise((ok, fout) => { const t = db.transaction("geheugen", "readwrite"); t.objectStore("geheugen").put(rec, sleutel); t.oncomplete = ok; t.onerror = () => fout(t.error); t.onabort = () => fout(t.error); }); });
    this.keten = werk.catch(() => {});
    return werk;
  }
}
