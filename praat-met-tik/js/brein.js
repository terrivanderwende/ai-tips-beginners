// Het brein van tik: kiest wat hij doet met een bericht (vaste antwoorden, wet, geheugen, opzoeken, bestuderen, overhoren, corrigeren).
// Copyright (c) 2026 Terri Van der Wende - MIT-licentie.
import * as tik from "./tik.js";
import * as L from "./leren.js";
import * as W from "./wet.js";
import { nieuwId } from "./geheugen.js";

const OFFLINE = "stilte. Ik kan dit nu niet opzoeken, want ik heb geen internet. Probeer het later nog eens.";
const WEET_NIET = "stilte. Dat weet ik niet, ik ben maar een kleine tik. Ik verzin niets.\nTyp help om te zien wat ik wel kan.";

export class Brein {
  constructor({ geheugen, haal, nu = () => Date.now(), opslaan = async () => {}, laadWet = W.laadWet, online = () => true }) {
    this.haal = haal; this.nu = nu; this.opslaan = opslaan; this.laadWet = laadWet; this.online = online; this.toestand = null;
    this.zetGeheugen(geheugen);
  }
  zetGeheugen(G) {
    this.G = G; this.toestand = null; this.laatste = null;
    for (let i = (G ? G.berichten.length : 0) - 1; i >= 0; i--) {
      const b = G.berichten[i];
      if (b.wie === "tik" && b.onderwerp) { this.laatste = { onderwerp: b.onderwerp, titel: b.onderwerp, tekst: b.tekst }; break; }
    }
  }
  iso(ms = this.nu()) { return new Date(ms).toISOString(); }

  async antwoord(invoer) {
    const t = tik.schoonTekst(invoer, 1000).trim();
    if (!t) return null;
    const l = t.toLowerCase().replace(/[?!.]+$/, "").trim();
    const r = await this._kies(t, l);
    if (r && r.onderwerp) this.laatste = { onderwerp: r.onderwerp, titel: r.titel || r.onderwerp, tekst: r.tekst };
    return r;
  }

  async _kies(t, l) {
    const G = this.G;
    if (this.toestand && this.toestand.soort === "onderwerp") {
      this.toestand = null;
      if (/^(?:stop|annuleer|laat maar)$/.test(l)) return { tekst: "tik. Goed, laat maar." };
      if (/^(?:tik kiest zelf|kies zelf|kies maar|zelf)$/.test(l)) return this.bestudeer(null);
      return this.bestudeer(t);
    }
    if (this.toestand && this.toestand.soort === "quiz") return this.quizAntwoord(t, l);

    const vast = tik.vasteAntwoorden(t, { opstart: G.opstart });
    if (vast !== null) return { tekst: vast };

    const goed = L.correctieHerkennen(t, !!this.laatste);
    if (goed) {
      if (!this.laatste) return { tekst: "stilte. Waar gaat het over? Zeg 'nee, het is ...' meteen na een antwoord van mij." };
      return this.corrigeer(goed);
    }

    // wet
    let m = t.match(/^(?:lees\s+|toon\s+|geef\s+|zoek\s+)?(?:wetboek van strafrecht\s+|wet\s+)?(?:artikel|art\.?)\s*(\d{1,3}\s?[a-z]{0,2})\b/i);
    if (m) return this.wetArtikel(m[1]);
    m = t.match(/^(?:wet|wetboek|strafrecht|wetboek van strafrecht)[:\s]+(.+)$/i) || l.match(/^wat (?:zegt|staat)(?: er)? in de wet over (.+)$/) || l.match(/^wat zegt de wet over (.+)$/) ||
      l.match(/^wat is de straf (?:voor|op) (.+)$/) || l.match(/^is (.+?) strafbaar$/);
    if (m) return this.wetZoeken(m[1]);

    // leren
    m = t.match(/^(?:bestudeer|bestuderen|studeer(?: over)?|leer(?: me)? over|ga leren over)\s*(.*)$/i);
    if (m) {
      if (m[1].trim()) return this.bestudeer(m[1].trim());
      this.toestand = { soort: "onderwerp" };
      return { tekst: "tik. Waarover moet ik leren? Typ een onderwerp, of laat mij kiezen uit waar jij het over had.", chips: [{ label: "Tik kiest zelf", tekst: "kies zelf" }] };
    }
    if (/^(?:overhoor me|overhoor mij|overhoren|overhoor|ga overhoren)$/.test(l)) return this.overhoor(false);
    if (l === "oefen") return this.overhoor(true);
    if (/^(?:overhoor jezelf|controleer jezelf|check jezelf)$/.test(l)) return this.controleerZelf();
    if (/^(?:wat heb je (?:geleerd|bestudeerd)|mijn notities|notities)$/.test(l)) return this.overzichtNotities();

    // eigen geheugen: vergaderingen en persoonlijke dingen
    if (/^(?:wat weet je (?:over|van) mij|vertel (?:iets )?over mij)$/.test(l)) return this.overMij();
    if (/\b(?:vergadering|vergaderingen|notulen|besproken|afgesproken|afspraken|besluiten|besluit)\b/.test(l)) return this.overVergaderingen(t);
    if (/\b(?:mijn|mij|ben ik)\b/.test(l) && G.persoonlijk.length) {
      const h = L.zoekGeheugen(G, t, ["persoonlijk"], 2);
      if (h.length) return { tekst: "tik. Dit weet ik over jou:\n" + h.map((x) => "- " + x.regels.join(" ")).join("\n") };
    }

    if (/^(?:ja|nee|neen|ok|oke|oké|okee|goed|prima|top|mooi|fijn|dank|dankje|bedankt|thanks|snap ik|ik snap het)$/.test(l)) return { tekst: "tik. Goed. Zeg maar wat je wil doen. Typ help voor een lijstje." };
    const info = L.vraagOnderwerp(t);
    if (!info) return { tekst: WEET_NIET };
    return this.opzoeken(t, info);
  }

  // ---------- wet ----------
  async wetLaden() { try { return await this.laadWet(this.haal); } catch { return null; } }
  async wetArtikel(nr) {
    const wet = await this.wetLaden(); if (!wet) return { tekst: "stilte. Het wetboek is niet te laden. Open de app één keer met internet." };
    const a = W.vindArtikel(wet, nr);
    if (!a) return { tekst: "stilte. Artikel " + nr.trim() + " staat niet in het Wetboek van Strafrecht.\n" + W.wetBron(wet) };
    return { tekst: "tik. " + W.toonArtikel(wet, a) + "\n" + W.wetBron(wet), bron: "Wetboek van Strafrecht" };
  }
  async wetZoeken(vraag) {
    const wet = await this.wetLaden(); if (!wet) return { tekst: "stilte. Het wetboek is niet te laden. Open de app één keer met internet." };
    const hits = W.zoekWet(wet, vraag, 3);
    if (!hits.length) return { tekst: "stilte. Ik vond hierover niets in het Wetboek van Strafrecht. Dat betekent niet dat het mag: er zijn ook andere wetten.\n" + W.wetBron(wet) };
    const stukken = hits.map((a) => W.toonArtikel(wet, a, 450));
    return { tekst: "tik. Dit staat in het Wetboek van Strafrecht:\n\n" + stukken.join("\n\n") + "\n\nTyp bijvoorbeeld 'artikel " + hits[0].nr + "' voor de hele tekst. Dit is de wettekst, geen juridisch advies.\n" + W.wetBron(wet), bron: "Wetboek van Strafrecht" };
  }

  // ---------- eigen geheugen ----------
  overMij() {
    const p = this.G.persoonlijk;
    if (!p.length) return { tekst: "tik. Ik weet nog niets persoonlijks over jou. Zet je privé-bestand terug: Menu, Geheugen terugzetten." };
    return { tekst: "tik. Dit weet ik over jou, Terri:\n" + p.slice(0, 14).map((x) => "- " + x.tekst).join("\n") + (p.length > 14 ? "\n(en nog " + (p.length - 14) + " dingen)" : "") };
  }
  overVergaderingen(t) {
    const G = this.G;
    if (!G.vergaderingen.length) return { tekst: "tik. Ik heb onze vergaderingen nog niet in mijn geheugen. Zet je privé-bestand terug: Menu, Geheugen terugzetten." };
    const hits = L.zoekGeheugen(G, t, ["vergaderingen"], 3);
    if (hits.length) {
      return { tekst: "tik. Dit vond ik in onze vergaderingen:\n\n" + hits.map((h) => (h.datum ? W.datumNL(h.datum) + " - " : "") + h.titel + "\n" + h.regels.map((r) => "- " + r.slice(0, 280)).join("\n")).join("\n\n"), bron: "onze vergaderingen" };
    }
    if (!L.tokensVan(t, new Set(["vergadering", "vergaderingen", "notulen", "besproken", "afgesproken", "afspraken", "afspraak", "besluiten", "besluit", "hebben", "onze", "gezegd", "gedaan"])).length) {
      const l = G.vergaderingen.slice(-6);
      return { tekst: "tik. Dit stond in onze vergaderingen (de laatste onderwerpen):\n" + l.map((v) => "- " + (v.datum ? W.datumNL(v.datum) + ": " : "") + v.titel).join("\n") + "\nVraag naar een onderwerp, bijvoorbeeld: wat hebben we besproken over de bank." };
    }
    return { tekst: "stilte. Daar vind ik niets over in onze vergaderingen." };
  }

  // ---------- opzoeken ----------
  geheugenHulp(t) {
    const h = L.zoekGeheugen(this.G, t, ["vergaderingen", "persoonlijk", "feiten", "notities"], 2);
    return h.length ? "\nDit staat wel in mijn geheugen:\n" + h.map((x) => "- " + x.titel + ": " + x.regels[0].slice(0, 240)).join("\n") : "";
  }
  async opzoeken(t, info) {
    const G = this.G, sl = L.sleutelVan(info.onderwerp);
    if (!sl) return { tekst: WEET_NIET };
    const feit = G.feiten.find((f) => f.onderwerp === sl);
    if (feit) {
      const tekst = feit.gecorrigeerd ? "tik. Dit heb jij mij geleerd over " + feit.titel + ":\n" + feit.tekst
        : "tik. Dat weet ik al.\n" + feit.titel + ": " + feit.tekst + "\n(Bron: " + feit.bron + ", geleerd op " + W.datumNL(feit.tijd) + ".)";
      return { tekst, onderwerp: sl, titel: feit.titel, bron: feit.bron, url: feit.url };
    }
    const n = G.notities.find((x) => x.onderwerp === sl);
    if (n) return { tekst: "tik. Dit heb ik geleerd over " + n.titel + ":\n" + n.punten.slice(0, 4).map((p) => "- " + p.tekst).join("\n"), onderwerp: sl, titel: n.titel };
    if (!this.online()) return { tekst: OFFLINE + this.geheugenHulp(t) };
    try {
      let gevonden = null;
      const eenWoord = !/\s/.test(info.onderwerp.trim());
      if (info.soort === "woord") {
        const w = await L.wiktionaryOpzoeken(info.onderwerp, this.haal);
        if (w) gevonden = { titel: w.titel, tekst: w.titel + " (" + w.soort + "): " + w.betekenissen.slice(0, 3).map((b, i) => (i + 1) + ". " + b.replace(/[.\s]+$/, "") + ".").join(" "), bron: "Wiktionary", url: w.url };
      }
      if (!gevonden) {
        const wp = await L.wikipediaZoek(info.onderwerp, this.haal, 3);
        if (wp.length) gevonden = { titel: wp[0].titel, tekst: L.kortAntwoord(wp[0].tekst), bron: "Wikipedia", url: wp[0].url };
      }
      if (!gevonden && info.soort !== "woord" && eenWoord) {
        const w = await L.wiktionaryOpzoeken(info.onderwerp, this.haal);
        if (w) gevonden = { titel: w.titel, tekst: w.titel + " (" + w.soort + "): " + w.betekenissen.slice(0, 3).map((b, i) => (i + 1) + ". " + b.replace(/[.\s]+$/, "") + ".").join(" "), bron: "Wiktionary", url: w.url };
      }
      if (!gevonden) return { tekst: "stilte. Ik vond hierover niets op Wikipedia of Wiktionary. Probeer een ander woord." + this.geheugenHulp(t) };
      G.feiten.push({ id: nieuwId("f"), tijd: this.iso(), onderwerp: sl, titel: gevonden.titel, tekst: gevonden.tekst, bron: gevonden.bron, url: gevonden.url });
      await this.opslaan();
      const kop = gevonden.bron === "Wiktionary" ? "" : gevonden.titel + ": ";
      return { tekst: "tik. Ik zocht het op.\n" + kop + gevonden.tekst + "\nBron: " + gevonden.bron + ". Ik onthoud dit.\nKlopt het niet? Zeg: nee, het is ...", onderwerp: sl, titel: gevonden.titel, bron: gevonden.bron, url: gevonden.url };
    } catch (e) {
      if (e instanceof L.OfflineFout) return { tekst: OFFLINE + this.geheugenHulp(t) };
      return { tekst: "stilte. De bron geeft nu een fout. Probeer het later nog eens." };
    }
  }

  // ---------- bestuderen ----------
  async bestudeer(onderwerp) {
    const G = this.G; let o = onderwerp, voor = "";
    if (!o) {
      o = L.kiesOnderwerp(G.berichten, G.notities);
      if (!o) return { tekst: "tik. Ik weet nog niet waarover. Zeg me een onderwerp, bijvoorbeeld: bestudeer zwart gat." };
      voor = "Ik kies zelf: " + o + ".\n";
    }
    if (!this.online()) return { tekst: OFFLINE };
    const sl = L.sleutelVan(o); if (!sl) return { tekst: WEET_NIET };
    try {
      const wp = await L.wikipediaZoek(o, this.haal, 3);
      let woord = null; try { woord = await L.wiktionaryOpzoeken(o, this.haal); } catch { /* Wiktionary is extra: als die mist, gaan we door met Wikipedia */ }
      const bronnen = [...wp, ...(woord ? [woord] : [])];
      if (!bronnen.length) return { tekst: "stilte. Ik vond hierover niets om te bestuderen. Probeer een ander onderwerp." };
      const { punten, bronnen: lijst } = L.maakNotities(bronnen);
      if (!punten.some((p) => L.maakCloze(p.tekst))) return { tekst: "stilte. Ik kon hier geen goede korte notities van maken. Probeer een ander onderwerp." };
      const titel = (wp[0] && wp[0].titel) || (woord && woord.titel) || o, nu = this.nu();
      const bestaand = G.notities.find((n) => n.onderwerp === sl);
      if (bestaand) {
        bestaand.geschiedenis = [...(bestaand.geschiedenis || []).slice(-4), { tijd: this.iso(nu), punten: bestaand.punten.map((p) => p.tekst) }];
        Object.assign(bestaand, { punten, bronnen: lijst, titel, tijd: this.iso(nu) });
      } else {
        G.notities.push({ id: nieuwId("n"), tijd: this.iso(nu), onderwerp: sl, titel, punten, bronnen: lijst,
          herhaling: { stap: 0, volgende: this.iso(nu + L.DAG), laatst: null, goed: 0, fout: 0 } });
      }
      await this.opslaan();
      const namen = [...new Set(lijst.map((b) => b.naam))].join(" en ");
      return { tekst: "tik. " + voor + "Ik heb " + titel + " bestudeerd. Dit is de kern:\n" + punten.map((p) => "- " + p.tekst).join("\n") + "\nBronnen: " + namen + ".\nIk overhoor je hierover morgen, daarna na 2, 4, 8 en 16 dagen. Typ: overhoor me.", onderwerp: sl, titel };
    } catch (e) {
      if (e instanceof L.OfflineFout) return { tekst: OFFLINE };
      return { tekst: "stilte. De bron geeft nu een fout. Probeer het later nog eens." };
    }
  }
  overzichtNotities() {
    const N = this.G.notities;
    if (!N.length) return { tekst: "tik. Ik heb nog niets bestudeerd. Typ: bestudeer zwart gat." };
    const nu = this.nu();
    return { tekst: "tik. Dit heb ik bestudeerd:\n" + N.map((n) => "- " + n.titel + (L.isTeLaat(n, nu) ? " (nu herhalen)" : " (volgende herhaling: " + L.datumKort(n.herhaling.volgende) + ")")).join("\n") };
  }

  // ---------- overhoren ----------
  async overhoor(oefen) {
    const G = this.G, nu = this.nu();
    const gesorteerd = [...G.notities].sort((a, b) => Date.parse(a.herhaling.volgende) - Date.parse(b.herhaling.volgende));
    if (!gesorteerd.length) return { tekst: "tik. Ik heb nog niets geleerd om je over te overhoren. Typ eerst: bestudeer zwart gat." };
    let n = gesorteerd.find((x) => L.isTeLaat(x, nu)), telt = true;
    if (!n) {
      if (!oefen) return { tekst: "tik. Er is nu niets om te herhalen. De volgende herhaling is " + L.datumKort(gesorteerd[0].herhaling.volgende) + ". Wil je toch oefenen?", chips: [{ label: "Toch oefenen", tekst: "oefen" }] };
      n = gesorteerd[0]; telt = false;
    }
    const vragen = n.punten.map((p) => ({ punt: p.tekst, c: L.maakCloze(p.tekst) })).filter((x) => x.c).slice(0, 3);
    if (!vragen.length) return { tekst: "stilte. Bij dit onderwerp kan ik geen vragen maken. Bestudeer het opnieuw." };
    this.toestand = { soort: "quiz", notitieId: n.id, telt, vragen, i: 0, goed: 0 };
    return this.vraagTekst("tik. Ik overhoor je over: " + n.titel + ". Ik stel " + vragen.length + " korte vragen. Typ 'stop' om te stoppen.\n\n");
  }
  vraagTekst(voor) {
    const q = this.toestand, v = q.vragen[q.i];
    return { tekst: voor + "Vraag " + (q.i + 1) + " van " + q.vragen.length + ". Vul het ontbrekende woord in:\n" + v.c.vraag, chips: [{ label: "Ik weet het niet", tekst: "weet ik niet" }] };
  }
  async quizAntwoord(t, l) {
    const q = this.toestand;
    if (/^(?:stop|genoeg|laat maar|ik wil stoppen)$/.test(l)) { this.toestand = null; return { tekst: "tik. Goed, we stoppen. Er is niets veranderd aan je herhaalplan." }; }
    const v = q.vragen[q.i];
    const wist = !/^(?:weet ik niet|ik weet het niet|geen idee|weet niet|pas)$/.test(l) && L.controleerAntwoord(t, v.c.antwoord);
    q.i++; if (wist) q.goed++;
    const fb = wist ? "Goed zo." : "Dat was het niet. Het was: " + v.c.antwoord + ".\nDe hele zin: " + v.punt;
    if (q.i < q.vragen.length) return this.vraagTekst("tik. " + fb + "\n\n");
    this.toestand = null;
    const n = this.G.notities.find((x) => x.id === q.notitieId), alles = q.goed === q.vragen.length;
    let slot;
    if (n && q.telt) {
      const p = L.planHerhaling(n.herhaling, alles, this.nu());
      n.herhaling = { stap: p.stap, volgende: p.volgende, laatst: p.laatst, goed: p.goed, fout: p.fout };
      await this.opslaan();
      slot = (alles ? "Alles goed! " : "Een paar fouten. Geen zorg, herhalen helpt. ") + "Ik vraag het weer over " + (p.dagen === 1 ? "1 dag" : p.dagen + " dagen") + " (" + L.datumKort(p.volgende) + ").";
    } else slot = "Dit was extra oefenen. Je herhaalplan blijft zoals het was.";
    return { tekst: "tik. " + fb + "\n\nKlaar: " + q.goed + " van " + q.vragen.length + " goed. " + slot };
  }

  // ---------- tik controleert zichzelf met de bron ----------
  async controleerZelf() {
    const G = this.G;
    if (!G.notities.length) return { tekst: "tik. Ik heb nog niets geleerd om na te kijken." };
    if (!this.online()) return { tekst: OFFLINE };
    const lijst = [...G.notities].sort((a, b) => Date.parse(a.gecontroleerd || 0) - Date.parse(b.gecontroleerd || 0)).slice(0, 2), regels = [];
    try {
      for (const n of lijst) {
        const wps = n.bronnen.filter((b) => b.naam === "Wikipedia").slice(0, 3), paginas = [];
        for (const b of wps) { const tekst = await L.wikipediaPaginaTekst(b.titel, this.haal); if (tekst) paginas.push({ naam: "Wikipedia", titel: b.titel, tekst, url: b.url }); }
        n.gecontroleerd = this.iso();
        const mijn = n.punten.filter((p) => p.bron === "Wikipedia");
        if (!wps.length || !mijn.length) { regels.push(n.titel + ": geen Wikipedia-bron om na te kijken."); continue; }
        if (!paginas.length) { regels.push(n.titel + ": de bronpagina vond ik niet meer."); continue; }
        const hooi = tik.normaliseer(paginas.map((p) => p.tekst).join(" "));
        const kloppen = mijn.filter((p) => hooi.includes(tik.normaliseer(p.tekst).slice(0, 50))).length;
        if (kloppen === mijn.length) regels.push(n.titel + ": klopt nog (" + kloppen + " van " + mijn.length + " punten).");
        else {
          const vers = L.maakNotities(paginas).punten;
          n.geschiedenis = [...(n.geschiedenis || []).slice(-4), { tijd: this.iso(), punten: n.punten.map((p) => p.tekst) }];
          n.punten = [...vers, ...n.punten.filter((p) => p.bron !== "Wikipedia")].slice(0, 30);
          regels.push(n.titel + ": de bron is veranderd. Ik heb mijn notities bijgewerkt (" + kloppen + " van " + mijn.length + " punten klopten nog).");
        }
      }
    } catch (e) {
      await this.opslaan();
      if (e instanceof L.OfflineFout) return { tekst: OFFLINE };
      return { tekst: "stilte. De bron geeft nu een fout. Probeer het later nog eens." };
    }
    await this.opslaan();
    return { tekst: "tik. Ik heb mezelf nagekeken met de bron:\n" + regels.map((r) => "- " + r).join("\n") };
  }

  // ---------- leren van een correctie ----------
  async corrigeer(goed) {
    const G = this.G, vorig = this.laatste, sl = vorig.onderwerp, nu = this.nu(), tijd = this.iso(nu);
    G.correcties.push({ id: nieuwId("c"), tijd, onderwerp: sl, vraag: vorig.titel || sl, fout: String(vorig.tekst || "").slice(0, 1500), goed });
    const feit = G.feiten.find((f) => f.onderwerp === sl);
    if (feit) { feit.eerder = [...(feit.eerder || []).slice(-4), feit.tekst]; Object.assign(feit, { tekst: goed, bron: "Terri", url: "", gecorrigeerd: true, tijd }); }
    else G.feiten.push({ id: nieuwId("f"), tijd, onderwerp: sl, titel: vorig.titel || sl, tekst: goed, bron: "Terri", url: "", gecorrigeerd: true });
    const n = G.notities.find((x) => x.onderwerp === sl);
    if (n) { n.punten.unshift({ tekst: "Terri zegt: " + goed, bron: "Terri" }); n.punten = n.punten.slice(0, 30); n.herhaling = { ...n.herhaling, stap: 0, volgende: this.iso(nu + L.DAG) }; }
    await this.opslaan();
    return { tekst: "tik. Dank je, ik heb het onthouden. Mijn nieuwe antwoord over " + (vorig.titel || sl) + ":\n" + goed + "\nAls je het mij weer vraagt, zeg ik dit.", onderwerp: sl, titel: vorig.titel || sl, bron: "Terri" };
  }
}
