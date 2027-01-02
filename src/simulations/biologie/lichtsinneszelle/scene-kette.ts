/** Ansicht „Signalkette“: Karten ordnen (Schritt 0), dann Schritt für Schritt ansehen und ein Glied ausfallen lassen. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, drawStraightMembrane, fit, frame, label, loc, measure, paragraph, split, T, veil, wrap, type PanelView } from '../../../sim-core/bio';
import { ball, cross, drawCgmp, drawGate, drawPde, drawRhodopsin, drawTransducin, palette, ray, TAU } from './draw';
import { CHAIN, effect, order, OUTS, rightPlaces, runs, type Link, type Out } from './model';
import { LINK, OUT, OUT_TEXT } from './names';

/** Ziehen einer Karte; Stand je Simulation */
export interface Drag {
  from: number | null;
  x: number;
  y: number;
  x0: number;
  y0: number;
  /** angetippte Karte (Platz) zum Tauschen */
  picked: number | null;
}
export const newDrag = (): Drag => ({ from: null, x: 0, y: 0, x0: 0, y0: 0, picked: null });

export interface ChainState {
  step: number;
  out: Out;
  ord: string;
  guess: string;
}
export interface ChainHandlers {
  move: (from: number, to: number) => void;
  swap: (a: number, b: number) => void;
}

/** Bild eines Glieds in ein Quadrat der Größe `s` um (x, y) */
export function linkIcon(v: PanelView, id: Link, x: number, y: number, s: number): void {
  const p = palette(v);
  if (id === 'rho') drawRhodopsin(v, x, y, s * 0.82);
  else if (id === 'meta') {
    drawRhodopsin(v, x, y + s * 0.04, s * 0.74, true);
    ray(v, x - s * 0.5, y - s * 0.52, x - s * 0.1, y - s * 0.16);
  } else if (id === 'trans') drawTransducin(v, x, y, s * 0.38);
  else if (id === 'pde') drawPde(v, x, y, s * 0.38, true);
  else if (id === 'cgmp') {
    drawCgmp(v, x - s * 0.22, y - s * 0.18, s * 0.18);
    drawCgmp(v, x + s * 0.22, y + s * 0.02, s * 0.18, true);
    drawCgmp(v, x - s * 0.1, y + s * 0.28, s * 0.14, true);
  } else {
    drawStraightMembrane(v.g, v.th, x - s * 0.5, y, x + s * 0.5, y, { thickness: s * 0.24, gaps: [{ at: s * 0.5, width: s * 0.34 }] });
    drawGate(v, x, y, s * 0.34, s * 0.46, 0);
  }
  void p;
}

function checkMark(v: PanelView, x: number, y: number): void {
  const g = v.g;
  ball(v, x, y, 9, v.th.series[2]!);
  g.save();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - 4, y);
  g.lineTo(x - 1, y + 3.5);
  g.lineTo(x + 4.5, y - 3.5);
  g.stroke();
  g.restore();
}

/** Kartenfeld mit den sechs Gliedern zum Ordnen */
function drawPuzzle(v: PanelView, r: Rect, s: ChainState, drag: Drag, h: ChainHandlers): void {
  const g = v.g;
  const f = frame(r);
  const p = palette(v);
  const area: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  card(v, area, p.rho);
  cardTitle(v, area, T(v, 'Ordne die Signalkette: zuerst Licht, zuletzt die Kanäle', 'Order the signal chain: light first, channels last'), p.rho, T(v, 'Ordne die Signalkette', 'Order the signal chain'));
  const ord = order(s.ord);
  const done = !v.hide && rightPlaces(s.ord) === 6;
  const barH = 40;
  const top = area.y + 44;
  const bottom = area.y + area.h - barH - 14;
  const gap = f.narrow ? 6 : 10;
  const slot = (i: number): Rect =>
    f.narrow
      ? { x: area.x + 8, y: top + i * ((bottom - top + gap) / 6), w: area.w - 16, h: (bottom - top + gap) / 6 - gap }
      : { x: area.x + 10 + i * ((area.w - 20 + gap) / 6), y: top, w: (area.w - 20 + gap) / 6 - gap, h: bottom - top };
  const nearest = (x: number, y: number): number => {
    let best = 0;
    let d = Infinity;
    for (let i = 0; i < 6; i++) {
      const q = slot(i);
      const k = Math.hypot(x - q.x - q.w / 2, y - q.y - q.h / 2);
      if (k < d) {
        d = k;
        best = i;
      }
    }
    return best;
  };
  const dragging = drag.from !== null && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 8;

  const drawCardAt = (i: number, q: Rect, lifted: boolean) => {
    const link = CHAIN[ord[i]!]!;
    const info = LINK[link];
    const ok = !v.hide && ord[i] === i;
    const picked = drag.picked === i;
    g.save();
    g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(16,24,40,0.16)';
    g.shadowBlur = lifted ? 18 : 7;
    g.shadowOffsetY = lifted ? 7 : 2;
    roundRect(g, q.x, q.y, q.w, q.h, 11);
    g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
    g.fill();
    g.restore();
    roundRect(g, q.x, q.y, q.w, q.h, 11);
    g.fillStyle = withAlpha(ok ? v.th.series[2]! : p.rho, ok ? 0.1 : 0.05);
    g.fill();
    g.lineWidth = picked ? 3 : 1.3;
    g.strokeStyle = picked ? v.th.series[3]! : ok ? v.th.series[2]! : withAlpha(v.th.text, 0.18);
    g.stroke();
    if (f.narrow) {
      const icon = Math.min(54, q.h - 14);
      label(v, String(i + 1), q.x + 16, q.y + q.h / 2, { size: 17, weight: 750, align: 'center', color: v.th.muted });
      linkIcon(v, link, q.x + 30 + icon / 2, q.y + q.h / 2, icon);
      const tx = q.x + 38 + icon;
      const tw = q.w - (tx - q.x) - 44;
      const name = wrap(v, loc(v, info.name), tw, 14, 700);
      const sub = wrap(v, loc(v, info.short), tw, 11.5);
      const total = name.length * 17 + sub.length * 14;
      let y = q.y + (q.h - total) / 2;
      for (const l of name) label(v, l, tx, y + 8.5, { size: 14, weight: 700 }), (y += 17);
      if (total <= q.h - 4) for (const l of sub) label(v, l, tx, y + 7, { size: 11.5, color: v.th.muted }), (y += 14);
      if (ok) checkMark(v, q.x + 30 + icon, q.y + 11);
    } else {
      label(v, String(i + 1), q.x + q.w / 2, q.y + 16, { size: 16, weight: 750, align: 'center', color: v.th.muted });
      const icon = Math.min(q.w - 18, q.h * 0.34);
      linkIcon(v, link, q.x + q.w / 2, q.y + 32 + icon / 2 + 6, icon);
      let y = q.y + 32 + icon + 22;
      // lange Fachwörter an der Wortfuge trennen
      const full = loc(v, info.name);
      const word = full.split(' ').sort((a, b) => b.length - a.length)[0]!;
      const cut = link === 'pde' && measure(v, word, 13, 700) > q.w - 10;
      const size = cut ? 13 : fit(v, word, 14, q.w - 10, 700);
      for (const l of cut ? [v.lang === 'de' ? 'Phospho-' : 'phospho-', 'diesterase'] : wrap(v, full, q.w - 10, size, 700)) label(v, l, q.x + q.w / 2, y, { size, weight: 700, align: 'center' }), (y += 18);
      y += 4;
      for (const l of wrap(v, loc(v, info.short), q.w - 12, 12)) {
        if (y > q.y + q.h - 52) break;
        label(v, l, q.x + q.w / 2, y, { size: 12, align: 'center', color: v.th.muted });
        y += 15;
      }
      if (ok) checkMark(v, q.x + q.w - 12, q.y + 14);
    }
  };

  // ziehen oder antippen (Tauschen)
  const grabCard = (i: number, q: Rect) =>
    v.grab(
      `karte-${i}`,
      q,
      (x, y) => {
        if (drag.from === null) {
          drag.from = i;
          drag.x0 = x;
          drag.y0 = y;
        }
        drag.x = x;
        drag.y = y;
      },
      () => {
        const from = drag.from;
        drag.from = null;
        if (from === null) return;
        if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 8) {
          drag.picked = null;
          const to = nearest(drag.x, drag.y);
          if (to !== from) h.move(from, to);
        } else if (drag.picked === null) drag.picked = from;
        else {
          const a = drag.picked;
          drag.picked = null;
          if (a !== from) h.swap(a, from);
        }
      },
    );

  for (let i = 0; i < 6; i++) {
    const q = slot(i);
    if (dragging && drag.from === i) {
      roundRect(g, q.x, q.y, q.w, q.h, 11);
      g.setLineDash([5, 5]);
      g.strokeStyle = withAlpha(v.th.muted, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      g.setLineDash([]);
      // die Ziehfläche muss bleiben, sonst kommt das Loslassen nicht an
      grabCard(i, q);
      continue;
    }
    drawCardAt(i, q, false);
    grabCard(i, q);
    // Pfeilknöpfe (auch für die Tastatur)
    const name = loc(v, LINK[CHAIN[ord[i]!]!].name);
    const buttons: readonly { dir: -1 | 1; q: Rect; text: string }[] = f.narrow
      ? [
          { dir: -1, q: { x: q.x + q.w - 38, y: q.y + q.h / 2 - 31, w: 32, h: 29 }, text: '▲' },
          { dir: 1, q: { x: q.x + q.w - 38, y: q.y + q.h / 2 + 2, w: 32, h: 29 }, text: '▼' },
        ]
      : [
          { dir: -1, q: { x: q.x + 8, y: q.y + q.h - 38, w: (q.w - 22) / 2, h: 30 }, text: '◀' },
          { dir: 1, q: { x: q.x + 14 + (q.w - 22) / 2, y: q.y + q.h - 38, w: (q.w - 22) / 2, h: 30 }, text: '▶' },
        ];
    for (const b of buttons) {
      if (i + b.dir < 0 || i + b.dir > 5) continue;
      chip(v, b.q, b.text, false, p.rho, 12);
      v.hit(`schieb-${i}-${b.dir}`, b.q, T(v, `${name} ${b.dir < 0 ? 'nach vorn' : 'nach hinten'}`, `move ${name} ${b.dir < 0 ? 'earlier' : 'later'}`));
    }
  }
  if (dragging) {
    const q = slot(drag.from!);
    drawCardAt(drag.from!, { x: drag.x - q.w / 2, y: drag.y - q.h / 2, w: q.w, h: q.h }, true);
  }
  const bar: Rect = { x: area.x + 10, y: area.y + area.h - barH - 6, w: area.w - 20, h: barH - 2 };
  const bw = f.narrow ? 150 : 230;
  const btn: Rect = { x: bar.x + bar.w - bw, y: bar.y + 3, w: bw, h: 32 };
  const msg = v.hide ? T(v, 'Lege alle sechs in die Folge.', 'Put all six in order.') : done ? T(v, 'Alle sechs stimmen!', 'All six are correct!') : T(v, `${rightPlaces(s.ord)} von 6 am richtigen Platz`, `${rightPlaces(s.ord)} of 6 in the right place`);
  label(v, msg, bar.x + 2, bar.y + 19, { size: fit(v, msg, 14, bar.w - bw - 12, 650), weight: 650, color: done ? v.th.series[2] : v.th.text });
  const go = T(v, f.narrow ? 'Im Bild ansehen' : 'Schritt für Schritt ansehen', f.narrow ? 'See it happen' : 'Watch step by step');
  chip(v, btn, go, done, v.th.series[3]!, 13.5);
  v.hit('schritt-1', btn, go);
}

/** Moleküle in der Zelle: Scheibchenmembran oben, Zellmembran mit Kanälen unten */
function drawMachine(v: PanelView, box: Rect, s: ChainState): void {
  const g = v.g;
  const p = palette(v);
  const k = s.step;
  const on = (n: number) => k >= n && runs(n, s.out);
  const narrow = box.w < 420;
  const sz = Math.min(box.w / 6.2, box.h / 5.4, 66);
  const disc = box.y + box.h * 0.25;
  // darunter bleibt Platz für die Beschriftung der Kanäle
  const plasma = box.y + box.h - Math.max(18, sz * 0.4) * 1.15 - 22;
  const xRho = box.x + box.w * 0.17;
  const xTr0 = box.x + box.w * 0.4;
  const xPde = box.x + box.w * 0.72;
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.clip();
  // oben Innenraum des Scheibchens, Mitte Zellplasma, unten außen
  g.fillStyle = withAlpha(p.rho, v.th.dark ? 0.2 : 0.12);
  g.fillRect(box.x, box.y, box.w, disc - box.y);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.09 : 0.055);
  g.fillRect(box.x, disc, box.w, plasma - disc);
  const th = Math.max(18, sz * 0.4);
  drawStraightMembrane(g, v.th, box.x, disc, box.x + box.w, disc, { thickness: th, gaps: [{ at: xRho - box.x, width: sz * 1.15 }] });
  const xs = [box.x + box.w * 0.4, box.x + box.w * 0.72];
  drawStraightMembrane(g, v.th, box.x, plasma, box.x + box.w, plasma, { thickness: th, gaps: xs.map((x) => ({ at: x - box.x, width: sz * 0.62 })) });
  const halo = (x: number, y: number, rad: number) => {
    const gr = g.createRadialGradient(x, y, rad * 0.3, x, y, rad);
    gr.addColorStop(0, withAlpha(v.th.series[3]!, 0.55));
    gr.addColorStop(1, withAlpha(v.th.series[3]!, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, rad, 0, TAU);
    g.fill();
  };
  const yTr = disc + th / 2 + sz * 0.42;
  const xTr = on(4) ? xPde - sz * 1.15 : xTr0;
  if (k === 1 || k === 2) halo(xRho, disc, sz);
  if (k === 3) halo(xTr, yTr, sz * 0.9);
  if (k === 4) halo(xPde, yTr, sz);
  drawRhodopsin(v, xRho, disc, sz, on(2));
  if (k >= 1) ray(v, box.x + 4, box.y + 4, xRho - sz * 0.25, disc - sz * 0.38, 1, v.still ? 0 : v.time * 8);
  drawTransducin(v, xTr, yTr, sz * 0.46, on(3));
  if (on(3) && !v.still && !on(4)) drawTransducin(v, xTr0 + ((v.time * 0.25) % 1) * (box.w * 0.2), yTr + sz * 0.75, sz * 0.26, true);
  else if (on(3)) drawTransducin(v, xTr0 - sz * 0.1, yTr + sz * 0.85, sz * 0.26, true);
  drawPde(v, xPde, yTr - sz * 0.05, sz * 0.5, on(4));
  // cGMP und GMP
  const total = 12;
  const cut = on(5) ? 9 : 0;
  if (k === 5 && on(5)) halo(box.x + box.w * 0.55, (yTr + plasma) / 2 + sz * 0.2, sz * 1.5);
  const y0 = yTr + sz * 0.9;
  const y1 = plasma - th - sz * 0.2;
  for (let i = 0; i < total; i++) {
    const x = box.x + 16 + ((i * 0.61803 + 0.2) % 1) * (box.w - 32) + (v.still ? 0 : Math.sin(v.time + i) * 2.5);
    const y = y0 + ((i * 0.41421 + 0.1) % 1) * Math.max(6, y1 - y0) + (v.still ? 0 : Math.cos(v.time * 1.2 + i) * 2);
    drawCgmp(v, x, y, Math.max(4.5, sz * 0.11), i < cut);
  }
  const closed = s.out === 'kanal' || on(6);
  for (const x of xs) {
    if (k === 6 && runs(6, s.out)) halo(x, plasma, sz * 0.8);
    drawGate(v, x, plasma, sz * 0.62, th * 1.8, closed ? 0 : 1);
    if (!closed) for (let i = 0; i < 2; i++) ball(v, x, plasma - th * 1.4 + (((v.still ? 0.3 : v.time * 0.5) + i * 0.5) % 1) * th * 2.8, 4, p.trans);
  }
  // Ausfall markieren
  if (s.out === 'rho') cross(v, xRho, disc, sz * 0.4);
  if (s.out === 'trans') cross(v, xTr, yTr, sz * 0.32);
  if (s.out === 'pde') cross(v, xPde, yTr, sz * 0.38);
  if (s.out === 'kanal') for (const x of xs) cross(v, x, plasma, sz * 0.24);
  g.restore();
  const name = (t: string, x: number, y: number) => label(v, t, x, y, { size: narrow ? 11 : 12.5, align: 'center', halo: true });
  // rechts neben dem Bündel, damit der Name weder auf dem Rhodopsin noch im Lichtstrahl liegt
  label(v, on(2) ? 'Metarhodopsin II' : 'Rhodopsin', xRho + sz * 0.64, disc - th / 2 - 10, { size: narrow ? 11 : 12.5, halo: true });
  name('Transducin', xTr, yTr + sz * 0.56);
  name(narrow ? 'PDE' : T(v, 'Phosphodiesterase', 'phosphodiesterase'), xPde, disc - th / 2 - 10);
  if (!narrow) name(T(v, 'Scheibchen innen', 'inside the disc'), box.x + box.w - 66, box.y + 12);
  name(T(v, 'Kanäle der Zellmembran', 'channels in the cell membrane'), box.x + box.w * 0.56, box.y + box.h - 9);
}

function drawSteps(v: PanelView, r: Rect, s: ChainState): void {
  const bw = (r.w - 6 * 6) / 7;
  for (let i = 0; i <= 6; i++) {
    const q = { x: r.x + i * (bw + 6), y: r.y, w: bw, h: 30 };
    const text = i === 0 ? '⇄' : String(i);
    chip(v, q, text, s.step === i, v.th.series[3]!, 14);
    v.hit(`schritt-${i}`, q, i === 0 ? T(v, 'Karten ordnen', 'order the cards') : T(v, `Schritt ${i}`, `step ${i}`));
  }
}

function drawSide(v: PanelView, r: Rect, s: ChainState): void {
  const p = palette(v);
  card(v, r, p.rho);
  const narrow = r.w > r.h;
  const link = CHAIN[s.step - 1]!;
  let y = cardTitle(v, r, T(v, `Schritt ${s.step}: ${LINK[link].name.de}`, `Step ${s.step}: ${LINK[link].name.en}`), p.rho, T(v, `Schritt ${s.step}`, `Step ${s.step}`));
  const x = r.x + 14;
  const w = r.w - 28;
  const blocked = !runs(s.step, s.out);
  const known = s.out === 'nein' || (s.guess !== '' && !v.hide);
  const text = !blocked ? loc(v, LINK[link].step) : known && s.out === 'kanal' ? T(v, 'Die Kanäle fehlen oder bleiben immer zu: Licht ändert daran nichts.', 'The channels are missing or always closed: light changes nothing.') : known ? T(v, 'Dieser Schritt läuft nicht ab.', 'This step does not happen.') : T(v, 'Läuft dieser Schritt noch? Vermute erst die Folge.', 'Does this step still happen? Predict the outcome first.');
  y += paragraph(v, text, x, y, w, { size: 13.5, maxH: narrow ? 38 : 100 }) + 6;
  label(v, T(v, 'Was fällt aus?', 'What fails?'), x, y + 8, { size: 13, weight: 700 });
  y += 20;
  const cols = narrow ? 3 : 2;
  const bw = (w - (cols - 1) * 6) / cols;
  OUTS.forEach((o, i) => {
    const q = { x: x + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * 34, w: bw, h: 29 };
    chip(v, q, o === 'pde' ? 'PDE' : loc(v, OUT[o]), s.out === o, v.th.series[1]!, 12.5);
    v.hit(`aus-${o}`, q, T(v, `Ausfall: ${OUT[o].de}`, `failure: ${OUT[o].en}`));
  });
  y += Math.ceil(OUTS.length / cols) * 34 + 6;
  if (s.out === 'nein') {
    const rest = r.y + r.h - y - 10;
    if (rest > 30) paragraph(v, T(v, 'Lass ein Glied ausfallen und sage vorher, was bei Licht passiert.', 'Let one link fail and predict what happens in light.'), x, y, w, { size: 12.5, color: v.th.muted, maxH: rest });
    return;
  }
  y += paragraph(v, `${loc(v, OUT_TEXT[s.out])} ${T(v, 'Was passiert bei Licht?', 'What happens in light?')}`, x, y, w, { size: 13, weight: 650, maxH: 40 }) + 6;
  const answers = [
    ['hyper', narrow ? T(v, 'sinkt', 'falls') : T(v, 'Spannung sinkt wie sonst', 'voltage falls as usual')],
    ['bleibt', narrow ? T(v, 'wie dunkel', 'as in dark') : T(v, 'bleibt wie im Dunkeln', 'stays as in the dark')],
    ['immer', narrow ? T(v, 'immer wie hell', 'always as light') : T(v, 'immer wie im Licht', 'always as in light')],
  ] as const;
  const right = effect(s.out);
  answers.forEach(([id, name], i) => {
    const aw = (w - 12) / 3;
    const q = narrow ? { x: x + i * (aw + 6), y, w: aw, h: 30 } : { x, y: y + i * 34, w, h: 29 };
    const mine = s.guess === id;
    const color = mine && !v.hide ? v.th.series[id === right ? 2 : 1]! : v.th.series[0]!;
    chip(v, q, name, mine, color, 12.5);
    v.hit(`g-${id}`, q, name);
  });
  y += narrow ? 38 : 3 * 34 + 4;
  const rest = r.y + r.h - y - 6;
  if (s.guess && !v.hide && rest > 14) {
    const ok = s.guess === right;
    const why =
      right === 'bleibt'
        ? T(v, 'Das Signal bricht vorher ab: cGMP bleibt hoch, die Kanäle bleiben offen.', 'The signal breaks off: cGMP stays high, the channels stay open.')
        : T(v, 'Ohne offene Kanäle strömt auch im Dunkeln nichts ein.', 'Without open channels nothing flows in, even in the dark.');
    paragraph(v, `${ok ? T(v, 'Richtig.', 'Correct.') : T(v, 'Noch nicht.', 'Not yet.')} ${ok ? why : ''}`, x, y, w, { size: 12.5, maxH: rest, color: v.th.series[ok ? 2 : 1] });
  }
}

export function drawChain(v: PanelView, r: Rect, s: ChainState, drag: Drag, h: ChainHandlers): void {
  if (s.step < 1) {
    drawPuzzle(v, r, s, drag, h);
    return;
  }
  const f = frame(r);
  const [a, b] = split(r, f, 0.65, 0.46);
  card(v, a, palette(v).rho);
  cardTitle(v, a, T(v, 'Signalkette in der Zelle', 'Signal chain in the cell'), palette(v).rho, T(v, 'Signalkette', 'Signal chain'));
  drawSteps(v, { x: a.x + 10, y: a.y + 40, w: a.w - 20, h: 30 }, s);
  const box: Rect = { x: a.x + 10, y: a.y + 78, w: a.w - 20, h: a.h - 88 };
  drawMachine(v, box, s);
  if (v.hide && s.out !== 'nein') veil(v, { x: box.x, y: box.y + box.h * 0.58, w: box.w, h: box.h * 0.42 }, T(v, 'erst vermuten', 'predict first'));
  else if (s.out !== 'nein' && s.guess === '') veil(v, { x: box.x, y: box.y + box.h * 0.58, w: box.w, h: box.h * 0.42 }, T(v, 'erst vermuten', 'predict first'));
  void mixColor;
  drawSide(v, b, s);
}
