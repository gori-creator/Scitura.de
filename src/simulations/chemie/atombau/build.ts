/**
 * Ansicht „Atom bauen“: Kern aus Protonen und Neutronen (stark vergrößert),
 * Elektronenwolke drumherum, Knöpfe zum Hinzufügen und Wegnehmen. Daneben die
 * Kurzschreibweise mit Massen- und Ordnungszahl, Ladung, Masse und ob es den
 * Kern in der Natur gibt.
 */

import { formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { BUILD_MAX, electronSpots, nucleusLayout, nucleusRadius, signed, STATUS_TEXT, type AtomInfo, type ParticleKind } from './model';
import { card, drawLines, pill, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface BuildSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  info: AtomInfo;
  time: number;
  hide: boolean;
  adv: boolean;
}

export interface BuildHits {
  buttons: { id: string; label: string; box: Box }[];
}

/** Abstand der Kernteilchen: knapp dicht gepackt (Sonnenblumen-Muster). */
const PACK = 1.12;

const KIND_NAME: Record<ParticleKind, { de: string; en: string }> = {
  p: { de: 'Protonen', en: 'protons' },
  n: { de: 'Neutronen', en: 'neutrons' },
  e: { de: 'Elektronen', en: 'electrons' },
};

export function drawBuildScene(g: CanvasRenderingContext2D, o: BuildSceneOptions): BuildHits {
  const hits: BuildHits = { buttons: [] };
  const atomBox: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.5 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.56, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: atomBox.y + atomBox.h + 10, w: o.box.w, h: o.box.h - atomBox.h - 10 }
    : { x: atomBox.x + atomBox.w + 12, y: o.box.y, w: o.box.w - atomBox.w - 12, h: o.box.h };
  drawAtomPanel(g, atomBox, o, hits);
  if (o.narrow) {
    const nh = Math.min(120, side.h * 0.34);
    drawNotation(g, { x: side.x, y: side.y, w: side.w, h: nh }, o);
    drawInfo(g, { x: side.x, y: side.y + nh + 10, w: side.w, h: side.h - nh - 10 }, o);
  } else {
    const nh = Math.min(190, side.h * 0.36);
    drawNotation(g, { x: side.x, y: side.y, w: side.w, h: nh }, o);
    drawInfo(g, { x: side.x, y: side.y + nh + 10, w: side.w, h: side.h - nh - 10 }, o);
  }
  return hits;
}

function drawAtomPanel(g: CanvasRenderingContext2D, b: Box, o: BuildSceneOptions, hits: BuildHits): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const i = o.info;
  card(g, t, b);
  subText(g, de ? 'Atom (Kern stark vergrößert)' : 'Atom (nucleus greatly enlarged)', b.x + 14, b.y + 22, { size: o.narrow ? 12.5 : 14, family: t.font, weight: 700, color: t.text, align: 'left' });

  // Knopfleiste unten
  // schmal: Anzahl über den Knöpfen; ebenso, wenn zwischen − und + kein Platz
  // für Symbol und Anzahl bleibt (Gruppe schmaler als zwei Knöpfe plus 70 px)
  const stack = o.narrow || (b.w - 20) / 3 - 2 * 40 - 16 < 70;
  const barH = stack ? 60 : 46;
  const bar: Box = { x: b.x + 10, y: b.y + b.h - barH - 8, w: b.w - 20, h: barH };
  const groups: { k: ParticleKind; color: string; count: number; max: number }[] = [
    { k: 'p', color: rc.proton, count: i.p, max: BUILD_MAX.p },
    { k: 'n', color: rc.neutron, count: i.n, max: BUILD_MAX.n },
    { k: 'e', color: rc.electron, count: i.e, max: BUILD_MAX.e },
  ];
  const gw = bar.w / 3;
  groups.forEach((gr, idx) => {
    const x0 = bar.x + idx * gw;
    const btn = stack ? Math.min(36, gw * 0.4) : Math.min(bar.h, 40);
    const inset = stack ? Math.max(4, (gw - 2 * btn - 8) / 2) : 4;
    const minus: Box = { x: x0 + inset, y: stack ? bar.y + bar.h - btn : bar.y + (bar.h - btn) / 2, w: btn, h: btn };
    const plus: Box = { x: x0 + gw - inset - btn, y: minus.y, w: btn, h: btn };
    for (const [box, sign] of [
      [minus, -1],
      [plus, 1],
    ] as const) {
      const enabled = sign < 0 ? gr.count > 0 : gr.count < gr.max;
      g.save();
      g.fillStyle = withAlpha(gr.color, enabled ? (t.dark ? 0.3 : 0.16) : 0.05);
      g.strokeStyle = withAlpha(gr.color, enabled ? 0.8 : 0.25);
      g.lineWidth = 1.5;
      roundRect(g, box.x, box.y, box.w, box.h, 9);
      g.fill();
      g.stroke();
      g.restore();
      subText(g, sign < 0 ? '−' : '+', box.x + box.w / 2, box.y + box.h / 2 + 7, { size: 20, family: t.font, weight: 700, color: enabled ? t.text : t.muted });
      if (enabled) {
        const name = KIND_NAME[gr.k][o.lang];
        hits.buttons.push({ id: `inc:${gr.k}:${sign}`, label: `${sign > 0 ? '+' : '−'} ${name}`, box });
      }
    }
    const mid = x0 + gw / 2;
    const sym = gr.k === 'p' ? 'p⁺' : gr.k === 'n' ? 'n' : 'e⁻';
    if (stack) subText(g, `${gr.count} ${sym}`, mid, bar.y + 10, { size: 12, family: t.font, weight: 700, color: gr.k === 'n' ? t.text : gr.color });
    else {
      // Symbol und Anzahl mittig zwischen den Knöpfen
      const free = (minus.x + btn + plus.x) / 2;
      drawParticle(g, t, free - 20, bar.y + bar.h / 2, 9, gr.color, gr.k === 'e');
      subText(g, `${gr.count} ${sym}`, free + 8, bar.y + bar.h / 2 + 5, { size: 14, family: t.font, weight: 700, color: t.text });
    }
  });

  // Atom
  const area: Box = { x: b.x + 10, y: b.y + 32, w: b.w - 20, h: bar.y - b.y - 40 };
  const cx = area.x + area.w / 2;
  const cy = area.y + area.h / 2;
  const cloudR = Math.min(area.w, area.h) / 2 - 4;
  if (cloudR <= 0) return;
  const count = i.p + i.n;
  // Teilchenradius: der Kern soll höchstens ein Drittel der Wolke füllen
  const pr = Math.max(3.2, Math.min(15, (cloudR * 0.36) / (nucleusRadius(Math.max(1, count)) * PACK)));

  // Wolke
  if (i.e > 0) {
    const grad = g.createRadialGradient(cx, cy, cloudR * 0.15, cx, cy, cloudR);
    grad.addColorStop(0, withAlpha(rc.electron, t.dark ? 0.18 : 0.12));
    grad.addColorStop(0.7, withAlpha(rc.electron, t.dark ? 0.1 : 0.06));
    grad.addColorStop(1, withAlpha(rc.electron, 0));
    g.save();
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, cloudR, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else {
    g.save();
    g.strokeStyle = withAlpha(t.axis, 0.35);
    g.setLineDash([4, 5]);
    g.beginPath();
    g.arc(cx, cy, cloudR, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  subText(g, de ? 'Hülle' : 'shell', cx + cloudR * 0.72, cy - cloudR * 0.72, { size: 11, family: t.font, weight: 600, color: t.muted });

  // Elektronen
  for (const [k, s] of electronSpots(i.e).entries()) {
    const a = s.a + o.time * s.speed * 0.5;
    const r = s.r * cloudR * (0.94 + 0.06 * Math.sin(o.time * 1.3 + k));
    drawParticle(g, t, cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(3, pr * 0.45), rc.electron, true);
  }

  // Kern
  const lay = nucleusLayout(i.p, i.n);
  const shake = (k: number) => Math.sin(o.time * 3 + k * 1.7) * pr * 0.04;
  // hinten zuerst, damit außen liegende Teilchen oben liegen
  for (let k = lay.length - 1; k >= 0; k--) {
    const q = lay[k]!;
    drawParticle(g, t, cx + q.x * pr * PACK + shake(k), cy + q.y * pr * PACK + shake(k + 3), pr, q.kind === 'p' ? rc.proton : rc.neutron, false, q.kind === 'p' && pr >= 8 ? '+' : '');
  }
  if (count === 0) subText(g, de ? 'Kern leer: Protonen zugeben' : 'Nucleus empty: add protons', cx, cy + 4, { size: 12, family: t.font, weight: 600, color: t.muted });
  else if (!o.narrow) {
    const nr = nucleusRadius(count) * pr * PACK;
    pill(g, t, de ? 'Kern' : 'nucleus', cx, cy + nr + 14, t.muted, 10.5);
  }
}

function drawParticle(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r: number, color: string, flat: boolean, label = ''): void {
  if (flat) {
    g.save();
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else drawSphere(g, x, y, r, color, { dark: t.dark });
  if (label) subText(g, label, x, y + r * 0.4, { size: r * 1.1, family: t.font, weight: 700, color: '#ffffff' });
}

function drawNotation(g: CanvasRenderingContext2D, b: Box, o: BuildSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const i = o.info;
  card(g, t, b);
  subText(g, de ? 'Kurzschreibweise' : 'Notation', b.x + 14, b.y + 20, { size: 12.5, family: t.font, weight: 700, color: t.muted, align: 'left' });
  const sym = i.element ? i.element.symbol : '?';
  const size = Math.min(b.h * 0.42, b.w * 0.28, 72);
  const small = size * 0.42;
  const cy = b.y + 28 + (b.h - 28) / 2 + size * 0.32;
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const sw = g.measureText(sym).width;
  g.font = `700 ${small}px ${t.font}`;
  const aw = g.measureText(String(i.a)).width;
  const zw = g.measureText(String(i.p)).width;
  g.restore();
  const left = Math.max(aw, zw);
  const ch = i.charge === 0 ? '' : `${Math.abs(i.charge) === 1 ? '' : Math.abs(i.charge)}${i.charge > 0 ? '+' : '−'}`;
  const total = left + 4 + sw + (ch ? small * 1.4 : 0);
  const x0 = b.x + (b.w - total) / 2;
  subText(g, String(i.a), x0 + left, cy - size * 0.62, { size: small, family: t.font, weight: 700, color: t.text, align: 'right' });
  subText(g, String(i.p), x0 + left, cy + small * 0.2, { size: small, family: t.font, weight: 700, color: rc.proton, align: 'right' });
  subText(g, sym, x0 + left + 4, cy, { size, family: t.font, weight: 700, color: i.element ? t.text : t.muted, align: 'left' });
  if (ch) subText(g, ch, x0 + left + 6 + sw, cy - size * 0.62, { size: small, family: t.font, weight: 700, color: i.charge > 0 ? rc.proton : rc.electron, align: 'left' });
  if (b.h > 150 && b.w > 230)
    subText(g, de ? 'oben Massenzahl A, unten Ordnungszahl Z' : 'top: mass number A, bottom: atomic number Z', b.x + b.w / 2, b.y + b.h - 12, {
      size: o.narrow ? 9.5 : 10.5,
      family: t.font,
      weight: 600,
      color: t.muted,
    });
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: BuildSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  const i = o.info;
  const el = i.element;
  const kindText =
    i.kind === 'none'
      ? de
        ? 'kein Atom'
        : 'not an atom'
      : i.kind === 'atom'
        ? de
          ? 'neutrales Atom'
          : 'neutral atom'
        : i.kind === 'cation'
          ? de
            ? `positives Ion (Kation), ${i.charge} Elektron${i.charge > 1 ? 'en' : ''} abgegeben`
            : `positive ion (cation), ${i.charge} electron${i.charge > 1 ? 's' : ''} given off`
          : de
            ? `negatives Ion (Anion), ${-i.charge} Elektron${i.charge < -1 ? 'en' : ''} aufgenommen`
            : `negative ion (anion), ${-i.charge} electron${i.charge < -1 ? 's' : ''} taken up`;
  const lines: CardLine[] = [];
  lines.push({ text: el ? `${el.name[o.lang]} (${el.symbol})` : de ? 'Noch kein Element' : 'No element yet', bold: true, color: el ? undefined : t.muted });
  if (!o.narrow) lines.push({ text: de ? 'Element: nur die Protonenzahl zählt' : 'Element: only the number of protons counts', head: true });
  lines.push({ text: `${i.p} p⁺ · ${i.n} n · ${i.e} e⁻` });
  lines.push({ text: de ? `Massenzahl A = ${i.p} + ${i.n} = ${i.a}` : `Mass number A = ${i.p} + ${i.n} = ${i.a}` });
  lines.push({ text: de ? `Ladung: ${i.p} − ${i.e} = ${signed(i.charge)} → ${kindText}` : `Charge: ${i.p} − ${i.e} = ${signed(i.charge)} → ${kindText}` });
  if (i.kind !== 'none' && i.kind !== 'atom' && el && !o.hide && !o.narrow)
    lines.push({
      text: i.commonIon
        ? de
          ? `${el.name.de} bildet dieses Ion in Verbindungen.`
          : `${el.name.en} forms this ion in compounds.`
        : de
          ? `Dieses Ion ist bei ${el.name.de} nicht üblich.`
          : `This ion is not usual for ${el.name.en}.`,
      head: true,
    });
  if (i.p > 0) {
    lines.push({ text: de ? 'Kern' : 'Nucleus', head: true });
    const col = i.status === 'stable' ? rc.ok : i.status === 'radioactive' ? rc.warn : t.muted;
    lines.push({ text: STATUS_TEXT[i.status][o.lang], color: o.hide ? undefined : col, bold: true });
  }
  lines.push({ text: de ? 'Masse' : 'Mass', head: true });
  lines.push({ text: `m ≈ ${fmt(i.mass, o.adv ? 3 : 1)} u${i.p + i.n > 0 ? (de ? ' (Summe der Teilchen)' : ' (sum of the particles)') : ''}` });
  if (o.adv && i.p + i.n > 0)
    lines.push({
      text: de
        ? `${i.p} · 1,00728 u + ${i.n} · 1,00866 u + ${i.e} · 0,00055 u. Echte Kerne sind etwas leichter (Bindungsenergie).`
        : `${i.p} · 1.00728 u + ${i.n} · 1.00866 u + ${i.e} · 0.00055 u. Real nuclei are a little lighter (binding energy).`,
      head: true,
    });
  const title = de ? 'Steckbrief' : 'Profile';
  card(g, t, b, el ? rc.proton : undefined);
  subText(g, title, b.x + 18, b.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  drawLines(g, t, { x: b.x + 18, y: b.y + 28, w: b.w - 30, h: b.h - 34 }, lines, o.narrow ? 12 : 13);
}

/** Kennung des Knopfs an (x, y). */
export function buildButtonAt(h: BuildHits, x: number, y: number): string | null {
  for (const b of h.buttons) if (x >= b.box.x && x <= b.box.x + b.box.w && y >= b.box.y && y <= b.box.y + b.box.h) return b.id;
  return null;
}
