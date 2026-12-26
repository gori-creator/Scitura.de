/**
 * Simulation „Batterien und Akkus“ (Nr. 28): Rechenlogik aus `model.ts`,
 * Prüfwerte des Steckbriefs, Definition (Ansichten, Beispiele, Schlüssel)
 * und Lernmaterial (Links, Aufgaben, Niveaus).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkBalance, FARADAY, parseEquation } from '../src/sim-core/chem';
import def from '../src/simulations/chemie/batterien-akkus/index';
import {
  application,
  APPLICATIONS,
  battery,
  BATTERIES,
  capacityCalc,
  cellShape,
  cellTheory,
  CHARGE_OCV,
  chargeAt,
  chargeDuration,
  chargeProfile,
  convertedFraction,
  currentFromRate,
  currentLabel,
  dischargeU,
  effectiveCapacity,
  electrodeRole,
  electronsFromAh,
  ELECTRODE_STUFF,
  fullDischarge,
  gasVolume,
  lampBrightness,
  leadAcidState,
  material,
  MATERIALS,
  ionMoveNote,
  migratingIons,
  OX_CHANGES,
  oxText,
  pack,
  packCode,
  partText,
  PART_IDS,
  reactions,
  reactionText,
  restVoltage,
  SHORT_NAME,
  startDischarge,
  stepDischarge,
  suitability,
  utilisation,
} from '../src/simulations/chemie/batterien-akkus/model';

const ids = BATTERIES.map((b) => b.id);

describe('Reaktionen und Rollen', () => {
  it('Entladen: Elektrodenreaktionen wie im Kern, Laden: umgedreht', () => {
    const dis = reactions('lead-acid', 'discharge');
    const chg = reactions('lead-acid', 'charge');
    expect(dis.minus).toBe('Pb + SO₄²⁻ → PbSO₄ + 2 e⁻');
    expect(chg.minus).toBe('PbSO₄ + 2 e⁻ → Pb + SO₄²⁻');
    expect(chg.overall.startsWith('2 PbSO₄ + 2 H₂O →')).toBe(true);
    expect(reactions('alkaline', 'discharge').overall).toBe('Zn + 2 MnO₂ + H₂O → ZnO + 2 MnO(OH)');
  });

  it('umgedrehte Gleichungen bleiben ausgeglichen', () => {
    for (const b of BATTERIES) {
      for (const src of [b.minus, b.plus, b.overall]) {
        if (!src) continue;
        const eq = parseEquation(src);
        const rev = { ...eq, reactants: eq.products, products: eq.reactants };
        expect(checkBalance(rev).balanced, `${b.id}: ${src}`).toBe(true);
      }
    }
  });

  it('NiMH: Fließtext wird beim Laden am Pfeil getauscht', () => {
    expect(reactions('nimh', 'discharge').minus).toBe('MH + OH⁻ → M + H₂O + e⁻');
    expect(reactions('nimh', 'charge').minus).toBe('M + H₂O + e⁻ → MH + OH⁻');
    expect(reactions('nimh', 'charge').overall).toBe('M + Ni(OH)₂ → MH + NiO(OH)');
    expect(reactionText(undefined, undefined, 'charge')).toBe('–');
  });

  it('Pole bleiben, Anode und Kathode tauschen beim Laden', () => {
    expect(electrodeRole('minus', 'discharge')).toEqual({ role: 'anode', process: 'ox' });
    expect(electrodeRole('plus', 'discharge')).toEqual({ role: 'cathode', process: 'red' });
    expect(electrodeRole('minus', 'charge')).toEqual({ role: 'cathode', process: 'red' });
    expect(electrodeRole('plus', 'charge')).toEqual({ role: 'anode', process: 'ox' });
  });

  it('Oxidationszahlen: Minuspol steigt, Pluspol sinkt beim Entladen', () => {
    const val = (s: string) => {
      const roman: Record<string, number> = { '0': 0, I: 1, II: 2, III: 3, IV: 4 };
      const sign = s.startsWith('+') ? 1 : s.startsWith('-') ? -1 : 1;
      return sign * roman[s.replace(/^[+-]/, '')]!;
    };
    for (const id of ids) {
      const c = OX_CHANGES[id];
      expect(val(c.minus.to), id).toBeGreaterThan(val(c.minus.from));
      expect(val(c.plus.to), id).toBeLessThan(val(c.plus.from));
    }
    expect(oxText(OX_CHANGES['lead-acid'].plus, 'discharge')).toBe('Pb: +IV → +II');
    expect(oxText(OX_CHANGES['lead-acid'].plus, 'charge')).toBe('Pb: +II → +IV');
  });

  it('Lithium-Zellen: nur Li⁺ wandert („Schaukelstuhl“), sonst Kation und Anion', () => {
    expect(migratingIons('li-ion').anion).toBeNull();
    expect(migratingIons('lfp').cation).toBe('Li⁺');
    expect(migratingIons('lead-acid').anion).toBe('SO₄²⁻');
    for (const id of ids) expect(migratingIons(id).note.de.length).toBeGreaterThan(10);
    // Beim Laden wandern die Ionen umgekehrt
    for (const id of ids) expect(ionMoveNote(id, 'charge').de).not.toBe(ionMoveNote(id, 'discharge').de);
    expect(ionMoveNote('alkaline', 'charge').de).toContain('entsteht am Zink');
    expect(ionMoveNote('li-ion', 'charge').de).toContain('zurück in den Grafit');
  });

  it('alle Bauteile haben Name und Text in beiden Sprachen', () => {
    for (const id of ids) {
      for (const part of PART_IDS) {
        const p = partText(id, part);
        expect(p.name.de && p.name.en && p.text.de && p.text.en, `${id}/${part}`).toBeTruthy();
      }
    }
    expect(partText('zinc-carbon', 'case').text.de).toContain('Zinkbecher');
  });

  it('Bauformen und Stoffe für das Schnittbild', () => {
    expect(cellShape('lead-acid')).toBe('plates');
    expect(cellShape('li-ion')).toBe('wound');
    expect(cellShape('alkaline')).toBe('round');
    for (const id of ids) {
      const s = ELECTRODE_STUFF[id];
      for (const c of [...s.minus, ...s.plus]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
      expect(s.minusLabel[0]).not.toBe(s.minusLabel[1]);
      expect(SHORT_NAME[id].de).toBeTruthy();
    }
  });
});

describe('Entladen', () => {
  it('Strom aus der Belastung: 0,1 C einer AA-Zelle sind 250 mA', () => {
    expect(currentFromRate('alkaline', 0.1)).toBeCloseTo(0.25, 9);
    expect(currentFromRate('lead-acid', 0.2)).toBeCloseTo(12, 9);
    expect(currentFromRate('li-ion', -1)).toBe(0);
    const f = (v: number, d: number) => v.toFixed(d);
    expect(currentLabel(0.25, f)).toBe('250 mA');
    expect(currentLabel(2, f)).toBe('2.00 A');
    expect(currentLabel(12, f)).toBe('12.0 A');
  });

  it('Klemmenspannung = Ruhespannung − I · Rᵢ (ohne Knick, voll geladen)', () => {
    expect(dischargeU('alkaline', 1, 2)).toBeCloseTo(restVoltage('alkaline', 1) - 2 * 0.15, 6);
    expect(dischargeU('li-ion', 0.5, 0)).toBeCloseTo(3.7, 6);
  });

  it('Knick am Ende: bei jedem Strom wird die Entladeschlussspannung erreicht', () => {
    for (const id of ids) {
      const b = battery(id);
      for (const rate of [0.05, 0.2, 1]) {
        const r = fullDischarge(id, currentFromRate(id, rate));
        expect(r.done, `${id} ${rate}`).toBe(true);
        expect(r.u, `${id} ${rate}`).toBeCloseTo(b.cutoff, 6);
      }
    }
  });

  it('Laufzeit: Alkali-Mangan bei 250 mA etwa 8 h statt rechnerisch 10 h (Peukert, Modellannahme)', () => {
    const r = fullDischarge('alkaline', 0.25);
    expect(r.t).toBeGreaterThan(7);
    expect(r.t).toBeLessThan(10);
    expect(r.q).toBeCloseTo(r.t * 0.25, 6);
    expect(effectiveCapacity('alkaline', 0.025)).toBe(2.5);
  });

  it('mehr Strom: weniger Ladung und weniger Energie', () => {
    for (const id of ids) {
      const low = fullDischarge(id, currentFromRate(id, 0.05));
      const high = fullDischarge(id, currentFromRate(id, 1));
      expect(high.q, id).toBeLessThan(low.q);
      expect(high.w, id).toBeLessThan(low.w);
      expect(high.heat, id).toBeGreaterThan(0);
    }
  });

  it('Bleiakku bei 0,2 C: Säuredichte und Ruhespannung sinken', () => {
    let r = startDischarge('lead-acid', 12);
    const rho0 = leadAcidState(r.soc).density;
    r = stepDischarge('lead-acid', r, 12, 2);
    expect(leadAcidState(r.soc).density).toBeLessThan(rho0);
    expect(leadAcidState(1)).toEqual({ density: 1.28, rest: 2.12 });
    expect(leadAcidState(0).rest).toBeCloseTo(1.96, 9);
    expect(leadAcidState(0.5).density).toBeCloseTo(1.2, 9);
  });

  it('Schritte: Zeit, Ladung und Energie wachsen, Spannung fällt, Ende bleibt Ende', () => {
    let r = startDischarge('li-ion', 0.6);
    let prev = r;
    for (let i = 0; i < 60 && !r.done; i++) {
      r = stepDischarge('li-ion', r, 0.6, 0.1);
      expect(r.t).toBeGreaterThan(prev.t);
      expect(r.q).toBeGreaterThan(prev.q);
      expect(r.u).toBeLessThanOrEqual(prev.u + 1e-9);
      prev = r;
    }
    expect(r.done).toBe(true);
    expect(stepDischarge('li-ion', r, 0.6, 1)).toBe(r);
    expect(stepDischarge('li-ion', startDischarge('li-ion', 0.6), 0, 1).t).toBe(0);
    // Energie ≈ mittlere Spannung · Ladung
    expect(r.w / r.q).toBeGreaterThan(3.4);
    expect(r.w / r.q).toBeLessThan(3.8);
  });

  it('leere Zelle beginnt schon fertig', () => {
    expect(startDischarge('alkaline', 0.25, 0).done).toBe(true);
  });

  it('Lampenhelligkeit 0…1, wächst mit der Leistung', () => {
    expect(lampBrightness('alkaline', 0)).toBe(0);
    expect(lampBrightness('alkaline', 0.5)).toBeLessThan(lampBrightness('alkaline', 1));
    expect(lampBrightness('alkaline', 1000)).toBe(1);
  });

  it('umgesetzter Anteil fürs Bild: Akkus ganz, Primärzellen behalten Reste', () => {
    expect(convertedFraction('li-ion', 0)).toBe(1);
    expect(convertedFraction('alkaline', 0)).toBeCloseTo(0.85, 9);
    expect(convertedFraction('alkaline', 1)).toBe(0);
  });
});

describe('Laden', () => {
  it('Lithium-Ionen: erst CC, dann CV bei 4,2 V, Ende bei einem Zehntel des Stroms', () => {
    const I = 1.5;
    const c = chargeProfile('li-ion', I, 0.1);
    const cc = c.filter((s) => s.phase === 'cc');
    const cv = c.filter((s) => s.phase === 'cv');
    expect(cc.length).toBeGreaterThan(10);
    expect(cv.length).toBeGreaterThan(5);
    expect(cv[cv.length - 1]!.current).toBeLessThan(I * 0.11);
    const end = chargeAt('li-ion', c, I, chargeDuration(c), false);
    expect(end.phase).toBe('full');
    expect(end.current).toBe(0);
    expect(end.soc).toBeGreaterThan(0.98);
    // zugeführte Ladung ≈ fehlende Ladung (0,9 · 3 Ah)
    expect(end.q).toBeCloseTo(0.9 * 3, 0);
  });

  it('Ladespannung beim Bleiakku steigt gegen Ende über 2,35 V (Gasen beginnt)', () => {
    const t = CHARGE_OCV['lead-acid']!;
    expect(t[0]![1]).toBeLessThan(2.1);
    expect(t[t.length - 1]![1]).toBeCloseTo(2.4, 9);
    const c = chargeProfile('lead-acid', 12, 0.5);
    expect(Math.max(...c.map((s) => s.u))).toBeCloseTo(2.4, 6);
    const end = chargeAt('lead-acid', c, 12, chargeDuration(c), false);
    expect(end.soc).toBeGreaterThan(0.97);
  });

  it('Überladen: nur CC, danach zersetzt der Strom Wasser (H₂ : O₂ = 2 : 1)', () => {
    const I = 12;
    const c = chargeProfile('lead-acid', I, 0.5, true);
    expect(c.every((s) => s.phase === 'cc')).toBe(true);
    const d = chargeDuration(c);
    const s = chargeAt('lead-acid', c, I, d + 1, true);
    expect(s.phase).toBe('gas');
    expect(s.u).toBe(2.6);
    // 12 A · 1 h = 43 200 C → 0,4477 mol e⁻ → 0,224 mol H₂
    expect(s.h2).toBeCloseTo((I * 3600) / FARADAY / 2, 9);
    expect(s.o2).toBeCloseTo(s.h2 / 2, 12);
    expect(gasVolume(s.h2)).toBeCloseTo(5.48, 1);
    // ohne Überladen kein Gas
    expect(chargeAt('lead-acid', chargeProfile('lead-acid', I, 0.5), I, d + 1, false).h2).toBe(0);
  });

  it('Lithium-Zellen: kein Überladen, auch wenn der Schalter gesetzt wäre', () => {
    const c = chargeProfile('li-ion', 1.5, 0.1, true);
    expect(c.some((s) => s.phase === 'cv')).toBe(true);
    const s = chargeAt('li-ion', c, 1.5, chargeDuration(c) + 1, true);
    expect(s.h2).toBe(0);
  });

  it('zugeführte Ladung und Energie wachsen mit der Zeit', () => {
    const c = chargeProfile('nimh', 1, 0.2);
    let q = -1;
    let w = -1;
    for (let t = 0; t <= chargeDuration(c); t += 0.1) {
      const s = chargeAt('nimh', c, 1, t, false);
      expect(s.q).toBeGreaterThanOrEqual(q);
      expect(s.w).toBeGreaterThanOrEqual(w);
      q = s.q;
      w = s.w;
    }
    expect(chargeAt('nimh', [], 1, 1, false).phase).toBe('full');
  });
});

describe('Schaltung', () => {
  it('Prüfwerte: 3s2p, Autobatterie, Taschenlampe', () => {
    const p = pack('li-ion', 3, 2);
    expect(p.voltage).toBeCloseTo(10.8, 9);
    expect(p.capacity).toBeCloseTo(6, 9);
    expect(p.energy).toBeCloseTo(64.8, 9);
    expect(p.mass).toBeCloseTo(0.282, 9);
    const car = pack('lead-acid', 6, 1);
    expect(car.voltage).toBeCloseTo(12, 9);
    expect(car.energy).toBeCloseTo(720, 9);
    expect(car.mass).toBeCloseTo(15, 9);
    const torch = pack('alkaline', 2, 1);
    expect(torch.voltage).toBe(3);
    expect(torch.capacity).toBe(2.5);
    expect(packCode(3, 2)).toBe('3s2p');
    expect(packCode(0, 0)).toBe('1s1p');
  });

  it('Bleiakku für die Energie des 3s2p-Packs: rund 1,9 kg statt 0,28 kg', () => {
    const e = pack('li-ion', 3, 2).energy;
    const b = battery('lead-acid');
    const lead = e / ((b.whPerKg[0] + b.whPerKg[1]) / 2);
    expect(lead).toBeCloseTo(1.85, 2);
    expect(lead / pack('li-ion', 3, 2).mass).toBeGreaterThan(6);
  });
});

describe('Vergleich und Anwendungen', () => {
  it('jede Anwendung hat mindestens einen geeigneten Typ und ein Bild', () => {
    expect(APPLICATIONS.map((a) => a.id)).toEqual(['remote', 'flashlight', 'hearing', 'phone', 'starter', 'ecar']);
    const images = Object.keys(def.images ?? {});
    for (const a of APPLICATIONS) {
      expect(a.good.length, a.id).toBeGreaterThan(0);
      expect(images).toContain(a.image);
      expect(a.why.de.length).toBeGreaterThan(40);
    }
    expect(application('gibt-es-nicht').id).toBe('phone');
  });

  it('Smartphone: Lithium-Ionen ja, Bleiakku nein (schwer), Primärzelle nein', () => {
    const phone = application('phone');
    expect(suitability('li-ion', phone).good).toBe(true);
    const lead = suitability('lead-acid', phone);
    expect(lead.good).toBe(false);
    expect(lead.cons.some((c) => c.de.includes('schwer'))).toBe(true);
    expect(lead.cons.find((c) => c.de.includes('schwer'))!.de).toContain('0,429');
    expect(suitability('alkaline', phone).cons.some((c) => c.de.includes('nicht wiederaufladbar'))).toBe(true);
  });

  it('Fernbedienung: NiMH verliert beim Lagern zu viel, Alkali-Mangan kaum', () => {
    const remote = application('remote');
    expect(suitability('nimh', remote).cons.some((c) => c.de.includes('entlädt sich selbst'))).toBe(true);
    expect(suitability('alkaline', remote).pros.some((c) => c.de.includes('kaum Selbstentladung'))).toBe(true);
  });

  it('Starter und E-Auto: Masse aus der Energiedichte', () => {
    expect(suitability('lead-acid', application('starter')).good).toBe(true);
    expect(suitability('zinc-carbon', application('starter')).cons.some((c) => c.de.includes('Innenwiderstand'))).toBe(true);
    const ev = suitability('lead-acid', application('ecar'));
    expect(ev.mass).toBeGreaterThan(1500);
    expect(suitability('li-ion', application('ecar')).mass).toBeLessThan(400);
  });
});

describe('Kapazität (Faraday)', () => {
  it('1 g Zink: 0,820 Ah; 1,22 g für 1 Ah', () => {
    const c = capacityCalc(material('zn'), 1);
    expect(c.ah).toBeCloseTo(0.82, 3);
    expect(c.specific).toBeCloseTo(819.9, 0);
    expect(c.perAh).toBeCloseTo(1.22, 2);
    expect(c.ne).toBeCloseTo((2 * 1) / c.M, 9);
    expect(c.Q).toBeCloseTo(c.ne * FARADAY, 6);
  });

  it('Lithium hat mit Abstand die größte Kapazität je Gramm', () => {
    const li = capacityCalc(material('li'), 1).specific;
    expect(li).toBeCloseTo(3862, -1);
    for (const m of MATERIALS) if (m.id !== 'li') expect(capacityCalc(m, 1).specific).toBeLessThan(li / 4);
    expect(capacityCalc(material('lic6'), 1).specific).toBeCloseTo(339, 0);
    expect(capacityCalc(material('mno2'), 1).specific).toBeCloseTo(308, 0);
    expect(material('xyz').id).toBe('zn');
  });

  it('Kapazität wächst proportional zur Masse', () => {
    const a = capacityCalc(material('pb'), 1);
    const b = capacityCalc(material('pb'), 10);
    expect(b.ah / a.ah).toBeCloseTo(10, 9);
    expect(a.specific).toBeCloseTo(258.7, 0);
  });

  it('Bleiakku theoretisch 83,4 Ah/kg und 171 Wh/kg; real etwa ein Fünftel', () => {
    const th = cellTheory('lead-acid')!;
    expect(th.z).toBe(2);
    expect(th.mass).toBeCloseTo(642.5, 0);
    expect(th.ahPerKg).toBeCloseTo(83.4, 1);
    expect(th.whPerKg).toBeCloseTo(171, 0);
    expect(utilisation('lead-acid')!).toBeCloseTo(0.2, 1);
  });

  it('ganze Zelle: real liegt immer unter theoretisch; NiMH ohne Wert', () => {
    for (const id of ids) {
      const u = utilisation(id);
      if (id === 'nimh') {
        expect(cellTheory(id)).toBeNull();
        expect(u).toBeNull();
        continue;
      }
      expect(u!, id).toBeGreaterThan(0.1);
      expect(u!, id).toBeLessThan(0.6);
    }
  });

  it('Materialien: Formeln lassen sich lesen, gehören zu bekannten Zellen', () => {
    for (const m of MATERIALS) {
      expect(capacityCalc(m, 1).M, m.id).toBeGreaterThan(5);
      for (const c of m.cells) expect(ids).toContain(c);
    }
    expect(electronsFromAh(26.8)).toBeCloseTo(1, 2);
  });
});

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  const option = (key: string) => (def.params.find((p) => p.key === key) as unknown as { options: readonly { value: string }[] }).options.map((o) => o.value);

  it('sechs Ansichten, mindestens zwölf Beispiele, nur bekannte Schlüssel', () => {
    expect(option('mode')).toEqual(['aufbau', 'entladen', 'laden', 'schaltung', 'vergleich', 'kapazitaet']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(12);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Beispiele nennen gültige Zelltypen, Anwendungen und Materialien', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      if (typeof v.cell === 'string') expect(ids).toContain(v.cell);
      if (typeof v.ref === 'string') expect(option('ref')).toContain(v.ref);
      if (typeof v.app === 'string') expect(option('app')).toContain(v.app);
      if (typeof v.mat === 'string') expect(option('mat')).toContain(v.mat);
    }
  });

  it('alle Bilder liegen als Schlüssel vor (Ersatzgrafik wird immer gezeichnet)', () => {
    expect(Object.keys(def.images ?? {}).sort()).toEqual(['aa', 'bench', 'bulb', 'charger', 'collect', 'ecar', 'flashlight', 'hearing', 'hydrometer', 'lead', 'liion', 'matC', 'matLi', 'matMn', 'matPb', 'matZn', 'meter', 'ninemh', 'phone', 'remote']);
  });

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und sind gleich', () => {
    const links = (lang: string) => {
      const md = readFileSync(`src/content/simulations/${lang}/batterien-akkus.md`, 'utf8');
      return [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    };
    const de = links('de');
    const en = links('en');
    expect(de.length).toBeGreaterThanOrEqual(30);
    expect(en).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, v] = part.split('=') as [string, string];
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (k === 'cell' || k === 'ref') expect([...ids, 'none']).toContain(v);
        if (k === 'mode') expect(option('mode')).toContain(v);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = readFileSync('src/content/simulations/de/batterien-akkus.md', 'utf8');
    const en = readFileSync('src/content/simulations/en/batterien-akkus.md', 'utf8');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(6);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(6);
    expect(en.match(/\(higher level\)/g)!.length).toBe(6);
    expect(en.match(/\(basic level\)/g)!.length).toBe(6);
    expect(de.split('\n').length).toBeGreaterThanOrEqual(140);
  });
});
