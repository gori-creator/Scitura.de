/**
 * Ansicht „Bildung“: Metallatome geben Außenelektronen an Nichtmetallatome ab.
 * Links die Metallatome, rechts die Nichtmetallatome im Schalenmodell; jedes
 * übertragene Elektron fliegt sichtbar hinüber. Darunter Lewis-Schreibweise und
 * Verteilung vorher/nachher. Vertieft: Energiebilanz (Born-Haber) als Treppe.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { type BornHaberCycle, type BornHaberStepId } from '../../../sim-core/chem';
import { drawLewis, drawShellAtom, shellRadii, electronAngles } from './atom';
import { chargeSup, ionText, numText, outerElectrons, saltEnergy, shellsOf, signed, subscript, transferCount, transferPlan, transferState, type SaltCase } from './model';
import { card, drawLines, fitBottom, ionColors, lerpPt, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Pt, type Theme } from './util';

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
    const infoH = energy ? b.h * 0.22 : b.h * 0.27;
    const enH = energy ? b.h * 0.24 : 0;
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
    } else {
      const ph = o.photo ? Math.min(b.h * 0.36, side * 0.75) : 0;
      drawInfo(g, { x: b.x + aw + 12, y: b.y, w: side, h: b.h - ph - (ph ? 10 : 0) }, o);
      if (o.photo && ph > 0) drawPhoto(g, { x: b.x + aw + 12, y: b.y + b.h - ph, w: side, h: ph }, o);
    }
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
  subText(g, de ? `Elektronen übertragen: ${o.done} von ${total}` : `Electrons transferred: ${o.done} of ${total}`, b.x + b.w - 16, b.y + 24, {
    size: 12,
    family: t.font,
    weight: 700,
    color: o.done === total ? rc.ok : t.muted,
    align: 'right',
  });

  const lewisH = o.narrow ? 54 : 70;
  const area: Box = { x: b.x + 8, y: b.y + 40, w: b.w - 16, h: b.h - 48 - lewisH };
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
      labels: R > 40,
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
  const size = o.narrow ? 18 : 22;
  const items: { sym: string; val: number; q: number }[] = [];
  state.metal.forEach((e) => items.push({ sym: s.metal.symbol, val: outerElectrons(shellsOf(e)), q: s.metal.z - e }));
  state.nonmetal.forEach((e) => items.push({ sym: s.nonmetal.symbol, val: outerElectrons(shellsOf(e)), q: s.nonmetal.z - e }));
  const step = (b.w - 40) / Math.max(1, items.length);
  items.forEach((it, i) => {
    const x = b.x + 20 + step * (i + 0.5);
    // Kation ohne Punkte (Schale leer), Anion mit Klammer und acht Punkten
    if (it.q > 0) {
      subText(g, it.sym + (o.hide ? '' : chargeSup(it.q)), x, ly + size * 0.35, { size, family: t.font, weight: 700, color: o.hide ? t.text : ic.cation });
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
  const top = b.y + 34;
  const bot = b.y + b.h - 26;
  const y = (v: number) => top + ((hi - v) / Math.max(1, hi - lo)) * (bot - top);
  const n = c.steps.length;
  const x0 = b.x + 14;
  const w = (b.w - 28) / n;
  // Nulllinie: Elemente
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.5);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(x0, y(0));
  g.lineTo(b.x + b.w - 14, y(0));
  g.stroke();
  g.restore();
  subText(g, de ? 'Elemente' : 'elements', b.x + b.w - 16, y(0) - 5, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'right' });
  let prev = 0;
  c.steps.forEach((st, i) => {
    const x = x0 + i * w;
    const up = st.dH > 0;
    const lattice = st.id === 'lattice';
    const col = lattice ? rc.ok : up ? rc.warn : rc.electron;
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
    g.lineTo(x + w * 1.15, y2);
    g.stroke();
    g.restore();
    const hidden = o.hide && lattice;
    const val = hidden ? '?' : `${st.dH > 0 ? '+' : '−'}${numText(Math.abs(st.dH), o.lang)}`;
    const ly = up ? Math.min(y1, y2) - 5 : Math.max(y1, y2) + 12;
    if (w > 34 || lattice) subText(g, val, x + w / 2, ly, { size: w > 50 ? 10.5 : 9, family: t.font, weight: 700, color: lattice ? rc.ok : t.text });
    prev = st.level;
  });
  // Legende unten: Stufen nummeriert
  const final = c.steps[n - 1]!.level;
  subText(g, `${de ? 'Salz' : 'salt'}: ${final > 0 ? '+' : '−'}${numText(Math.abs(final), o.lang)}`, b.x + b.w - 16, y(final) + 14, {
    size: 10.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'right',
  });
  const names = c.steps.map((st) => STEP_NAMES[st.id][o.lang]);
  const legend = names.map((nm, i) => `${i + 1} ${nm}`).join(' · ');
  drawLines(g, t, { x: b.x + 14, y: b.y + b.h - 22, w: b.w - 28, h: 18 }, [{ text: legend, head: true }], 10);
  c.steps.forEach((_, i) => subText(g, String(i + 1), x0 + i * w + w / 2, top - 2, { size: 9.5, family: t.font, weight: 700, color: t.muted }));
}

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: FormationSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  card(g, t, b);
  const inner: Box = { x: b.x + 8, y: b.y + 8, w: b.w - 16, h: b.h - 16 };
  const img = o.photo as unknown as { width: number; height: number };
  const r = fitBottom(img, inner);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  g.drawImage(o.photo!, r.x, r.y, r.w, r.h);
  g.restore();
  solidPill(g, t, de ? 'Natrium in Chlor: helle Flamme, weißer Rauch' : 'Sodium in chlorine: bright flame, white smoke', r.x + r.w / 2, r.y + r.h - 14, t.text, 10.5);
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
