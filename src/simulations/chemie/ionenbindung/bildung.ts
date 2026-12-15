/**
 * Ansicht „Bildung“: Metallatome geben Außenelektronen an Nichtmetallatome ab.
 * Links die Metallatome, rechts die Nichtmetallatome im Schalenmodell; jedes
 * übertragene Elektron fliegt sichtbar hinüber. Darunter Lewis-Schreibweise und
 * Verteilung vorher/nachher. Vertieft: Energiebilanz (Born-Haber) als Treppe.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { type BornHaberCycle, type BornHaberStepId } from '../../../sim-core/chem';
import { drawLewis, drawShellAtom, shellRadii, electronAngles } from './atom';
import { chargeSup, ionText, numText, outerElectrons, saltEnergy, shellsOf, signed, subscript, SUBSTANCE_COLORS, transferCount, transferPlan, transferState, type SaltCase } from './model';
import { card, drawLines, fitBottom, ionColors, lerpPt, linesCard, pillWidth, roleColors, solidPill, type Box, type CardLine, type Lang, type Pt, type Theme } from './util';

export interface FormationSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  salt: SaltCase;
  /** abgeschlossene Übergänge */
  done: number;
  /** Fortschritt des laufenden Übergangs (0 … 1) oder null */
  moving: number | null;
  time: number;
  hide: boolean;
  adv: boolean;
  /** Foto der Reaktion (optional) */
  photo: CanvasImageSource | null;
}

export interface FormationHits {
  /** Atome zum Antippen (nächster Übergang) */
  atoms: { box: Box; label: string }[];
}

interface AtomSlot {
  cx: number;
  cy: number;
  R: number;
}

/** Radius im Bild: mehr besetzte Schalen → größer (nur qualitativ). */
const drawRadius = (base: number, shells: readonly number[]) => {
  const n = shells.reduce((a, v, i) => (v > 0 ? i + 1 : a), 0);
  return base * (0.48 + 0.18 * n);
};

/** Plätze der Atome: Metalle links, Nichtmetalle rechts, jeweils untereinander. */
export function atomSlots(b: Box, nc: number, na: number): { metal: AtomSlot[]; nonmetal: AtomSlot[]; base: number } {
  const rows = Math.max(nc, na);
  const base = Math.max(22, Math.min(b.h / (rows * 2.35), b.w / 6.2));
  const col = (n: number, x: number) =>
    Array.from({ length: n }, (_, i) => ({
      cx: x,
      cy: b.y + (b.h * (i + 0.5)) / n,
      R: base,
    }));
  return { metal: col(nc, b.x + b.w * 0.24), nonmetal: col(na, b.x + b.w * 0.76), base };
}

/** Punkt auf der äußersten besetzten Schale in Richtung (dx, dy). */
function outerPoint(slot: AtomSlot, shells: readonly number[], towards: Pt): Pt {
  const R = drawRadius(slot.R, shells);
  const count = shells.reduce((a, v, i) => (v > 0 ? i + 1 : a), 0);
  const { radii } = shellRadii(R, Math.max(1, count));
  const r = radii[radii.length - 1] ?? R;
  const a = Math.atan2(towards.y - slot.cy, towards.x - slot.cx);
  return { x: slot.cx + r * Math.cos(a), y: slot.cy + r * Math.sin(a) };
}

export function drawFormationScene(g: CanvasRenderingContext2D, o: FormationSceneOptions): FormationHits {
  const b = o.box;
  const hits: FormationHits = { atoms: [] };
  const energy = o.adv ? saltEnergy(o.salt) : null;
  if (o.narrow) {
    const infoH = energy ? b.h * 0.2 : b.h * 0.27;
    const enH = energy ? b.h * 0.33 : 0;
    const atomsH = b.h - infoH - enH - (energy ? 20 : 10);
    drawAtoms(g, { x: b.x, y: b.y, w: b.w, h: atomsH }, o, hits);
    drawInfo(g, { x: b.x, y: b.y + atomsH + 10, w: b.w, h: infoH }, o);
    if (energy) drawEnergy(g, { x: b.x, y: b.y + atomsH + infoH + 20, w: b.w, h: enH }, o, energy);
  } else {
    const side = energy ? b.w * 0.36 : b.w * 0.3;
    const aw = b.w - side - 12;
    drawAtoms(g, { x: b.x, y: b.y, w: aw, h: b.h }, o, hits);
    if (energy) {
      const ih = b.h * 0.42;
      drawInfo(g, { x: b.x + aw + 12, y: b.y, w: side, h: ih }, o);
      drawEnergy(g, { x: b.x + aw + 12, y: b.y + ih + 10, w: side, h: b.h - ih - 10 }, o, energy);
    } else if (saltPhoto(o.salt.id) && (o.photo || o.salt.id === 'NaCl')) {
      // Foto/Skizze „Natrium in Chlor“ passt nur zu Natriumchlorid; die anderen Salze zeigen das Produkt
      const ph = Math.min(b.h * 0.36, side * 0.75);
      drawInfo(g, { x: b.x + aw + 12, y: b.y, w: side, h: b.h - ph - 10 }, o);
      drawPhoto(g, { x: b.x + aw + 12, y: b.y + b.h - ph, w: side, h: ph }, o);
    } else drawInfo(g, { x: b.x + aw + 12, y: b.y, w: side, h: b.h }, o);
  }
  return hits;
}

function drawAtoms(g: CanvasRenderingContext2D, b: Box, o: FormationSceneOptions, hits: FormationHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const s = o.salt;
  const rc = roleColors(t);
  const ic = ionColors(t);
  card(g, t, b);
  const total = transferCount(s);
  const plan = transferPlan(s);
  const head = de ? `${s.metal.name.de} + ${s.nonmetal.name.de} → ${subscript(s.formula)}` : `${s.metal.name.en} + ${s.nonmetal.name.en} → ${subscript(s.formula)}`;
  subText(g, head, b.x + 16, b.y + 24, { size: o.narrow ? 14 : 16, family: t.font, weight: 800, color: t.text, align: 'left' });
  subText(g, de ? `Elektronen übertragen: ${o.done} von ${total}` : `Electrons transferred: ${o.done} of ${total}`, o.narrow ? b.x + 16 : b.x + b.w - 16, o.narrow ? b.y + 42 : b.y + 24, {
    size: 12,
    family: t.font,
    weight: 700,
    color: o.done === total ? rc.ok : t.muted,
    align: o.narrow ? 'left' : 'right',
  });

  const lewisH = o.narrow ? 62 : 84;
  const area: Box = { x: b.x + 8, y: b.y + (o.narrow ? 52 : 40), w: b.w - 16, h: b.h - (o.narrow ? 60 : 48) - lewisH };
  const slots = atomSlots(area, s.nc, s.na);
  const before = transferState(s, o.done);
  const moving = o.moving !== null && o.done < total ? plan[o.done]! : null;
  const after = moving ? transferState(s, o.done + 1) : before;

  // Elektronenzahlen beim Zeichnen: das Metall hat das Elektron schon abgegeben, das Nichtmetall hat es noch nicht
  const metalE = moving ? after.metal : before.metal;
  const nonE = before.nonmetal;

  // Spur der schon übertragenen Elektronen (gestrichelte Bögen)
  for (let k = 0; k < o.done; k++) {
    const p = plan[k]!;
    const a = slots.metal[p.from]!;
    const c = slots.nonmetal[p.to]!;
    g.save();
    g.strokeStyle = withAlpha(rc.electron, 0.28);
    g.setLineDash([3, 5]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(a.cx, a.cy);
    const mid = { x: (a.cx + c.cx) / 2, y: (a.cy + c.cy) / 2 - 22 - k * 3 };
    g.quadraticCurveTo(mid.x, mid.y, c.cx, c.cy);
    g.stroke();
    g.restore();
  }

  const drawn = (slot: AtomSlot, z: number, symbol: string, e: number, isMetal: boolean, idx: number) => {
    const shells = shellsOf(e);
    const R = drawRadius(slot.R, shells);
    const q = z - e;
    const target = !isMetal && moving && moving.to === idx;
    const source = isMetal && moving && moving.from === idx;
    // Ion: farbiger Hof
    if (q !== 0 && !o.hide) {
      g.save();
      g.fillStyle = withAlpha(q > 0 ? ic.cation : ic.anion, t.dark ? 0.16 : 0.09);
      g.beginPath();
      g.arc(slot.cx, slot.cy, R + 10, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    drawShellAtom(g, {
      cx: slot.cx,
      cy: slot.cy,
      R,
      theme: t,
      z,
      symbol,
      shells,
      highlightOuter: true,
      labels: R > 56,
      time: o.time,
      charge: o.hide ? 0 : q,
      target: target
        ? Math.max(
            0,
            shells.findIndex((v, i) => v > 0 && (shells[i + 1] ?? 0) === 0),
          )
        : null,
    });
    if (source || target) {
      g.save();
      g.strokeStyle = withAlpha(source ? ic.cation : ic.anion, 0.6);
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.beginPath();
      g.arc(slot.cx, slot.cy, R + 6, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    hits.atoms.push({ box: { x: slot.cx - R, y: slot.cy - R, w: 2 * R, h: 2 * R }, label: symbol });
  };
  slots.metal.forEach((sl, i) => drawn(sl, s.metal.z, s.metal.symbol, metalE[i]!, true, i));
  slots.nonmetal.forEach((sl, i) => drawn(sl, s.nonmetal.z, s.nonmetal.symbol, nonE[i]!, false, i));

  // fliegendes Elektron
  if (moving && o.moving !== null) {
    const a = slots.metal[moving.from]!;
    const c = slots.nonmetal[moving.to]!;
    const start = outerPoint(a, shellsOf(before.metal[moving.from]!), { x: c.cx, y: c.cy });
    const end = outerPoint(c, shellsOf(after.nonmetal[moving.to]!), { x: a.cx, y: a.cy });
    const f = o.moving;
    const p = lerpPt(start, end, f);
    p.y -= Math.sin(Math.PI * f) * Math.min(60, Math.abs(end.x - start.x) * 0.25);
    g.save();
    g.fillStyle = withAlpha(rc.electron, 0.25);
    g.beginPath();
    g.arc(p.x, p.y, 13, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.save();
    g.fillStyle = rc.electron;
    g.beginPath();
    g.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    subText(g, 'e⁻', p.x + 12, p.y - 10, { size: 12, family: t.font, weight: 700, color: rc.electron, align: 'left' });
  }

  // Lewis-Zeile
  const ly = b.y + b.h - lewisH / 2 - 4;
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.3);
  g.beginPath();
  g.moveTo(b.x + 16, ly - lewisH / 2);
  g.lineTo(b.x + b.w - 16, ly - lewisH / 2);
  g.stroke();
  g.restore();
  const state = moving ? before : before;
  const size = o.narrow ? 22 : 28;
  const items: { sym: string; val: number; q: number }[] = [];
  state.metal.forEach((e) => items.push({ sym: s.metal.symbol, val: outerElectrons(shellsOf(e)), q: s.metal.z - e }));
  state.nonmetal.forEach((e) => items.push({ sym: s.nonmetal.symbol, val: outerElectrons(shellsOf(e)), q: s.nonmetal.z - e }));
  const step = (b.w - 40) / Math.max(1, items.length);
  items.forEach((it, i) => {
    const x = b.x + 20 + step * (i + 0.5);
    // Kation ohne Punkte (Schale leer), Anion mit Klammer und acht Punkten
    if (it.q > 0) {
      subText(g, it.sym + (o.hide ? '' : chargeSup(it.q)), x, ly + size * 0.04, { size, family: t.font, weight: 700, color: o.hide ? t.text : ic.cation });
    } else drawLewis(g, t, x, ly, it.sym, o.hide && it.q < 0 ? 8 : it.val, { size, bracket: it.q < 0 && !o.hide, charge: it.q });
  });
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: FormationSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const s = o.salt;
  const rc = roleColors(t);
  const ic = ionColors(t);
  const total = transferCount(s);
  const st = transferState(s, o.done);
  const shellTxt = (e: number) =>
    shellsOf(e)
      .filter((v) => v > 0)
      .join(' · ');
  const lines: CardLine[] = [];
  const mName = s.metal.name[o.lang];
  const nName = s.nonmetal.name[o.lang];
  lines.push({ text: de ? 'Vorher' : 'Before', head: true });
  lines.push({ text: `${s.metal.symbol}: ${shellTxt(s.metal.z)}   ${s.nonmetal.symbol}: ${shellTxt(s.nonmetal.z)}` });
  lines.push({ text: de ? 'Nachher' : 'After', head: true });
  if (o.hide && !st.done) lines.push({ text: de ? 'Erst alle Elektronen übertragen.' : 'Transfer all electrons first.' });
  else
    lines.push({
      text: `${ionText(s.metal.symbol, s.qc)}: ${shellTxt(s.metal.z - s.qc)}   ${ionText(s.nonmetal.symbol, s.qa)}: ${shellTxt(s.nonmetal.z - s.qa)}`,
      color: st.done ? rc.ok : undefined,
    });
  if (st.done) {
    lines.push({
      text: de
        ? `Jedes ${mName}-Atom hat ${s.qc} Elektron${s.qc === 1 ? '' : 'en'} abgegeben, jedes ${nName}-Atom ${-s.qa} aufgenommen. Beide Ionen haben jetzt eine voll besetzte Außenschale wie ein Edelgas.`
        : `Each ${mName} atom has given off ${s.qc} electron${s.qc === 1 ? '' : 's'}, each ${nName} atom has taken up ${-s.qa}. Both ions now have a full outer shell like a noble gas.`,
    });
    lines.push({
      text: de
        ? `Ladungen: ${s.nc} · (${signed(s.qc)}) + ${s.na} · (${signed(s.qa)}) = 0 → ${subscript(s.formula)}`
        : `Charges: ${s.nc} · (${signed(s.qc)}) + ${s.na} · (${signed(s.qa)}) = 0 → ${subscript(s.formula)}`,
      color: ic.cation,
    });
  } else if (o.done === 0) {
    lines.push({
      text: de
        ? `${mName} hat ${outerElectrons(shellsOf(s.metal.z))} Außenelektron${outerElectrons(shellsOf(s.metal.z)) === 1 ? '' : 'en'}, ${nName} ${outerElectrons(shellsOf(s.nonmetal.z))}. Wer gibt ab, wer nimmt auf?`
        : `${mName} has ${outerElectrons(shellsOf(s.metal.z))} outer electron${outerElectrons(shellsOf(s.metal.z)) === 1 ? '' : 's'}, ${nName} has ${outerElectrons(shellsOf(s.nonmetal.z))}. Who gives, who takes?`,
    });
    lines.push({ text: de ? '„Elektron übertragen“ oder ein Atom antippen.' : '“Transfer electron” or tap an atom.', head: true });
  } else {
    lines.push({
      text: de
        ? `Noch ${total - o.done} Elektron${total - o.done === 1 ? '' : 'en'} – bis alle Außenschalen voll sind.`
        : `${total - o.done} more electron${total - o.done === 1 ? '' : 's'} – until all outer shells are full.`,
    });
  }
  if (!o.adv && st.done)
    lines.push({
      text: de ? 'Die entgegengesetzt geladenen Ionen ziehen sich an: Ionenbindung.' : 'The oppositely charged ions attract each other: ionic bond.',
      head: true,
    });
  linesCard(g, t, b, de ? 'Elektronenübergang' : 'Electron transfer', lines, st.done ? rc.ok : rc.accent, o.narrow ? 12.5 : 13.5);
}

const STEP_NAMES: Record<BornHaberStepId, { de: string; en: string }> = {
  'atomize-metal': { de: 'Metall → Atome', en: 'metal → atoms' },
  'atomize-nonmetal': { de: 'Nichtmetall → Atome', en: 'non-metal → atoms' },
  'ionize-1': { de: '1. Elektron abgeben', en: 'give off 1st electron' },
  'ionize-2': { de: '2. Elektron abgeben', en: 'give off 2nd electron' },
  'affinity-1': { de: 'Elektron aufnehmen', en: 'take up electron' },
  'affinity-2': { de: '2. Elektron aufnehmen', en: 'take up 2nd electron' },
  lattice: { de: 'Gitter bilden', en: 'form lattice' },
};

/** Energietreppe: Stufen des Kreisprozesses als Balken von Niveau zu Niveau. */
function drawEnergy(g: CanvasRenderingContext2D, b: Box, o: FormationSceneOptions, c: BornHaberCycle): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, b);
  subText(g, de ? 'Energiebilanz (kJ/mol)' : 'Energy balance (kJ/mol)', b.x + 14, b.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const levels = [0, ...c.steps.map((s) => s.level)];
  const hi = Math.max(...levels);
  const lo = Math.min(...levels);
  const legendH = o.narrow ? 42 : 46;
  const top = b.y + 44;
  const bot = b.y + b.h - legendH - 26;
  const y = (v: number) => top + ((hi - v) / Math.max(1, hi - lo)) * (bot - top);
  const n = c.steps.length;
  const x0 = b.x + 14;
  const w = (b.w - 28) / n;
  const up = t.series[1]!;
  const down = t.series[0]!;
  // Nulllinie: Elemente
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.5);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(x0, y(0));
  g.lineTo(b.x + b.w - 14, y(0));
  g.stroke();
  g.restore();
  subText(g, de ? 'Elemente' : 'elements', x0 + 2, y(0) + 12, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'left' });
  let prev = 0;
  let latticeMid: { x: number; y: number } | null = null;
  c.steps.forEach((st, i) => {
    const x = x0 + i * w;
    const lattice = st.id === 'lattice';
    const col = lattice ? rc.ok : st.dH > 0 ? up : down;
    const y1 = y(prev);
    const y2 = y(st.level);
    g.save();
    g.fillStyle = withAlpha(col, lattice ? 0.55 : 0.35);
    roundRect(g, x + w * 0.15, Math.min(y1, y2), w * 0.7, Math.max(2, Math.abs(y2 - y1)), 3);
    g.fill();
    g.strokeStyle = withAlpha(col, 0.9);
    g.lineWidth = 1.2;
    g.stroke();
    // Niveau-Strich zum nächsten Balken
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.beginPath();
    g.moveTo(x + w * 0.15, y2);
    g.lineTo(x + w * (i === n - 1 ? 0.95 : 1.15), y2);
    g.stroke();
    g.restore();
    const val = `${st.dH > 0 ? '+' : '−'}${numText(Math.abs(st.dH), o.lang)}`;
    if (lattice) latticeMid = { x: x + w / 2, y: (y1 + y2) / 2 };
    else if (w > 30) subText(g, val, x + w / 2, st.dH > 0 ? Math.min(y1, y2) - 5 : Math.max(y1, y2) + 12, { size: w > 50 ? 10.5 : 9, family: t.font, weight: 700, color: t.text });
    subText(g, String(i + 1), x + w / 2, bot + 16, { size: 10, family: t.font, weight: 700, color: t.muted });
    prev = st.level;
  });
  const final = c.steps[n - 1]!.level;
  subText(g, `${de ? 'Salz' : 'salt'} ${final > 0 ? '+' : '−'}${numText(Math.abs(final), o.lang)}`, x0 + (n - 1) * w + w * 0.1, y(final) + 4, {
    size: 10.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'right',
  });
  if (latticeMid) {
    const m = latticeMid as { x: number; y: number };
    solidPill(g, t, o.hide ? '?' : `${c.lattice < 0 ? '−' : '+'}${numText(Math.abs(c.lattice), o.lang)}`, m.x, m.y, rc.ok, 11);
  }
  // Legende: Stufen nummeriert
  const legend = c.steps.map((st, i) => `${i + 1} ${STEP_NAMES[st.id][o.lang]}`).join(' · ');
  drawLines(g, t, { x: b.x + 14, y: b.y + b.h - legendH - 6, w: b.w - 28, h: legendH }, [{ text: legend, head: true }], 11);
}

/** Foto-Schlüssel und Unterschrift je Salz (nur wo ein Foto vorhanden ist). */
export const SALT_PHOTOS: Record<string, { key: string; de: string; en: string; shortDe?: string; shortEn?: string }> = {
  NaCl: { key: 'reaction', de: 'Natrium in Chlor: helle Flamme, weißer Rauch', en: 'Sodium in chlorine: bright flame, white smoke', shortDe: 'Natrium in Chlor', shortEn: 'Sodium in chlorine' },
  CaF2: { key: 'fluorit', de: 'Calciumfluorid als Mineral Fluorit (Flussspat)', en: 'Calcium fluoride as the mineral fluorite', shortDe: 'Fluorit', shortEn: 'Fluorite' },
  MgCl2: { key: 'magnesiumchlorid', de: 'Magnesiumchlorid: weiße Flocken', en: 'Magnesium chloride: white flakes', shortDe: 'Magnesiumchlorid', shortEn: 'Magnesium chloride' },
  Al2O3: { key: 'aluminiumoxid', de: 'Aluminiumoxid: weißes Pulver', en: 'Aluminium oxide: white powder', shortDe: 'Aluminiumoxid', shortEn: 'Aluminium oxide' },
  CaO: { key: 'branntkalk', de: 'Calciumoxid: Branntkalk', en: 'Calcium oxide: quicklime', shortDe: 'Branntkalk', shortEn: 'Quicklime' },
};

export const saltPhoto = (id: string) => SALT_PHOTOS[id] ?? null;

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: FormationSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  card(g, t, b);
  const inner: Box = { x: b.x + 8, y: b.y + 8, w: b.w - 16, h: b.h - 16 };
  // Bildunterschrift kürzer, wenn die lange nicht in die Karte passt
  const sp = saltPhoto(o.salt.id);
  const longCap = sp ? (de ? sp.de : sp.en) : '';
  const shortCap = sp ? (de ? sp.shortDe : sp.shortEn) ?? longCap : '';
  const caption = pillWidth(g, t, longCap, 10.5) <= b.w - 12 ? longCap : shortCap;
  if (o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const r = fitBottom(img, inner);
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.clip();
    g.drawImage(o.photo, r.x, r.y, r.w, r.h);
    g.restore();
    solidPill(g, t, caption, r.x + r.w / 2, r.y + r.h - 14, t.text, 10.5);
    return;
  }
  if (o.salt.id === 'NaCl') drawReactionSketch(g, t, inner, o.time);
  solidPill(g, t, caption, inner.x + inner.w / 2, inner.y + inner.h - 12, t.text, 10.5);
}

/** Gezeichnete Ersatzgrafik: Standzylinder mit Chlorgas, Natrium auf dem Löffel verbrennt mit heller Flamme. */
export function drawReactionSketch(g: CanvasRenderingContext2D, t: Theme, b: Box, time: number): void {
  const w = Math.min(b.w * 0.42, b.h * 0.62);
  const h = Math.min(b.h - 30, w * 1.5);
  const x = b.x + (b.w - w) / 2;
  const y = b.y + 6;
  g.save();
  // Gas
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.chlorine, t.dark ? 0.35 : 0.45);
  roundRect(g, x + 2, y + h * 0.08, w - 4, h * 0.9, 6);
  g.fill();
  // weißer Rauch (Natriumchlorid) oben
  for (let i = 0; i < 6; i++) {
    const px = x + w * (0.2 + 0.12 * i) + Math.sin(time * 1.5 + i) * 4;
    const py = y + h * (0.25 + 0.06 * (i % 3)) - ((time * 6 + i * 7) % 12);
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.salt, 0.75);
    g.beginPath();
    g.arc(px, py, w * 0.09, 0, Math.PI * 2);
    g.fill();
  }
  // Glaswand
  g.strokeStyle = withAlpha(t.text, 0.7);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + h - 6);
  g.quadraticCurveTo(x, y + h, x + 6, y + h);
  g.lineTo(x + w - 6, y + h);
  g.quadraticCurveTo(x + w, y + h, x + w, y + h - 6);
  g.lineTo(x + w, y);
  g.stroke();
  // Löffel
  const sx = x + w / 2;
  const sy = y + h * 0.62;
  g.beginPath();
  g.moveTo(sx, y - 6);
  g.lineTo(sx, sy);
  g.stroke();
  g.beginPath();
  g.ellipse(sx, sy + 3, w * 0.12, 4, 0, 0, Math.PI);
  g.stroke();
  // Flamme
  const f = 1 + 0.12 * Math.sin(time * 9);
  const glow = g.createRadialGradient(sx, sy - 4, 1, sx, sy - 4, w * 0.3 * f);
  glow.addColorStop(0, withAlpha(SUBSTANCE_COLORS.flameCore, 0.95));
  glow.addColorStop(0.35, withAlpha(SUBSTANCE_COLORS.lamp, 0.9));
  glow.addColorStop(1, withAlpha(SUBSTANCE_COLORS.lamp, 0));
  g.fillStyle = glow;
  g.beginPath();
  g.arc(sx, sy - 4, w * 0.3 * f, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Ladung eines Teilchens nach k Übergängen als Text (für Beschriftungen und Tests). */
export function particleLabels(s: SaltCase, k: number): string[] {
  const st = transferState(s, k);
  return [...st.metalCharge.map((q) => s.metal.symbol + chargeSup(q)), ...st.nonmetalCharge.map((q) => s.nonmetal.symbol + chargeSup(q))];
}

/** Winkel, an dem das nächste Elektron die Schale verlässt (für Tests der Geometrie). */
export function leavingAngle(shells: readonly number[]): number | null {
  const i = shells.reduce((a, v, k) => (v > 0 ? k : a), -1);
  if (i < 0) return null;
  const angles = electronAngles(shells[i]!, i);
  return angles[angles.length - 1] ?? null;
}
