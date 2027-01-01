/** Die bewegte Szene: Bakterienzelle mit DNA, Repressor, Polymerase, CAP, mRNA, Ribosomen und Enzymen. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, legend, veil, type LegendItem, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { Mutation } from './model';
import { burst, cap, cyclicAmp, disaccharide, enzyme, mrnaStrand, palette, permease, polymerase, repressor, repressorHeight, ribosome, ring, tryptophan } from './molecules';

export type SegId = 'lacI' | 'trpR' | 'promotor' | 'operator' | 'lacZ' | 'lacY' | 'lacA' | 'trp' | 'gap';

export interface Seg {
  id: SegId;
  x: number;
  w: number;
}

/** Breitenanteile: auf schmalen Flächen bekommen Promotor und Operator mehr Platz */
export function segments(kind: 'lac' | 'trp', x: number, w: number): Seg[] {
  const small = w < 520;
  const parts: [SegId, number][] =
    kind === 'lac'
      ? small
        ? [['lacI', 0.12], ['gap', 0.02], ['promotor', 0.215], ['operator', 0.205], ['lacZ', 0.18], ['lacY', 0.13], ['lacA', 0.13]]
        : [['lacI', 0.15], ['gap', 0.04], ['promotor', 0.17], ['operator', 0.14], ['lacZ', 0.23], ['lacY', 0.15], ['lacA', 0.12]]
      : small
        ? [['trpR', 0.14], ['gap', 0.07], ['promotor', 0.2], ['operator', 0.19], ['trp', 0.4]]
        : [['trpR', 0.14], ['gap', 0.07], ['promotor', 0.18], ['operator', 0.15], ['trp', 0.46]];
  let cx = x;
  return parts.map(([id, f]) => {
    const s = { id, x: cx, w: f * w };
    cx += f * w;
    return s;
  });
}

export function segColor(v: PanelView, id: SegId): string {
  const p = palette(v);
  return id === 'lacI' || id === 'trpR' ? p.lacI : id === 'promotor' ? p.promoter : id === 'operator' ? p.operator : id === 'lacY' ? p.lacY : id === 'lacA' ? p.lacA : id === 'trp' ? p.lacZ : p.lacZ;
}

export const segText = (v: PanelView, id: SegId, w: number): string => (id === 'gap' ? '' : id === 'trp' ? v.tr(w > 130 ? 's_trpGenes' : 's_trpShort') : v.tr(`s_${id}`));

export interface DnaOptions {
  height: number;
  /** hervorgehobene Abschnitte */
  mark?: readonly SegId[];
  labels?: boolean;
  /** Kerben für die Füße des Repressors */
  notches?: number | null;
  /** defekter Abschnitt */
  defect?: SegId | null;
}

/** DNA als Band mit farbigen Abschnitten; (y) ist die Oberkante */
export function drawDna(v: PanelView, segs: readonly Seg[], y: number, o: DnaOptions): void {
  const g = v.g;
  const h = o.height;
  const p = palette(v);
  const x0 = segs[0]!.x;
  const end = segs[segs.length - 1]!;
  // Rückgrat, das über die Enden hinausläuft
  g.strokeStyle = p.dna;
  g.lineWidth = h * 0.34;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0 - 8, y + h / 2);
  g.lineTo(end.x + end.w + 8, y + h / 2);
  g.stroke();
  for (const s of segs) {
    if (s.id === 'gap') continue;
    const marked = o.mark?.includes(s.id);
    const c = segColor(v, s.id);
    g.save();
    if (o.mark && !marked) g.globalAlpha *= 0.45;
    roundRect(g, s.x + 1, y, s.w - 2, h, 7);
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, mixColor(c, '#ffffff', 0.3));
    gr.addColorStop(0.45, c);
    gr.addColorStop(1, mixColor(c, '#000000', 0.25));
    g.fillStyle = gr;
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 5;
    g.shadowOffsetY = 2;
    g.fill();
    g.shadowColor = 'transparent';
    g.clip();
    // Doppelhelix: zwei Stränge am Rand, in der Mitte bleibt Platz für den Namen
    g.strokeStyle = withAlpha('#ffffff', 0.45);
    g.lineWidth = 1.5;
    for (const [mid, phase] of [
      [y + h * 0.16, 0],
      [y + h * 0.84, Math.PI],
    ] as const) {
      g.beginPath();
      for (let x = s.x; x <= s.x + s.w; x += 2) g.lineTo(x, mid + Math.sin(x / 5 + phase) * h * 0.09);
      g.stroke();
    }
    if (o.defect === s.id) {
      g.strokeStyle = withAlpha('#000000', 0.45);
      g.lineWidth = 3;
      for (let x = s.x - h; x < s.x + s.w; x += 10) {
        g.beginPath();
        g.moveTo(x, y + h);
        g.lineTo(x + h, y);
        g.stroke();
      }
    }
    g.restore();
    if (marked) {
      g.save();
      roundRect(g, s.x - 2, y - 3, s.w + 4, h + 6, 9);
      g.strokeStyle = v.th.text;
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }
    if (o.labels !== false) {
      let t = segText(v, s.id, s.w);
      let size = Math.min(14, h * 0.5);
      g.font = `700 ${size}px ${v.th.font}`;
      while (size > 11 && g.measureText(t).width > s.w - 6) {
        size -= 0.5;
        g.font = `700 ${size}px ${v.th.font}`;
      }
      // ganz schmal: nur der Anfangsbuchstabe statt eines abgeschnittenen Namens
      if (g.measureText(t).width > s.w - 4) t = t[0]!;
      // Fähnchen hinter dem Text, damit er auch auf Schraffur lesbar bleibt
      const tw = g.measureText(t).width;
      roundRect(g, s.x + s.w / 2 - tw / 2 - 3, y + h / 2 - size * 0.62, tw + 6, size * 1.24, 4);
      g.fillStyle = withAlpha(c, o.mark && !marked ? 0.5 : 0.92);
      g.fill();
      label(v, t, s.x + s.w / 2, y + h / 2 + 0.5, { size, weight: 700, align: 'center', color: textOn(c, v.th) });
    }
  }
  // Unterbrechung: Abschnitte liegen in Wirklichkeit weit auseinander
  const gap = segs.find((s) => s.id === 'gap');
  if (gap && segs.some((s) => s.id === 'trpR')) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    for (const d of [-3, 3]) {
      g.beginPath();
      g.moveTo(gap.x + gap.w / 2 + d - 3, y + h * 0.8);
      g.lineTo(gap.x + gap.w / 2 + d + 3, y + h * 0.2);
      g.stroke();
    }
  }
  const op = segs.find((s) => s.id === 'operator');
  if (o.notches && op && o.defect !== 'operator') {
    const cx = op.x + op.w / 2;
    for (const s of [-1, 1]) {
      roundRect(g, cx + s * o.notches * 0.22 - o.notches * 0.065, y - 1, o.notches * 0.13, 7, 3);
      g.fillStyle = mixColor(p.operator, '#000000', 0.55);
      g.fill();
    }
  }
}

export interface SceneState {
  kind: 'lac' | 'trp';
  /** 1 = Repressor sitzt auf dem Operator */
  dock: number;
  /** 0 … 1: kleines Molekül am Repressor */
  ligand: number;
  /** viel cAMP (CAP bindet) */
  camp: boolean;
  /** Ablesen: 0 aus, 1 wenig, 2 viel */
  level: 0 | 1 | 2;
  lac: boolean;
  glu: boolean;
  trp: boolean;
  mut: Mutation;
  /** Lösung verdeckt */
  veiled?: string | null;
  /** Ohne Legende (kleine Darstellung) */
  mini?: boolean;
}

/** Legende der Moleküle */
export function sceneLegend(v: PanelView, s: SceneState): LegendItem[] {
  const p = palette(v);
  const it = (key: string, icon: (x: number, y: number) => void): LegendItem => ({ text: v.tr(key), icon });
  const dot = (x: number, y: number, c: string) => {
    v.g.beginPath();
    v.g.arc(x, y, 6, 0, Math.PI * 2);
    v.g.fillStyle = c;
    v.g.fill();
  };
  const common = [
    it('m_repressor', (x, y) => repressor(v, x, y + 7, { w: 18, kind: s.kind, active: 1, ligand: 0 })),
    it('m_polymerase', (x, y) => polymerase(v, x, y + 6, 17)),
    it('m_mrna', (x, y) => dot(x, y, p.mrna)),
    it('m_ribosome', (x, y) => ribosome(v, x, y, 7)),
  ];
  if (s.kind === 'trp') return [...common, it('m_trpEnz', (x, y) => enzyme(v, x, y, 8, 'trp')), it('m_trp', (x, y) => tryptophan(v, x - 1, y + 1, 6))];
  return [
    ...common,
    it('m_cap', (x, y) => cap(v, x, y + 6, 17, true)),
    it('m_bgal', (x, y) => enzyme(v, x, y, 8, 'bgal')),
    it('m_perm', (x, y) => permease(v, x, y, 10)),
    it('m_trans', (x, y) => enzyme(v, x, y, 8, 'trans')),
    it('m_lactose', (x, y) => disaccharide(v, x, y, 4.6, false)),
    it('m_allo', (x, y) => disaccharide(v, x, y, 4.6, true)),
    it('m_glucose', (x, y) => ring(v, x, y, 6.5, p.glucose)),
    it('m_galactose', (x, y) => ring(v, x, y, 6.5, p.galactose)),
  ];
}

const wrap01 = (x: number): number => x - Math.floor(x);

/** Zelle, DNA und Moleküle in `r` */
export function drawScene(v: PanelView, r: Rect, s: SceneState): void {
  const g = v.g;
  const p = palette(v);
  const lac = s.kind === 'lac';
  const t = v.still ? 2.3 : v.time;
  const small = r.w < 520;
  const u = Math.max(0.75, Math.min(1.25, Math.min(r.w / 500, r.h / 270)));

  /* ---------- Zelle ---------- */
  const outH = lac ? Math.max(34, r.h * 0.17) : 6;
  const my = r.y + outH;
  const cell: Rect = { x: r.x + 2, y: my, w: r.w - 4, h: r.y + r.h - my - 3 };
  g.save();
  roundRect(g, cell.x, cell.y, cell.w, cell.h, Math.min(46, cell.h * 0.3));
  g.fillStyle = p.cytoplasm;
  g.fill();
  g.strokeStyle = withAlpha(p.wall, 0.9);
  g.lineWidth = 9;
  g.stroke();
  g.strokeStyle = p.membrane;
  g.lineWidth = 2.5;
  roundRect(g, cell.x + 6, cell.y + 6, cell.w - 12, cell.h - 12, Math.min(40, cell.h * 0.27));
  g.stroke();
  // Lipidköpfe entlang der oberen Membran
  g.fillStyle = withAlpha(p.membrane, 0.8);
  for (let x = cell.x + 50; x < cell.x + cell.w - 46; x += 9) {
    g.beginPath();
    g.arc(x, cell.y + 3, 2.6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  const bh = Math.max(24, Math.min(34, r.h * 0.11));
  // bei einer Mutation bleibt unter der DNA Platz für die Marke
  const dy = r.y + r.h - bh - Math.max(16, r.h * 0.07) - (s.mut === 'keine' ? 0 : 14);
  const pad = Math.max(16, r.w * 0.04);
  const segs = segments(s.kind, r.x + pad, r.w - 2 * pad);
  const seg = (id: SegId): Seg => segs.find((q) => q.id === id)!;
  const O = seg('operator');
  const P = seg('promotor');
  const reg = seg(lac ? 'lacI' : 'trpR');
  const last = segs[segs.length - 1]!;
  // mindestens 20 px: beim Aufbau der Seite kann die Bühne kurz sehr niedrig sein
  const cytoH = Math.max(20, dy - my);
  const rw = Math.min(O.w * 1.12, 92 * u, cytoH * 0.62);
  const pw = Math.min(P.w * (small ? 0.6 : 0.68), 74 * u, cytoH * 0.55);
  const defect: SegId | null = s.mut === 'o' ? 'operator' : s.mut === 'p' ? 'promotor' : s.mut === 'i' || s.mut === 'is' ? 'lacI' : s.mut === 'z' ? 'lacZ' : null;

  // Außenraum: Zucker in der Nährlösung
  if (lac) {
    const drift = (i: number) => (v.still ? 0 : Math.sin(t * 0.8 + i * 1.9) * 4);
    const ry = r.y + outH * 0.5;
    const sugar = Math.min(8, outH * 0.16);
    if (s.lac) for (let i = 0; i < 4; i++) disaccharide(v, r.x + r.w * (0.34 + i * 0.13) + drift(i), ry + drift(i + 2), sugar, false, i * 0.7);
    if (s.glu) for (let i = 0; i < 4; i++) ring(v, r.x + r.w * (0.4 + i * 0.15) + drift(i + 4), ry - 3 + drift(i + 1) + (s.lac ? 6 : 0), sugar, p.glucose, i);
  }
  if (lac) label(v, v.tr('outside'), r.x + 8, r.y + 10, { size: 12, color: v.th.muted });
  // auf schmalen Flächen ohne diese Schrift: dort schwimmen Moleküle bis an die Membran
  if (!small && cytoH >= 150) label(v, v.tr('inside'), r.x + 40, my + 21, { size: 12, color: v.th.muted });

  drawDna(v, segs, dy, { height: bh, notches: rw, defect });
  // Defekt sichtbar markieren
  if (defect) {
    const d = seg(defect);
    burst(v, d.x + d.w / 2, dy + bh + 11, Math.min(10, r.h * 0.035));
    label(v, v.tr('defect'), d.x + d.w / 2 + 14, dy + bh + 11.5, { size: 11.5, weight: 700, color: v.th.series[1] });
  }

  if (s.veiled) {
    g.lineWidth = 1.5;
    veil(v, { x: r.x + pad, y: my + 28, w: r.w - 2 * pad, h: cytoH - 36 }, s.veiled);
    return;
  }

  /* ---------- Permease (in der Membran) ---------- */
  const others = s.mut === 'p' ? false : s.level > 0;
  const perms = s.level === 2 && others ? [small ? 0.34 : 0.2, 0.6, 0.88] : [0.88];
  if (lac) {
    for (const fx of perms) permease(v, r.x + r.w * fx, my + 3, Math.min(30 * u, outH * 0.7), others ? 1 : 0.45);
    // Lactose wandert durch die Permeasen in die Zelle
    if (s.lac)
      perms.forEach((fx, i) => {
        const k = v.still ? 0.62 : wrap01(t * (others ? 0.35 : 0.12) + i * 0.33);
        g.save();
        g.globalAlpha *= k > 0.85 ? (1 - k) / 0.15 : 1;
        disaccharide(v, r.x + r.w * fx, r.y + outH * 0.55 + k * (outH * 0.45 + cytoH * 0.14), 5.5 * u, false, Math.PI / 2);
        g.restore();
      });
  }

  g.save();
  roundRect(g, cell.x + 8, cell.y + 8, cell.w - 16, cell.h - 16, Math.min(38, cell.h * 0.26));
  g.clip();

  /* ---------- cAMP und CAP ---------- */
  const capW = Math.min(40 * u, P.w * 0.4);
  // CAP bindet links neben dem Promotor
  const xCap = P.x + capW * 0.34;
  if (lac) {
    const n = s.camp ? 7 : 1;
    for (let i = 0; i < n; i++) {
      const fx = 0.05 + ((i * 0.137) % 0.3);
      const fy = 0.32 + ((i * 0.29) % 0.32);
      cyclicAmp(v, r.x + r.w * fx + (v.still ? 0 : Math.sin(t + i * 2) * 5), my + cytoH * fy + (v.still ? 0 : Math.cos(t * 1.3 + i) * 4), 5.5 * u);
    }
    if (!s.camp) cap(v, r.x + r.w * 0.12 + (v.still ? 0 : Math.sin(t * 0.7) * 5), my + cytoH * 0.3, capW, false);
  }

  /* ---------- Polymerase und mRNA ---------- */
  const xStart = O.x - rw * 0.5 - pw * 0.48;
  const xBlocked = Math.min(O.x + O.w / 2 - rw * 0.5 - pw * 0.52, xStart + 4);
  const xEnd = last.x + last.w - pw * 0.4;
  const rib = 9 * u;
  const rise = cytoH * 0.4;
  const nascent = (px: number, prog: number, alpha: number): void => {
    const from = { x: px - pw * 0.1, y: dy - pw * 0.66 };
    const len = Math.min(1, prog * 1.6);
    const to = { x: from.x - len * r.w * 0.09, y: from.y - len * rise * 0.62 };
    if (len < 0.08) return;
    const at = mrnaStrand(v, from, to, 3.4 * u, alpha);
    for (const q of len > 0.55 ? [0.55, 0.96] : [0.9]) {
      const c = at(q);
      ribosome(v, c.x, c.y, rib);
    }
  };
  if (s.mut === 'p') {
    // Polymerase findet den Promotor nicht und prallt ab
    const hop = v.still ? 0.6 : Math.abs(Math.sin(t * 1.6));
    polymerase(v, P.x + P.w * 0.55, dy - cytoH * 0.12 - hop * cytoH * 0.14, pw);
  } else if (s.level === 0) {
    // blockiert: stößt gegen den Repressor
    const bump = v.still ? 0 : Math.max(0, Math.sin(t * 2.4)) * 5;
    // rechts neben CAP, damit beide zu sehen sind; der Repressor liegt davor
    const beside = lac ? P.x + capW * 0.84 + pw * 0.54 : 0;
    polymerase(v, Math.max(xBlocked - 5 + bump, beside), dy + 4, pw);
  } else {
    const period = s.level === 2 ? 7 : 12;
    const list = s.level === 2 ? [0, 0.5] : [0];
    for (const off of list) {
      const raw = v.still ? (off ? 0.2 : 0.62) : wrap01(t / period + off);
      // bei wenig: lange Wartezeit am Promotor
      const k = s.level === 2 ? raw : Math.max(0, (raw - 0.45) / 0.55);
      const x = xStart + (xEnd - xStart) * k;
      const fade = raw > 0.92 ? (1 - raw) / 0.08 : raw < 0.04 ? raw / 0.04 : 1;
      nascent(x, k, fade);
      polymerase(v, x, dy + 4, pw, fade);
    }
  }

  if (lac && s.camp) cap(v, xCap, dy + 3, capW, true);

  /* ---------- Repressor ---------- */
  const home = { x: O.x + O.w / 2, y: dy + 5 };
  const away = {
    x: reg.x + reg.w * 0.75 + (v.still ? 0 : Math.sin(t * 0.9) * 6),
    y: dy - cytoH * (lac ? 0.16 : 0.45) + (v.still ? 0 : Math.cos(t * 1.1) * 4),
  };
  const k = s.dock;
  const active = s.kind === 'lac' ? 1 - (s.mut === 'is' ? 0 : s.ligand) : s.ligand;
  repressor(v, away.x + (home.x - away.x) * k, away.y + (home.y - away.y) * k - Math.sin(k * Math.PI) * cytoH * 0.12, {
    w: rw,
    kind: s.kind,
    active: s.mut === 'i' ? 0.4 : active,
    ligand: s.mut === 'is' || s.mut === 'i' ? 0 : s.ligand,
    plugged: s.mut === 'is',
    broken: s.mut === 'i',
  });
  // lacIˢ: Allolactose ist da, passt aber nicht in die Tasche
  if (s.mut === 'is' && s.lac) {
    const wob = v.still ? 0 : Math.sin(t * 2) * 5;
    disaccharide(v, home.x - rw * 0.34 + wob, dy - repressorHeight(rw) - 14, 6 * u, true, 0.4);
    disaccharide(v, home.x + rw * 0.4, dy - repressorHeight(rw) - 26 + wob, 6 * u, true, -0.5);
  }

  /* ---------- fertige mRNA und Enzyme ---------- */
  const jig = (i: number) => ({ x: v.still ? 0 : Math.sin(t * 0.8 + i * 2.1) * 5, y: v.still ? 0 : Math.cos(t * 1.05 + i) * 4 });
  const er = 17 * u;
  const spot = (fx: number, fy: number, i: number) => ({ x: r.x + r.w * fx + jig(i).x, y: my + cytoH * fy + jig(i).y });
  // in flachen Darstellungen fehlt dafür der Platz
  if (s.level === 2 && cytoH >= 150) {
    const a = spot(0.3, small ? 0.2 : 0.22, 9);
    const at = mrnaStrand(v, a, { x: a.x + r.w * 0.2, y: a.y - 4 }, 3.4 * u);
    for (const q of [0.3, 0.75]) {
      const c = at(q);
      ribosome(v, c.x, c.y, rib);
    }
  }
  if (lac) {
    const bg = s.level === 2 ? [[0.62, 0.24], [0.74, 0.44], [0.55, 0.43]] : [[0.64, 0.3]];
    const bgAlpha = s.mut === 'p' ? 0.4 : s.level > 0 ? 1 : 0.4;
    bg.forEach(([fx, fy], i) => {
      const q = spot(fx!, fy!, i);
      enzyme(v, q.x, q.y, er, 'bgal', { broken: s.mut === 'z', alpha: bgAlpha });
    });
    if (others) {
      const tr = s.level === 2 ? [[0.86, 0.28], [0.92, 0.58]] : [[0.84, 0.36]];
      tr.forEach(([fx, fy], i) => {
        const q = spot(fx!, fy!, i + 5);
        enzyme(v, q.x, q.y, er * 0.8, 'trans');
      });
    }
    // β-Galactosidase spaltet Lactose in Glucose und Galactose
    if (s.lac && s.level > 0 && s.mut !== 'z') {
      const q = spot(0.62, 0.24, 0);
      const k2 = v.still ? 0.6 : wrap01(t * 0.28);
      g.save();
      g.globalAlpha *= Math.min(1, (1 - k2) * 3);
      ring(v, q.x + er + 4 + k2 * 20, q.y + 8 + k2 * 12, 5.5 * u, p.glucose);
      ring(v, q.x - er - 4 - k2 * 20, q.y + 8 + k2 * 12, 5.5 * u, p.galactose);
      g.restore();
    }
    // freie Allolactose, wenn Lactose in der Zelle ist
    if (s.lac && s.mut !== 'z') {
      const q = spot(0.3, 0.46, 3);
      disaccharide(v, q.x, q.y, 5.5 * u, true, 0.3);
    }
  } else {
    const n = s.level === 2 ? [[0.62, 0.22], [0.76, 0.44], [0.9, 0.26]] : [[0.76, 0.3]];
    n.forEach(([fx, fy], i) => {
      const q = spot(fx!, fy!, i);
      enzyme(v, q.x, q.y, er, 'trp', { alpha: s.level > 0 ? 1 : 0.45 });
      if (s.level === 2 && !s.trp) {
        const k2 = v.still ? 0.5 : wrap01(t * 0.25 + i * 0.3);
        g.save();
        g.globalAlpha *= 1 - k2;
        tryptophan(v, q.x + er + k2 * 18, q.y - 6 - k2 * 16, 6 * u);
        g.restore();
      }
    });
    if (s.trp) {
      for (let i = 0; i < 8; i++) {
        const q = spot(0.1 + ((i * 0.227) % 0.82), 0.14 + ((i * 0.31) % 0.4), i + 2);
        tryptophan(v, q.x, q.y, 6 * u);
      }
    }
  }
  g.restore();
}

/** Szene mit Legende darunter in einer Karte */
export function sceneWithLegend(v: PanelView, r: Rect, s: SceneState): void {
  const items = sceneLegend(v, s);
  // auf schmalen Flächen zwei enge Spalten, damit die Szene groß bleibt
  if (r.w < 520) {
    const rows = Math.ceil(items.length / 2);
    const lh = rows * 17 + 6;
    drawScene(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - lh - 10 }, s);
    items.forEach((it, i) => {
      const x = r.x + 8 + Math.floor(i / rows) * ((r.w - 12) / 2);
      const y = r.y + r.h - lh + 10 + (i % rows) * 17;
      it.icon(x + 9, y);
      label(v, it.text, x + 22, y, { size: fit(v, it.text, 12, (r.w - 12) / 2 - 26) });
    });
    return;
  }
  const lh = legend(v, items, r.x + 12, 0, r.w - 20, false);
  drawScene(v, { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - lh - 16 }, s);
  legend(v, items, r.x + 12, r.y + r.h - lh - 4, r.w - 20);
}
