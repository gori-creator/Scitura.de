/** Gemeinsame Teile der Ansichten: Farben, Titel, Meldung, Register und der Bauplan des Rechners. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { CELLS, disassemble, toNumber, wordHex, type BusWay, type MachinePart, type MachineState, type MicroStep } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import { dataCells, type Run } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
/** Adressen: orange, Daten und Befehle: blau; dazu verschieden gestrichelt. */
export const addressColor = (v: Pick<View, 'th'>): string => v.th.series[3]!;
export const dataColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;

/** Zahl mit langem Minus. */
export const num = (n: number): string => (n < 0 ? `−${-n}` : String(n));

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

/** Register: kleiner Name, darunter der Inhalt. */
export function register(v: View, r: Rect, name: string, value: string, o: { active?: boolean; color?: string; muted?: boolean } = {}): void {
  const g = v.g;
  const col = o.color ?? mainColor(v);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.fillStyle = o.active ? withAlpha(col, v.th.dark ? 0.35 : 0.18) : withAlpha(v.th.text, v.th.dark ? 0.1 : 0.05);
  g.fill();
  g.strokeStyle = o.active ? col : withAlpha(v.th.text, 0.35);
  g.lineWidth = o.active ? 2.5 : 1;
  g.stroke();
  g.restore();
  const weight = v.compact ? 600 : 700;
  let small = 11;
  while (small > 10 && measure(v, name, small, weight) > r.w - 4) small -= 0.25;
  text(v, name, r.x + r.w / 2, r.y + 13, { size: small, weight, align: 'center', color: v.th.muted });
  let size = r.h > 60 ? 20 : 14.5;
  while (size > 11 && measure(v, value, size, 700, true) > r.w - 6) size -= 0.5;
  text(v, value, r.x + r.w / 2, r.y + 14 + (r.h - 14) / 2, { size, weight: 700, mono: true, align: 'center', base: 'middle', color: o.muted ? v.th.muted : v.th.text });
}

/* ------------------------------------------------------------------ */
/* Speicherinhalt als Text                                             */
/* ------------------------------------------------------------------ */

export type CellForm = 'befehl' | 'zahl' | 'hex';
/** Zelle so, wie sie gemeint ist: Programmteil als Befehl, Daten als Zahl. */
export function cellText(run: Run, s: MachineState, address: number, form: CellForm): string {
  const word = s.memory[address]!;
  if (form === 'hex') return wordHex(word);
  if (form === 'zahl' || address >= run.program.size || dataCells(run).includes(address)) {
    // Ein beschriebener Befehl bleibt ein Befehl (Programm, das sich selbst ändert)
    const line = run.program.lines.find((l) => l.address === address);
    if (form === 'zahl' || !line || line.op === 'DAT') return num(toNumber(word));
  }
  return disassemble(word) ?? num(toNumber(word));
}

/** Programmliste: Adresse, Inhalt der Zelle, Zeile mit Marke. Gibt die Höhe zurück. */
export function listing(v: View, r: Rect, run: Run, o: { current?: number | null; picked?: number | null; hex?: boolean; tap?: (address: number, q: Rect) => void }): number {
  const g = v.g;
  const lines = run.program.lines.filter((l) => l.address !== null);
  const rowH = Math.max(v.compact ? 18 : 19, Math.min(v.compact ? 23 : 30, (r.h - 26) / lines.length));
  const room = Math.max(3, Math.floor((r.h - 26) / rowH));
  const focus = o.picked ?? o.current ?? 0;
  // Lange Programme: Ausschnitt um die wichtige Zeile
  const first = lines.length <= room ? 0 : Math.max(0, Math.min(lines.length - room, focus - Math.floor(room / 2)));
  const shown = lines.slice(first, first + room);
  const h = 24 + shown.length * rowH + 2;
  g.save();
  roundRect(g, r.x, r.y, r.w, h, 7);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
  g.fill();
  g.restore();
  const size = v.compact ? 12.5 : 13.5;
  const cw = measure(v, 'M', size, 400, true);
  const mark = Math.max(0, ...lines.map((l) => (l.label ?? '').length));
  const xAdr = r.x + 42;
  const xHex = r.x + 54;
  const xMark = o.hex ? xHex + 40 : xAdr + 12;
  const xOp = xMark + (mark ? (mark + 2) * cw : 0);
  text(v, v.tr('lCell'), xAdr, r.y + 16, { size: 11, weight: 700, align: 'right', color: v.th.muted });
  if (o.hex) text(v, v.tr('lHex'), xHex, r.y + 16, { size: 11, weight: 700, color: v.th.muted });
  text(v, v.tr('lText'), xOp, r.y + 16, { size: 11, weight: 700, color: v.th.muted });
  shown.forEach((l, i) => {
    const y = r.y + 22 + i * rowH;
    const cur = l.address === o.current;
    const pick = l.address === o.picked;
    if (cur || pick) {
      g.save();
      roundRect(g, r.x + 3, y, r.w - 6, rowH, 5);
      g.fillStyle = withAlpha(pick ? v.th.series[4]! : mainColor(v), v.th.dark ? 0.35 : 0.17);
      g.fill();
      if (pick) {
        g.strokeStyle = v.th.series[4]!;
        g.lineWidth = 2;
        g.stroke();
      }
      g.restore();
    }
    const my = y + rowH / 2 + 0.5;
    if (cur) text(v, '▶', r.x + 7, my, { size: 11, base: 'middle', color: mainColor(v) });
    text(v, String(l.address), xAdr, my, { size: 12, mono: true, align: 'right', base: 'middle', color: v.th.muted });
    if (o.hex) text(v, wordHex(run.start.memory[l.address!]!), xHex, my, { size: 12, mono: true, base: 'middle', color: v.th.muted });
    if (l.label) text(v, `${l.label}:`, xMark, my, { size, mono: true, base: 'middle', color: v.th.series[2]! });
    text(v, l.op!, xOp, my, { size, mono: true, weight: 700, base: 'middle', color: l.op === 'DAT' ? v.th.muted : mainColor(v) });
    if (l.operand) text(v, l.operand, xOp + (l.op!.length < 6 ? 6 : l.op!.length + 1) * cw, my, { size, mono: true, base: 'middle' });
    o.tap?.(l.address!, { x: r.x + 3, y, w: r.w - 6, h: rowH });
  });
  return h;
}

/* ------------------------------------------------------------------ */
/* Bauplan                                                             */
/* ------------------------------------------------------------------ */

/** Antippbare Teile des Bauplans. */
export const PARTS = ['sw', 'bz', 'br', 'rw', 'ak', 'alu', 'sp', 'bus', 'ea'] as const;
export type PartId = (typeof PARTS)[number];
const PART_OF: Record<MachinePart, PartId> = { pc: 'bz', ir: 'br', control: 'sw', acc: 'ak', alu: 'alu', memory: 'sp', io: 'ea' };
export const partOf = (p: MachinePart): PartId => PART_OF[p];

interface Point {
  x: number;
  y: number;
}
export interface MachineLayout {
  rects: Record<PartId, Rect>;
  /** Mittellinie von Adress- und Datenbus (x bei breiter, y bei schmaler Bühne). */
  address: number;
  data: number;
  upright: boolean;
  columns: number;
  rowH: number;
}

/** Lage aller Teile: breit mit senkrechtem Bus in der Mitte, schmal mit waagrechtem Bus. */
export function machineLayout(v: View, r: Rect): MachineLayout {
  if (!v.compact) {
    const cpuW = Math.min(222, r.w * 0.44);
    const eaH = 66;
    const cpuH = r.h - eaH - 10;
    const swH = cpuH * 0.47;
    const rwY = r.y + swH + 10;
    const rwH = cpuH - swH - 10;
    const reg = (cpuW - 36) / 2;
    const busX = r.x + cpuW + 26;
    const spX = busX + 60;
    const regH = Math.min(76, swH - 52);
    return {
      upright: true,
      columns: 2,
      rowH: Math.min(26, (r.h - 30) / (CELLS / 2)),
      address: busX,
      data: busX + 33,
      rects: {
        sw: { x: r.x, y: r.y, w: cpuW, h: swH },
        bz: { x: r.x + 12, y: r.y + swH - regH - 10, w: reg, h: regH },
        br: { x: r.x + 24 + reg, y: r.y + swH - regH - 10, w: reg, h: regH },
        rw: { x: r.x, y: rwY, w: cpuW, h: rwH },
        alu: { x: r.x + 12, y: rwY + rwH - regH - 10, w: reg, h: regH },
        ak: { x: r.x + 24 + reg, y: rwY + rwH - regH - 10, w: reg, h: regH },
        bus: { x: busX - 12, y: r.y, w: 57, h: r.h },
        sp: { x: spX, y: r.y, w: r.x + r.w - spX, h: r.h },
        ea: { x: r.x, y: r.y + r.h - eaH, w: cpuW, h: eaH },
      },
    };
  }
  const half = (r.w - 8) / 2;
  const cpuH = 80;
  const busY = r.y + cpuH + 14;
  const eaY = busY + 38;
  const eaH = 46;
  const spY = eaY + eaH + 8;
  const reg = (half - 12) / 2;
  const top = r.y + 26;
  return {
    upright: false,
    columns: 4,
    rowH: Math.min(23, (r.y + r.h - spY - 22) / (CELLS / 4)),
    address: busY,
    data: busY + 20,
    rects: {
      sw: { x: r.x, y: r.y, w: half, h: cpuH },
      bz: { x: r.x + 4, y: top, w: reg, h: 48 },
      br: { x: r.x + 8 + reg, y: top, w: reg, h: 48 },
      rw: { x: r.x + half + 8, y: r.y, w: half, h: cpuH },
      alu: { x: r.x + half + 12, y: top, w: reg, h: 48 },
      ak: { x: r.x + half + 16 + reg, y: top, w: reg, h: 48 },
      bus: { x: r.x, y: busY - 12, w: r.w, h: 45 },
      ea: { x: r.x, y: eaY, w: r.w - 52, h: eaH },
      sp: { x: r.x, y: spY, w: r.w, h: Math.min(r.y + r.h - spY, 24 + (CELLS / 4) * 23) },
    },
  };
}

function boxOf(v: View, r: Rect, title: string, active: boolean, soft: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(soft, v.th.dark ? 0.14 : 0.07);
  g.fill();
  g.strokeStyle = active ? mainColor(v) : withAlpha(v.th.text, 0.3);
  g.lineWidth = active ? 3 : 1.2;
  g.stroke();
  g.restore();
  text(v, title, r.x + 9, r.y + 16, { size: v.compact ? 11.5 : 13, weight: 700 });
}

/** Punkt, an dem ein Teil am Bus hängt. */
function anchor(l: MachineLayout, part: PartId, way: BusWay, cellY?: number): Point {
  const r = l.rects[part];
  if (l.upright) {
    if (part === 'sp') return { x: r.x, y: cellY ?? r.y + r.h / 2 };
    // BZ und ALU liegen links: Ihre Leitung läuft unter dem rechten Register entlang
    if (part === 'bz' || part === 'alu') return { x: r.x + r.w / 2, y: r.y };
    return { x: r.x + r.w, y: r.y + r.h / 2 };
  }
  if (part === 'sp') return { x: r.x + r.w - (way === 'address' ? 34 : 14), y: r.y };
  if (part === 'ea') return { x: r.x + r.w / 2, y: r.y };
  return { x: r.x + r.w / 2, y: r.y + r.h };
}

/** Weg eines Werts als Linienzug. */
export function routeOf(l: MachineLayout, from: PartId, to: PartId, way: BusWay, cellY?: number): Point[] {
  if (way === 'inner') {
    const [a, b] = [l.rects[from], l.rects[to]];
    if (from === to) return [];
    if (from === 'br' && to === 'sw') {
      const x = b.x + b.w * (l.upright ? 0.74 : 0.8);
      return [
        { x, y: a.y },
        { x, y: b.y + (l.upright ? 44 : 6) },
      ];
    }
    const sameRow = Math.abs(a.y - b.y) < 4;
    if (sameRow) {
      const right = b.x > a.x;
      return [
        { x: right ? a.x + a.w : a.x, y: a.y + a.h / 2 },
        { x: right ? b.x : b.x + b.w, y: b.y + b.h / 2 },
      ];
    }
    return [
      { x: a.x + a.w / 2, y: a.y + a.h },
      { x: b.x + b.w / 2, y: b.y },
    ];
  }
  const bar = way === 'address' ? l.address : l.data;
  const [a, b] = [anchor(l, from, way, cellY), anchor(l, to, way, cellY)];
  if (!l.upright) return [a, { x: a.x, y: bar }, { x: b.x, y: bar }, b];
  // Von einem Register auf der linken Seite: erst über das rechte hinweg
  const lead = (p: Point, part: PartId): Point[] => (part === 'bz' || part === 'alu' ? [p, { x: p.x, y: p.y - 9 }, { x: bar, y: p.y - 9 }] : [p, { x: bar, y: p.y }]);
  return [...lead(a, from), ...lead(b, to).reverse()];
}

/** Punkt bei `t` (0 … 1) auf einem Linienzug. */
export function pointOn(path: readonly Point[], t: number): Point {
  const parts = path.slice(1).map((p, i) => Math.hypot(p.x - path[i]!.x, p.y - path[i]!.y));
  let rest = Math.max(0, Math.min(1, t)) * parts.reduce((s, n) => s + n, 0);
  for (let i = 0; i < parts.length; i++) {
    if (rest <= parts[i]! || i === parts.length - 1) {
      const q = parts[i]! ? rest / parts[i]! : 0;
      return { x: path[i]!.x + (path[i + 1]!.x - path[i]!.x) * q, y: path[i]!.y + (path[i + 1]!.y - path[i]!.y) * q };
    }
    rest -= parts[i]!;
  }
  return path[0] ?? { x: 0, y: 0 };
}

export interface MachineOptions {
  /** Hervorgehobenes Teil. */
  picked?: PartId | null;
  /** Laufender Teilschritt; ohne ihn steht der Rechner still. */
  step?: MicroStep | null;
  /** Fortschritt des Teilschritts 0 … 1. */
  t?: number;
  form: CellForm;
  /** Teile antippbar machen. */
  tap?: boolean;
}

/** Bauplan mit Registern, Bus, Speicher und Ein-/Ausgabe. */
export function drawMachine(v: View, l: MachineLayout, run: Run, s: MachineState, o: MachineOptions): void {
  const g = v.g;
  const { rects } = l;
  const st = o.step ?? null;
  const active = new Set<PartId>(o.picked ? [o.picked] : []);
  if (st) active.add(partOf(st.to));
  const on = (p: PartId) => active.has(p);

  boxOf(v, rects.sw, v.tr('sw'), on('sw'), v.th.series[4]!);
  boxOf(v, rects.rw, v.tr('rw'), on('rw'), v.th.series[2]!);
  boxOf(v, rects.sp, v.tr('sp'), on('sp'), v.th.series[0]!);
  boxOf(v, rects.ea, v.tr('ea'), on('ea'), v.th.series[3]!);

  // Bus: zwei Leitungen, verschieden gestrichelt
  for (const [way, bar, key] of [
    ['address', l.address, 'busA'],
    ['data', l.data, 'busD'],
  ] as const) {
    const col = way === 'address' ? addressColor(v) : dataColor(v);
    const busy = st?.way === way || on('bus');
    g.save();
    g.strokeStyle = withAlpha(col, busy ? 0.95 : 0.45);
    g.lineWidth = busy ? 8 : 6;
    g.setLineDash(way === 'address' ? [12, 5] : []);
    g.beginPath();
    if (l.upright) {
      g.moveTo(bar, rects.bus.y + 4);
      g.lineTo(bar, rects.bus.y + rects.bus.h - 20);
    } else {
      g.moveTo(rects.bus.x, bar);
      g.lineTo(rects.bus.x + rects.bus.w, bar);
    }
    g.stroke();
    g.restore();
    if (l.upright) text(v, v.tr(`${key}s`), bar, rects.bus.y + rects.bus.h - 5, { size: 11, weight: 700, align: 'center', color: col });
  }
  if (!l.upright) {
    text(v, v.tr('busA'), rects.bus.x + 50, l.address + 13, { size: 11, weight: 700, color: addressColor(v) });
    text(v, v.tr('busD'), rects.bus.x + 146, l.address + 13, { size: 11, weight: 700, color: dataColor(v) });
  }

  register(v, rects.bz, v.tr('bz'), String(s.pc), { active: on('bz'), color: addressColor(v) });
  // Vor dem ersten Holen ist das Befehlsregister leer, nicht „HALT“
  const begin = run.micro[0]?.step;
  register(v, rects.br, v.tr('br'), s === run.start || s === begin?.before || s === begin?.after ? '–' : (disassemble(s.ir) ?? wordHex(s.ir)), { active: on('br') });
  register(v, rects.alu, v.tr('alu'), '+ −', { active: on('alu'), color: okColor(v), muted: !on('alu') });
  register(v, rects.ak, v.tr('ak'), num(s.acc), { active: on('ak') });
  if (l.upright) {
    paragraph(v, v.tr('swNote'), rects.sw.x + 9, rects.sw.y + 22, rects.sw.w - 16, { size: 12, color: v.th.muted, maxLines: 2 });
    paragraph(v, v.tr('rwNote'), rects.rw.x + 9, rects.rw.y + 22, rects.rw.w - 16, { size: 12, color: v.th.muted, maxLines: 2 });
  }

  // Ein- und Ausgabe
  const waiting = s.input.slice(s.read).map(num).join(', ') || '–';
  const out = s.output.map(num).join(', ') || '–';
  const io = rects.ea;
  const fitLine = (t: string, x: number, y: number, w: number) => {
    let q = t;
    // Lange Ausgaben: Das Neueste zählt
    while (q.length > 6 && measure(v, q, 12.5, 600) > w) q = `… ${q.replace(/^… /, '').split(', ').slice(1).join(', ')}`;
    text(v, q, x, y, { size: 12.5, weight: 600 });
  };
  const inW = l.upright ? io.w / 2 - 12 : io.w * 0.4;
  text(v, v.tr('eaIn'), io.x + 9, io.y + (l.upright ? 34 : 29), { size: 11, color: v.th.muted });
  fitLine(waiting, io.x + 9, io.y + (l.upright ? 52 : 42), inW);
  text(v, v.tr('eaOut'), io.x + inW + 18, io.y + (l.upright ? 34 : 29), { size: 11, color: v.th.muted });
  fitLine(out, io.x + inW + 18, io.y + (l.upright ? 52 : 42), io.w - inW - 26);

  // Speicherzellen
  const rows = CELLS / l.columns;
  const cw = (rects.sp.w - 12) / l.columns;
  const top = rects.sp.y + 22;
  const size = v.compact ? 11 : 12;
  for (let a = 0; a < CELLS; a++) {
    const x = rects.sp.x + 6 + Math.floor(a / rows) * cw;
    const y = top + (a % rows) * l.rowH;
    const used = a < run.program.size || dataCells(run).includes(a);
    const now = st?.cell === a && (st.to === 'memory' || st.from === 'memory' || st.kind === 'jump');
    const next = !st && s.pc === a && !s.stop && o.picked === 'bz';
    if (now || next) {
      g.save();
      g.fillStyle = withAlpha(st?.way === 'data' ? dataColor(v) : addressColor(v), v.th.dark ? 0.45 : 0.28);
      roundRect(g, x, y + 1, cw - 3, l.rowH - 2, 4);
      g.fill();
      g.restore();
    }
    text(v, String(a), x + (v.compact ? 14 : 20), y + l.rowH / 2, { size: 11, align: 'right', base: 'middle', color: v.th.muted });
    let label = used ? cellText(run, s, a, o.form) : '0';
    while (label.length > 2 && measure(v, label, size, 400, true) > cw - (v.compact ? 20 : 30)) label = `${label.replace('…', '').slice(0, -1)}…`;
    text(v, label, x + (v.compact ? 18 : 26), y + l.rowH / 2, { size, mono: true, base: 'middle', weight: now ? 700 : 400, color: used ? v.th.text : withAlpha(v.th.text, 0.35) });
  }

  if (o.tap) for (const p of PARTS) v.hit(`part-${p}`, rects[p], v.tr(`p_${p}`));
  if (!st) return;

  // Weg des Werts
  const path = routeOf(l, partOf(st.from), partOf(st.to), st.way, st.cell === null ? undefined : top + ((st.cell % rows) + 0.5) * l.rowH);
  const col = st.kind === 'fault' ? badColor(v) : st.way === 'address' ? addressColor(v) : dataColor(v);
  const label = st.kind === 'instruction' ? (disassemble(st.value) ?? wordHex(st.value)) : st.kind === 'count' ? '+1' : num(st.value);
  let at: Point;
  if (path.length > 1) {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.setLineDash(st.way === 'address' ? [7, 4] : []);
    g.beginPath();
    path.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
    g.restore();
    const [a, b] = [path.at(-2)!, path.at(-1)!];
    drawArrowHead(g, b.x, b.y, Math.atan2(b.y - a.y, b.x - a.x), 11, col);
    at = pointOn(path, o.t ?? 0.5);
  } else {
    const r = rects[partOf(st.from)];
    if (st.kind !== 'count') return;
    at = { x: r.x + r.w / 2, y: r.y + r.h };
  }
  if (st.kind === 'decode' || st.kind === 'noJump' || st.kind === 'halt') return;
  const w = measure(v, label, 13, 700, true) + 14;
  g.save();
  roundRect(g, at.x - w / 2, at.y - 11, w, 22, 11);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(col, v.th.dark ? 0.4 : 0.22);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, label, at.x, at.y + 0.5, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle' });
}
