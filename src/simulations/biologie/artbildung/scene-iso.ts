/** Ansicht „Isolation“: sechs Beispiele als Karten, Zuordnung zu den Schranken durch Ziehen oder Antippen. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { card, clipTo, fit, frame, label, measure, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawChiffchaff, drawMeadowPipit, drawWaterPipit, drawWillowWarbler } from './art-birds';
import { drawBeetle, drawGrassFrog, drawPondFrog, drawUrchin } from './art-small';
import { ell, lin, line, rnd, type G } from './art-util';
import { BARRIER_OF, BARRIERS, CARD_ORDER, EXAMPLES, isRight, readAssign, rightCount, type Barrier, type Example } from './model';
import { ART, drawAnimal } from './tier';

export interface IsoState {
  sel: Example | null;
  zu: string;
  /** gerade gezogene Karte */
  drag: { ex: Example; x: number; y: number } | null;
}

function sky(g: G, r: Rect, dark: boolean): void {
  g.fillStyle = lin(g, 0, r.y, 0, r.y + r.h, dark ? ['#182539', '#243449'] : ['#cfe8f8', '#f2f9fc']);
  g.fillRect(r.x, r.y, r.w, r.h);
}
function grassStrip(g: G, r: Rect, y: number, dark: boolean): void {
  g.fillStyle = lin(g, 0, y, 0, r.y + r.h, dark ? ['#2c4526', '#1d3019'] : ['#9bc96e', '#6e9f48']);
  g.fillRect(r.x, y, r.w, r.y + r.h - y);
}

/** Zeichnung in ein Feld w × h so einpassen, dass Mitte unten bei (cx, by) liegt */
function place(g: G, draw: (g: G) => void, cx: number, by: number, width: number, w: number, ground: number, flip = false): void {
  const k = width / w;
  g.save();
  g.translate(cx, by);
  g.scale(flip ? -k : k, k);
  g.translate(-w / 2, -ground);
  draw(g);
  g.restore();
}

function photoOr(v: PanelView, key: 'zilpzalp' | 'fitis', draw: (g: G) => void, cx: number, by: number, width: number, flip = false): void {
  const img = v.image(key);
  const g = v.g;
  if (!img) return place(g, draw, cx, by, width, 100, 93, flip);
  const k = width / img.width;
  g.save();
  g.translate(cx, by);
  if (flip) g.scale(-1, 1);
  g.drawImage(img, -width / 2, -img.height * k * 0.95, width, img.height * k);
  g.restore();
}

function months(v: PanelView, r: Rect): void {
  const g = v.g;
  const names = v.tr('mon').split('|');
  const w = r.w / names.length;
  const h = r.h;
  roundRect(g, r.x, r.y, r.w, h, 5);
  g.fillStyle = withAlpha(v.th.dark ? '#0d141f' : '#ffffff', 0.85);
  g.fill();
  const bar = (from: number, to: number, color: string, row: number) => {
    roundRect(g, r.x + from * w, r.y + 1.5 + row * (h / 2 - 1), (to - from) * w, h / 2 - 2.5, 3);
    g.fillStyle = color;
    g.fill();
  };
  bar(1.1, 3, v.th.dark ? '#b08050' : '#a87240', 0);
  bar(4, 6, v.th.dark ? '#7fae33' : '#6f9f27', 1);
  names.forEach((n, i) => label(v, n, r.x + (i + 0.5) * w, r.y + h / 2 + 0.5, { size: Math.min(11, h * 0.7), align: 'center', weight: 700, halo: false }));
}

function note(g: G, x: number, y: number, s: number, color: string): void {
  ell(g, x, y, s * 0.55, s * 0.4, color, -0.4);
  g.strokeStyle = color;
  g.lineWidth = Math.max(1, s * 0.16);
  g.beginPath();
  g.moveTo(x + s * 0.45, y - s * 0.1);
  g.lineTo(x + s * 0.45, y - s * 1.5);
  g.lineTo(x + s * 1.1, y - s * 1.1);
  g.stroke();
}

/** Schlüssel mit Spitze (0 = Dreieck, 1 = Rundung) und passendes Schloss */
function keyShape(g: G, x: number, y: number, s: number, kind: 0 | 1, color: string): void {
  g.beginPath();
  g.moveTo(x - s, y - s * 0.45);
  g.lineTo(x, y - s * 0.45);
  if (kind === 0) g.lineTo(x + s * 0.8, y);
  else g.arc(x, y, s * 0.45, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x, y + s * 0.45);
  g.lineTo(x - s, y + s * 0.45);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}
function lockShape(g: G, x: number, y: number, s: number, kind: 0 | 1, color: string): void {
  g.beginPath();
  g.moveTo(x + s * 1.3, y - s * 0.85);
  g.lineTo(x, y - s * 0.85);
  g.lineTo(x, y - s * 0.45);
  if (kind === 0) g.lineTo(x + s * 0.8, y);
  else g.arc(x, y, s * 0.45, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x, y + s * 0.45);
  g.lineTo(x, y + s * 0.85);
  g.lineTo(x + s * 1.3, y + s * 0.85);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

/** Kleine Szene eines Beispiels (ohne Namen der Schranke) */
export function exampleScene(v: PanelView, ex: Example, r: Rect, names = true): void {
  const g = v.g;
  const dark = v.th.dark;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.clip();
  sky(g, r, dark);
  const small = r.h < 70;
  const name = (text: string, cx: number, y: number, maxW: number) => {
    if (!names || small) return;
    const size = fit(v, text, 11.5, maxW, 700);
    const w = measure(v, text, size, 700) + 10;
    roundRect(g, cx - w / 2, y - 8, w, 16, 8);
    g.fillStyle = withAlpha(dark ? '#0d141f' : '#ffffff', 0.85);
    g.fill();
    label(v, text, cx, y + 0.5, { size, weight: 700, align: 'center' });
  };
  const half = r.w / 2;
  const x1 = r.x + half * 0.5;
  const x2 = r.x + half * 1.5;
  if (ex === 'frosch') {
    const by = r.y + r.h * 0.74;
    grassStrip(g, r, by - r.h * 0.1, dark);
    // Teich rechts
    ell(g, x2, by, half * 0.48, r.h * 0.09, dark ? '#23506b' : '#6fb0d0');
    const w = Math.min(half * 0.94, r.h * 0.82);
    place(g, drawGrassFrog, x1, by + 2, w, 100, 74);
    place(g, drawPondFrog, x2, by + 2, w, 100, 74, true);
    if (names && !small) months(v, { x: r.x + r.w * 0.2, y: r.y + r.h - 20, w: r.w * 0.6, h: 17 });
    name(v.tr('grass'), x1, r.y + 10, half - 8);
    name(v.tr('pond'), x2, r.y + 10, half - 8);
  } else if (ex === 'pieper') {
    // links Gebirge, rechts Wiese
    g.fillStyle = dark ? '#2b3a4e' : '#8ca3bd';
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    g.lineTo(r.x, r.y + r.h * 0.55);
    g.lineTo(r.x + half * 0.45, r.y + r.h * 0.16);
    g.lineTo(r.x + half * 0.72, r.y + r.h * 0.45);
    g.lineTo(r.x + half * 0.92, r.y + r.h * 0.3);
    g.lineTo(r.x + half * 1.25, r.y + r.h);
    g.fill();
    g.fillStyle = dark ? '#c9d4e4' : '#ffffff';
    g.beginPath();
    g.moveTo(r.x + half * 0.45, r.y + r.h * 0.16);
    g.lineTo(r.x + half * 0.6, r.y + r.h * 0.31);
    g.lineTo(r.x + half * 0.47, r.y + r.h * 0.27);
    g.lineTo(r.x + half * 0.3, r.y + r.h * 0.31);
    g.fill();
    g.fillStyle = dark ? '#2c4526' : '#9bc96e';
    g.beginPath();
    g.moveTo(r.x + half * 0.85, r.y + r.h);
    g.quadraticCurveTo(r.x + half * 1.2, r.y + r.h * 0.55, r.x + r.w, r.y + r.h * 0.62);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.fill();
    // Fels unter dem Bergpieper
    ell(g, x1, r.y + r.h * 0.92, half * 0.36, r.h * 0.13, dark ? '#4a5260' : '#a7a49c');
    for (let i = 0; i < 24; i++) line(g, `M${x2 - half * 0.45 + rnd(i, 3) * half * 0.9} ${r.y + r.h - 2}q${(rnd(i, 4) - 0.5) * 6} -6 ${(rnd(i, 5) - 0.5) * 9} ${-9 - rnd(i, 6) * 7}`, dark ? '#4f7a3c' : '#4f8a33', 1.1);
    const w = Math.min(half * 0.9, r.h * 0.74);
    place(g, drawWaterPipit, x1, r.y + r.h * 0.84, w, 100, 93);
    place(g, drawMeadowPipit, x2, r.y + r.h * 0.9, w, 100, 93, true);
    name(v.tr('bergp'), x1, r.y + 10, half - 6);
    name(v.tr('wiesp'), x2, r.y + 10, half - 6);
  } else if (ex === 'saenger') {
    const by = r.y + r.h * 0.95;
    line(g, `M${r.x} ${by - 3}Q${r.x + r.w / 2} ${by + 4} ${r.x + r.w} ${by - 4}`, dark ? '#6d5540' : '#6d5039', 3.5);
    const w = Math.min(half * 0.82, r.h * 0.68);
    photoOr(v, 'zilpzalp', drawChiffchaff, x1 - half * 0.12, by - 2, w);
    photoOr(v, 'fitis', drawWillowWarbler, x2 + half * 0.12, by - 2, w, true);
    const c1 = v.th.series[0]!;
    const c2 = v.th.series[3]!;
    const s = Math.max(3.5, r.h * 0.05);
    // gleichbleibende Töne gegen abfallende Töne
    for (let i = 0; i < 4; i++) note(g, x1 - half * 0.05 + i * s * 2.4, r.y + r.h * 0.42 + (i % 2) * s * 1.6, s, c1);
    for (let i = 0; i < 4; i++) note(g, x2 - half * 0.46 + i * s * 2.2, r.y + r.h * 0.31 + i * s * 1.2, s * (1 - i * 0.08), c2);
    name(v.tr('zilp'), x1, r.y + 10, half - 6);
    name(v.tr('fitis'), x2, r.y + 10, half - 6);
  } else if (ex === 'kaefer') {
    grassStrip(g, r, r.y + r.h * 0.62, dark);
    const c1 = v.th.series[2]!;
    const c2 = v.th.series[3]!;
    const bs = Math.min(r.h * 0.34, half * 0.36);
    drawBeetle(g, x1, r.y + r.h * 0.34, bs, -0.2, mixColor(c1, '#000000', 0.2), 0);
    drawBeetle(g, x2, r.y + r.h * 0.34, bs, Math.PI + 0.2, mixColor(c2, '#000000', 0.15), 1);
    // Schlüssel der Art 1 passt nicht in das Schloss der Art 2
    const s = Math.min(r.h * 0.13, r.w * 0.09);
    const y = r.y + r.h * 0.78;
    roundRect(g, r.x + r.w / 2 - s * 3.6, y - s * 1.2, s * 7.2, s * 2.4, 6);
    g.fillStyle = withAlpha(dark ? '#0d141f' : '#ffffff', 0.9);
    g.fill();
    keyShape(g, r.x + r.w / 2 - s * 1.5, y, s, 0, mixColor(c1, dark ? '#ffffff' : '#000000', 0.15));
    lockShape(g, r.x + r.w / 2 + s * 1.5, y, s, 1, mixColor(c2, dark ? '#ffffff' : '#000000', 0.15));
    label(v, '✗', r.x + r.w / 2 + s * 0.45, y + 0.5, { size: s * 1.5, weight: 800, align: 'center', color: v.th.series[1] });
    name(v.tr('species1'), x1, r.y + 10, half - 6);
    name(v.tr('species2'), x2, r.y + 10, half - 6);
  } else if (ex === 'seeigel') {
    g.fillStyle = lin(g, 0, r.y, 0, r.y + r.h, dark ? ['#0f2a40', '#0b1c2c'] : ['#a8dcec', '#6bb4d2']);
    g.fillRect(r.x, r.y, r.w, r.h);
    ell(g, r.x + r.w * 0.2, r.y + r.h * 1.04, r.w * 0.34, r.h * 0.22, dark ? '#5a4e38' : '#e5cf9a');
    drawUrchin(g, r.x + r.w * 0.18, r.y + r.h * 0.66, Math.min(r.h * 0.34, r.w * 0.16));
    // Eizelle mit Erkennungsstellen
    const R = Math.min(r.h * 0.3, r.w * 0.15);
    const ex0 = r.x + r.w * 0.55;
    const ey = r.y + r.h * 0.52;
    ell(g, ex0, ey, R * 1.25, R * 1.25, withAlpha('#ffffff', 0.3));
    const gr = g.createRadialGradient(ex0 - R * 0.3, ey - R * 0.3, R * 0.1, ex0, ey, R);
    gr.addColorStop(0, '#ffe7a8');
    gr.addColorStop(1, '#e9a93e');
    ell(g, ex0, ey, R, R, gr);
    g.fillStyle = dark ? '#0f2a40' : '#a8dcec';
    for (const a of [-0.6, 0, 0.6]) {
      const px = ex0 + Math.cos(a) * R * 1.02;
      const py = ey + Math.sin(a) * R * 1.02;
      g.beginPath();
      g.moveTo(px - Math.cos(a - 0.3) * R * 0.02, py - R * 0.16);
      g.lineTo(px - Math.cos(a) * R * 0.3, py - Math.sin(a) * R * 0.3);
      g.lineTo(px, py + R * 0.16);
      g.fill();
    }
    const sperm = (x: number, y: number, kind: 0 | 1, color: string) => {
      line(g, `M${x + R * 0.3} ${y}q${R * 0.25} ${-R * 0.25} ${R * 0.5} 0t${R * 0.5} 0t${R * 0.4} 0`, color, 1.6);
      g.beginPath();
      if (kind === 0) {
        g.moveTo(x - R * 0.28, y);
        g.lineTo(x + R * 0.08, y - R * 0.18);
      } else g.arc(x, y, R * 0.19, Math.PI * 0.5, Math.PI * 1.5);
      g.lineTo(x + R * 0.08, y - R * 0.18);
      g.quadraticCurveTo(x + R * 0.48, y, x + R * 0.08, y + R * 0.18);
      g.closePath();
      g.fillStyle = color;
      g.fill();
    };
    const good = mixColor(v.th.series[2]!, dark ? '#ffffff' : '#000000', 0.15);
    const bad = mixColor(v.th.series[4]!, dark ? '#ffffff' : '#000000', 0.15);
    sperm(ex0 + R * 1.5, ey - R * 0.55, 0, good);
    sperm(ex0 + R * 1.55, ey + R * 0.7, 1, bad);
    const mx = Math.min(r.x + r.w - 9, ex0 + R * 3.2);
    label(v, '✓', mx, ey - R * 0.55, { size: 15, weight: 800, align: 'center', color: v.th.series[2], halo: true });
    label(v, '✗', mx, ey + R * 0.7, { size: 15, weight: 800, align: 'center', color: v.th.series[1], halo: true });
  } else {
    const ground = r.y + r.h - 5;
    grassStrip(g, r, ground - r.h * 0.1, dark);
    const s = Math.min((r.w * 0.33) / (ART.maultier.w * ART.maultier.cm), (r.h * 0.9) / (ART.maultier.h * ART.maultier.cm));
    drawAnimal(v, 'pferd', r.x + r.w * 0.17, ground - r.h * 0.04, s * ART.pferd.cm * 0.92);
    drawAnimal(v, 'esel', r.x + r.w * 0.84, ground - r.h * 0.04, s * ART.esel.cm, true);
    drawAnimal(v, 'maultier', r.x + r.w * 0.5, ground, s * ART.maultier.cm * 1.06);
    if (names) {
      label(v, '→', r.x + r.w * 0.31, r.y + r.h * 0.22, { size: 17, weight: 800, align: 'center', halo: true });
      label(v, '←', r.x + r.w * 0.69, r.y + r.h * 0.22, { size: 17, weight: 800, align: 'center', halo: true });
    }
  }
  g.restore();
}

function exampleCard(v: PanelView, r: Rect, ex: Example, s: IsoState, narrow: boolean): void {
  const g = v.g;
  const placed = readAssign(s.zu)[EXAMPLES.indexOf(ex)]!;
  const sel = s.sel === ex;
  const right = placed > 0 && isRight(s.zu, ex);
  const color = placed && !v.hide ? (right ? v.th.series[2]! : v.th.series[1]!) : sel ? v.th.series[0]! : null;
  g.save();
  softShadow(g, v.th.dark);
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
  g.fill();
  g.restore();
  g.strokeStyle = color ?? withAlpha(v.th.text, 0.14);
  g.lineWidth = sel ? 3 : color ? 2 : 1;
  g.stroke();
  const text = v.tr(`cap_${ex}`);
  const size = narrow ? 12 : 12.5;
  const lines = wrap(v, text, r.w - 12, size, 600);
  const capH = Math.min(3, lines.length) * (size * 1.25) + 8;
  exampleScene(v, ex, { x: r.x + 5, y: r.y + 5, w: r.w - 10, h: r.h - capH - 7 }, !placed);
  paragraph(v, text, r.x + 7, r.y + r.h - capH + 1, r.w - 12, { size, weight: 600, lineHeight: Math.round(size * 1.25), maxH: capH });
  if (placed && r.h < 115) {
    // enge Karten: nur ein kleines Zeichen, die Szene bleibt frei
    if (!v.hide) label(v, right ? '✓' : '✗', r.x + r.w - 14, r.y + 15, { size: 17, weight: 800, align: 'center', color: right ? v.th.series[2] : v.th.series[1], halo: true });
  } else if (placed) {
    // Plakette mit der gewählten Schranke
    const name = `${v.hide ? '' : right ? '✓ ' : '✗ '}${v.tr(`b_${BARRIERS[placed - 1]!}`).replace('-|', '').replace('|', ' ')}`;
    const fs = fit(v, name, 12, r.w - 26, 750);
    const w = measure(v, name, fs, 750) + 16;
    const y = r.y + 8;
    const bx = r.x + (r.w - w) / 2;
    roundRect(g, bx, y, w, 19, 9.5);
    g.fillStyle = v.th.dark ? '#0f1620' : '#ffffff';
    g.fill();
    g.strokeStyle = color ?? v.th.muted;
    g.lineWidth = 1.6;
    g.stroke();
    label(v, name, r.x + r.w / 2, y + 10, { size: fs, weight: 750, align: 'center' });
  }
  v.hit(`karte_${ex}`, r, text);
  v.grab(`karte_${ex}`, r, () => {});
}

function slot(v: PanelView, r: Rect, b: Barrier, s: IsoState, narrow: boolean): void {
  const g = v.g;
  const a = readAssign(s.zu);
  const idx = BARRIERS.indexOf(b) + 1;
  const ex = EXAMPLES.find((_, i) => a[i] === idx);
  const hover = !!s.drag && s.drag.x >= r.x && s.drag.x <= r.x + r.w && s.drag.y >= r.y && s.drag.y <= r.y + r.h;
  const right = ex ? BARRIER_OF[ex] === b : false;
  const color = ex && !v.hide ? (right ? v.th.series[2]! : v.th.series[1]!) : v.th.series[0]!;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(color, hover ? 0.3 : v.th.dark ? 0.14 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(color, ex || hover ? 0.95 : 0.55);
  g.lineWidth = hover ? 2.5 : 1.5;
  g.setLineDash(ex ? [] : [5, 4]);
  g.stroke();
  g.setLineDash([]);
  // schmal: die Gruppe „danach“ steht im Fach selbst
  const lines = v.tr(narrow && b === 'danach' ? 'after' : `b_${b}`).split('|');
  const lh = 13.5;
  lines.forEach((t, i) => label(v, t, r.x + r.w / 2, r.y + 10 + i * lh, { size: fit(v, t, 12.5, r.w - 5, 750), weight: 750, align: 'center' }));
  const top = r.y + 10 + lines.length * lh - 4;
  const inner: Rect = { x: r.x + 4, y: top, w: r.w - 8, h: r.y + r.h - top - 4 };
  if (ex && inner.h > 18) {
    exampleScene(v, ex, inner, false);
    if (!v.hide) label(v, right ? '✓' : '✗', inner.x + 9, inner.y + 10, { size: 15, weight: 800, align: 'center', color: right ? v.th.series[2] : v.th.series[1], halo: true });
  } else if (inner.h > 18) label(v, '?', r.x + r.w / 2, inner.y + inner.h / 2, { size: 18, weight: 700, align: 'center', color: withAlpha(v.th.muted, 0.8) });
  v.hit(`slot_${b}`, r, lines.join(' ').replace('- ', ''));
}

function explain(v: PanelView, r: Rect, s: IsoState, inner: number): void {
  const done = rightCount(s.zu) === EXAMPLES.length;
  let text = v.tr('iso_pick');
  let col = v.th.series[0]!;
  if (s.sel) {
    const placed = readAssign(s.zu)[EXAMPLES.indexOf(s.sel)]!;
    if (!placed) text = v.tr('iso_now');
    else if (v.hide) text = v.tr('iso_pick');
    else if (isRight(s.zu, s.sel)) {
      text = v.tr(`is_${BARRIER_OF[s.sel]}`);
      col = v.th.series[2]!;
    } else {
      text = v.tr('iso_no');
      col = v.th.series[1]!;
    }
  }
  if (done && !v.hide) text = `${s.sel ? v.tr(`is_${BARRIER_OF[s.sel]}`) : ''} ${v.tr('iso_done')}`.trim();
  card(v, r, col);
  clipTo(v, r, () => {
    const h = paragraph(v, text, 0, 0, r.w - 2 * inner, { size: 14, weight: 600, maxH: r.h - 10, draw: false });
    paragraph(v, text, r.x + inner, r.y + Math.max(5, (r.h - h) / 2), r.w - 2 * inner, { size: 14, weight: 600, maxH: r.h - 8 });
  });
}

export function drawIsolation(v: PanelView, r: Rect, s: IsoState): void {
  const f = frame(r);
  const { pad, inner, narrow } = f;
  const gap = narrow ? 6 : 10;
  const full = r.w - 2 * pad;
  const cols = narrow ? 2 : 3;
  const rows = CARD_ORDER.length / cols;
  const textH = narrow ? 70 : 56;
  const slotH = narrow ? 68 : 84;
  const slotRows = narrow ? 2 : 1;
  const headH = 18;
  const barH = slotRows * slotH + (slotRows - 1) * 6 + headH;
  const cardH = (r.h - 2 * pad - barH - textH - (rows + 1) * gap) / rows;
  const cw = (full - (cols - 1) * gap) / cols;
  CARD_ORDER.forEach((ex, i) => exampleCard(v, { x: pad + (i % cols) * (cw + gap), y: pad + Math.floor(i / cols) * (cardH + gap), w: cw, h: cardH }, ex, s, narrow));
  // Leiste der Schranken
  const barY = pad + rows * (cardH + gap);
  const groupLabel = (text: string, x: number, w: number) => {
    const t = text.replace('|', ' ');
    label(v, t, x + w / 2, barY + 8, { size: fit(v, t, 12.5, w, 700), weight: 700, align: 'center', color: v.th.muted });
    v.g.strokeStyle = withAlpha(v.th.muted, 0.5);
    v.g.lineWidth = 1.5;
    v.g.beginPath();
    v.g.moveTo(x + 2, barY + 16);
    v.g.lineTo(x + w - 2, barY + 16);
    v.g.stroke();
  };
  const early = BARRIERS.slice(0, 5);
  if (!narrow) {
    const split = 14;
    const w = (full - split - 4 * 6) / 6;
    early.forEach((b, i) => slot(v, { x: pad + i * (w + 6), y: barY + headH, w, h: slotH }, b, s, false));
    slot(v, { x: pad + 5 * (w + 6) + split - 6, y: barY + headH, w: w + 6, h: slotH }, 'danach', s, false);
    groupLabel(v.tr('before'), pad, 5 * w + 4 * 6);
    const after = v.tr('after').replace('|', ' ');
    groupLabel(measure(v, after, 11, 700) > w + 6 ? v.tr('afterShort') : after, pad + 5 * (w + 6) + split - 6, w + 6);
  } else {
    const w = (full - 2 * 6) / 3;
    BARRIERS.forEach((b, i) => slot(v, { x: pad + (i % 3) * (w + 6), y: barY + headH + Math.floor(i / 3) * (slotH + 6), w, h: slotH }, b, s, true));
    groupLabel(v.tr('before'), pad, full);
  }
  const ty = barY + barH + gap;
  explain(v, { x: pad, y: ty, w: full, h: r.h - pad - ty }, s, inner);
  // gezogene Karte
  if (s.drag) {
    const w = Math.min(150, cw);
    const q: Rect = { x: s.drag.x - w / 2, y: s.drag.y - 40, w, h: 80 };
    v.g.save();
    v.g.globalAlpha = 0.92;
    v.g.save();
    softShadow(v.g, v.th.dark);
    roundRect(v.g, q.x, q.y, q.w, q.h, 10);
    v.g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
    v.g.fill();
    v.g.restore();
    exampleScene(v, s.drag.ex, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 8 }, false);
    v.g.restore();
  }
}
