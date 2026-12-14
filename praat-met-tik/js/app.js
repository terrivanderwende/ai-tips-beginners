// Praat met tik - het scherm. Alles wat op het scherm komt gaat via textContent (nooit als HTML).
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
import { Brein } from "./brein.js";
import * as G from "./geheugen.js";
import { schoonTekst } from "./tik.js";

const $ = (id) => document.getElementById(id);
const el = (tag, klasse, tekst) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (tekst != null) e.textContent = tekst; return e; };
const VIJF_MINUTEN = 5 * 60 * 1000;
const staat = { mem: null, kluis: null, brein: null, opslag: null, geluid: false, mic: false, spraak: null, laatsteActie: Date.now(), vergrendeld: false, bezig: false, opslagFout: false, persist: null, fouten: 0, blokTot: 0, geladen: false };

// ---------- kleine hulpjes ----------
let meldTimer = 0;
function meld(tekst, lang = false) {
  $("melding").textContent = tekst;
  clearTimeout(meldTimer);
  if (tekst) meldTimer = setTimeout(() => { $("melding").textContent = ""; }, lang ? 15000 : 7000);
}
function zetStatus() {
  const delen = ["Bewaard op deze telefoon"];
  delen.push(staat.kluis ? "PIN aan" : "PIN uit");
  if (staat.opslagFout) delen.push("Opslaan lukt niet: bewaar een bestand");
  else if (staat.persist === false) delen.push("bewaar af en toe een bestand");
  $("status").textContent = delen.join(" · ");
  $("menu-pin").hidden = !!staat.kluis; $("menu-pin").textContent = "PIN instellen";
  $("menu-pin-uit").hidden = !staat.kluis; $("menu-slot").hidden = !staat.kluis;
  if (staat.kluis) { $("menu-pin-uit").textContent = "PIN uitzetten"; }
}
const actief = () => { staat.laatsteActie = Date.now(); };

// ---------- opslaan ----------
async function bewaar() {
  if (!staat.mem) return;
  staat.mem.bijgewerkt = new Date().toISOString();
  try { await staat.opslag.schrijf(await G.maakRecord(staat.mem, staat.kluis)); if (staat.opslagFout) { staat.opslagFout = false; zetStatus(); } }
  catch { staat.opslagFout = true; zetStatus(); }
}

// ---------- gesprek op het scherm ----------
function bronLink(url) {
  try { const u = new URL(url); if (u.protocol === "https:" && (u.hostname === "nl.wikipedia.org" || u.hostname === "nl.wiktionary.org")) { const a = el("a", "", "Open de bron"); a.href = u.href; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; } } catch {}
  return null;
}
function tekenBericht(b) {
  const w = el("div", "bericht " + (b.wie === "terri" ? "van-terri" : "van-tik"));
  w.append(el("div", "wie", b.wie === "terri" ? "Jij" : "tik"), el("div", "tekst", b.tekst));
  const a = b.url ? bronLink(b.url) : null; if (a) w.append(a);
  return w;
}
function opruimenChips() { for (const c of document.querySelectorAll("#log .chips")) c.remove(); }
function naarBeneden() { const l = $("log"); l.scrollTop = l.scrollHeight; }
function tekenAlles() {
  const log = $("log"); log.replaceChildren();
  for (const b of staat.mem.berichten.slice(-80)) log.append(tekenBericht(b));
  naarBeneden();
}
function voegBericht(wie, tekst, extra = {}) {
  const b = { id: G.nieuwId("b"), tijd: new Date().toISOString(), wie, tekst: schoonTekst(tekst, 7900) };
  if (extra.onderwerp) b.onderwerp = String(extra.onderwerp).slice(0, 160);
  if (extra.bron) b.bron = String(extra.bron).slice(0, 60);
  if (extra.url) b.url = String(extra.url).slice(0, 500);
  staat.mem.berichten.push(b);
  if (staat.mem.berichten.length > G.MAX_BERICHTEN) staat.mem.berichten.splice(0, staat.mem.berichten.length - G.MAX_BERICHTEN);
  opruimenChips();
  $("log").append(tekenBericht(b));
  if (extra.chips) {
    const c = el("div", "chips");
    for (const k of extra.chips) { const kn = el("button", "", k.label); kn.type = "button"; kn.addEventListener("click", () => stuur(k.tekst)); c.append(kn); }
    $("log").append(c);
  }
  naarBeneden();
  return bewaar();
}

async function stuur(invoer) {
  const tekst = schoonTekst(invoer, 1000).trim();
  if (!tekst || staat.bezig || !staat.brein) return;
  staat.bezig = true; actief();
  try {
    await voegBericht("terri", tekst);
    const wacht = el("div", "bericht van-tik wacht", "tik denkt na ..."); $("log").append(wacht); naarBeneden();
    let r;
    try { r = await staat.brein.antwoord(tekst); } catch { r = { tekst: "stilte. Er ging iets mis, maar rustig: niets is kwijt." }; }
    wacht.remove();
    if (r) { await voegBericht("tik", r.tekst, r); spreek(r.tekst); }
  } finally { staat.bezig = false; }
}

// ---------- geluid en microfoon: staan uit tot Terri zelf tikt ----------
function zetKnop(knop, staatEl, aan) { knop.setAttribute("aria-pressed", String(aan)); staatEl.textContent = aan ? "Nu: aan" : "Nu: uit"; }
function spreek(tekst) {
  if (!staat.geluid || !("speechSynthesis" in window)) return;
  const t = tekst.replace(/^(?:tik|start|stilte|piek)\.\s*/, "").replace(/_{3,}/g, "streepje").replace(/\s+/g, " ");
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t.slice(0, 1200)); u.lang = "nl-NL"; u.rate = 0.95;
  const stem = speechSynthesis.getVoices().find((v) => /^nl/i.test(v.lang)); if (stem) u.voice = stem;
  speechSynthesis.speak(u);
}
function geluidWissel() {
  actief(); staat.geluid = !staat.geluid; zetKnop($("geluid-knop"), $("geluid-staat"), staat.geluid);
  if (!("speechSynthesis" in window)) { meld("Voorlezen kan niet in deze app."); staat.geluid = false; zetKnop($("geluid-knop"), $("geluid-staat"), false); return; }
  if (staat.geluid) { speechSynthesis.cancel(); spreek("Het geluid staat aan."); } else speechSynthesis.cancel();
}
function stopMic() { try { staat.spraak && staat.spraak.stop(); } catch {} staat.mic = false; zetKnop($("mic-knop"), $("mic-staat"), false); }
function micWissel() {
  actief();
  if (staat.mic) { stopMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { meld("Spraak herkennen kan hier niet. Gebruik het microfoontje op het toetsenbord van je iPhone.", true); return; }
  const s = new SR(); s.lang = "nl-NL"; s.interimResults = false; s.continuous = false; s.maxAlternatives = 1;
  s.onresult = (e) => { const t = Array.from(e.results).map((r) => r[0].transcript).join(" "); $("invoer").value = (($("invoer").value + " " + t).trim()).slice(0, 1000); };
  s.onerror = (e) => { meld(e.error === "not-allowed" || e.error === "service-not-allowed" ? "De microfoon mag niet. Zet hem aan bij Instellingen." : "Luisteren lukt nu niet.", true); stopMic(); };
  s.onend = () => { staat.mic = false; zetKnop($("mic-knop"), $("mic-staat"), false); };
  staat.spraak = s;
  try { s.start(); staat.mic = true; zetKnop($("mic-knop"), $("mic-staat"), true); meld("Ik luister. Praat rustig. Daarna tik je zelf op Stuur."); } catch { meld("Luisteren lukt nu niet."); }
}

// ---------- PIN ----------
function vraagPin({ titel, uitleg, velden, controle }) {
  return new Promise((klaar) => {
    const d = $("pin-dialoog"), f = $("pin-formulier");
    $("pin-titel").textContent = titel; $("pin-uitleg").textContent = uitleg || ""; $("pin-fout").textContent = "";
    for (const [naam, id] of [["huidig", "huidig"], ["nieuw", "nieuw"], ["herhaal", "herhaal"]]) {
      const zien = velden.includes(naam); $("pin-" + id).hidden = !zien; $("pin-label-" + id).hidden = !zien; $("pin-" + id).value = "";
    }
    $("pin-label-huidig").textContent = velden.includes("nieuw") ? "Je huidige PIN" : "Je PIN";
    d.hidden = false; $("pin-" + velden[0]).focus();
    const sluit = (uit) => { d.hidden = true; f.onsubmit = null; $("pin-annuleer").onclick = null; for (const id of ["huidig", "nieuw", "herhaal"]) $("pin-" + id).value = ""; klaar(uit); };
    $("pin-annuleer").onclick = () => sluit(null);
    f.onsubmit = async (e) => {
      e.preventDefault(); $("pin-ok").disabled = true; $("pin-fout").textContent = "Even wachten ...";
      try {
        const w = { huidig: $("pin-huidig").value, nieuw: $("pin-nieuw").value, herhaal: $("pin-herhaal").value };
        const fout = await controle(w);
        if (fout) $("pin-fout").textContent = fout; else sluit(true);
      } catch { $("pin-fout").textContent = "Dat lukte niet. Probeer het nog eens."; }
      finally { $("pin-ok").disabled = false; }
    };
  });
}
const pinGoed = (p) => /^\d{6,12}$/.test(p);
async function maakKluis(pin) {
  const zout = G.nieuwZout();
  return { sleutel: await G.leidSleutelAf(pin, zout, G.ITERATIES), kdf: { naam: "PBKDF2-HMAC-SHA256", iteraties: G.ITERATIES, zout: G.naarB64(zout) } };
}
async function controleerHuidigePin(pin) {
  const rec = await staat.opslag.lees();
  if (!rec || !rec.versleuteld || !G.kdfGeldig(rec.kdf)) return false;
  if (Date.now() < staat.blokTot) return false;
  try { const s = await G.leidSleutelAf(pin, G.vanB64(rec.kdf.zout), rec.kdf.iteraties); await G.ontsleutel(s, rec.iv, rec.ct); staat.fouten = 0; return true; }
  catch { if (++staat.fouten >= 5) { staat.blokTot = Date.now() + 30000; staat.fouten = 0; } return false; }
}
const wachtTekst = () => (Date.now() < staat.blokTot ? "Te vaak fout. Wacht even 30 seconden." : "Die PIN klopt niet.");
const NIEUWE_UITLEG = "Kies 6 tot 12 cijfers, liefst 8 of meer. Vergeet je de PIN, dan kan niemand je geheugen nog lezen. Zet de PIN daarom ook in je kluis.";

async function pinInstellen() {
  const ok = await vraagPin({ titel: "PIN instellen", uitleg: NIEUWE_UITLEG, velden: ["nieuw", "herhaal"], controle: async (w) => {
    if (!pinGoed(w.nieuw)) return "Gebruik 6 tot 12 cijfers.";
    if (w.nieuw !== w.herhaal) return "De twee PINs zijn niet gelijk.";
    staat.kluis = await maakKluis(w.nieuw); await bewaar(); return null; } });
  zetStatus(); if (ok) meld("De PIN staat aan. Je geheugen is nu versleuteld op deze telefoon.", true);
}
async function pinWijzigen() {
  const ok = await vraagPin({ titel: "PIN veranderen", uitleg: NIEUWE_UITLEG, velden: ["huidig", "nieuw", "herhaal"], controle: async (w) => {
    if (!(await controleerHuidigePin(w.huidig))) return wachtTekst();
    if (!pinGoed(w.nieuw)) return "Gebruik 6 tot 12 cijfers.";
    if (w.nieuw !== w.herhaal) return "De twee nieuwe PINs zijn niet gelijk.";
    staat.kluis = await maakKluis(w.nieuw); await bewaar(); return null; } });
  zetStatus(); if (ok) meld("Je nieuwe PIN staat aan.", true);
}
async function pinUitzetten() {
  const ok = await vraagPin({ titel: "PIN uitzetten", uitleg: "Daarna staat je geheugen niet meer versleuteld op deze telefoon.", velden: ["huidig"], controle: async (w) => {
    if (!(await controleerHuidigePin(w.huidig))) return wachtTekst();
    staat.kluis = null; await bewaar(); return null; } });
  zetStatus(); if (ok) meld("De PIN staat uit.", true);
}

// ---------- vergrendelen en ontgrendelen ----------
function vergrendel() {
  if (!staat.kluis || staat.vergrendeld) return;
  staat.vergrendeld = true; staat.mem = null; staat.kluis = null; staat.brein = null;
  stopMic(); try { speechSynthesis.cancel(); } catch {}
  $("log").replaceChildren(); $("invoer").value = ""; $("melding").textContent = "";
  $("menu").hidden = true; $("pin-dialoog").hidden = true; $("app").hidden = true; $("slot").hidden = false;
  $("slot-pin").value = ""; $("slot-fout").textContent = ""; $("slot-pin").focus();
}
async function ontgrendel(pin) {
  if (Date.now() < staat.blokTot) return "Te vaak fout. Wacht even 30 seconden.";
  const rec = await staat.opslag.lees();
  if (!rec || !rec.versleuteld || !G.kdfGeldig(rec.kdf)) return "Het geheugen kan niet gelezen worden.";
  try {
    const sleutel = await G.leidSleutelAf(pin, G.vanB64(rec.kdf.zout), rec.kdf.iteraties);
    const mem = G.valideer(JSON.parse(await G.ontsleutel(sleutel, rec.iv, rec.ct)));
    staat.fouten = 0; staat.kluis = { sleutel, kdf: rec.kdf };
    await starten(mem);
    return null;
  } catch (e) {
    if (e instanceof G.PinFout) { if (++staat.fouten >= 5) { staat.blokTot = Date.now() + 30000; staat.fouten = 0; } return wachtTekst(); }
    return "Het geheugen kan niet gelezen worden.";
  }
}
async function starten(mem) {
  staat.mem = mem; staat.vergrendeld = false;
  if (!staat.geladen) { mem.opstart += 1; staat.geladen = true; }
  staat.brein = new Brein({ geheugen: mem, haal: (u, o) => fetch(u, o), opslaan: bewaar, online: () => navigator.onLine !== false });
  $("slot").hidden = true; $("app").hidden = false; actief();
  tekenAlles();
  if (!mem.berichten.length) await voegBericht("tik", "start. Hoi Terri, ik ben tik. Typ gewoon wat je wil. Het geluid en de microfoon staan uit tot jij ze aanzet. Typ help als je wil weten wat ik kan.");
  else await bewaar();
  zetStatus();
}

// ---------- geheugen bewaren en terugzetten ----------
async function bewaarBestand() {
  actief();
  if (!staat.mem) return;
  try {
    const tekst = await G.maakBestand(staat.mem, staat.kluis), naam = G.bestandsnaam(!!staat.kluis);
    const file = new File([tekst], naam, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Geheugen van tik" }); meld("Klaar. Kies in het menu waar het bestand moet komen, bijvoorbeeld Bewaar in Bestanden.", true); }
      catch (e) { meld(e && e.name === "AbortError" ? "Bewaren is gestopt." : "Bewaren lukte niet.", true); }
      return;
    }
    const url = URL.createObjectURL(file), a = el("a"); a.href = url; a.download = naam; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    meld("Het bestand " + naam + " is gemaakt.", true);
  } catch { meld("Bewaren lukte niet.", true); }
}
async function terugzetten(bestand) {
  actief();
  try {
    if (!bestand) return;
    if (bestand.size > G.MAX_BESTAND) throw new G.GeheugenFout("Het bestand is te groot.");
    const p = G.leesBestandTekst(await bestand.text());
    let nieuw = null;
    if (p.soort === "gewoon") nieuw = p.geheugen;
    else {
      if (staat.kluis && staat.kluis.kdf.zout === p.kdf.zout && staat.kluis.kdf.iteraties === p.kdf.iteraties) { try { nieuw = await G.ontsleutelBestand(p, staat.kluis.sleutel); } catch {} }
      if (!nieuw) {
        const ok = await vraagPin({ titel: "PIN van dit bestand", uitleg: "Dit bestand is versleuteld. Typ de PIN die hoorde bij het maken van het bestand.", velden: ["huidig"], controle: async (w) => {
          try { nieuw = await G.ontsleutelBestand(p, w.huidig); return null; } catch (e) { return e instanceof G.PinFout ? "Die PIN klopt niet." : (e.message || "Dat bestand kan ik niet lezen."); } } });
        if (!ok) { meld("Terugzetten is gestopt."); return; }
      }
    }
    const { geheugen, stat } = G.voegSamen(staat.mem, nieuw);
    staat.mem = geheugen; staat.brein.zetGeheugen(geheugen);
    await bewaar(); tekenAlles();
    const stuk = (n, w) => (stat[n].nieuw ? stat[n].nieuw + " " + w : null);
    const delen = [stuk("berichten", "berichten"), stuk("vergaderingen", "vergaderingen"), stuk("persoonlijk", "persoonlijke dingen"), stuk("feiten", "geleerde feiten"), stuk("notities", "notities"), stuk("correcties", "verbeteringen")].filter(Boolean);
    $("menu").hidden = true;
    await voegBericht("tik", "start. Het geheugen is teruggezet. Nieuw erbij: " + (delen.length ? delen.join(", ") : "niets, het stond er al") + ". Wat er al stond, is gebleven.");
  } catch (e) { meld(e instanceof G.GeheugenFout ? e.message : "Dat bestand kan ik niet lezen.", true); }
}

// ---------- opstarten ----------
function koppel() {
  $("formulier").addEventListener("submit", (e) => { e.preventDefault(); const v = $("invoer").value; $("invoer").value = ""; stuur(v); });
  $("geluid-knop").addEventListener("click", geluidWissel);
  $("mic-knop").addEventListener("click", micWissel);
  $("knop-bestuderen").addEventListener("click", () => stuur("bestudeer"));
  $("knop-overhoren").addEventListener("click", () => stuur("overhoor me"));
  $("knop-menu").addEventListener("click", () => { actief(); zetStatus(); $("menu").hidden = false; });
  $("menu-sluit").addEventListener("click", () => { $("menu").hidden = true; });
  $("menu-bewaren").addEventListener("click", bewaarBestand);
  $("menu-terugzetten").addEventListener("click", () => $("bestand-kiezen").click());
  $("bestand-kiezen").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; await terugzetten(f); });
  $("menu-pin").addEventListener("click", pinInstellen);
  $("menu-pin-uit").addEventListener("click", pinUitzetten);
  $("menu-slot").addEventListener("click", vergrendel);
  $("slot-formulier").addEventListener("submit", async (e) => {
    e.preventDefault(); const pin = $("slot-pin").value; $("slot-ok").disabled = true; $("slot-fout").textContent = "Even wachten ...";
    const f = await ontgrendel(pin); $("slot-fout").textContent = f || ""; $("slot-pin").value = ""; $("slot-ok").disabled = false;
  });
  for (const ev of ["pointerdown", "keydown", "touchstart", "scroll", "input"]) document.addEventListener(ev, actief, { capture: true, passive: true });
  const controle = () => { if (staat.kluis && !staat.vergrendeld && Date.now() - staat.laatsteActie > VIJF_MINUTEN) vergrendel(); };
  document.addEventListener("visibilitychange", controle);
  setInterval(controle, 15000);
}

async function start() {
  koppel();
  staat.opslag = new G.Opslag();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then((p) => { staat.persist = p; zetStatus(); }).catch(() => {});
  let rec = null;
  try { rec = await staat.opslag.lees(); } catch { staat.opslagFout = true; }
  if (rec && rec.versleuteld) { staat.vergrendeld = false; $("app").hidden = true; $("slot").hidden = false; zetStatus(); vergrendelNu(); return; }
  let mem;
  try { mem = rec ? G.valideer(rec.data) : G.leeg(0); }
  catch { try { await staat.opslag.schrijf(rec, "beschadigd"); } catch {} meld("Het opgeslagen geheugen was beschadigd. Ik begin opnieuw; zet een bewaard bestand terug via het Menu.", true); mem = G.leeg(0); }
  await starten(mem);
}
function vergrendelNu() { $("slot-pin").value = ""; $("slot-fout").textContent = ""; $("slot-pin").focus(); staat.vergrendeld = true; }
start();
