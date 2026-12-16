/**
 * Ansicht „Kohlenstoff“: Diamant, Graphit, Graphen, Nanoröhre und Fulleren
 * als Kugel-Stab-Modelle (drehbar), daneben ein Stromkreis mit Lämpchen.
 * Vermutung: leitet oder leitet nicht. Steckbrief mit Bindungen je Atom,
 * Aufbau, Härte und Aussehen; vertieft mit Bindungslänge und Dichte.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawLightBulb, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, T, type View } from './common';
import { drawBallStick, drawTiles, extent, paleColor, safetyNote } from './devices';
import { CARBON, CARBONS, structure, type CarbonId, type ConductGuess } from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface CarbonViewState {
  id: CarbonId;
  /** Drehwinkel (Grad) */
  rot: number;
  /** Strom ist eingeschaltet */
  on: boolean;
  /** Einschalten läuft (0…1) oder null */
  anim: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const CONDUCT_NAME: Record<ConductGuess, { de: string; en: string }> = {
  ja: { de: 'leitet den Strom', en: 'conducts electricity' },
  nein: { de: 'leitet nicht', en: 'does not conduct' },
};

/** Neigung der Modelle je Modifikation */
const PITCH: Record<CarbonId, number> = { diamant: 18, graphit: 14, graphen: 38, roehre: 12, fulleren: 16 };

/** Farbe der Probe im Stromkreis */
function sampleColor(v: View, id: CarbonId): string {
  if (id === 'diamant') return mixColor(paleColor(v), '#ffffff', 0.5);
  if (id === 'graphen') return mixColor(paleColor(v), v.th.text, 0.12);
  if (id === 'fulleren') return mixColor(v.th.text, v.th.series[3]!, 0.25);
  return mixColor(v.th.text, v.th.bg, v.th.dark ? 0.35 : 0.15);
}

/** kleines Strukturmodell als Kachelsymbol */
export function carbonIcon(v: View, id: CarbonId, b: Rect): void {
  const st = structure(id);
  const ext = extent(st.atoms);
  const scale = (Math.min(b.w, b.h) * 0.46) / ext;
  drawBallStick(v, st.atoms, st.bonds, [], { yaw: 30, pitch: PITCH[id], scale, cx: b.x + b.w / 2, cy: b.y + b.h / 2, color: v.colors.c, atomR: Math.max(1.4, scale * 0.22) });
}

export function drawCarbonView(v: View, r: Rect, s: CarbonViewState): void {
  const lay = testLayout(r, 1, true);
  drawTiles(
    v,
    lay.tiles,
    CARBONS.map((id) => ({ id: `cm:${id}`, text: loc(v, CARBON[id].name), sel: id === s.id, image: CARBON[id].image, icon: (b: Rect) => carbonIcon(v, id, b) })),
    v.th.series[4],
  );
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function carbonHead(v: View, id: CarbonId): string {
  const n = loc(v, CARBON[id].name);
  return CARBON[id].conducts === 'ja' ? T(v, `${n} leitet den Strom.`, `${n} conducts electricity.`) : T(v, `${n} leitet nicht.`, `${n} does not conduct.`);
}

function carbonExplain(v: View, s: CarbonViewState): string {
  const d = CARBON[s.id];
  let t = `${capFirst(loc(v, d.conductText))}. ${capFirst(loc(v, d.build))}.`;
  t += T(v, ` Alle fünf Formen bestehen nur aus Kohlenstoff – die Anordnung der Atome macht den Unterschied.`, ` All five forms consist only of carbon – the arrangement of the atoms makes the difference.`);
  if (!s.simple) {
    t += T(v, ` C–C-Abstand ${v.fmt.num(d.bondPm, 0)} pm.`, ` C–C distance ${v.fmt.num(d.bondPm, 0)} pm.`);
    t += ` ${capFirst(loc(v, d.extra))}.`;
  }
  return t;
}

const capFirst = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function sideSpec(v: View, s: CarbonViewState): SideSpec {
  const accent = v.th.series[4]!;
  const d = CARBON[s.id];
  const rows: [string, string, string, boolean][] = [
    [T(v, 'Bindungen', 'Bonds'), T(v, `${d.bonds} je Atom`, `${d.bonds} per atom`), loc(v, d.dim), false],
    [T(v, 'Härte', 'Hardness'), loc(v, d.hard), '', false],
    [T(v, 'Aussehen', 'Appearance'), loc(v, d.look), '', false],
  ];
  if (!s.simple) rows.push([T(v, 'Dichte', 'Density'), d.density === null ? T(v, 'eine Lage', 'one layer') : `${v.fmt.num(d.density, 2)} g/cm³`, `${v.fmt.num(d.bondPm, 0)} pm`, false]);
  return {
    accent,
    question: T(v, `Leitet ${loc(v, d.name)} den elektrischen Strom?`, `Does ${loc(v, d.name).toLowerCase()} conduct electricity?`),
    options: (['ja', 'nein'] as ConductGuess[]).map((id) => ({ id, text: loc(v, CONDUCT_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: s.on && s.anim === null,
    started: s.on || s.anim !== null,
    hintIdle: T(v, 'Jetzt „Strom an“ antippen.', 'Now tap “Switch on”.'),
    hintRun: T(v, 'Der Strom wird eingeschaltet …', 'Switching on …'),
    warn: s.warn,
    result: { swatch: sampleColor(v, s.id), head: carbonHead(v, s.id), right: d.conducts, text: carbonExplain(v, s) },
    table: { head: ['', T(v, 'Eigenschaft', 'property'), ''], rows },
  };
}

function drawExperiment(v: View, r: Rect, s: CarbonViewState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `${loc(v, CARBON[s.id].name)}: Aufbau und Stromtest`, `${loc(v, CARBON[s.id].name)}: structure and current test`), accent, loc(v, CARBON[s.id].name));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const noteH = area.h > 300 ? 30 : 0;
    const wide = area.w > 380;
    const circW = wide ? Math.min(190, area.w * 0.4) : 0;
    const model: Rect = { x: area.x, y: area.y, w: area.w - circW - (wide ? 10 : 0), h: area.h - noteH - (wide ? 0 : 92) };
    drawModel(v, model, s);
    const circ: Rect = wide ? { x: area.x + area.w - circW, y: area.y, w: circW, h: area.h - noteH } : { x: area.x, y: area.y + model.h + 4, w: area.w, h: 86 };
    drawCircuit(v, circ, s, !wide);
    if (noteH) safetyNote(v, area.x, area.y + area.h - 26, area.w, T(v, 'Stromkreis nur mit Batterie (bis 4,5 V).', 'Circuit only with a battery (up to 4.5 V).'));
  });
}

function drawModel(v: View, r: Rect, s: CarbonViewState): void {
  const st = structure(s.id);
  const ext = extent(st.atoms);
  const infoH = s.simple ? 22 : 40;
  const box: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - infoH };
  const scale = (Math.min(box.w, box.h) * 0.45) / ext;
  const yaw = s.rot + (v.still ? 0 : v.time * 12);
  drawBallStick(v, st.atoms, st.bonds, st.weak, { yaw, pitch: PITCH[s.id], scale, cx: box.x + box.w / 2, cy: box.y + box.h / 2, color: v.colors.c, atomR: Math.max(2.2, Math.min(9, scale * 0.26)) });
  const d = CARBON[s.id];
  const line1 = T(v, `${d.bonds} Bindungen je Atom · ${loc(v, d.dim)}`, `${d.bonds} bonds per atom · ${loc(v, d.dim)}`);
  label(v, line1, r.x, r.y + r.h - infoH + 9, { size: 12.5, weight: 650 });
  if (!s.simple) paragraph(v, T(v, `Modell: ${st.atoms.length} Atome gezeigt, Bindung ${v.fmt.num(d.bondPm, 0)} pm${s.id === 'graphit' ? ', Schichtabstand 335 pm (gestrichelt)' : ''}`, `model: ${st.atoms.length} atoms shown, bond ${v.fmt.num(d.bondPm, 0)} pm${s.id === 'graphit' ? ', layer spacing 335 pm (dashed)' : ''}`), r.x, r.y + r.h - infoH + 18, r.w, { size: 11.5, color: v.th.muted, maxH: 18 });
  if (d.nano) {
    const t = 'Nano';
    const g = v.g;
    g.save();
    roundRect(g, r.x, r.y + 2, 44, 20, 10);
    g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.35 : 0.18);
    g.fill();
    g.restore();
    label(v, t, r.x + 22, r.y + 12, { size: 11.5, align: 'center', weight: 750, color: v.th.series[4] });
  }
}

/** Batterie, Probe zwischen zwei Klemmen, Lämpchen */
/** flacher Stromkreis (schmale Ansicht): Batterie oben, Probe und Lampe unten */
function drawCircuitFlat(v: View, r: Rect, s: CarbonViewState): void {
  const g = v.g;
  const d = CARBON[s.id];
  const glow = s.on ? (d.conducts === 'ja' ? (s.anim !== null ? s.anim : 1) : 0) : 0;
  const wire = mixColor(v.th.series[1]!, v.th.text, 0.25);
  const xl = r.x + 6;
  const xr = r.x + r.w - 6;
  const yt = r.y + 16;
  const yb = r.y + r.h - 10;
  const bulbSize = Math.min(30, (yb - yt) * 0.55);
  const bulbX = r.x + r.w * 0.72;
  const term = drawLightBulb(g, { x: bulbX, y: yb + bulbSize * 0.14, size: bulbSize, theme: v.th, brightness: glow });
  const sw = Math.max(40, Math.min(120, r.w * 0.3));
  const sh = 14;
  const sx = r.x + r.w * 0.3 - sw / 2;
  const batW = 44;
  const batH = 18;
  const bx = r.x + r.w * 0.36 - batW / 2;
  g.save();
  g.strokeStyle = wire;
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(term.left.x, term.left.y);
  g.lineTo(term.left.x, yb);
  g.lineTo(sx + sw + 6, yb);
  g.moveTo(sx - 6, yb);
  g.lineTo(xl, yb);
  g.lineTo(xl, yt);
  g.lineTo(bx, yt);
  g.moveTo(bx + batW + 4, yt);
  g.lineTo(xr, yt);
  g.lineTo(xr, yb);
  g.lineTo(term.right.x, yb);
  g.lineTo(term.right.x, term.right.y);
  g.stroke();
  g.restore();
  g.save();
  roundRect(g, bx, yt - batH / 2, batW, batH, 4);
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.25);
  g.fill();
  g.fillStyle = v.th.series[3]!;
  g.fillRect(bx + batW, yt - 4, 4, 8);
  g.restore();
  label(v, '4,5 V', bx + batW / 2, yt, { size: 11, align: 'center', weight: 700, color: v.th.bg });
  const sy = yb - sh / 2;
  g.save();
  roundRect(g, sx, sy, sw, sh, s.id === 'diamant' ? 3 : 6);
  g.fillStyle = sampleColor(v, s.id);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = mixColor(v.th.muted, v.th.text, 0.3);
  g.fillRect(sx - 6, sy - 3, 8, sh + 6);
  g.fillRect(sx + sw - 2, sy - 3, 8, sh + 6);
  g.restore();
  label(v, loc(v, d.name), sx + sw / 2, sy - 10, { size: 11, align: 'center', weight: 650, halo: true });
  if (s.on && s.anim === null) {
    const ok = d.conducts === 'ja';
    const text = ok ? T(v, 'Lampe leuchtet', 'lamp is on') : T(v, 'Lampe bleibt aus', 'lamp stays off');
    label(v, text, bulbX, yt + 12, { size: 11.5, weight: 700, color: ok ? v.th.series[2] : v.th.series[1], halo: true, align: 'center' });
  }
}

function drawCircuit(v: View, r: Rect, s: CarbonViewState, flat: boolean): void {
  if (flat) {
    drawCircuitFlat(v, r, s);
    return;
  }
  const g = v.g;
  const d = CARBON[s.id];
  const glow = s.on ? (d.conducts === 'ja' ? (s.anim !== null ? s.anim : 1) : 0) : 0;
  const wire = mixColor(v.th.series[1]!, v.th.text, 0.25);
  // geschlossener Rechteck-Stromkreis: Lampe oben, Probe unten, Batterie links
  const xl = r.x + 12;
  const xr = r.x + r.w - 6;
  const bulbSize = flat ? Math.min(30, r.h * 0.36) : Math.min(44, r.w * 0.24);
  const bulbX = flat ? r.x + r.w * 0.5 : r.x + r.w / 2;
  const bulbY = flat ? r.y + bulbSize * 1.45 + 4 : r.y + 26 + bulbSize * 1.4;
  const yb = flat ? r.y + r.h - 16 : Math.min(r.y + r.h - 24, bulbY + 130);
  // Batterie senkrecht in der linken Leitung, Probe waagerecht unten
  const term = drawLightBulb(g, { x: bulbX, y: bulbY, size: bulbSize, theme: v.th, brightness: glow });
  const batW = 20;
  const batH = Math.min(46, Math.max(26, (yb - term.left.y) * 0.5));
  const bx = xl - batW / 2;
  const by = (term.left.y + yb) / 2 - batH / 2;
  const sw = Math.max(40, Math.min(flat ? 140 : 110, xr - xl - 44));
  const sh = 16;
  const sx = (xl + xr) / 2 - sw / 2;
  g.save();
  g.strokeStyle = wire;
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(term.left.x, term.left.y);
  g.lineTo(xl, term.left.y);
  g.lineTo(xl, by - 4);
  g.moveTo(xl, by + batH);
  g.lineTo(xl, yb);
  g.lineTo(sx - 6, yb);
  g.moveTo(sx + sw + 6, yb);
  g.lineTo(xr, yb);
  g.lineTo(xr, term.right.y);
  g.lineTo(term.right.x, term.right.y);
  g.stroke();
  g.restore();
  g.save();
  roundRect(g, bx, by, batW, batH, 4);
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.25);
  g.fill();
  g.fillStyle = v.th.series[3]!;
  g.fillRect(bx + 5, by - 4, batW - 10, 4);
  g.restore();
  label(v, '4,5 V', bx + batW + 5, by + batH / 2, { size: 11, weight: 700, halo: true });
  // Probe mit Klemmen
  const sy = yb - sh / 2;
  g.save();
  roundRect(g, sx, sy, sw, sh, s.id === 'diamant' ? 3 : 6);
  g.fillStyle = sampleColor(v, s.id);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = mixColor(v.th.muted, v.th.text, 0.3);
  g.fillRect(sx - 6, sy - 3, 8, sh + 6);
  g.fillRect(sx + sw - 2, sy - 3, 8, sh + 6);
  g.restore();
  label(v, loc(v, d.name), sx + sw / 2, sy - 11, { size: 11.5, align: 'center', weight: 650 });
  // Ergebnis an der Lampe
  if (s.on && s.anim === null) {
    const ok = d.conducts === 'ja';
    const text = ok ? T(v, 'Lampe leuchtet', 'lamp is on') : T(v, 'Lampe bleibt aus', 'lamp stays off');
    const opts = { size: 12, weight: 700, color: ok ? v.th.series[2] : v.th.series[1], halo: true } as const;
    if (flat) label(v, text, bulbX + bulbSize * 0.9, bulbY - bulbSize * 0.8, { ...opts, align: 'left' });
    else label(v, text, bulbX, r.y + 10, { ...opts, align: 'center' });
  }
}
