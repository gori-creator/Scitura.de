/** Ansichten „Wie groß muss ein Lebensraum sein?“ und „Lebensräume verbinden“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, cover, curve, frame, handle, label, meter, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { LINKS, PONDS, speciesLeft, survival, YEARS } from './model';
import { creature } from './species';

/** Auswahl von Waldarten; `need`: ab wie viel Prozent der Fläche sie im Modell noch da sind */
const FOREST: readonly (readonly [string, number])[] = [
  ['pilze', 0.5], ['spinne', 1], ['schnecke', 2], ['amsel', 4], ['blaumeise', 8], ['grasfrosch', 16], ['feldmaus', 1], ['fledermaus', 30], ['waldkauz', 42], ['fuchs', 56], ['reh', 72],
];

export function drawArea(v: PanelView, r: Rect, pct: number, set: (p: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.46);
  const acc = v.th.series[2]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, `Übrig: ${v.fmt.num(pct, 0)} % des Waldes`, `Left: ${v.fmt.num(pct, 0)} % of the forest`), acc);
  const m: Rect = { x: a.x + 10, y: y0 + 2, w: a.w - 20, h: a.y + a.h - y0 - (f.narrow ? 12 : 84) };
  // Felder ringsum
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 10);
  g.clip();
  const fields = ['#d9c27a', '#b9cf82', '#cdb56b', '#a8c474', '#dccb8d'];
  const cw = m.w / 5;
  const ch = m.h / 4;
  for (let i = 0; i < 20; i++) {
    const cx = m.x + (i % 5) * cw;
    const cy = m.y + Math.floor(i / 5) * ch;
    g.fillStyle = mixColor(fields[(i * 3) % 5]!, '#1a2230', v.th.dark ? 0.45 : 0);
    g.fillRect(cx, cy, cw + 1, ch + 1);
    g.strokeStyle = withAlpha('#6b5a2c', 0.22);
    g.lineWidth = 1;
    for (let k = 1; k < 6; k++) {
      g.beginPath();
      if (i % 2) {
        g.moveTo(cx, cy + (k * ch) / 6);
        g.lineTo(cx + cw, cy + (k * ch) / 6);
      } else {
        g.moveTo(cx + (k * cw) / 6, cy);
        g.lineTo(cx + (k * cw) / 6, cy + ch);
      }
      g.stroke();
    }
  }
  const k = Math.sqrt(pct / 100);
  const w: Rect = { x: m.x + (m.w * (1 - k)) / 2, y: m.y + (m.h * (1 - k)) / 2, w: m.w * k, h: m.h * k };
  g.save();
  roundRect(g, w.x, w.y, w.w, w.h, Math.min(16, w.w / 3));
  g.clip();
  if (!cover(v, 'wald', m, 0)) {
    g.fillStyle = '#3f7d3a';
    g.fillRect(w.x, w.y, w.w, w.h);
  }
  if (v.th.dark) {
    g.fillStyle = withAlpha('#05080d', 0.3);
    g.fillRect(w.x, w.y, w.w, w.h);
  }
  g.restore();
  g.strokeStyle = withAlpha('#ffffff', 0.8);
  g.lineWidth = 2;
  roundRect(g, w.x, w.y, w.w, w.h, Math.min(16, w.w / 3));
  g.stroke();
  g.restore();
  // Tiere, die im Modell bleiben
  const here = v.hide ? [] : FOREST.filter(([, need]) => pct >= need);
  const cols = Math.max(1, Math.ceil(Math.sqrt((here.length * w.w) / w.h)));
  const rows = Math.max(1, Math.ceil(here.length / cols));
  const size = Math.min((w.w - 8) / cols, (w.h - 8) / rows, 62);
  here.forEach(([sp], i) => creature(v, sp, w.x + w.w / 2 + ((i % cols) - (cols - 1) / 2) * ((w.w - 6) / cols), w.y + w.h / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * ((w.h - 6) / rows), size * 0.92));

  const sp = speciesLeft(pct);
  const text = v.hide
    ? T(v, 'Halbe Fläche, halbe Artenzahl? Vermute zuerst.', 'Half the area, half the species? Guess first.')
    : pct >= 90
      ? T(v, 'Der Wald ist fast unberührt. Große Tiere wie das Reh finden genug Platz.', 'The forest is almost untouched. Large animals such as roe deer find enough space.')
      : pct >= 40
        ? T(v, 'Zuerst verschwinden Arten, die viel Platz brauchen. Der Verlust bleibt leicht unbemerkt.', 'Species that need a lot of space vanish first. The loss is easily overlooked.')
        : T(v, 'Jetzt geht es schnell: Jeder weitere Hektar Verlust kostet viele Arten.', 'Now it goes fast: each further hectare lost costs many species.');
  if (!f.narrow) paragraph(v, text, a.x + 14, m.y + m.h + 10, a.w - 28, { size: 14, maxH: 64 });

  const col = v.th.series[0]!;
  const ax = chart(v, b, {
    title: v.hide ? T(v, 'Arten und Fläche', 'Species and area') : T(v, `Etwa ${v.fmt.num(sp, 0)} von 100 Arten bleiben`, `About ${v.fmt.num(sp, 0)} of 100 species remain`),
    accent: col,
    x1: 100,
    y1: 100,
    xTicks: [0, 25, 50, 75, 100],
    yTicks: [0, 20, 40, 60, 80, 100],
    xLabel: T(v, 'übrige Fläche in %', 'area left in %'),
    yLabel: T(v, 'Arten in %', 'species in %'),
    extraBottom: 20,
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Kurve verdeckt: erst selbst überlegen', 'Curve hidden: think first'));
  else {
    curve(v, ax, 100, speciesLeft, col, { fill: true });
    g.strokeStyle = withAlpha(v.th.muted, 0.7);
    g.setLineDash([4, 5]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(ax.X(0), ax.Y(0));
    g.lineTo(ax.X(100), ax.Y(100));
    g.stroke();
    g.setLineDash([]);
    label(v, T(v, 'so nicht', 'not like this'), ax.X(66), ax.Y(52), { size: 12, color: v.th.muted, halo: true });
  }
  handle(v, ax, pct, v.hide ? null : sp, col);
  v.grab('fl', { x: ax.left - 8, y: ax.top - 8, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (px) => set(Math.max(1, Math.min(100, Math.round(ax.invX(px))))));
  label(v, T(v, 'Modell: S = c · A^z mit z = 0,25', 'Model: S = c · A^z with z = 0.25').replace('A^z', 'Aᶻ'), b.x + 14, ax.bottom + 31, { size: 11.5, color: v.th.muted });
}

/* ---------- Teiche verbinden ---------- */

export interface NetState {
  links: ReadonlySet<number>;
  /** laufendes Jahr oder null vor dem Start */
  year: number | null;
  history: readonly (readonly boolean[])[];
}

/** Teich von oben: Uferstreifen, Wasser mit Glanz */
function pond(v: PanelView, x: number, y: number, r: number, full: boolean): void {
  const g = v.g;
  const shape = (k: number) => {
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const q = r * k * (1 + 0.07 * Math.sin(3 * t + x) + 0.04 * Math.cos(5 * t + y));
      g.lineTo(x + Math.cos(t) * q * 1.18, y + Math.sin(t) * q * 0.86);
    }
    g.closePath();
  };
  shape(1.16);
  g.fillStyle = v.th.dark ? '#4c6b3c' : '#7fa85a';
  g.fill();
  shape(1);
  const gr = g.createLinearGradient(0, y - r, 0, y + r);
  gr.addColorStop(0, v.th.dark ? '#3d7390' : '#8fcbe6');
  gr.addColorStop(1, v.th.dark ? '#1f4c68' : '#3f8fb8');
  g.fillStyle = gr;
  g.fill();
  if (!full) {
    g.fillStyle = withAlpha('#20262e', 0.28);
    g.fill();
  }
}

export function drawNet(v: PanelView, r: Rect, s: NetState): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.52);
  const acc = v.th.series[2]!;
  const yr = s.year === null ? 0 : Math.min(YEARS, Math.floor(s.year));
  const now = s.history[yr] ?? PONDS.map(() => true);
  const m = a;
  card(v, m);
  g.save();
  roundRect(g, m.x + 1, m.y + 1, m.w - 2, m.h - 2, 11);
  g.clip();
  const gr = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  gr.addColorStop(0, v.th.dark ? '#2c4230' : '#bfdc9a');
  gr.addColorStop(1, v.th.dark ? '#25382a' : '#a6cc80');
  g.fillStyle = gr;
  g.fillRect(m.x, m.y, m.w, m.h);
  const P = PONDS.map((p) => ({ x: m.x + p.x * m.w, y: m.y + 8 + p.y * (m.h - 16), r: Math.min(m.w, m.h) * (p.risk < 0.2 ? 0.105 : 0.075) }));
  // Straßen trennen die Teiche
  const road = (pts: readonly (readonly [number, number])[]) => {
    for (const [lw, col, dash] of [[17, v.th.dark ? '#454b54' : '#8a9099', []], [1.8, '#ffffff', [9, 8]]] as const) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(m.x + x * m.w, m.y + y * m.h) : g.moveTo(m.x + x * m.w, m.y + y * m.h)));
      g.lineWidth = lw;
      g.strokeStyle = col;
      g.lineJoin = 'round';
      g.setLineDash([...dash]);
      g.stroke();
    }
    g.setLineDash([]);
  };
  road([[0.41, -0.05], [0.37, 0.42], [0.33, 0.56], [0.36, 1.05]]);
  road([[0.345, 0.5], [0.06, 0.52], [-0.05, 0.5]]);
  road([[0.355, 0.45], [0.66, 0.38], [1.05, 0.28]]);
  road([[0.68, 0.375], [0.72, 0.7], [0.68, 1.05]]);
  LINKS.forEach(([i, j], k) => {
    const on = s.links.has(k);
    const A = P[i]!;
    const B = P[j]!;
    const d = Math.hypot(B.x - A.x, B.y - A.y);
    const ux = (B.x - A.x) / d;
    const uy = (B.y - A.y) / d;
    const x0 = A.x + ux * A.r * 1.15;
    const y1 = A.y + uy * A.r;
    const x1 = B.x - ux * B.r * 1.15;
    const y2 = B.y - uy * B.r;
    g.lineCap = 'round';
    if (on) {
      g.strokeStyle = v.th.dark ? '#5d8a46' : '#5f9440';
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(x0, y1);
      g.lineTo(x1, y2);
      g.stroke();
    }
    g.strokeStyle = on ? (v.th.dark ? '#6fb5d6' : '#58aed6') : withAlpha(v.th.text, 0.5);
    g.lineWidth = on ? 5 : 2;
    g.setLineDash(on ? [] : [3, 7]);
    g.beginPath();
    g.moveTo(x0, y1);
    g.lineTo(x1, y2);
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'butt';
    const cx = (x0 + x1) / 2;
    const cy = (y1 + y2) / 2;
    g.beginPath();
    g.arc(cx, cy, 13, 0, Math.PI * 2);
    g.fillStyle = on ? acc : v.th.bg;
    g.fill();
    g.strokeStyle = acc;
    g.lineWidth = 2;
    g.stroke();
    label(v, on ? '✓' : '+', cx, cy + 0.5, { size: on ? 14 : 18, weight: 700, align: 'center', color: on ? v.th.bg : acc });
    v.hit(`l${k}`, { x: cx - 20, y: cy - 20, w: 40, h: 40 }, T(v, `Verbindung ${k + 1}: ${on ? 'entfernen' : 'bauen'}`, `Link ${k + 1}: ${on ? 'remove' : 'build'}`));
  });
  P.forEach((p, i) => {
    pond(v, p.x, p.y, p.r, now[i]!);
    if (now[i]) {
      const hop = s.year !== null && yr < YEARS && !v.still ? Math.abs(Math.sin(v.time * 4 + i * 1.7)) * 4 : 0;
      creature(v, 'grasfrosch', p.x, p.y - hop, p.r * 1.25);
    } else label(v, T(v, 'leer', 'empty'), p.x, p.y, { size: 12.5, weight: 700, align: 'center', color: '#ffffff' });
  });
  g.restore();

  card(v, b, acc);
  const y = cardTitle(v, b, s.year === null ? T(v, 'Frösche in fünf Teichen', 'Frogs in five ponds') : T(v, `Jahr ${yr} von ${YEARS}`, `Year ${yr} of ${YEARS}`), acc);
  const x = b.x + 14;
  const w = b.w - 28;
  // ein Kästchen je Jahr und Teich
  const gh = f.narrow ? 74 : 150;
  const cw = (w - 20) / (YEARS + 1);
  const ch = gh / PONDS.length;
  PONDS.forEach((_, i) => {
    label(v, String(i + 1), x + 4, y + (i + 0.5) * ch, { size: 11.5, color: v.th.muted, align: 'center' });
    for (let t = 0; t <= YEARS; t++) {
      const seen = s.year !== null && t <= yr;
      g.fillStyle = !seen ? withAlpha(v.th.text, 0.07) : s.history[t]![i] ? acc : withAlpha(v.th.series[1]!, 0.25);
      g.fillRect(x + 16 + t * cw, y + i * ch + 1.5, cw - 1, ch - 3);
    }
  });
  P.forEach((p, i) => {
    label(v, String(i + 1), p.x + p.r * 1.25, p.y - p.r * 0.95, { size: 13, weight: 750, align: 'center', halo: true });
  });
  label(v, T(v, 'Jahre →', 'years →'), x + w, y + gh + 9, { size: 11.5, align: 'right', color: v.th.muted });
  const c = survival(s.links);
  const yy = y + gh + 22;
  meter(v, x, yy, w, T(v, `Chance: nach ${YEARS} Jahren noch Frösche`, `Chance of frogs after ${YEARS} years`), `${v.fmt.num(Math.round(c * 100), 0)} %`, v.hide ? null : c, v.th.series[0]!);
  const left = now.filter(Boolean).length;
  const end = s.year !== null && yr >= YEARS;
  const text = s.year === null
    ? T(v, 'Straßen trennen die Teiche. Jeder Teich kann in schlechten Jahren leer werden. Tippe auf +, um Amphibientunnel und feuchte Gräben zu bauen, dann starte.', 'Roads separate the ponds. Any pond can become empty in a bad year. Tap + to build amphibian tunnels and wet ditches, then start.')
    : !end
      ? T(v, 'Leere Teiche werden nur wieder besiedelt, wenn eine Verbindung zu einem besetzten Teich besteht.', 'Empty ponds are only recolonised if there is a link to an occupied pond.')
      : left
        ? T(v, `Nach ${YEARS} Jahren sind ${left} von 5 Teichen besetzt. Ein zweiter Durchlauf kann anders enden: Zufall gehört dazu.`, `After ${YEARS} years ${left} of 5 ponds are occupied. A second run may end differently: chance plays a part.`)
        : T(v, 'Die Frösche sind hier ausgestorben. Ohne Verbindung kommt niemand zurück. Baue mehr Verbindungen und starte neu.', 'The frogs have died out here. Without links none come back. Build more links and start again.');
  paragraph(v, `${text} ${T(v, 'Modellwerte.', 'Model values.')}`, x, yy + 38, w, { size: 13.5, maxH: b.y + b.h - yy - 44 });
}
