/**
 * Ansicht „Rotes Blutkörperchen“ in Kochsalzlösung: Mikroskopbild vieler Zellen,
 * ein Körperchen im Schnitt und der Vergleich mit der Pflanzenzelle.
 */
import { mixColor, roundRect, seededRandom, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, T, type BioView } from '../../../sim-core/bio';
import { arrow, liquid, row, tag, textCard } from './common';
import { bloodState, hemolysis, naclMolar, osmoticPressure, protoplastVolume, rbcVolume, HEMOLYSIS_END, HEMOLYSIS_START, ISOTONIC_NACL, type BloodState } from './model';

export interface BloodSceneState {
  percent: number;
  deep: boolean;
  hide: boolean;
}

const red = (v: BioView) => mixColor(v.th.series[1]!, '#000000', 0.06);

/** Zelle von oben: Scheibe mit Delle, Kugel oder Stechapfel */
function cellTop(v: BioView, x: number, y: number, r0: number, vol: number, angle: number): void {
  const g = v.g;
  const color = red(v);
  const swell = Math.max(0, Math.min(1, (vol - 1) / 0.65));
  const shrink = Math.max(0, Math.min(1, (1 - vol) / 0.45));
  const r = r0 * (1 - 0.14 * swell) * (1 - 0.14 * shrink);
  const spikes = 11;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  for (let i = 0; i <= 88; i++) {
    const a = (i / 88) * Math.PI * 2;
    const k = 1 + shrink * 0.26 * (Math.abs(Math.cos((a * spikes) / 2)) ** 6 - 0.3);
    const q = { x: Math.cos(a) * r * k, y: Math.sin(a) * r * k };
    if (i) g.lineTo(q.x, q.y);
    else g.moveTo(q.x, q.y);
  }
  g.closePath();
  const grad = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 1.1);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.34 + 0.2 * swell));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = Math.max(1, r * 0.06);
  g.stroke();
  const dimple = (1 - swell) * (1 - shrink * 0.6);
  if (dimple > 0.05) {
    const d = g.createRadialGradient(0, r * 0.06, 0, 0, 0, r * 0.55);
    d.addColorStop(0, withAlpha('#ffffff', 0.5 * dimple));
    d.addColorStop(0.55, withAlpha('#ffffff', 0.22 * dimple));
    d.addColorStop(0.75, withAlpha('#000000', 0.16 * dimple));
    d.addColorStop(1, withAlpha('#000000', 0));
    g.fillStyle = d;
    g.beginPath();
    g.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** geplatzte Hülle mit ausgetretenem Farbstoff */
function ghost(v: BioView, x: number, y: number, r: number, angle: number): void {
  const g = v.g;
  const color = red(v);
  const halo = g.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  halo.addColorStop(0, withAlpha(color, 0.34));
  halo.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = halo;
  g.beginPath();
  g.arc(x, y, r * 2.2, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.strokeStyle = withAlpha(color, 0.75);
  g.lineWidth = Math.max(1.4, r * 0.09);
  g.beginPath();
  g.arc(0, 0, r * 0.92, 0.5, Math.PI * 2 - 0.35);
  g.stroke();
  for (let i = 0; i < 5; i++) {
    g.fillStyle = withAlpha(color, 0.8);
    g.beginPath();
    g.arc(r * (1.05 + i * 0.22), (i % 2 ? 1 : -1) * r * 0.16 * (i + 1) * 0.6, r * 0.08, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function field(v: BioView, f: Rect, s: BloodSceneState): void {
  const g = v.g;
  const th = v.th;
  const vol = rbcVolume(s.percent);
  g.save();
  softShadow(g, th.dark, 14, 4);
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.fillStyle = th.dark ? '#141b26' : '#fffdfa';
  g.fill();
  g.restore();
  g.save();
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.clip();
  // die Lösung färbt sich bei Hämolyse rötlich
  g.fillStyle = withAlpha(red(v), 0.04 + 0.2 * hemolysis(s.percent));
  g.fillRect(f.x, f.y, f.w, f.h);
  // oben bleibt Platz für das Schild
  const f0 = { y: f.y + 30, h: f.h - 30 };
  const rand = seededRandom(23);
  const cols = f.w > 480 ? 6 : 4;
  const rows = Math.max(3, Math.min(5, Math.round(f0.h / (f.w / cols))));
  const cw = f.w / cols;
  const ch = f0.h / rows;
  const rad = Math.min(cw, ch) * 0.34;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = f.x + (i + 0.5) * cw + (rand() - 0.5) * cw * 0.3;
      const wob = v.still ? 0 : Math.sin(v.time * 0.9 + i * 2 + j * 3) * 1.6;
      const y = f0.y + (j + 0.5) * ch + (rand() - 0.5) * ch * 0.3 + wob;
      const angle = rand() * Math.PI * 2;
      const limit = HEMOLYSIS_END + rand() * (HEMOLYSIS_START - HEMOLYSIS_END);
      if (s.percent < limit) ghost(v, x, y, rad, angle);
      else cellTop(v, x, y, rad, vol, angle);
    }
  }
  g.restore();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 2;
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.stroke();
  tag(v, T(v, `Kochsalzlösung ${v.fmt.num(s.percent, 2)} %`, `salt solution ${v.fmt.num(s.percent, 2)}%`), f.x + f.w / 2, f.y + 20);
}

/** Pflanzenzelle in derselben Lösung: Die Wand bleibt, nur der Protoplast ändert sich. */
function plantMini(v: BioView, x: number, y: number, R: number, percent: number): void {
  const g = v.g;
  const col = bioColors(v.th);
  // Kochsalz zählt ideal doppelt (zwei Ionen), Vergleich mit der Saccharose-Skala
  const c = 2 * naclMolar(percent);
  const k = Math.sqrt(protoplastVolume(c));
  const w = R * (percent < 0.8 ? 1.04 : 1);
  const h = R * 0.72 * (percent < 0.8 ? 1.04 : 1);
  g.beginPath();
  g.moveTo(x - w, y);
  g.lineTo(x - w * 0.6, y - h);
  g.lineTo(x + w * 0.6, y - h);
  g.lineTo(x + w, y);
  g.lineTo(x + w * 0.6, y + h);
  g.lineTo(x - w * 0.6, y + h);
  g.closePath();
  g.fillStyle = liquid(v, 1);
  g.fill();
  g.lineJoin = 'round';
  g.strokeStyle = col.wall;
  g.lineWidth = 5;
  g.stroke();
  const sap = mixColor(v.th.series[1]!, v.th.series[4]!, 0.5);
  roundRect(g, x - w * 0.72 * k, y - (h - 3) * k, w * 1.44 * k, (h - 3) * 2 * k, h * 0.6 * k);
  g.fillStyle = mixColor(sap, '#ffffff', 0.2);
  g.fill();
  g.strokeStyle = col.membrane;
  g.lineWidth = 2;
  g.stroke();
}

/** Querschnitt durch ein Körperchen (Scheibe mit Delle → Kugel) */
function section(v: BioView, r: Rect, s: BloodSceneState): void {
  const g = v.g;
  const th = v.th;
  const col = bioColors(th);
  card(v, r, th.series[1]);
  const top = cardTitle(v, r, T(v, 'Ohne und mit Zellwand', 'Without and with a wall'), th.series[1], T(v, 'Vergleich', 'Compare'));
  const cx = r.x + r.w * 0.27;
  const cy = (top + r.y + r.h - 18) / 2;
  const R = Math.min(r.w * 0.2, (r.y + r.h - top) * 0.4);
  plantMini(v, r.x + r.w * 0.73, cy, R, s.percent);
  label(v, T(v, 'Blutkörperchen', 'red blood cell'), cx, r.y + r.h - 12, { size: 11.5, align: 'center', color: th.muted });
  label(v, T(v, 'Pflanzenzelle', 'plant cell'), r.x + r.w * 0.73, r.y + r.h - 12, { size: 11.5, align: 'center', color: th.muted });
  const vol = rbcVolume(s.percent);
  const swell = Math.max(0, Math.min(1, (vol - 1) / 0.65));
  const shrink = Math.max(0, Math.min(1, (1 - vol) / 0.45));
  const burst = s.percent <= HEMOLYSIS_END;
  const half = (x: number): number => {
    const q = x * x;
    const disc = (Math.sqrt(Math.max(0, 1 - q)) * (0.81 + 7.83 * q - 4.39 * q * q)) / 7.82;
    const ball = Math.sqrt(Math.max(0, 1 - q));
    return disc * (1 - swell) * (1 - 0.3 * shrink) + ball * swell;
  };
  const wide = R * (1 - 0.24 * swell - 0.1 * shrink);
  g.beginPath();
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const x = Math.cos(a);
    const k = 1 + shrink * 0.3 * (Math.abs(Math.cos(a * 6)) ** 8 - 0.25);
    pts.push({ x: cx + x * wide * k, y: cy + Math.sign(Math.sin(a)) * half(x) * wide * k });
  }
  pts.forEach((p, i) => {
    if (burst && i > 8 && i < 24) g.moveTo(p.x, p.y);
    else if (i) g.lineTo(p.x, p.y);
    else g.moveTo(p.x, p.y);
  });
  const color = red(v);
  g.fillStyle = withAlpha(color, burst ? 0.14 : 0.72);
  g.fill();
  g.strokeStyle = burst ? color : col.membrane;
  g.lineWidth = 3;
  g.stroke();
  // Wasser netto
  if (!s.hide) {
    const state = bloodState(s.percent);
    const out = state === 'crenated';
    const none = state === 'normal';
    const water = col.water;
    for (const side of [-1, 1]) {
      const y = cy + side * (half(0) * wide + 6);
      // Pfeile bleiben in der Karte
      const limit = side < 0 ? cy - top - 2 : r.y + r.h - 22 - cy;
      const far = cy + side * Math.max(half(0) * wide + 16, Math.min(half(0) * wide + 34, limit));
      // ohne Platz keine Pfeile (kleine Karte am Handy)
      if (burst || limit < half(0) * wide + 14) continue;
      if (none) {
        arrow(v, cx - 12, far, cx - 12, y, water, 3);
        arrow(v, cx + 12, y, cx + 12, far, water, 3);
      } else if (out) arrow(v, cx, y, cx, far, water, 4.5);
      else arrow(v, cx, far, cx, y, water, 4.5);
    }
  }
}

function stateName(v: BioView, st: BloodState): string {
  const names: Record<BloodState, [string, string]> = {
    burst: ['Hämolyse: geplatzt', 'haemolysis: burst'],
    partly: ['teilweise Hämolyse', 'partial haemolysis'],
    swollen: ['prall und geschwollen', 'swollen'],
    normal: ['normal (isotonisch)', 'normal (isotonic)'],
    crenated: ['Stechapfelform', 'spiky (crenated)'],
  };
  return T(v, ...names[st]);
}

export function drawBloodView(v: BioView, r: Rect, s: BloodSceneState): void {
  const th = v.th;
  const narrow = r.w < 620;
  const sideW = narrow ? r.w - 20 : Math.min(320, r.w * 0.36);
  const f: Rect = narrow ? { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: Math.min(r.h * 0.3, r.w * 0.72) } : { x: r.x + 10, y: r.y + 10, w: r.w - sideW - 30, h: r.h - 20 };
  field(v, f, s);
  const x = narrow ? r.x + 10 : f.x + f.w + 10;
  let y = narrow ? f.y + f.h + 10 : r.y + 10;
  const bottom = r.y + r.h - 10;
  const st = bloodState(s.percent);
  const headH = s.deep ? 142 : 76;
  const head: Rect = { x, y, w: sideW, h: headH };
  card(v, head, th.series[1]);
  let cy = cardTitle(v, head, s.hide ? T(v, 'Zustand: ?', 'State: ?') : stateName(v, st), th.series[1]);
  cy = row(v, head, cy, T(v, 'normal im Blut', 'normal in blood'), `${v.fmt.num(ISOTONIC_NACL, 1)} %`);
  if (s.deep) {
    const c = naclMolar(s.percent);
    cy = row(v, head, cy, 'c (NaCl)', `${v.fmt.num(c, 3)} mol/L`);
    cy = row(v, head, cy, T(v, 'π ideal (37 °C, i = 2)', 'π ideal (37 °C, i = 2)'), `${v.fmt.num(osmoticPressure(c, 37, 2), 1)} bar`);
    row(v, head, cy, T(v, 'Volumen V/V₀', 'volume V/V₀'), s.hide ? '?' : s.percent <= HEMOLYSIS_END ? '–' : v.fmt.num(rbcVolume(s.percent), 2));
  }
  y += headH + 10;
  const rest = bottom - y;
  const secH = Math.min(narrow ? 150 : 180, rest * 0.45);
  section(v, { x, y, w: sideW, h: secH }, s);
  y += secH + 10;
  const body = s.hide
    ? [T(v, 'Ändere den Salzgehalt. Was passiert mit den Zellen? Vergleiche mit der Pflanzenzelle.', 'Change the salt content. What happens to the cells? Compare with the plant cell.')]
    : [
        st === 'burst' || st === 'partly'
          ? T(v, 'Wasser strömt netto ein, die Membran reißt, der rote Farbstoff tritt aus.', 'Water moves in on balance, the membrane tears, the red pigment escapes.')
          : st === 'swollen'
            ? T(v, 'Wasser strömt netto ein, die Scheibe wird zur Kugel.', 'Water moves in on balance, the disc becomes a ball.')
            : st === 'normal'
              ? T(v, 'Innen und außen gleich konzentriert: Wasser geht gleich oft hinein und heraus.', 'Inside and outside equally concentrated: water moves in and out equally often.')
              : T(v, 'Wasser geht netto hinaus, die Zelle schrumpft und wird stachelig.', 'Water moves out on balance, the cell shrinks and becomes spiky.'),
        T(v, 'Ohne Zellwand kann die Zelle platzen. Eine Pflanzenzelle wird von ihrer Zellwand gehalten.', 'Without a cell wall the cell can burst. A plant cell is held by its cell wall.'),
        T(v, 'Richtwerte: Hämolyse beginnt bei etwa 0,45 %, ab etwa 0,3 % sind alle geplatzt.', 'Guide values: haemolysis starts at about 0.45%, below about 0.3% all have burst.'),
      ];
  if (bottom - y > 45) textCard(v, { x, y, w: sideW, h: bottom - y }, T(v, 'Was passiert?', 'What happens?'), body, th.series[5]!);
}
