/**
 * Ansicht „Schnitt durchs Haus“: senkrecht mit Geschossen und Treppe, oder
 * waagerecht: So entsteht der Grundriss des Architekten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, table, tableHeight, text, titleRow, type View } from './common';
import { dimension, drawSolid, fitFrame, point, polygon, segment } from './draw3d';
import { body, stair, strideVerdict, turned, type V3 } from './model';
import { drawTiles } from './tiles';

export interface SectionState {
  cut: 'quer' | 'waag';
  floors: number;
  storey: number;
  steps: number;
  going: number;
}

/** „=“, wenn der Wert mit einer Nachkommastelle genau ist, sonst „≈“. */
const sign = (x: number): string => (Math.abs(x * 10 - Math.round(x * 10)) < 1e-6 ? '=' : '≈');

const WIDTH = 8;
const WALL = 0.36;
const SLAB = 0.25;
const PITCH = 35;

export function sectionMessage(v: Pick<View, 'say' | 'fmt' | 'veiled'>, s: SectionState): string {
  if (s.cut === 'waag')
    return v.say(
      'Der Grundriss eines Architekten ist kein Blick auf das Dach: Man schneidet das Haus etwa 1 m über dem Boden waagerecht auf und schaut hinein.',
      'An architect’s floor plan is not a view of the roof: the house is cut horizontally about 1 m above the floor and you look inside.',
    );
  const st = stair(s.storey, s.steps, s.going);
  const x = v.fmt.num(st.stride, 1);
  const verdict = strideVerdict(st.stride);
  if (v.veiled) return v.say('Berechne die Steigung s und prüfe mit der Faustregel 2s + a ≈ 63 cm.', 'Work out the rise s and check it with the rule of thumb 2s + a ≈ 63 cm.');
  return verdict === 'good'
    ? v.say(`2s + a ${sign(st.stride)} ${x} cm passt zur Faustregel von 63 cm: So geht sich die Treppe bequem.`, `2s + a ${sign(st.stride)} ${x} cm fits the rule of thumb of 63 cm: the stairs are comfortable.`)
    : verdict === 'short'
      ? v.say(`2s + a = ${x} cm liegt unter der Faustregel von 63 cm: Die Schritte sind kurz. Ändere Auftritt oder Stufenzahl.`, `2s + a = ${x} cm is below the rule of thumb of 63 cm: the steps are short. Change the going or the number of steps.`)
      : v.say(`2s + a = ${x} cm liegt über der Faustregel von 63 cm: Die Schritte sind lang. Ändere Auftritt oder Stufenzahl.`, `2s + a = ${x} cm is above the rule of thumb of 63 cm: the steps are long. Change the going or the number of steps.`);
}

export function sectionResult(v: Pick<View, 'say' | 'fmt'>, s: SectionState): string {
  const st = stair(s.storey, s.steps, s.going);
  const n = (x: number, d = 1) => v.fmt.num(x, d);
  return v.say(
    `Steigung s ${sign(st.rise)} ${n(st.rise)} cm, Auftritt a = ${n(st.going, 0)} cm, 2s + a ${sign(st.stride)} ${n(st.stride)} cm, Lauflänge ${n(st.run, 2)} m, Neigung ≈ ${n(st.angle)}°.`,
    `Rise s ${sign(st.rise)} ${n(st.rise)} cm, going a = ${n(st.going, 0)} cm, 2s + a ${sign(st.stride)} ${n(st.stride)} cm, flight length ${n(st.run, 2)} m, angle ≈ ${n(st.angle)}°.`,
  );
}

/** Senkrechter Schnitt: geschnittene Bauteile gefüllt, dahinter Liegendes dünn. */
function section(v: View, r: Rect, s: SectionState): void {
  const th = v.th;
  const st = stair(s.storey, s.steps, s.going);
  const eave = s.floors * s.storey;
  const rise = (WIDTH / 2) * Math.tan((PITCH * Math.PI) / 180);
  const left = 58;
  const k = Math.min((r.w - left - 12) / WIDTH, (r.h - 18) / (eave + rise + 0.4));
  const ox = r.x + left + (r.w - left - 12 - WIDTH * k) / 2;
  const base = r.y + r.h - 8 - 0.3 * k;
  const X = (m: number) => ox + m * k;
  const Y = (m: number) => base - m * k;
  const cut = withAlpha(th.text, th.dark ? 0.5 : 0.55);
  const box = (x: number, y: number, w: number, h: number, fill = cut) => polygon(v, [[X(x), Y(y)], [X(x + w), Y(y)], [X(x + w), Y(y + h)], [X(x), Y(y + h)]], fill, th.text, 1);
  // Erdboden
  polygon(v, [[X(-0.6), Y(-SLAB)], [X(WIDTH + 0.6), Y(-SLAB)], [X(WIDTH + 0.6), Y(-SLAB - 0.3)], [X(-0.6), Y(-SLAB - 0.3)]], withAlpha(th.series[3]!, 0.3));
  box(0, -SLAB, WIDTH, SLAB);
  const x0 = 1.4;
  for (let f = 0; f < s.floors; f++) {
    const y = f * s.storey;
    // Außenwände mit Fensteröffnung
    for (const x of [0, WIDTH - WALL]) {
      box(x, y, WALL, 0.9);
      box(x, y + 2.1, WALL, s.storey - 2.1 - SLAB);
      segment(v, [X(x + WALL / 2), Y(y + 0.9)], [X(x + WALL / 2), Y(y + 2.1)], th.series[0]!, 2);
    }
    // Decke, über der Treppe offen
    const top = y + s.storey - SLAB;
    if (f < s.floors - 1) {
      box(0, top, x0, SLAB);
      box(x0 + st.run, top, WIDTH - x0 - st.run, SLAB);
      const pts: [number, number][] = [[X(x0), Y(y)]];
      for (let i = 0; i < s.steps; i++) {
        const h = y + ((i + 1) * st.rise) / 100;
        pts.push([X(x0 + (i * s.going) / 100), Y(h)]);
        if (i < s.steps - 1) pts.push([X(x0 + ((i + 1) * s.going) / 100), Y(h)]);
      }
      pts.push([X(x0 + st.run), Y(y + s.storey - SLAB)], [X(x0 + Math.min(st.run, (s.going / 100) * 2)), Y(y)]);
      polygon(v, pts, withAlpha(th.series[1]!, 0.3), th.series[1]!, 1.5);
    } else box(0, top, WIDTH, SLAB);
  }
  // Dach
  polygon(v, [[X(-0.3), Y(eave)], [X(WIDTH / 2), Y(eave + rise)], [X(WIDTH + 0.3), Y(eave)]], withAlpha(th.series[1]!, 0.14), th.text, 2);
  dimension(v, [X(0) - 20, Y(0)], [X(0) - 20, Y(s.storey)], `${v.fmt.num(s.storey, 2)} m`, th.muted);
  dimension(v, [X(0) - 42, Y(0)], [X(0) - 42, Y(eave)], `${v.fmt.num(eave, 2)} m`, th.muted);
}

/** Zwei Stufen vergrößert mit Steigung und Auftritt. */
function detail(v: View, r: Rect, s: SectionState): void {
  panel(v, r, 0.035);
  const th = v.th;
  const st = stair(s.storey, s.steps, s.going);
  const title = v.say('Zwei Stufen vergrößert', 'Two steps enlarged');
  text(v, title, r.x + 8, r.y + 16, { size: fitSize(v, title, r.w - 14, 13, 700), weight: 700 });
  // Maße als Zeilen unter dem Titel, an der Zeichnung nur die Buchstaben
  text(v, v.veiled ? 's = ?' : `s ${sign(st.rise)} ${v.fmt.num(st.rise, 1)} cm`, r.x + 8, r.y + 36, { size: 13 });
  text(v, `a = ${v.fmt.num(s.going, 0)} cm`, r.x + 8, r.y + 54, { size: 13 });
  const k = Math.min((r.w - 50) / (2.3 * s.going), (r.h - 96) / (2 * st.rise));
  const ox = r.x + 32 + Math.max(0, (r.w - 50 - 2.3 * s.going * k) / 2);
  const base = r.y + 62 + (r.h - 86 + 2 * st.rise * k) / 2;
  const X = (cm: number) => ox + cm * k;
  const Y = (cm: number) => base - cm * k;
  const a = s.going;
  const h = st.rise;
  polygon(v, [[X(0), Y(0)], [X(0), Y(h)], [X(a), Y(h)], [X(a), Y(2 * h)], [X(2.3 * a), Y(2 * h)], [X(2.3 * a), Y(0)]], withAlpha(th.series[1]!, 0.25), th.series[1]!, 2);
  dimension(v, [X(0) - 8, Y(h)], [X(0) - 8, Y(0)], 's', th.text, true);
  dimension(v, [X(0), Y(0) + 13], [X(a), Y(0) + 13], 'a', th.text);
}

/** Waagerechter Schnitt: Draufsicht, Grundriss und das aufgeschnittene Haus. */
function floorCut(v: View, r: Rect): void {
  const th = v.th;
  const gap = 8;
  // Oben das Haus, darunter die beiden Bilder von oben; am Handy alles untereinander
  const half = (r.w - gap) / 2;
  const top = v.compact ? (r.h - 2 * gap) / 3 : (r.h - gap) * 0.52;
  const rest = v.compact ? top : r.h - gap - top;
  const cell = (i: number): Rect => {
    if (v.compact) return { x: r.x, y: r.y + i * (top + gap), w: r.w, h: top };
    return i === 0 ? { x: r.x, y: r.y, w: r.w, h: top } : { x: r.x + (i - 1) * (half + gap), y: r.y + top + gap, w: half, h: rest };
  };
  const head = (c: Rect, t: string): Rect => {
    panel(v, c, 0.025);
    text(v, t, c.x + c.w / 2, c.y + 17, { size: fitSize(v, t, c.w - 10, 13, 700), weight: 700, align: 'center' });
    return { x: c.x + 6, y: c.y + 26, w: c.w - 12, h: c.h - 32 };
  };
  // 1. das Haus mit Schnittebene in 1 m Höhe
  const a = head(cell(0), v.say('Haus mit Schnittebene (1 m hoch)', 'House with cutting plane (1 m high)'));
  const house = body('haus', 9, 6, 2.8, 2.4);
  const pr = turned(-32);
  const f = fitFrame([house], pr, a, 12);
  drawSolid(v, house, pr, f, { color: th.series[0]!, shade: true });
  const plane: V3[] = [[-1, -1, 1], [10, -1, 1], [10, 7, 1], [-1, 7, 1]];
  polygon(v, plane.map((p) => point(f, pr, p)), withAlpha(th.series[1]!, 0.22), th.series[1]!, 2);
  // 2. Draufsicht auf das Dach
  const flat = (c: Rect) => {
    const k = Math.min((c.w - 16) / 9, (c.h - 16) / 6);
    const x0 = c.x + (c.w - 9 * k) / 2;
    const y0 = c.y + (c.h - 6 * k) / 2;
    return { k, X: (m: number) => x0 + m * k, Y: (m: number) => y0 + m * k };
  };
  const b = head(cell(1), v.say('Draufsicht: Blick aufs Dach', 'Top view: looking at the roof'));
  const p = flat(b);
  polygon(v, [[p.X(0), p.Y(0)], [p.X(9), p.Y(0)], [p.X(9), p.Y(6)], [p.X(0), p.Y(6)]], withAlpha(th.series[1]!, 0.2), th.text);
  segment(v, [p.X(0), p.Y(3)], [p.X(9), p.Y(3)], th.text, 2);
  // 3. Grundriss: geschnittene Wände gefüllt
  const c = head(cell(2), v.say('Grundriss: Blick in den Schnitt', 'Floor plan: looking into the cut'));
  const q = flat(c);
  const wallFill = withAlpha(th.text, th.dark ? 0.5 : 0.55);
  const block = (x: number, y: number, bw: number, bh: number, fill = wallFill) => polygon(v, [[q.X(x), q.Y(y)], [q.X(x + bw), q.Y(y)], [q.X(x + bw), q.Y(y + bh)], [q.X(x), q.Y(y + bh)]], fill, th.text, 1);
  block(0, 0, 9, 6);
  block(WALL, WALL, 9 - 2 * WALL, 6 - 2 * WALL, th.bg);
  block(5, WALL, 0.2, 3);
  block(5, 4.4, 0.2, 6 - WALL - 4.4);
  for (const [x, y, ww, hh] of [[1.4, 0, 1.6, WALL], [6.4, 0, 1.4, WALL], [0, 2.4, WALL, 1.2]] as const) block(x, y, ww, hh, th.bg);
  segment(v, [q.X(1.4), q.Y(WALL / 2)], [q.X(3), q.Y(WALL / 2)], th.series[0]!, 2);
  segment(v, [q.X(6.4), q.Y(WALL / 2)], [q.X(7.8), q.Y(WALL / 2)], th.series[0]!, 2);
  segment(v, [q.X(WALL / 2), q.Y(2.4)], [q.X(WALL / 2), q.Y(3.6)], th.series[0]!, 2);
  block(2, 6 - WALL, 1.1, WALL, th.bg);
  // Treppe als Stufenlinien
  for (let i = 0; i <= 7; i++) segment(v, [q.X(6.2 + i * 0.28), q.Y(4.4)], [q.X(6.2 + i * 0.28), q.Y(6 - WALL)], th.muted, 1);
}

export function drawSection(v: View, r: Rect, s: SectionState, message: string): void {
  const quer = s.cut === 'quer';
  titleRow(v, quer ? v.say('Senkrechter Schnitt durchs Haus', 'Vertical section of the house') : v.say('So entsteht der Grundriss', 'How a floor plan is made'), r.w);
  const tone = quer && !v.veiled && strideVerdict(stair(s.storey, s.steps, s.going).stride) !== 'good' ? 'no' : 'info';
  const bottom = footer(v, r, { text: message, tone });
  const a = areas(v, r, bottom);
  const m = a.main;
  if (!quer) {
    floorCut(v, m);
    drawTiles(v, a.tiles, ['bauplan', 'modellhaus']);
    return;
  }
  const st = stair(s.storey, s.steps, s.going);
  const hide = (x: string) => (v.veiled ? '?' : x);
  const rows = [
    [v.say('Treppe', 'Stairs'), v.say('Wert', 'Value')],
    [v.say('Geschosshöhe', 'Storey height'), `${v.fmt.num(s.storey * 100, 0)} cm`],
    [v.say('Steigung s = Höhe : Stufenzahl', 'Rise s = height : steps'), hide(`${v.fmt.num(s.storey * 100, 0)} : ${s.steps} ${sign(st.rise)} ${v.fmt.num(st.rise, 1)} cm`)],
    [v.say('Schrittmaß 2s + a', 'Stride 2s + a'), hide(`${sign(st.stride)} ${v.fmt.num(st.stride, 1)} cm`)],
    [v.say('Lauflänge', 'Flight length'), `${s.steps - 1} · ${s.going} cm = ${v.fmt.num(st.run, 2)} m`],
  ];
  const th = tableHeight(rows.length, 12.5);
  const free: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - th - 8 };
  if (v.compact) {
    const dh = Math.min(170, free.h * 0.34);
    section(v, { ...free, h: free.h - dh - 8 }, s);
    detail(v, { ...free, y: free.y + free.h - dh, h: dh }, s);
  } else {
    const dw = Math.min(230, free.w * 0.38);
    section(v, { ...free, w: free.w - dw - 8 }, s);
    detail(v, { x: free.x + free.w - dw, y: free.y, w: dw, h: free.h }, s);
  }
  table(v, m.x, m.y + m.h - th, m.w, rows, { size: 12.5 });
  drawTiles(v, a.tiles, ['holztreppe', 'treppenhaus']);
}
