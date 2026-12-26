/**
 * Schnittbild einer technischen Zelle: Rundzelle (Zink-Kohle, Alkali-Mangan,
 * NiMH), gewickelte Lithium-Zelle und Bleiakku-Zelle mit Platten.
 *
 * Die aktive Masse färbt sich mit dem Ladezustand vom geladenen zum
 * entladenen Stoff (Zn → ZnO, PbO₂ → PbSO₄ …). Ionen wandern durch den
 * Elektrolyten, nie Elektronen. Gibt die Lage der Bauteile (zum Antippen),
 * der Pole und der beiden Elektrodenzonen (für die Teilchenlupe) zurück.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, drawSphereShadow, lightness, mixColor } from '../../../sim-core/chem';
import { cellShape, ELECTRODE_STUFF, hash, migratingIons, SUBSTANCE_COLORS, type BatteryId, type Direction, type PartId } from './model';
import { cardFill, fitFont, roleColors, type Box, type Lang, type Theme } from './util';

export interface CellDrawOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  id: BatteryId;
  /** Ladezustand 0…1. */
  soc: number;
  dir: Direction;
  /** Animationszeit in s. */
  time: number;
  /** Fließt Strom (Ionen wandern)? */
  flowing: boolean;
  /** Hervorgehobenes Bauteil. */
  highlight: PartId | null;
  /** Kurze Beschriftungen an den Polen (Minuspol/Pluspol, Anode/Kathode). */
  roles: boolean;
  /** Gasblasen beim Überladen (0…1). */
  gas?: number;
  /** Ionen zeigen. */
  ions?: boolean;
}

export interface CellLayout {
  parts: Partial<Record<PartId, Box>>;
  plus: { x: number; y: number };
  minus: { x: number; y: number };
  /** Zonen der aktiven Massen (für die Teilchenlupe). */
  minusZone: Box;
  plusZone: Box;
  outline: Box;
}

const stuff = (id: BatteryId) => ELECTRODE_STUFF[id];

/** Stofffarbe beim Ladezustand soc (geladen → entladen). */
function massColor(pair: [string, string], soc: number): string {
  return mixColor(pair[1], pair[0], Math.max(0, Math.min(1, soc)));
}

/** Liquid/Elektrolyt: aus dem Theme, leicht getönt. */
function electrolyteColor(t: Theme, id: BatteryId, soc: number): string {
  const water = mixColor(t.series[5]!, t.bg, t.dark ? 0.7 : 0.82);
  if (id === 'lead-acid') {
    // Säure dünner beim Entladen: Farbe blasser
    return mixColor(water, mixColor(t.series[5]!, t.series[0]!, 0.3), 0.25 + 0.45 * soc);
  }
  if (id === 'li-ion' || id === 'lfp') return mixColor(water, SUBSTANCE_COLORS.separator, 0.5);
  return mixColor(water, SUBSTANCE_COLORS.gel, 0.55);
}

/** Punktmuster (Körnung) über eine Fläche, damit Stoffe nicht flach wirken. */
function grain(g: CanvasRenderingContext2D, r: Box, color: string, density: number, seed: number): void {
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  g.fillStyle = color;
  const n = Math.round((r.w * r.h * density) / 100);
  for (let i = 0; i < n; i++) {
    const x = r.x + hash(seed + i * 2) * r.w;
    const y = r.y + hash(seed + i * 2 + 1) * r.h;
    g.beginPath();
    g.arc(x, y, 0.9 + hash(seed + i) * 1.1, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Ein Ion als glänzende kleine Kugel mit Ladungszeichen. */
function ionDot(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, color: string, sign: '+' | '−', r = 5): void {
  drawSphereShadow(g, x, y, r, t.dark);
  drawSphere(g, x, y, r, color, { dark: t.dark });
  subText(g, sign, x, y + 0.5, { size: r * 1.6, family: t.font, weight: 800, color: '#ffffff', halo: withAlpha('#000000', 0.45), haloWidth: 2 });
}

/** Wandernde Ionen in einem Streifen (Richtung +1: nach rechts/oben). */
function driftIons(g: CanvasRenderingContext2D, t: Theme, r: Box, o: { time: number; flowing: boolean; horizontal: boolean; cationDir: number; anion: boolean; count: number; seed: number }): void {
  const rc = roleColors(t);
  const speed = o.flowing ? 0.18 : 0;
  for (let i = 0; i < o.count; i++) {
    const cat = !o.anion || i % 2 === 0;
    const dir = cat ? o.cationDir : -o.cationDir;
    const base = hash(o.seed + i * 3);
    let s = (base + dir * o.time * speed * (0.7 + hash(o.seed + i) * 0.6)) % 1;
    if (s < 0) s += 1;
    const across = 0.15 + hash(o.seed + i * 5) * 0.7;
    const x = o.horizontal ? r.x + s * r.w : r.x + across * r.w;
    const y = o.horizontal ? r.y + across * r.h : r.y + r.h - s * r.h;
    ionDot(g, t, x, y, cat ? rc.cation : rc.anion, cat ? '+' : '−', Math.max(3.5, Math.min(5.5, r.w / 16)));
  }
}

/** Bauteil hervorheben (Rahmen). */
function outlinePart(g: CanvasRenderingContext2D, t: Theme, r: Box): void {
  g.save();
  g.strokeStyle = t.series[3]!;
  g.lineWidth = 3;
  g.setLineDash([6, 4]);
  roundRect(g, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 6);
  g.stroke();
  g.restore();
}

/** Gasblasen in einem Bereich (Überladen). */
function bubbles(g: CanvasRenderingContext2D, t: Theme, r: Box, amount: number, time: number, seed: number): void {
  if (amount <= 0) return;
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.fillStyle = withAlpha('#ffffff', 0.35);
  g.lineWidth = 1;
  const n = Math.round(6 + 18 * Math.min(1, amount));
  for (let i = 0; i < n; i++) {
    const s = (hash(seed + i) + time * (0.25 + hash(seed + i * 7) * 0.3)) % 1;
    const x = r.x + hash(seed + i * 3) * r.w + Math.sin(time * 3 + i) * 2;
    const y = r.y + r.h - s * r.h;
    const rad = 1.5 + hash(seed + i * 11) * 2.5;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Polbeschriftung „Minuspol · Anode“ (Rolle nur, wenn gewünscht). */
function roleText(lang: Lang, pole: 'minus' | 'plus', dir: Direction, long: boolean): { text: string; anode: boolean } {
  const anode = (pole === 'minus') === (dir === 'discharge');
  const de = lang === 'de';
  const text = anode ? (long ? (de ? 'Anode (Oxidation)' : 'anode (oxidation)') : de ? 'Anode' : 'anode') : long ? (de ? 'Kathode (Reduktion)' : 'cathode (reduction)') : de ? 'Kathode' : 'cathode';
  return { text, anode };
}

/**
 * Pole einer Rundzelle beschriften: Vorzeichen links neben der Zelle, Rolle
 * über der Pluskappe bzw. unter dem Boden (links der Leitung).
 */
function roundPoleTags(g: CanvasRenderingContext2D, t: Theme, o: CellDrawOptions, x: number, y: number, w: number, h: number): void {
  const rc = roleColors(t);
  subText(g, '+', x - 10, y + 14, { size: 20, family: t.font, weight: 800, color: t.text, align: 'right', halo: t.bg, haloWidth: 4 });
  subText(g, '−', x - 10, y + h - 14, { size: 20, family: t.font, weight: 800, color: t.text, align: 'right', halo: t.bg, haloWidth: 4 });
  if (!o.roles) return;
  // Rolle rechts neben der Zelle, zweizeilig (Name, Vorgang)
  for (const pole of ['plus', 'minus'] as const) {
    const r = roleText(o.lang, pole, o.dir, false);
    const proc = r.anode ? (o.lang === 'de' ? 'Oxidation' : 'oxidation') : o.lang === 'de' ? 'Reduktion' : 'reduction';
    // bei kleiner Zelle (Handy) höher, sonst läge die zweite Zeile auf der Leitung
    const yy = pole === 'plus' ? y + h * 0.1 : Math.min(y + h * 0.86, y + h - 18);
    const color = r.anode ? rc.ox : rc.red;
    subText(g, r.text, x + w + 8, yy, { size: 12.5, family: t.font, weight: 700, color, align: 'left', halo: t.bg, haloWidth: 4 });
    subText(g, proc, x + w + 8, yy + 15, { size: 11, family: t.font, weight: 600, color, align: 'left', halo: t.bg, haloWidth: 4 });
  }
}

/* ------------------------------------------------------------------ */
/* Rundzelle                                                           */
/* ------------------------------------------------------------------ */

function drawRound(g: CanvasRenderingContext2D, o: CellDrawOptions): CellLayout {
  const t = o.theme;
  const { box } = o;
  const h = Math.min(box.h * 0.84, (box.w - 110) / 0.44);
  const w = h * 0.44;
  const x = box.x + Math.max(26, (box.w - w - 84) / 2);
  const y = box.y + (box.h - h) / 2 + h * 0.03;
  const capH = h * 0.05;
  const wall = w * 0.06;
  const S = stuff(o.id);
  const parts: Partial<Record<PartId, Box>> = {};
  const soc = o.soc;
  // Pluskappe
  g.save();
  g.fillStyle = SUBSTANCE_COLORS.steel;
  roundRect(g, x + w * 0.36, y - capH, w * 0.28, capH + 2, 3);
  g.fill();
  g.restore();
  const outline: Box = { x, y, w, h };
  const inner: Box = { x: x + wall, y: y + wall, w: w - 2 * wall, h: h - 2 * wall };
  let minusZone: Box;
  let plusZone: Box;
  if (o.id === 'zinc-carbon') {
    // Zinkbecher (Minuspol und Gehäuse) – wird beim Entladen dünner
    const zw = wall * (0.9 + 1.4 * soc);
    g.save();
    g.fillStyle = massColor(S.minus, Math.max(0.35, soc));
    roundRect(g, x, y, w, h, 6);
    g.fill();
    g.restore();
    grain(g, { x, y, w: zw, h }, withAlpha('#ffffff', 0.25), 3, 11);
    const sep = wall * 0.45;
    const ix = x + zw;
    const iw = w - 2 * zw;
    parts.case = { x, y, w, h: h };
    parts.minus = { x, y: y + h * 0.1, w: zw, h: h * 0.8 };
    // Separator (Papier mit Elektrolytpaste)
    g.fillStyle = mixColor(SUBSTANCE_COLORS.separator, electrolyteColor(t, o.id, soc), 0.4);
    g.fillRect(ix, y + wall, sep, h - 2 * wall);
    g.fillRect(x + w - zw - sep, y + wall, sep, h - 2 * wall);
    parts.separator = { x: ix, y: y + h * 0.15, w: sep, h: h * 0.7 };
    // Braunstein-Paste
    const pb: Box = { x: ix + sep, y: y + wall, w: iw - 2 * sep, h: h - 2 * wall };
    g.fillStyle = massColor(S.plus, soc);
    g.fillRect(pb.x, pb.y, pb.w, pb.h);
    grain(g, pb, withAlpha(mixColor(S.plus[1], '#ffffff', 0.3), 0.5 * (1 - soc) + 0.1), 6, 23);
    parts.plus = pb;
    // Kohlestab
    const cw = w * 0.12;
    const rod: Box = { x: x + w / 2 - cw / 2, y: y - capH * 0.3, w: cw, h: h * 0.85 };
    g.fillStyle = SUBSTANCE_COLORS.carbon;
    roundRect(g, rod.x, rod.y, rod.w, rod.h, cw / 2);
    g.fill();
    parts.collector = rod;
    parts.electrolyte = { x: pb.x + 4, y: pb.y + pb.h * 0.82, w: pb.w - 8, h: pb.h * 0.12 };
    minusZone = { x, y: y + h * 0.35, w: zw + sep, h: h * 0.3 };
    plusZone = { x: pb.x, y: y + h * 0.35, w: pb.w / 2 - cw / 2, h: h * 0.3 };
    if (o.ions !== false)
      driftIons(
        g,
        t,
        { x: ix, y: y + h * 0.2, w: pb.w * 0.35, h: h * 0.6 },
        { time: o.time, flowing: o.flowing, horizontal: true, cationDir: o.dir === 'discharge' ? 1 : -1, anion: true, count: 8, seed: 5 },
      );
  } else if (o.id === 'alkaline') {
    // Stahlbecher (Pluspol!), Braunsteinring, Separator, Zinkgel, Messingnagel
    g.save();
    g.fillStyle = SUBSTANCE_COLORS.steel;
    roundRect(g, x, y, w, h, 6);
    g.fill();
    g.restore();
    parts.case = { x, y, w: wall, h };
    const ring = w * 0.17;
    const left: Box = { x: inner.x, y: inner.y, w: ring, h: inner.h };
    const right: Box = { x: inner.x + inner.w - ring, y: inner.y, w: ring, h: inner.h };
    g.fillStyle = massColor(S.plus, soc);
    g.fillRect(left.x, left.y, left.w, left.h);
    g.fillRect(right.x, right.y, right.w, right.h);
    grain(g, left, withAlpha(mixColor(S.plus[1], '#ffffff', 0.3), 0.5 * (1 - soc) + 0.1), 6, 31);
    grain(g, right, withAlpha(mixColor(S.plus[1], '#ffffff', 0.3), 0.5 * (1 - soc) + 0.1), 6, 37);
    parts.plus = left;
    const sep = w * 0.035;
    g.fillStyle = SUBSTANCE_COLORS.separator;
    g.fillRect(left.x + left.w, inner.y, sep, inner.h);
    g.fillRect(right.x - sep, inner.y, sep, inner.h);
    parts.separator = { x: left.x + left.w, y: inner.y + inner.h * 0.15, w: sep, h: inner.h * 0.7 };
    const core: Box = { x: left.x + left.w + sep, y: inner.y, w: right.x - sep - (left.x + left.w + sep), h: inner.h };
    g.fillStyle = mixColor(electrolyteColor(t, o.id, soc), massColor(S.minus, soc), 0.6);
    g.fillRect(core.x, core.y, core.w, core.h);
    grain(g, core, withAlpha(massColor(S.minus, soc), 0.9), 9, 41);
    parts.minus = { x: core.x, y: core.y + core.h * 0.1, w: core.w, h: core.h * 0.6 };
    parts.electrolyte = { x: core.x + core.w * 0.1, y: core.y + core.h * 0.75, w: core.w * 0.3, h: core.h * 0.15 };
    const nail: Box = { x: x + w / 2 - w * 0.03, y: y + h * 0.18, w: w * 0.06, h: h * 0.82 };
    g.fillStyle = SUBSTANCE_COLORS.brass;
    roundRect(g, nail.x, nail.y, nail.w, nail.h, 2);
    g.fill();
    parts.collector = nail;
    // Bodenscheibe (Minuspol) mit Dichtung
    g.fillStyle = SUBSTANCE_COLORS.plastic;
    g.fillRect(x + wall, y + h - wall * 2.2, w - 2 * wall, wall * 1.2);
    minusZone = { x: core.x, y: y + h * 0.35, w: core.w / 2 - nail.w / 2, h: h * 0.3 };
    plusZone = { x: left.x, y: y + h * 0.35, w: left.w + sep, h: h * 0.3 };
    if (o.ions !== false)
      driftIons(
        g,
        t,
        { x: left.x + left.w, y: y + h * 0.25, w: core.w * 0.45, h: h * 0.5 },
        { time: o.time, flowing: o.flowing, horizontal: true, cationDir: o.dir === 'discharge' ? -1 : 1, anion: true, count: 8, seed: 9 },
      );
  } else {
    // NiMH: gewickelte Folien im Stahlbecher (Becher = Minuspol)
    g.save();
    g.fillStyle = SUBSTANCE_COLORS.steel;
    roundRect(g, x, y, w, h, 6);
    g.fill();
    g.restore();
    parts.case = { x, y, w: wall, h };
    const lay = stripes(g, t, inner, o, 8);
    parts.minus = lay.minus;
    parts.plus = lay.plus;
    parts.separator = lay.separator;
    parts.collector = { x: x + w / 2 - w * 0.03, y: y - capH, w: w * 0.06, h: wall + capH + 4 };
    parts.electrolyte = { x: lay.separator.x - 2, y: inner.y + inner.h * 0.78, w: lay.separator.w + 4, h: inner.h * 0.12 };
    minusZone = { ...lay.minus, y: y + h * 0.35, h: h * 0.3 };
    plusZone = { ...lay.plus, y: y + h * 0.35, h: h * 0.3 };
  }
  // Glanzstreifen
  g.save();
  const grad = g.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, withAlpha('#ffffff', 0.18));
  grad.addColorStop(0.2, withAlpha('#ffffff', 0));
  grad.addColorStop(0.8, withAlpha('#000000', 0));
  grad.addColorStop(1, withAlpha('#000000', 0.12));
  g.fillStyle = grad;
  roundRect(g, x, y, w, h, 6);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.2;
  roundRect(g, x, y, w, h, 6);
  g.stroke();
  g.restore();
  const plus = { x: x + w / 2, y: y - capH };
  const minus = { x: x + w / 2, y: y + h };
  roundPoleTags(g, t, o, x, y, w, h);
  if (o.highlight && parts[o.highlight]) outlinePart(g, t, parts[o.highlight]!);
  return { parts, plus, minus, minusZone, plusZone, outline };
}

/**
 * Gewickelte Folien im Schnitt: abwechselnd Minus-Schicht, Separator,
 * Plus-Schicht, Separator. Ionen wandern quer durch die Separatoren.
 */
function stripes(g: CanvasRenderingContext2D, t: Theme, r: Box, o: CellDrawOptions, count: number): { minus: Box; plus: Box; separator: Box } {
  const S = stuff(o.id);
  const lithium = o.id === 'li-ion' || o.id === 'lfp';
  const unit = r.w / count;
  const sepW = unit * 0.16;
  const elW = (unit - 2 * sepW) / 2;
  let minus: Box | null = null;
  let plus: Box | null = null;
  let separator: Box | null = null;
  const rc = roleColors(t);
  for (let i = 0; i < count; i++) {
    const x0 = r.x + i * unit;
    const mBox: Box = { x: x0, y: r.y, w: elW, h: r.h };
    const s1: Box = { x: x0 + elW, y: r.y, w: sepW, h: r.h };
    const pBox: Box = { x: x0 + elW + sepW, y: r.y, w: elW, h: r.h };
    const s2: Box = { x: x0 + 2 * elW + sepW, y: r.y, w: sepW, h: r.h };
    g.fillStyle = massColor(S.minus, o.soc);
    g.fillRect(mBox.x, mBox.y, mBox.w, mBox.h);
    g.fillStyle = massColor(S.plus, o.soc);
    g.fillRect(pBox.x, pBox.y, pBox.w, pBox.h);
    // Ableiterfolien (Kupfer bzw. Aluminium) in der Mitte der Schichten
    if (lithium) {
      g.fillStyle = SUBSTANCE_COLORS.copper;
      g.fillRect(mBox.x + mBox.w * 0.42, r.y, Math.max(1, mBox.w * 0.16), r.h);
      g.fillStyle = SUBSTANCE_COLORS.aluminium;
      g.fillRect(pBox.x + pBox.w * 0.42, r.y, Math.max(1, pBox.w * 0.16), r.h);
    }
    g.fillStyle = mixColor(SUBSTANCE_COLORS.separator, electrolyteColor(t, o.id, o.soc), 0.35);
    g.fillRect(s1.x, s1.y, s1.w, s1.h);
    g.fillRect(s2.x, s2.y, s2.w, s2.h);
    if (i === 1) {
      minus = mBox;
      plus = pBox;
      separator = s1;
    }
  }
  // Ionen: Li⁺ bzw. OH⁻ quer durch die Separatoren
  if (o.ions !== false) {
    const speed = o.flowing ? 0.35 : 0;
    const n = count * 2;
    for (let i = 0; i < n; i++) {
      const cell = Math.floor(i / 2);
      const x0 = r.x + cell * unit;
      // Li⁺ beim Entladen vom Minus (links) zum Plus (rechts) der Zelle
      let s = (hash(i * 13) + (o.dir === 'discharge' ? 1 : -1) * o.time * speed) % 1;
      if (s < 0) s += 1;
      const x = x0 + elW * 0.5 + s * (elW + sepW);
      const y = r.y + (0.08 + hash(i * 17) * 0.84) * r.h;
      if (lithium) ionDot(g, t, x, y, rc.cation, '+', Math.max(2.5, Math.min(4, unit / 9)));
      else ionDot(g, t, x0 + elW + sepW - s * (elW + sepW) + elW * 0.5, y, rc.anion, '−', Math.max(2.5, Math.min(4, unit / 9)));
    }
  }
  return { minus: minus!, plus: plus!, separator: separator! };
}

/* ------------------------------------------------------------------ */
/* Gewickelte Lithium-Zelle                                            */
/* ------------------------------------------------------------------ */

function drawWound(g: CanvasRenderingContext2D, o: CellDrawOptions): CellLayout {
  const t = o.theme;
  const { box } = o;
  const h = Math.min(box.h * 0.84, (box.w - 110) / 0.4);
  const w = h * 0.4;
  const x = box.x + Math.max(26, (box.w - w - 84) / 2);
  const y = box.y + (box.h - h) / 2 + h * 0.03;
  const capH = h * 0.045;
  const wall = w * 0.05;
  g.save();
  g.fillStyle = SUBSTANCE_COLORS.steel;
  roundRect(g, x + w * 0.3, y - capH, w * 0.4, capH + 2, 3);
  g.fill();
  roundRect(g, x, y, w, h, 7);
  g.fill();
  g.restore();
  const inner: Box = { x: x + wall, y: y + h * 0.06, w: w - 2 * wall, h: h * 0.88 };
  // Sicherheitsventil unter der Kappe
  g.fillStyle = SUBSTANCE_COLORS.plastic;
  g.fillRect(x + wall, y + wall, w - 2 * wall, h * 0.06 - wall);
  const lay = stripes(g, t, inner, o, 7);
  const parts: Partial<Record<PartId, Box>> = {
    case: { x, y, w: wall, h },
    minus: lay.minus,
    plus: lay.plus,
    separator: lay.separator,
    collector: { x: lay.minus.x + lay.minus.w * 0.35, y: inner.y + inner.h * 0.1, w: Math.max(4, lay.minus.w * 0.3), h: inner.h * 0.8 },
    electrolyte: { x: lay.separator.x - 2, y: inner.y + inner.h * 0.8, w: lay.separator.w + 4, h: inner.h * 0.12 },
  };
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.2;
  roundRect(g, x, y, w, h, 7);
  g.stroke();
  g.restore();
  roundPoleTags(g, t, o, x, y, w, h);
  if (o.highlight && parts[o.highlight]) outlinePart(g, t, parts[o.highlight]!);
  return {
    parts,
    plus: { x: x + w / 2, y: y - capH },
    minus: { x: x + w / 2, y: y + h },
    minusZone: { ...lay.minus, y: y + h * 0.4, h: h * 0.2 },
    plusZone: { ...lay.plus, y: y + h * 0.4, h: h * 0.2 },
    outline: { x, y, w, h },
  };
}

/* ------------------------------------------------------------------ */
/* Bleiakku-Zelle                                                      */
/* ------------------------------------------------------------------ */

function drawPlates(g: CanvasRenderingContext2D, o: CellDrawOptions): CellLayout {
  const t = o.theme;
  const { box } = o;
  const w = Math.min(box.w * 0.82, box.h * 1.05);
  const h = w * 0.82;
  const x = box.x + (box.w - w) / 2;
  const y = box.y + (box.h - h) / 2 + h * 0.06;
  const S = stuff(o.id);
  const rc = roleColors(t);
  const soc = o.soc;
  // Gehäuse (durchscheinender Kunststoff)
  g.save();
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.plastic, t.dark ? 0.5 : 0.18);
  roundRect(g, x, y, w, h, 8);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 2;
  roundRect(g, x, y, w, h, 8);
  g.stroke();
  g.restore();
  // Säure
  const acid: Box = { x: x + 4, y: y + h * 0.14, w: w - 8, h: h * 0.84 };
  g.fillStyle = electrolyteColor(t, o.id, soc);
  roundRect(g, acid.x, acid.y, acid.w, acid.h, 6);
  g.fill();
  // Platten: abwechselnd Pb (−) und PbO₂ (+)
  const n = 7;
  const pw = acid.w / (n * 1.9);
  const gap = (acid.w - n * pw) / (n + 1);
  const top = y + h * 0.08;
  const ph = h * 0.82;
  let minusBox: Box | null = null;
  let plusBox: Box | null = null;
  const sulfate = 1 - soc;
  const plateBoxes: { b: Box; minus: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const minus = i % 2 === 0;
    const b: Box = { x: acid.x + gap + i * (pw + gap), y: top, w: pw, h: ph };
    plateBoxes.push({ b, minus });
    g.fillStyle = minus ? S.minus[0] : S.plus[0];
    g.fillRect(b.x, b.y, b.w, b.h);
    // Gitter
    g.strokeStyle = withAlpha('#000000', 0.25);
    g.lineWidth = 0.8;
    for (let k = 1; k < 8; k++) {
      g.beginPath();
      g.moveTo(b.x, b.y + (k * b.h) / 8);
      g.lineTo(b.x + b.w, b.y + (k * b.h) / 8);
      g.stroke();
    }
    // PbSO₄-Kristalle wachsen beim Entladen auf beiden Plattensorten
    const crystals = Math.round(60 * sulfate);
    g.fillStyle = S.minus[1];
    for (let k = 0; k < crystals; k++) {
      const cx = b.x + hash(i * 100 + k * 2) * b.w;
      const cy = b.y + b.h * 0.05 + hash(i * 100 + k * 2 + 1) * b.h * 0.92;
      const s = 1.4 + hash(i * 31 + k) * 1.8;
      g.fillRect(cx - s / 2, cy - s / 2, s, s);
    }
    if (i === 2) minusBox = b;
    if (i === 3) plusBox = b;
  }
  // Separatoren
  g.save();
  g.strokeStyle = withAlpha(SUBSTANCE_COLORS.separator, 0.9);
  g.lineWidth = 2;
  g.setLineDash([3, 3]);
  for (let i = 0; i < n - 1; i++) {
    const xx = acid.x + gap + i * (pw + gap) + pw + gap / 2;
    g.beginPath();
    g.moveTo(xx, top + 4);
    g.lineTo(xx, top + ph);
    g.stroke();
  }
  g.restore();
  // Polbrücken und Polköpfe
  const bridgeH = h * 0.05;
  const minusPlates = plateBoxes.filter((p) => p.minus).map((p) => p.b);
  const plusPlates = plateBoxes.filter((p) => !p.minus).map((p) => p.b);
  const strap = (plates: Box[], yy: number, color: string) => {
    const a = plates[0]!;
    const b = plates[plates.length - 1]!;
    g.fillStyle = color;
    g.fillRect(a.x, yy, b.x + b.w - a.x, bridgeH * 0.6);
    for (const p of plates) g.fillRect(p.x, yy, p.w, top - yy + 2);
  };
  strap(minusPlates, y - bridgeH * 0.2, SUBSTANCE_COLORS.lead);
  strap(plusPlates, y + bridgeH * 0.6, mixColor(SUBSTANCE_COLORS.lead, S.plus[0], 0.3));
  const minusPost = { x: minusPlates[0]!.x + pw / 2, y: y - bridgeH * 1.4 };
  const plusPost = { x: plusPlates[plusPlates.length - 1]!.x + pw / 2, y: y - bridgeH * 1.4 };
  g.fillStyle = SUBSTANCE_COLORS.lead;
  roundRect(g, minusPost.x - pw * 0.6, minusPost.y, pw * 1.2, bridgeH * 1.4, 3);
  g.fill();
  roundRect(g, plusPost.x - pw * 0.6, plusPost.y, pw * 1.2, bridgeH * 1.4, 3);
  g.fill();
  // Ionen in der Säure: H⁺ und SO₄²⁻ werden beim Entladen weniger
  if (o.ions !== false) {
    const count = Math.round(6 + 14 * soc);
    for (let i = 0; i < count; i++) {
      const s = (hash(i * 7 + 3) + (o.flowing ? o.time * 0.05 : 0) * (i % 2 ? 1 : -1)) % 1;
      const xx = acid.x + gap * 0.5 + ((s + 1) % 1) * (acid.w - gap);
      const yy = acid.y + acid.h * (0.1 + hash(i * 19) * 0.8);
      ionDot(g, t, xx, yy, i % 2 ? rc.cation : rc.anion, i % 2 ? '+' : '−', 3.6);
    }
  }
  bubbles(g, t, { x: acid.x, y: acid.y + 6, w: acid.w, h: acid.h - 10 }, o.gas ?? 0, o.time, 71);
  // Füllstandslinie
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(acid.x, acid.y);
  g.lineTo(acid.x + acid.w, acid.y);
  g.stroke();
  g.restore();
  const parts: Partial<Record<PartId, Box>> = {
    minus: minusBox!,
    plus: plusBox!,
    electrolyte: { x: acid.x + 2, y: acid.y + acid.h * 0.88, w: acid.w - 4, h: acid.h * 0.1 },
    separator: { x: minusBox!.x + minusBox!.w + 1, y: top + ph * 0.3, w: gap - 2, h: ph * 0.4 },
    case: { x, y: y + h - 8, w, h: 8 },
    collector: { x: minusPlates[0]!.x, y: y - bridgeH * 0.2, w: minusPlates[minusPlates.length - 1]!.x + pw - minusPlates[0]!.x, h: bridgeH * 0.8 },
  };
  subText(g, '−', minusPost.x - pw * 1.2, minusPost.y + 2, { size: 20, family: t.font, weight: 800, color: t.text, align: 'right', halo: t.bg, haloWidth: 4 });
  subText(g, '+', plusPost.x + pw * 1.2, plusPost.y + 2, { size: 20, family: t.font, weight: 800, color: t.text, align: 'left', halo: t.bg, haloWidth: 4 });
  if (o.roles) {
    const de = o.lang === 'de';
    for (const pole of ['minus', 'plus'] as const) {
      const r = roleText(o.lang, pole, o.dir, false);
      const name = pole === 'minus' ? (de ? 'Minuspol' : 'negative') : de ? 'Pluspol' : 'positive';
      subText(g, `${name}: ${r.text}`, x + 4, y + h + (pole === 'minus' ? 16 : 32), {
        size: 12,
        family: t.font,
        weight: 700,
        color: r.anode ? rc.ox : rc.red,
        align: 'left',
        halo: t.bg,
        haloWidth: 4,
      });
    }
  }
  if (o.highlight && parts[o.highlight]) outlinePart(g, t, parts[o.highlight]!);
  return {
    parts,
    plus: { x: plusPost.x, y: plusPost.y },
    minus: { x: minusPost.x, y: minusPost.y },
    minusZone: { ...minusBox!, y: top + ph * 0.4, h: ph * 0.2 },
    plusZone: { ...plusBox!, y: top + ph * 0.4, h: ph * 0.2 },
    outline: { x, y: y - bridgeH * 1.4, w, h: h + bridgeH * 1.4 },
  };
}

/** Schnittbild der Zelle zeichnen. */
export function drawCellSection(g: CanvasRenderingContext2D, o: CellDrawOptions): CellLayout {
  const shape = cellShape(o.id);
  if (shape === 'plates') return drawPlates(g, o);
  if (shape === 'wound') return drawWound(g, o);
  return drawRound(g, o);
}

/* ------------------------------------------------------------------ */
/* Teilchenlupe                                                        */
/* ------------------------------------------------------------------ */

export interface LensOptions {
  x: number;
  y: number;
  r: number;
  theme: Theme;
  lang: Lang;
  id: BatteryId;
  pole: 'minus' | 'plus';
  dir: Direction;
  soc: number;
  time: number;
  flowing: boolean;
  /** Ziel der Lupe (Elektrodenzone): Verbindungslinie. */
  from?: { x: number; y: number };
  /** Größte Breite der Beschriftungen (schmale Ansicht). */
  maxW?: number;
}

/**
 * Lupe an einer Elektrode: Gitter aus „geladenen“ Teilchen, die sich mit dem
 * Ladezustand in den entladenen Stoff umwandeln. Elektronen (e⁻) verlassen
 * beim Entladen den Minuspol und kommen am Pluspol an; beim Laden umgekehrt.
 */
export function drawLens(g: CanvasRenderingContext2D, o: LensOptions): void {
  const t = o.theme;
  const S = stuff(o.id);
  const rc = roleColors(t);
  const pair = o.pole === 'minus' ? S.minus : S.plus;
  const labels = o.pole === 'minus' ? S.minusLabel : S.plusLabel;
  if (o.from) {
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.4);
    g.lineWidth = 1.2;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(o.from.x, o.from.y);
    g.lineTo(o.x, o.y);
    g.stroke();
    g.restore();
  }
  g.save();
  g.beginPath();
  g.arc(o.x, o.y, o.r, 0, Math.PI * 2);
  g.fillStyle = cardFill(t);
  g.fill();
  g.clip();
  // Gitter
  const n = 5;
  const step = (o.r * 1.6) / n;
  const converted = 1 - o.soc;
  const pr = step * 0.36;
  let k = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const px = o.x - o.r * 0.8 + step * (i + 0.5);
      const py = o.y - o.r * 0.62 + step * (j + 0.5) * 0.85;
      const done = hash(k * 3 + (o.pole === 'minus' ? 1 : 2)) < converted;
      drawSphereShadow(g, px, py, pr, t.dark);
      const base = done ? pair[1] : pair[0];
      // sehr dunkle Stoffe (MnO₂, Graphit) im Dunkelmodus aufhellen, sonst verschwinden sie im Hintergrund der Lupe
      drawSphere(g, px, py, pr, t.dark && lightness(base) < 0.3 ? mixColor(base, '#ffffff', 0.3) : base, { dark: t.dark });
      k++;
    }
  }
  // Elektronen: Entladen – Minuspol gibt ab (nach oben raus), Pluspol nimmt auf
  const out = (o.pole === 'minus') === (o.dir === 'discharge');
  if (o.flowing) {
    for (let i = 0; i < 4; i++) {
      let s = (o.time * 0.6 + i / 4) % 1;
      if (!out) s = 1 - s;
      const ex = o.x - o.r * 0.5 + i * o.r * 0.33;
      const ey = o.y + o.r * 0.2 - s * o.r * 1.1;
      drawSphere(g, ex, ey, 3.4, rc.electron, { dark: t.dark });
    }
  }
  g.restore();
  g.save();
  g.strokeStyle = out ? rc.ox : rc.red;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(o.x, o.y, o.r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  const base = Math.max(10.5, Math.min(13, o.r * 0.24));
  const maxW = o.maxW ?? Infinity;
  const sign = o.pole === 'minus' ? '−' : '+';
  const change = o.dir === 'discharge' ? `${labels[0]} → ${labels[1]}` : `${labels[1]} → ${labels[0]}`;
  // Zu breit: erst kleiner schreiben, dann zweizeilig (Vorzeichen über der Gleichung)
  const arrowTxt = `${sign}  ${change}`;
  const aSize = fitFont(g, arrowTxt, maxW, base, t.font);
  const opt = { family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 };
  if (aSize) subText(g, arrowTxt, o.x, o.y + o.r + 14, { size: aSize, ...opt });
  else {
    const s2 = fitFont(g, change, maxW, base, t.font, 700, 6) || 6;
    subText(g, sign, o.x, o.y + o.r + 13, { size: base, ...opt });
    subText(g, change, o.x, o.y + o.r + 13 + base + 2, { size: s2, ...opt });
  }
  const de = o.lang === 'de';
  const proc = out ? (de ? 'Oxidation: e⁻ ab' : 'oxidation: e⁻ out') : de ? 'Reduktion: e⁻ auf' : 'reduction: e⁻ in';
  const procShort = out ? (de ? 'Oxidation' : 'oxidation') : de ? 'Reduktion' : 'reduction';
  const pSize = fitFont(g, proc, maxW, base, t.font);
  const pText = pSize ? proc : procShort;
  const pFinal = pSize || fitFont(g, procShort, maxW, base, t.font, 700, 6) || 6;
  subText(g, pText, o.x, o.y - o.r - 10, { size: pFinal, family: t.font, weight: 700, color: out ? rc.ox : rc.red, halo: t.bg, haloWidth: 4 });
}

/** Hinweis zu den wandernden Ionen (kurz). */
export function ionNote(id: BatteryId, lang: Lang): string {
  return migratingIons(id).note[lang];
}
