/** Ansicht „Nährstoffe zerlegen“: Kette aus Bausteinen, Enzyme des Ortes, Leiter durch den Verdauungsweg. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { AT_PLACE, cuts, digest, PH_PLACE, PLACES, UNITS, type EnzymeId, type Nutrient, type Place, type Stage } from './model';

export interface SplitState {
  stoff: Nutrient;
  place: Place;
  /** Fortschritt 0 … 1 */
  z: number;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const smooth = (x: number): number => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const ENZ_COLOR: Record<EnzymeId, number> = { amylase: 0, maltase: 5, pepsin: 4, trypsin: 2, peptidasen: 5, lipase: 3 };

/** Enzym als Proteinklumpen mit Tasche (Modell), Mund der Tasche zeigt nach `dir` */
function enzyme(v: PanelView, x: number, y: number, r: number, id: EnzymeId, dir: number, name = true): void {
  const g = v.g;
  const col = v.th.series[ENZ_COLOR[id]]!;
  g.save();
  g.translate(x, y);
  g.rotate(dir);
  const n = 40;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = 0.55 + (i / n) * (Math.PI * 2 - 1.1);
    const rr = r * (1 + 0.09 * Math.sin(a * 5 + ENZ_COLOR[id]));
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.lineTo(r * 0.3, 0);
  g.closePath();
  const grad = g.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.2);
  grad.addColorStop(0, mixColor(col, '#ffffff', 0.55));
  grad.addColorStop(1, mixColor(col, '#000000', v.th.dark ? 0.15 : 0.1));
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 3;
  g.fillStyle = grad;
  g.fill();
  g.restore();
  if (name) label(v, v.tr(`e_${id}`), x, y + r + 11, { size: 12.5, weight: 650, align: 'center', halo: true });
}

function unit(v: PanelView, stoff: Nutrient, i: number, x: number, y: number, r: number): void {
  const g = v.g;
  if (stoff === 'staerke') {
    // Zuckerbaustein als Sechseck
    const col = v.th.series[0]!;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g.closePath();
    const grad = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.2);
    grad.addColorStop(0, mixColor(col, '#ffffff', 0.6));
    grad.addColorStop(1, col);
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = mixColor(col, '#000000', 0.35);
    g.lineWidth = 1.4;
    g.stroke();
  } else {
    drawSphere(g, x, y, r, v.th.series[[4, 1, 2, 3, 0, 5][i % 6]!]!, { dark: v.th.dark });
  }
}

function bond(v: PanelView, a: { x: number; y: number }, b: { x: number; y: number }, w: number, curved = false): void {
  const g = v.g;
  g.strokeStyle = withAlpha(v.th.text, 0.65);
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(a.x, a.y);
  if (curved) g.bezierCurveTo(a.x + 30, a.y + (b.y - a.y) * 0.6, b.x - 30, b.y - (b.y - a.y) * 0.6, b.x, b.y);
  else g.lineTo(b.x, b.y);
  g.stroke();
}

/** Zeitpunkt, zu dem die j-te von n Bindungen getrennt wird */
const cutTime = (j: number, n: number): number => 0.12 + (0.75 * (j + 0.5)) / n;

/** Kette zeichnen; gibt die Orte der neuen Schnittstellen zurück */
function chain(v: PanelView, r: Rect, s: SplitState, from: Stage, to: Stage, z: number): { x: number; y: number }[] {
  const g = v.g;
  const rows = r.w < 420 ? 2 : 1;
  const per = UNITS / rows;
  const d = Math.min(rows === 1 ? 42 : 40, (r.w - 16) / (per + (per - 1) * 0.55));
  const rad = d * 0.43;
  const old = cuts(from);
  const fresh = cuts(to).filter((c) => !old.includes(c));
  const amount = (i: number): number => (old.includes(i) ? 1 : fresh.includes(i) ? smooth((z - cutTime(fresh.indexOf(i), fresh.length)) / 0.09) : 0);
  const pos: { x: number; y: number }[] = [];
  const cy = r.y + r.h / 2;
  for (let row = 0; row < rows; row++) {
    let extra = 0;
    let total = 0;
    for (let k = 0; k < per - 1; k++) total += amount(row * per + k) * d * 0.55;
    const x0 = r.x + r.w / 2 - ((per - 1) * d + total) / 2;
    for (let k = 0; k < per; k++) {
      const i = row * per + k;
      const float = v.still ? 0 : Math.sin(v.time * 1.3 + i * 0.9) * 1.5;
      pos.push({ x: x0 + k * d + extra, y: cy + (rows === 2 ? (row - 0.5) * d * 2.6 : 0) + Math.sin(k * 1.15) * d * 0.4 + float });
      extra += amount(i) * d * 0.55;
    }
  }
  const joints: { x: number; y: number }[] = [];
  for (let i = 0; i < UNITS - 1; i++) {
    const a = pos[i]!;
    const b = pos[i + 1]!;
    const am = amount(i);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const wrapRow = rows === 2 && i === per - 1;
    if (am < 0.05) bond(v, a, b, Math.max(3, rad * 0.45), wrapRow);
    const j = fresh.indexOf(i);
    if (j >= 0) {
      joints[j] = mid;
      const since = z - cutTime(j, fresh.length);
      if (since > 0 && since < 0.07) {
        g.strokeStyle = v.th.series[3]!;
        g.lineWidth = 2.5;
        for (let k = 0; k < 7; k++) {
          const q = (k / 7) * Math.PI * 2;
          const l = 6 + since * 200;
          g.beginPath();
          g.moveTo(mid.x + Math.cos(q) * l * 0.5, mid.y + Math.sin(q) * l * 0.5);
          g.lineTo(mid.x + Math.cos(q) * l, mid.y + Math.sin(q) * l);
          g.stroke();
        }
      }
    }
  }
  pos.forEach((q, i) => unit(v, s.stoff, i, q.x, q.y, rad));
  return joints;
}

/** Fettmoleküle: Glycerin (3 Kugeln) mit drei Fettsäureketten; Lipase trennt die Ketten ab */
function fats(v: PanelView, r: Rect, from: Stage, to: Stage, z: number): { x: number; y: number }[] {
  const g = v.g;
  const narrow = r.w < 420;
  const n = 2;
  const boxW = narrow ? r.w : r.w / n;
  const boxH = narrow ? r.h / n : r.h;
  const joints: { x: number; y: number }[] = [];
  const k = Math.min(boxW / 215, boxH / 112, 1.35);
  const amount = (j: number): number => (from === 'teile' ? 1 : to === 'teile' ? smooth((z - cutTime(j, 3 * n)) / 0.1) : 0);
  for (let m = 0; m < n; m++) {
    const cx = r.x + (narrow ? r.w / 2 : (m + 0.5) * boxW);
    const cy = r.y + (narrow ? (m + 0.5) * boxH : r.h / 2);
    const gx = cx - 78 * k;
    const ys = [-34, 0, 34].map((dy) => cy + dy * k);
    g.strokeStyle = withAlpha(v.th.text, 0.65);
    g.lineWidth = 6 * k;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(gx, ys[0]!);
    g.lineTo(gx, ys[2]!);
    g.stroke();
    ys.forEach((y, i) => {
      const j = m * 3 + i;
      const a = amount(j);
      const tx = gx + (26 + a * 24) * k;
      const wob = v.still ? 0 : Math.sin(v.time * 1.4 + j * 1.7) * 3 * a;
      const ty = y + wob;
      if (a < 0.05) bond(v, { x: gx, y }, { x: tx, y: ty }, 4 * k);
      const joint = { x: gx + 13 * k, y };
      if (to === 'teile' && from !== 'teile') joints[j] = joint;
      g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.15);
      g.lineWidth = 5 * k;
      g.beginPath();
      for (let q = 0; q <= 8; q++) g.lineTo(tx + q * 13 * k, ty + (q % 2 ? -5 : 5) * k);
      g.stroke();
      for (let q = 0; q <= 8; q++) drawSphere(g, tx + q * 13 * k, ty + (q % 2 ? -5 : 5) * k, 5 * k, v.th.series[3]!, { dark: v.th.dark });
      drawSphere(g, tx - 3 * k, ty + 5 * k, 6 * k, v.th.series[1]!, { dark: v.th.dark });
    });
    for (const y of ys) drawSphere(g, gx, y, 11 * k, v.th.series[2]!, { dark: v.th.dark });
  }
  return joints;
}

function reaction(v: PanelView, r: Rect, s: SplitState): void {
  const g = v.g;
  const d = digest(s.stoff, s.place);
  card(v, r);
  const tintAt = s.place === 'magen' ? v.th.series[3]! : s.place === 'mund' ? v.th.series[1]! : v.th.series[0]!;
  const base = v.th.dark ? '#0d1420' : '#ffffff';
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, mixColor(tintAt, base, 0.93));
  gr.addColorStop(1, mixColor(tintAt, base, 0.8));
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
  // Darmwand mit Zotten als Unterrand
  if (s.place === 'wand') {
    g.fillStyle = mixColor(v.th.series[1]!, base, 0.6);
    for (let x = r.x - 6; x < r.x + r.w; x += 26) {
      roundRect(g, x, r.y + r.h - 34, 20, 50, 10);
      g.fill();
    }
  }
  g.restore();

  // Ortsleiste
  const n = PLACES.length;
  const cw = (r.w - 16 - (n - 1) * 5) / n;
  PLACES.forEach((pl, i) => {
    const q: Rect = { x: r.x + 8 + i * (cw + 5), y: r.y + 8, w: cw, h: 30 };
    chip(v, q, v.tr(`pl_${pl}`), pl === s.place, v.th.series[0]!, 13);
    v.hit(`pl_${pl}`, q, v.tr(`pl_${pl}`));
  });
  const ph = PH_PLACE[s.place];
  label(v, v.tr('phValue', { p: ph[0] === ph[1] ? v.fmt.num(ph[0], 0) : v.tr('range', { a: v.fmt.num(ph[0], 0), b: v.fmt.num(ph[1], 0) }) }), r.x + r.w - 12, r.y + 52, { size: 13, weight: 650, align: 'right' });
  label(v, v.tr(`n_${s.stoff}`), r.x + 12, r.y + 52, { size: 14, weight: 700 });

  // unten bleibt Platz, damit die Enzyme die Fettmoleküle nicht verdecken
  const area: Rect = { x: r.x + 6, y: r.y + 64, w: r.w - 12, h: r.h - (s.stoff === 'fett' ? 140 : 96) };
  const z = v.hide ? 0 : s.z;
  const joints = s.stoff === 'fett' ? fats(v, area, d.from, v.hide ? d.from : d.to, z) : chain(v, area, s, d.from, v.hide ? d.from : d.to, z);
  if (!v.hide) {
    const enz = AT_PLACE[s.place];
    const rad = Math.max(22, Math.min(32, r.w * 0.065));
    const rest = { x: r.x + rad + 14, y: r.y + r.h - rad - 30 };
    if (d.enzyme && joints.length) {
      // das passende Enzym wandert von Schnittstelle zu Schnittstelle
      const m = joints.length;
      let j = 0;
      while (j < m && z > cutTime(j, m)) j++;
      const prev = j === 0 ? rest : joints[j - 1]!;
      const next = j < m ? joints[j]! : rest;
      const t0 = j === 0 ? 0 : cutTime(j - 1, m);
      const t1 = j < m ? cutTime(j, m) : t0 + 0.12;
      const k = smooth((z - t0) / (t1 - t0));
      const off = (p: { x: number; y: number }) => (p === rest ? p : { x: p.x, y: p.y + rad + 8 });
      const a = off(prev);
      const b = off(next);
      enzyme(v, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, rad, d.enzyme, -Math.PI / 2);
    }
    // die übrigen Enzyme des Ortes schwimmen nur vorbei
    enz
      .filter((e) => e !== d.enzyme)
      .forEach((e, i) => {
        const t = v.still ? 0.4 : v.time * 0.35;
        const x = r.x + r.w * (0.78 - i * 0.28) + Math.sin(t * 1.7 + i * 2) * 16;
        const y = r.y + r.h - rad - 34 + Math.sin(t * 2.3 + i) * 7;
        enzyme(v, x, y, rad * 0.85, e, -Math.PI / 2 + Math.sin(t + i) * 0.5);
        if (!d.enzyme) label(v, `✕ ${v.tr('cNo')}`, x, y - rad - 6, { size: 12.5, weight: 700, align: 'center', color: v.th.series[1], halo: true });
      });
  } else {
    label(v, '?', r.x + r.w / 2, r.y + r.h - 40, { size: 40, weight: 750, align: 'center', color: v.th.series[4] });
  }
}

function info(v: PanelView, r: Rect, s: SplitState, inner: number): void {
  const d = digest(s.stoff, s.place);
  const col = d.enzyme ? v.th.series[ENZ_COLOR[d.enzyme]]! : v.th.series[1]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const title = v.hide ? v.tr('cHidden') : d.enzyme ? v.tr('cEnzyme', { e: v.tr(`e_${d.enzyme}`) }) : v.tr(d.from === 'teile' ? 'cNothing' : 'cNoEnzyme');
    let y = cardTitle(v, r, title, col);
    const w = r.w - 2 * inner;
    if (v.hide) {
      paragraph(v, v.tr('cAsk'), r.x + inner, y, w, { size: 13.5, maxH: r.y + r.h - y - 6 });
      return;
    }
    const line = d.from === d.to ? v.tr('cFrom', { s: v.tr(`sg_${d.from}`) }) : `${v.tr(`sg_${d.from}`)} → ${v.tr(`sg_${d.to}`)}`;
    y += paragraph(v, line, r.x + inner, y, w, { size: 13.5, weight: 700 }) + 4;
    y += paragraph(v, v.tr(`x_${s.stoff}_${s.place}`), r.x + inner, y, w, { size: 13.5, maxH: r.y + r.h - y - 6 });
    if (r.y + r.h - y > 24) label(v, v.tr('cModel'), r.x + inner, r.y + r.h - 13, { size: 11.5, color: v.th.muted });
  });
}

function ladder(v: PanelView, r: Rect, s: SplitState): void {
  const g = v.g;
  card(v, r);
  const tall = r.h > 220;
  const top = tall ? cardTitle(v, r, v.tr('cLadder')) : r.y + 6;
  const h = (r.y + r.h - 6 - top) / PLACES.length;
  PLACES.forEach((pl, i) => {
    const d = digest(s.stoff, pl);
    const q: Rect = { x: r.x + 8, y: top + i * h + 2, w: r.w - 16, h: h - 6 };
    const on = pl === s.place;
    const c = v.th.series[0]!;
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.fillStyle = on ? withAlpha(c, v.th.dark ? 0.26 : 0.12) : withAlpha(v.th.text, 0.035);
    g.fill();
    g.strokeStyle = on ? c : withAlpha(v.th.text, 0.1);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    v.hit(`pl_${pl}`, q);
    const res = v.hide ? '?' : d.enzyme ? `${v.tr(`e_${d.enzyme}`)} → ${v.tr(`sg_${d.to}`)}` : '–';
    const w = q.w - 20;
    if (tall) {
      const lines = wrap(v, res, w, 12.5).slice(0, 3);
      const y = q.y + q.h / 2 - lines.length * 7.5;
      label(v, v.tr(`pl_${pl}`), q.x + 10, y, { size: 13, weight: 700 });
      lines.forEach((l, k) => label(v, l, q.x + 10, y + 17 + k * 15, { size: 12.5, color: v.th.muted }));
    } else {
      const head = v.tr(`pl_${pl}`);
      label(v, head, q.x + 10, q.y + q.h / 2, { size: fit(v, head, 12.5, 82, 700), weight: 700 });
      label(v, res, q.x + 96, q.y + q.h / 2, { size: fit(v, res, 12.5, w - 86), color: v.th.muted });
    }
    if (tall && i < PLACES.length - 1) label(v, '↓', q.x + q.w - 14, q.y + q.h + 3, { size: 13, color: v.th.muted, align: 'center' });
  });
}

export function drawSplit(v: PanelView, r: Rect, s: SplitState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a: Rect = { x: pad, y: pad, w: full, h: Math.round(H * 0.47) };
    const b: Rect = { x: pad, y: a.y + a.h + gap, w: full, h: Math.round(H * 0.28) };
    reaction(v, a, s);
    info(v, b, s, inner);
    ladder(v, { x: pad, y: b.y + b.h + gap, w: full, h: r.h - pad - b.y - b.h - gap }, s);
  } else {
    const side = Math.round(full * 0.3);
    const a: Rect = { x: pad, y: pad, w: full - side - gap, h: Math.round(H * 0.67) };
    reaction(v, a, s);
    info(v, { x: pad, y: a.y + a.h + gap, w: a.w, h: H - a.h - gap }, s, inner);
    ladder(v, { x: a.x + a.w + gap, y: pad, w: side, h: H }, s);
  }
}
