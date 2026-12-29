/** Ansichten „Antigen und Antikörper“ und „Die passende B-Zelle“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, fluidCard, frame, label, measure, paragraph, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { bindPose, cellColor, drawAntibody, drawCell, drawVirus, headAt, notchOf } from './cells';
import { ANTIGENS, antigen, B_CELLS, binds, cloneCells, CLONE_DAYS, divisions, matchingCell, NAMES, TAG_MAX } from './model';

const ease = (x: number, a = 0, b = 1): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function split(r: Rect, phone: number, wide: number): { pic: Rect; info: Rect; narrow: boolean; inner: number } {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const h = Math.round((H - gap) * phone);
    return { pic: { x: pad, y: pad, w: full, h }, info: { x: pad, y: pad + h + gap, w: full, h: H - h - gap }, narrow, inner };
  }
  const w = Math.round((full - gap) * wide);
  return { pic: { x: pad, y: pad, w, h: H }, info: { x: pad + w + gap, y: pad, w: full - w - gap, h: H }, narrow, inner };
}

/** Auswahl des Erregers A bis D; gibt die y-Position darunter zurück */
function pathogenChips(v: PanelView, x: number, y: number, w: number, ag: number): number {
  const bw = (w - 3 * 6) / 4;
  const long = measure(v, v.tr('pathogen', { x: 'A' }), 13, 650) <= bw - 14;
  NAMES.forEach((name, i) => {
    const b: Rect = { x: x + i * (bw + 6), y, w: bw, h: 28 };
    chip(v, b, long ? v.tr('pathogen', { x: name }) : name, i + 1 === ag, cellColor(v, 'virus'));
    v.hit(`g_${i + 1}`, b, v.tr('pathogen', { x: name }));
  });
  return y + 36;
}

/* ---------- Schlüssel und Schloss ---------- */

export interface FitState {
  ag: number;
  /** angehaltener Antikörper, 0 = keiner */
  ak: number;
  /** 0…1: Weg des Antikörpers zum Erreger */
  p: number;
  /** wird gerade gezogen */
  drag: { n: number; x: number; y: number } | null;
  startDrag: (n: number, x: number, y: number) => void;
  moveDrag: (x: number, y: number) => void;
  endDrag: (near: boolean) => void;
}

export function drawFit(v: PanelView, r: Rect, s: FitState): void {
  const { pic, info, narrow, inner } = split(r, 0.64, 0.62);
  const g = v.g;
  const shape = antigen(s.ag);
  const t = v.still ? 0 : v.time;
  const trayH = Math.min(narrow ? 92 : 122, pic.h * 0.28);
  const tray: Rect = { x: pic.x + 8, y: pic.y + pic.h - trayH - 24, w: pic.w - 16, h: trayH };
  const sw = (tray.w - 3 * 8) / 4;
  const stageH = tray.y - pic.y;
  const R = Math.min(pic.w / 8.4, stageH / 5.6, 58);
  const size = R * 2.22;
  const cx = pic.x + pic.w / 2;
  const cy = pic.y + stageH * (narrow ? 0.56 : 0.54);
  const match = !v.hide && binds(s.ak, s.ag);
  const wrong = !v.hide && s.ak > 0 && !match;
  const join = match ? ease(s.p, 0.25, 1) : 0;
  const sigma = (80 * Math.PI) / 180;
  const th1 = Math.PI / 2 - sigma;
  const th2 = Math.PI / 2 + sigma;
  const reach = size * 0.55 + headAt(R);
  const bx = cx;
  const by = cy + reach * Math.sin(th1);
  const bob = (i: number) => (v.still ? 0 : Math.sin(t * 1.3 + i * 2) * R * 0.07);
  fluidCard(v, pic, () => {
    const home = (i: number) => ({ x: tray.x + i * (sw + 8) + sw / 2, y: tray.y + trayH * 0.47 });
    const spikeRot = (angle: number) => angle % (Math.PI / 4);
    // Erreger: einzeln oder verklumpt
    const v1 = { x: lerp(cx, bx - reach * Math.cos(th1), join), y: lerp(cy, by - reach * Math.sin(th1), join) + bob(1) * (1 - join) };
    const v2 = { x: lerp(pic.x + pic.w + R * 2.4, bx - reach * Math.cos(th2), join), y: by - reach * Math.sin(th2) };
    if (match && join > 0) drawVirus(v, v2.x, v2.y, R, shape, { rot: spikeRot(th2) });
    const rot1 = match && join > 0 ? spikeRot(th1) : spikeRot(th1) + (v.still ? 0 : Math.sin(t * 0.5) * 0.08 * (s.ak ? 0 : 1));
    drawVirus(v, v1.x, v1.y, R, shape, { rot: rot1 });
    label(v, v.tr('pathogen', { x: NAMES[s.ag - 1]! }), v1.x, v1.y + R * 1.75 + 6, { size: 13, weight: 700, align: 'center', halo: true });

    if (match) {
      const from = home(s.ak - 1);
      const fly = ease(s.p, 0, 0.6);
      drawAntibody(v, lerp(from.x, bx, fly), lerp(from.y, by, fly), size, 0, shape, { spread: lerp(Math.PI / 4, sigma, fly), glow: s.p >= 1 });
      // weitere Antikörper derselben Sorte
      const more = ease(s.p, 0.6, 1);
      for (const [virus, angle, arm] of [
        [v1, th1 - Math.PI / 2, 1],
        [v2, th2 + Math.PI / 2, 0],
      ] as const) {
        const hx = virus.x + Math.cos(angle) * headAt(R);
        const hy = virus.y + Math.sin(angle) * headAt(R);
        const pose = bindPose(hx, hy, angle, size * 0.72, arm);
        if (more > 0) drawAntibody(v, pose.x, pose.y - (1 - more) * R, size * 0.72, pose.rot, shape, { alpha: more });
      }
    } else if (wrong) {
      const from = home(s.ak - 1);
      const near = bindPose(v1.x + Math.cos(th1) * headAt(R), v1.y + Math.sin(th1) * headAt(R), th1, size, 0);
      const back = ease(s.p, 0.55, 1);
      const fly = ease(s.p, 0, 0.55);
      const x = lerp(lerp(from.x, near.x, fly), near.x + R * 0.9 + bob(3), back);
      const y = lerp(lerp(from.y, near.y, fly), near.y + R * 0.15 + bob(4), back);
      drawAntibody(v, x, y, size, lerp(0, near.rot, fly), antigen(s.ak));
      if (back > 0.3) {
        const mx = v1.x + Math.cos(th1) * (headAt(R) + R * 0.55) + R * 0.1;
        const my = v1.y + Math.sin(th1) * (headAt(R) + R * 0.55);
        g.save();
        g.globalAlpha = back;
        g.strokeStyle = v.th.series[1]!;
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        for (const d of [1, -1]) {
          g.moveTo(mx - 7, my - 7 * d);
          g.lineTo(mx + 7, my + 7 * d);
        }
        g.stroke();
        g.restore();
      }
    } else if (!s.drag) {
      // Beschriftung: Antigen am Erreger
      const px = v1.x + Math.cos(th1) * (headAt(R) + R * 0.2);
      const py = v1.y + Math.sin(th1) * (headAt(R) + R * 0.2);
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px + 6, py);
      g.lineTo(px + R * 0.9, py);
      g.stroke();
      label(v, v.tr('antigenWord'), px + R * 0.9 + 5, py, { size: 13, weight: 650, halo: true });
    }

    // Lupe auf die Bindungsstelle
    if (!v.hide && s.ak > 0 && s.p > 0.75) {
      const rad = Math.min(R * 0.95, pic.w * 0.14, 52);
      const zx = match ? cx : pic.x + pic.w - rad - 12;
      const zy = pic.y + rad + 12;
      g.save();
      g.globalAlpha = ease(s.p, 0.75, 1);
      zoomCircle(v, zx, zy, rad, (box) => {
        const big = box.w * 1.55;
        const n = notchOf(big);
        const hx = box.x + box.w / 2;
        const hy = box.y + box.h * 0.6;
        drawVirus(v, hx, hy + (n / 0.2) * 1.22, n / 0.2, shape, { rot: -Math.PI / 2 });
        const pose = bindPose(hx, hy - (match ? 0 : n * 1.7), -Math.PI / 2, big, 0, Math.PI / 5);
        drawAntibody(v, pose.x, pose.y, big, pose.rot, antigen(s.ak), { spread: Math.PI / 5 });
      });
      g.restore();
    }

    // Antikörper zur Auswahl
    ANTIGENS.forEach((sh, i) => {
      const b: Rect = { x: tray.x + i * (sw + 8), y: tray.y, w: sw, h: trayH };
      const on = s.ak === i + 1;
      const c = cellColor(v, 'antikoerper');
      roundRect(g, b.x, b.y, b.w, b.h, 12);
      g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
      g.fill();
      g.strokeStyle = on ? c : withAlpha(v.th.text, 0.14);
      g.lineWidth = on ? 2.4 : 1;
      g.stroke();
      const as = Math.min(sw * 0.92, trayH * 0.9);
      const gone = (on && (match || wrong)) || s.drag?.n === i + 1;
      drawAntibody(v, b.x + sw / 2, b.y + trayH * 0.47, as, 0, sh, { alpha: gone ? 0.25 : 1 });
      const name = v.tr('ab', { n: i + 1 });
      const short = measure(v, name, 12, 650) > sw - 6 ? String(i + 1) : name;
      label(v, short, b.x + sw / 2, b.y + trayH - 11, { size: 12, weight: 650, align: 'center' });
      v.hit(`key:a_${i + 1}`, b, v.tr('abTap', { n: i + 1 }));
      v.grab(
        `a_${i + 1}`,
        b,
        (x, y) => (s.drag ? s.moveDrag(x, y) : s.startDrag(i + 1, x, y)),
        () => s.endDrag(!!s.drag && Math.hypot(s.drag.x - cx, s.drag.y - cy) < R * 3.4),
      );
    });
    if (s.drag) drawAntibody(v, s.drag.x, s.drag.y, size, 0, antigen(s.drag.n), { glow: true });
    label(v, v.tr('modelAb'), pic.x + 10, pic.y + pic.h - 11, { size: fit(v, v.tr('modelAb'), 11.5, pic.w - 20), color: v.th.muted, halo: true });
  });

  const c = cellColor(v, 'antikoerper');
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.tr('fitTitle'), c);
    y = pathogenChips(v, x, y, w, s.ag);
    const bottom = info.y + info.h - 8;
    const say = v.hide || s.ak === 0 ? v.tr(v.hide ? 'fitAsk' : 'drag') : v.tr(match ? 'fitYes' : 'fitNo', { n: s.ak });
    const color = v.hide || s.ak === 0 ? c : v.th.series[match ? 2 : 1]!;
    const th = paragraph(v, say, x + 10, 0, w - 20, { size: 14, draw: false, maxH: bottom - y - 10 });
    roundRect(g, x, y, w, th + 16, 10);
    g.fillStyle = withAlpha(color, v.th.dark ? 0.16 : 0.1);
    g.fill();
    paragraph(v, say, x + 10, y + 8, w - 20, { size: 14, maxH: bottom - y - 10 });
    y += th + 26;
    if (bottom - y > 30) y += paragraph(v, v.tr('fitExplain'), x, y, w, { size: 13.5, maxH: bottom - y }) + 10;
    if (bottom - y > 36 && !v.hide) paragraph(v, v.tr('fitMark'), x, y, w, { size: 13.5, color: v.th.muted, maxH: bottom - y });
  });
}

/* ---------- Die passende B-Zelle ---------- */

export interface CloneState {
  ag: number;
  /** Tage seit der Aktivierung, stufenlos */
  tag: number;
  setTag: (tag: number) => void;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number): string => [...String(n)].map((d) => SUP[Number(d)]).join('');

function timeline(v: PanelView, r: Rect, s: CloneState): void {
  const g = v.g;
  const x0 = r.x + 16;
  const x1 = r.x + r.w - 16;
  const y = r.y + 30;
  const X = (d: number) => x0 + (d / TAG_MAX) * (x1 - x0);
  label(v, v.tr('daySlider'), x0 - 2, r.y + 9, { size: 12.5, color: v.th.muted });
  label(v, v.tr('dayN', { d: v.fmt.num(Math.floor(s.tag * 2 + 1e-9) / 2, 1) }), x1 + 2, r.y + 9, { size: 13.5, weight: 700, align: 'right' });
  g.lineCap = 'round';
  g.lineWidth = 5;
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.stroke();
  g.strokeStyle = cellColor(v, 'bzelle');
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(X(s.tag), y);
  g.stroke();
  for (let d = 0; d <= TAG_MAX; d++) label(v, String(d), X(d), y + 16, { size: 12, align: 'center', color: v.th.muted });
  g.beginPath();
  g.arc(X(s.tag), y, 9, 0, Math.PI * 2);
  g.fillStyle = cellColor(v, 'bzelle');
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  const move = (px: number) => s.setTag(Math.round(Math.max(0, Math.min(1, (px - x0) / (x1 - x0))) * TAG_MAX * 2) / 2);
  v.grab('tag', { x: r.x, y: y - 18, w: r.w, h: 36 }, (px) => move(px));
}

export function drawClone(v: PanelView, r: Rect, s: CloneState): void {
  const { pic, info, narrow, inner } = split(r, 0.47, 0.6);
  const g = v.g;
  const shape = antigen(s.ag);
  const n = cloneCells(s.tag);
  const t = v.still ? 0 : v.time;
  fluidCard(v, pic, () => {
    const line: Rect = { x: pic.x + 4, y: pic.y + pic.h - 56, w: pic.w - 8, h: 56 };
    const top = pic.y + 8;
    const area: Rect = { x: pic.x, y: top, w: pic.w, h: line.y - top - 4 };
    const grow = ease(s.tag, 0.05, 0.8);
    const diff = ease(s.tag, CLONE_DAYS, CLONE_DAYS + 0.7);
    const mcx = area.x + area.w / 2;
    const mcy = area.y + area.h * 0.55;
    // zwölf B-Zellen, eine passt
    const rb = Math.min(area.w / 12, area.h / 10.5, 30);
    const match = matchingCell(s.ag);
    if (grow < 1) {
      B_CELLS.forEach((sh, i) => {
        const gx = area.x + area.w * (0.135 + 0.243 * (i % 4));
        const gy = area.y + area.h * (0.38 + 0.25 * Math.floor(i / 4));
        const own = i === match;
        const x = own ? lerp(gx, mcx, grow) : gx;
        const y = own ? lerp(gy, mcy, grow) : gy + (v.still ? 0 : Math.sin(t * 1.1 + i) * 2);
        if (own && !v.hide) {
          g.beginPath();
          g.arc(x, y - rb * 0.35, rb * 1.55, 0, Math.PI * 2);
          g.fillStyle = withAlpha(cellColor(v, 'bzelle'), 0.14 * (1 - grow));
          g.fill();
          g.strokeStyle = withAlpha(cellColor(v, 'bzelle'), 1 - grow);
          g.setLineDash([5, 5]);
          g.lineWidth = 1.6;
          g.stroke();
          g.setLineDash([]);
        }
        if (!own || s.tag < 0.05) drawCell(v, 'bzelle', x, y, rb * 0.72, { receptor: sh, few: true, alpha: own ? 1 : 1 - grow * 0.9, phase: i });
      });
      drawVirus(v, area.x + area.w * 0.5, area.y + rb * 1.5, rb * 0.72, shape, { rot: Math.PI / 2 + Math.sin(t * 0.8) * 0.12, alpha: 1 - grow });
      label(v, v.tr('pathogen', { x: NAMES[s.ag - 1]! }), area.x + area.w * 0.5 + rb * 1.7, area.y + rb * 1.5, { size: 13, weight: 700, halo: true });
    }
    // Klon: höchstens 64 Zellen im Bild
    if (v.hide && s.tag >= 0.05) {
      // Aufgabe: im Bild nicht nachzählbar
      drawCell(v, 'bzelle', mcx, mcy, rb * 1.8, { receptor: shape });
      label(v, '?', mcx + rb * 3.4, mcy, { size: rb * 2, weight: 750, align: 'center', color: v.th.series[4] });
    } else if (s.tag >= 0.05 && diff < 1) {
      const shown = Math.min(64, Math.max(1, n));
      const field = Math.min(area.w * 0.42, area.h * 0.44);
      const rc = Math.min(rb * 1.5, (field * 0.8) / Math.sqrt(shown));
      const next = s.tag * 2 - Math.floor(s.tag * 2 + 1e-9);
      for (let i = 0; i < shown; i++) {
        const parent = n <= 64 && i >= shown / 2 ? i - Math.ceil(shown / 2) : i;
        const born = n <= 64 && n > 1 ? ease(v.still ? 1 : next, 0, 0.5) : 1;
        const pos = (j: number) => {
          const a = j * 2.39996 + t * 0.05;
          const d = shown === 1 ? 0 : Math.sqrt((j + 0.5) / shown) * (field - rc);
          return [mcx + Math.cos(a) * d, mcy + Math.sin(a) * d] as const;
        };
        const [x, y] = pos(i);
        const [px, py] = pos(Math.max(0, parent));
        drawCell(v, 'bzelle', lerp(px, x, born), lerp(py, y, born), rc * 0.86, { receptor: shape, alpha: 1 - diff, phase: i });
      }
      if (n > 64 && !v.hide) label(v, v.tr('shownOf', { n: v.fmt.num(n, 0) }), area.x + area.w - 12, area.y + area.h - 10, { size: 12.5, align: 'right', color: v.th.muted, halo: true });
    }
    if (diff > 0 && !v.hide) {
      g.save();
      g.globalAlpha = diff;
      const rp = Math.min(area.w / 11, area.h / 8.5, 38);
      const plasma = [
        [0.17, 0.2],
        [0.42, 0.15],
        [0.2, 0.55],
        [0.45, 0.43],
        [0.19, 0.86],
        [0.44, 0.74],
      ] as const;
      plasma.forEach(([px, py], i) => {
        const x = area.x + area.w * px;
        const y = area.y + area.h * py;
        drawCell(v, 'plasma', x, y, rp, { phase: i });
        for (let k = 0; k < 2; k++) {
          const q = v.still ? 0.4 + k * 0.4 : (t * 0.28 + k * 0.5 + i * 0.17) % 1;
          drawAntibody(v, x + rp * 1.35 + q * area.w * 0.09, y + (k - 0.5) * rp * 1.1, rp * 0.8, q * 3 + i, shape, { alpha: diff * (1 - q * 0.6) });
        }
      });
      for (const [px, py] of [
        [0.8, 0.3],
        [0.82, 0.66],
      ] as const)
        drawCell(v, 'memory', area.x + area.w * px, area.y + area.h * py, rp * 0.85, { receptor: shape });
      label(v, v.tr('clonePlasma'), area.x + area.w * 0.31, area.y + area.h - 8, { size: 13, weight: 700, align: 'center', halo: true });
      label(v, v.tr('cloneMemory'), area.x + area.w * 0.81, area.y + area.h - 8, { size: fit(v, v.tr('cloneMemory'), 13, area.w * 0.36, 700), weight: 700, align: 'center', halo: true });
      g.restore();
    }
    timeline(v, line, s);
  });

  const c = cellColor(v, 'bzelle');
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, `${v.tr('klonTitle')} (${v.tr('deepen')})`, c, v.tr('klonTitle'));
    y = pathogenChips(v, x, y, w, s.ag);
    const bottom = info.y + info.h - 8;
    const d = divisions(s.tag);
    const headline = v.hide ? v.tr('cellsAsk') : n === 1 ? v.tr('cellsOne') : v.tr('cellsMany', { n: v.fmt.num(n, 0) });
    label(v, headline, x, y + 11, { size: fit(v, headline, 19, w, 750), weight: 750 });
    y += 26;
    if (!v.hide && d > 0) {
      label(v, v.tr('power', { k: d, n: v.fmt.num(n, 0) }).replace(`2^${d}`, `2${sup(d)}`), x, y + 8, { size: 13.5, color: v.th.muted });
      y += 22;
    }
    const note = s.tag < 0.05 ? `${v.tr('bMany')} ${v.tr('klonOne', { x: NAMES[s.ag - 1]! })} ${v.tr('choose')}` : s.tag >= CLONE_DAYS ? v.tr('klonDone') : v.tr('klonGrow');
    const noteH = paragraph(v, note, x, 0, w, { size: narrow ? 13 : 13.5, draw: false, maxH: narrow ? 56 : 130 });
    // alle Zellen als Kästchen (32 × 32 = 1024)
    const side = Math.floor(Math.min(w, bottom - y - noteH - 10));
    if (side >= 64) {
      const cell = side / 32;
      const gx = x + (w - side) / 2;
      roundRect(g, gx - 3, y - 2, side + 6, side + 4, 6);
      g.fillStyle = withAlpha(v.th.text, 0.05);
      g.fill();
      if (v.hide) veil(v, { x: gx, y, w: side, h: side }, '');
      else
        for (let i = 0; i < n; i++) {
          g.fillStyle = s.tag >= CLONE_DAYS + 0.5 && i % 9 === 4 ? cellColor(v, 'memory') : c;
          g.fillRect(gx + (i % 32) * cell, y + Math.floor(i / 32) * cell, cell * 0.78, cell * 0.78);
        }
      y += side + 10;
    }
    paragraph(v, note, x, y, w, { size: narrow ? 13 : 13.5, maxH: bottom - y });
  });
}
