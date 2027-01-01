/** Ansicht „Erregungsleitung“: Axon mit oder ohne Myelin, dazu ein Wettlauf über einen Meter. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fluidCard, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { at, HH, single, speed, travel } from './model';
import { tag } from './scene-ruhe';
import { drawIon, slider, wrap1 } from './shapes';

export interface ConductionState {
  myelin: boolean;
  d: number;
  /** Lauf der Erregung im Bild, 0…1 */
  front: number;
  /** Wettlauf: Zeit in ms oder null (steht) */
  race: number | null;
  set: (key: 'd', x: number) => void;
}

/** Zahl der Schnürringe im Bild */
export const NODES = 7;

/** Spannung am Ort x, wenn die Spitze gerade bei `front` ist (räumliches Bild des Aktionspotenzials) */
function space(x: number, front: number, myelin: boolean): number {
  const w = myelin ? 0.62 : 0.4;
  // hinter der Front ist die Erregung älter
  const t = 1.92 + ((front - x) / w) * 3.2;
  if (t < 0 || t > 9) return HH.rest;
  return at(single(30), t).V;
}

/** Kalmar als Beispiel für ein sehr dickes Axon ohne Myelin; Foto oder Umriss */
function squidNote(v: PanelView, r: Rect): void {
  const g = v.g;
  const img = v.image('squid');
  // Ausschnitt des Tieres im Foto: 471 × 161 von 512 × 384
  const w = Math.min(r.h * (471 / 161), r.w * 0.4);
  const h = w * (161 / 471);
  const x = r.x + r.w - w;
  const y = r.y + (r.h - h) / 2;
  g.save();
  if (img && img.width > 0) {
    const k = img.width / 512;
    g.drawImage(img, 21 * k, 112 * k, 471 * k, 161 * k, x, y, w, h);
  } else {
    const cy = y + h / 2;
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x + w * 0.6, cy, w * 0.27, h * 0.24, 0, 0, Math.PI * 2);
    g.moveTo(x + w * 0.78, cy - h * 0.2);
    g.lineTo(x + w, cy);
    g.lineTo(x + w * 0.78, cy + h * 0.2);
    for (const d of [-0.36, -0.12, 0.12, 0.36]) {
      g.moveTo(x + w * 0.33, cy + d * h * 0.4);
      g.quadraticCurveTo(x + w * 0.18, cy + d * h * 0.5, x, cy + d * h);
    }
    g.stroke();
  }
  g.restore();
  const text = v.lang === 'de' ? 'Riesenaxon des Kalmars: ohne Myelin, aber etwa 0,5 mm dick und deshalb schnell.' : 'Squid giant axon: no myelin, but about 0.5 mm thick and therefore fast.';
  const tw = r.w - w - 8;
  paragraph(v, text, r.x, r.y + 2, tw, { size: 11.5, color: v.th.muted, maxH: r.h, lineHeight: 14 });
}

export function drawConduction(v: PanelView, r: Rect, s: ConductionState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const h1 = Math.round((H - gap) * (f.narrow ? 0.42 : 0.52));
  const pic: Rect = { x: pad, y: pad, w: full, h: h1 };
  const w2 = f.narrow ? full : Math.round((full - gap) * 0.58);
  const h2 = f.narrow ? Math.round((H - h1 - 2 * gap) * 0.54) : H - h1 - gap;
  const race: Rect = { x: pad, y: pad + h1 + gap, w: w2, h: h2 };
  const text: Rect = f.narrow ? { x: pad, y: race.y + h2 + gap, w: full, h: r.h - pad - race.y - h2 - gap } : { x: pad + w2 + gap, y: race.y, w: full - gap - w2, h: h2 };

  fluidCard(v, pic, () => {
    const x0 = pic.x + 14;
    const x1 = pic.x + pic.w - 14;
    const X = (q: number) => x0 + q * (x1 - x0);
    const ay = pic.y + pic.h * 0.7;
    const ah = Math.min(30, pic.h * 0.13);
    // Spannung entlang des Axons
    const cy = pic.y + pic.h * 0.3;
    const k = (pic.h * 0.36) / 110;
    const Y = (V: number) => cy - (V + 20) * k;
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(x0, Y(HH.rest));
    g.lineTo(x1, Y(HH.rest));
    g.stroke();
    g.setLineDash([]);
    const node = (i: number) => (i + 0.5) / NODES;
    const val = (q: number): number => {
      if (!s.myelin) return space(q, s.front, false);
      // an den Ringen aufgebaut, dazwischen nur weitergeleitet
      const i = Math.min(NODES - 1, Math.max(0, Math.floor(q * NODES - 0.5)));
      const j = Math.min(NODES - 1, i + 1);
      const jump = Math.round(s.front * NODES - 0.5);
      const fr = (jump + 0.5) / NODES + ((s.front * NODES - 0.5 - jump) * 0.35) / NODES;
      const a = space(node(i), fr, true);
      const b = space(node(j), fr, true);
      const u = Math.max(0, Math.min(1, (q - node(i)) * NODES));
      return a + (b - a) * u;
    };
    g.beginPath();
    for (let i = 0; i <= 240; i++) g.lineTo(X(i / 240), Y(val(i / 240)));
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.stroke();
    tag(v, v.tr('alongV'), pic.x + 12, pic.y + 15);
    label(v, `${v.fmt.num(HH.rest, 0)} mV`, x0, Y(HH.rest) - 10, { size: 12, color: v.th.muted, halo: true });

    // Axon: Farbe zeigt die Spannung innen
    const n = 120;
    roundRect(g, x0, ay - ah / 2 - 3, x1 - x0, ah + 6, 6);
    g.fillStyle = v.th.series[3]!;
    g.fill();
    const col = (V: number) => mixColor(v.th.dark ? '#33405a' : '#e7ecf6', v.th.series[1]!, Math.max(0, Math.min(1, (V + 70) / 90)));
    for (let i = 0; i < n; i++) {
      g.fillStyle = col(val((i + 0.5) / n));
      g.fillRect(X(i / n), ay - ah / 2, (x1 - x0) / n + 0.6, ah);
    }
    if (s.myelin) {
      const c = v.th.dark ? '#c9b98c' : '#f3dfa8';
      for (let i = 0; i <= NODES; i++) {
        const a = i === 0 ? 0 : node(i - 1) + 0.011;
        const b = i === NODES ? 1 : node(i) - 0.011;
        const bx = X(a);
        const bw = X(b) - X(a);
        for (const side of [-1, 1])
          for (let q = 0; q < 3; q++) {
            const hh = ah * 0.24;
            const y = side < 0 ? ay - ah / 2 - 3 - (q + 1) * hh : ay + ah / 2 + 3 + q * hh;
            roundRect(g, bx + q * 2, y, bw - q * 4, hh - 0.6, 3);
            g.fillStyle = mixColor(c, '#8a6a2a', 0.06 + q * 0.1);
            g.fill();
          }
      }
    }
    // Na⁺ strömt dort ein, wo die Membran gerade umpolt
    const spot = s.myelin ? node(Math.max(0, Math.min(NODES - 1, Math.round(s.front * NODES - 0.5)))) : s.front;
    if (spot > 0 && spot < 1) {
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const q = wrap1(v.time * 0.9 + i / 3);
          drawIon(v, X(spot) + (i - 1) * (s.myelin ? 4 : 13), ay + side * (ah / 2 + 26 - q * 26), 4.6, 'na', Math.sin(Math.PI * q));
        }
      // Ausgleichsstrom nach vorn
      const ax = X(Math.min(0.98, spot + 0.03));
      const bx = X(Math.min(0.99, spot + (s.myelin ? 0.8 / NODES : 0.075)));
      if (bx > ax + 10) {
        g.strokeStyle = v.th.text;
        g.fillStyle = v.th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(bx - 6, ay);
        g.stroke();
        g.beginPath();
        g.moveTo(bx, ay);
        g.lineTo(bx - 8, ay - 5);
        g.lineTo(bx - 8, ay + 5);
        g.closePath();
        g.fill();
      }
    }
    // refraktärer Bereich hinter der Erregung
    const back = Math.max(0, spot - (s.myelin ? 0.3 : 0.2));
    const front = Math.max(0, spot - 0.05);
    if (front - back > 0.06) {
      const y = pic.y + pic.h - 24;
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X(back), y);
      g.lineTo(X(front), y);
      g.stroke();
      const t = v.tr('refrLabel');
      if (!s.myelin || v.hide || X(back) < x1 - 190) label(v, t, Math.max(x0, X(back)), y + 12, { size: 12, color: v.th.series[4], halo: true });
    }
    if (s.myelin && !v.hide) label(v, v.tr('nodeLabel'), x1, pic.y + pic.h - 12, { size: 12, align: 'right', color: v.th.muted, halo: true });
  });

  /* Wettlauf */
  const vm = speed(s.d, true);
  const vo = speed(s.d, false);
  card(v, race, v.th.series[2]!);
  const y0 = cardTitle(v, race, v.tr('raceTitle'), v.th.series[2]!, v.tr('raceShort'));
  const x = race.x + inner;
  const w = race.w - 2 * inner;
  slider(v, { x, y: y0 - 2, w, h: 40 }, { id: 'sl_d', text: v.tr('slD'), value: `${v.fmt.num(s.d, 0)} µm`, min: 1, max: 20, x: s.d, color: v.th.series[2]!, set: (q) => s.set('d', q) });
  const lanes = [
    { t: v.tr('withM'), v: vm, c: v.th.series[2]! },
    { t: v.tr('withoutM'), v: vo, c: v.th.series[3]! },
  ];
  const ly = y0 + 46;
  const lh = (race.y + race.h - ly - 6) / 2;
  lanes.forEach((l, i) => {
    const y = ly + i * lh;
    const time = travel(1, l.v);
    const p = s.race === null ? 0 : Math.min(1, s.race / time);
    const val = v.hide ? '?' : `${v.fmt.num(l.v, 1)} m/s · ${v.fmt.num(time, time < 100 ? 1 : 0)} ms`;
    label(v, l.t, x, y + 9, { size: 13 });
    label(v, val, x + w, y + 9, { size: 13, weight: 700, align: 'right' });
    const by = y + 26;
    roundRect(g, x, by - 4, w, 8, 4);
    g.fillStyle = withAlpha(v.th.text, 0.12);
    g.fill();
    roundRect(g, x, by - 4, Math.max(8, w * p), 8, 4);
    g.fillStyle = withAlpha(l.c, 0.9);
    g.fill();
    g.beginPath();
    g.arc(x + 7 + (w - 14) * p, by, 7, 0, Math.PI * 2);
    g.fillStyle = l.c;
    g.fill();
  });
  if (s.race !== null && !v.hide) {
    const t = `${v.fmt.num(Math.min(s.race, travel(1, vo)), 0)} ms`;
    label(v, t, race.x + race.w - inner, race.y + 21, { size: 15, weight: 750, align: 'right' });
  }
  const c = s.myelin ? v.th.series[2]! : v.th.series[3]!;
  card(v, text, c);
  clipTo(v, text, () => {
    const y = cardTitle(v, text, v.tr(s.myelin ? 'saltTitle' : 'contTitle'), c, v.tr(s.myelin ? 'saltShort' : 'contShort'));
    const used = paragraph(v, v.tr(v.hide ? 'leitAsk' : s.myelin ? 'saltText' : 'contText'), text.x + inner, y, text.w - 2 * inner, { size: 13.5, maxH: text.y + text.h - y - 6 });
    // bleibt darunter Platz: der Kalmar als Beispiel
    const free = text.y + text.h - y - used - 12;
    if (free >= 40 && !v.hide) {
      const h = Math.min(60, free);
      squidNote(v, { x: text.x + inner, y: text.y + text.h - h - 6, w: text.w - 2 * inner, h });
    }
  });
}
