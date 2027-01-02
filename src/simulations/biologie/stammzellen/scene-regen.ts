/** Ansicht „Nachwachsen“: Planarie, Axolotl-Bein und menschliche Haut. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chipRow, fit, frame, label, loc, split, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { blob, palette, TAU } from './draw';
import { ANIMALS, CUTS, dayOf, pieces, regenPhase, type Animal, type Cut, type RegenPhase } from './model';
import { ANIMAL, CUT } from './names';
import { block, track } from './ui';

export interface RegenState {
  animal: Animal;
  cut: Cut;
  deep: boolean;
  w: number;
  setW: (w: number) => void;
}

/** Ausschnitt des Fotos, in dem der Wurm liegt */
const WORM = { x: 128, y: 15, w: 128, h: 355 };

function wormPath(v: PanelView, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const P = (a: number, b: number): [number, number] => [x + a * w, y + b * h];
  g.beginPath();
  g.moveTo(...P(0.5, 0));
  g.bezierCurveTo(...P(0.75, 0.02), ...P(1.02, 0.1), ...P(0.98, 0.13));
  g.bezierCurveTo(...P(0.9, 0.16), ...P(0.82, 0.18), ...P(0.86, 0.24));
  g.bezierCurveTo(...P(1, 0.45), ...P(0.95, 0.85), ...P(0.5, 1));
  g.bezierCurveTo(...P(0.05, 0.85), ...P(0, 0.45), ...P(0.14, 0.24));
  g.bezierCurveTo(...P(0.18, 0.18), ...P(0.1, 0.16), ...P(0.02, 0.13));
  g.bezierCurveTo(...P(-0.02, 0.1), ...P(0.25, 0.02), ...P(0.5, 0));
  g.closePath();
}

/** ganzer Wurm: Foto oder Zeichnung, Höhe h */
export function worm(v: PanelView, cx: number, y: number, h: number): void {
  const g = v.g;
  const w = (h * WORM.w) / WORM.h;
  const x = cx - w / 2;
  const img = v.image('planarie');
  if (img) {
    const k = img.width / 384;
    g.drawImage(img, WORM.x * k, WORM.y * k, WORM.w * k, WORM.h * k, x, y, w, h);
    return;
  }
  wormPath(v, x, y, w, h);
  g.fillStyle = '#8a5a2e';
  g.fill();
  for (const s of [-1, 1]) {
    blob(v, cx + s * w * 0.15, y + h * 0.11, w * 0.1, w * 0.08, '#f2e8d8');
    blob(v, cx + s * w * 0.12, y + h * 0.11, w * 0.045, w * 0.045, '#1b1208');
  }
}

interface Piece {
  /** Ausschnitt in Anteilen: quer oder längs */
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}
const parts = (c: Cut): Piece[] =>
  c === 'laengs'
    ? [
        { u0: 0, u1: 0.5, v0: 0, v1: 1 },
        { u0: 0.5, u1: 1, v0: 0, v1: 1 },
      ]
    : Array.from({ length: pieces(c) }, (_, i) => ({ u0: 0, u1: 1, v0: i / pieces(c), v1: (i + 1) / pieces(c) }));

/** ein Stück: der alte Teil und das Neue, das vom Schnitt aus wächst (blass, dann dunkler) */
function regrow(v: PanelView, cx: number, top: number, h: number, q: Piece, grown: number): void {
  const g = v.g;
  const H = h * (1 - 0.28 * grown);
  const W = (H * WORM.w) / WORM.h;
  const y = top + (h - H) / 2;
  const x = cx - W / 2;
  const clip = (u0: number, u1: number, v0: number, v1: number, draw: () => void) => {
    g.save();
    g.beginPath();
    g.rect(x + u0 * W - 1, y + v0 * H, (u1 - u0) * W + 2, (v1 - v0) * H);
    g.clip();
    draw();
    g.restore();
  };
  if (grown > 0) {
    const a = Math.min(1, grown * 1.6);
    clip(q.u0 * (1 - a), q.u1 + (1 - q.u1) * a, q.v0 * (1 - a), q.v1 + (1 - q.v1) * a, () => {
      wormPath(v, x, y, W, H);
      g.fillStyle = v.th.dark ? '#b9a285' : '#dcc6a4';
      g.fill();
      g.globalAlpha = Math.max(0, (grown - 0.25) / 0.75);
      worm(v, cx, y, H);
    });
  }
  clip(q.u0, q.u1, q.v0, q.v1, () => worm(v, cx, y, H));
}

function planaria(v: PanelView, r: Rect, s: RegenState): void {
  const g = v.g;
  const n = pieces(s.cut);
  const h = Math.min(r.h - 44, 330);
  const left = Math.max(70, r.w * 0.25);
  const cx = r.x + left / 2;
  const y = r.y + 4 + (r.h - 44 - h) / 2;
  const w = (h * WORM.w) / WORM.h;
  worm(v, cx, y, h);
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2.5;
  g.setLineDash([6, 4]);
  g.beginPath();
  if (s.cut === 'laengs') {
    g.moveTo(cx, y - 2);
    g.lineTo(cx, y + h + 6);
  } else
    for (let i = 1; i < n; i++) {
      g.moveTo(cx - w * 0.75, y + (h * i) / n);
      g.lineTo(cx + w * 0.75, y + (h * i) / n);
    }
  g.stroke();
  g.setLineDash([]);
  label(v, T(v, 'Schnitt', 'the cut'), cx, r.y + r.h - 24, { size: 12.5, align: 'center', color: v.th.muted });
  const x0 = r.x + left;
  g.strokeStyle = withAlpha(v.th.muted, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x0, r.y + 6);
  g.lineTo(x0, r.y + r.h - 12);
  g.stroke();
  const col = (r.w - left) / n;
  const grown = v.hide ? 0 : Math.max(0, Math.min(1, (dayOf(s.w) - 1) / 12));
  parts(s.cut).forEach((q, i) => {
    const px = x0 + col * (i + 0.5);
    // bei Querschnitten sitzt das Stück mittig, nicht an seiner alten Höhe
    const shift = s.cut === 'laengs' ? 0 : (0.5 - (q.v0 + q.v1) / 2) * h * (1 - grown);
    regrow(v, px, y + shift, h, q, grown);
    label(v, T(v, `Stück ${i + 1}`, `piece ${i + 1}`), px, r.y + r.h - 24, { size: 12.5, align: 'center', color: v.th.muted });
  });
  if (v.hide) veil(v, { x: x0 + 10, y: r.y + r.h * 0.25, w: r.w - left - 20, h: r.h * 0.4 }, T(v, 'Was wächst?', 'What grows?'));
}

/** Vorderbein: Stumpf links, Schnitt in der Mitte; `w` 0 bis 100 */
export function leg(v: PanelView, box: Rect, w: number): void {
  const g = v.g;
  const skin = '#eaa9ac';
  const s = box.w;
  const X = (a: number) => box.x + a * s;
  const Y = (a: number) => box.y + a * s;
  const limb = (x1: number, y1: number, x2: number, y2: number, width: number, color: string) => {
    g.lineCap = 'round';
    g.strokeStyle = mixColor(color, '#000000', 0.25);
    g.lineWidth = width * s + 3;
    g.beginPath();
    g.moveTo(X(x1), Y(y1));
    g.lineTo(X(x2), Y(y2));
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = width * s;
    g.stroke();
  };
  const lower = (k: number, color: string) => {
    // Unterarm, Hand und vier Finger, von der Schnittstelle aus
    const ex = 0.46 + 0.22 * k;
    const ey = 0.48 + 0.12 * k;
    limb(0.46, 0.48, ex, ey, 0.13 * (0.6 + 0.4 * k), color);
    for (const [dx, dy] of [
      [0.14, -0.07],
      [0.17, 0.02],
      [0.14, 0.11],
      [0.07, 0.17],
    ] as const)
      limb(ex, ey, ex + dx * k, ey + dy * k, 0.045 * k, color);
  };
  limb(0.06, 0.34, 0.46, 0.48, 0.17, skin);
  if (w <= 0) {
    g.globalAlpha = 0.35;
    lower(1, skin);
    g.globalAlpha = 1;
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.5;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(X(0.52), Y(0.3));
    g.lineTo(X(0.42), Y(0.68));
    g.stroke();
    g.setLineDash([]);
  } else if (w < 25) blob(v, X(0.47), Y(0.483), s * 0.04 + s * 0.015 * (w / 25), s * 0.085, '#c4616a', 0.33);
  else if (w < 50) blob(v, X(0.49 + 0.03 * ((w - 25) / 25)), Y(0.49), s * (0.06 + 0.05 * ((w - 25) / 25)), s * 0.09, '#f4c9cf', 0.3);
  else {
    const k = 0.35 + (0.65 * (w - 50)) / 50;
    lower(k, w < 100 ? '#f4c9cf' : skin);
  }
}

const PHASE: Record<RegenPhase, ReturnType<typeof L>> = {
  schnitt: L('Schnitt', 'Cut'),
  verschluss: L('Wundverschluss', 'Wound closes'),
  blastem: L('Blastem: Zellknospe', 'Blastema: bud of cells'),
  wachstum: L('Wachstum und Gestaltung', 'Growth and shaping'),
  fertig: L('neues Bein', 'new leg'),
};

function axolotl(v: PanelView, r: Rect, s: RegenState): void {
  const g = v.g;
  const ph = Math.min(r.h * 0.44, (r.w * 250) / 490, 220);
  const pw = (ph * 490) / 250;
  const px = r.x + (r.w - pw) / 2;
  const img = v.image('axolotl');
  const k = pw / 490;
  // Foto: Ausschnitt 12…502 × 66…316; das Vorderbein liegt bei (338, 265)
  if (img) {
    const q = img.width / 512;
    g.drawImage(img, 12 * q, 66 * q, 490 * q, 250 * q, px, r.y, pw, ph);
  } else {
    const c = { x: px + pw / 2, y: r.y + ph * 0.5 };
    blob(v, c.x - pw * 0.22, c.y, pw * 0.26, ph * 0.14, '#eec2c6');
    blob(v, c.x, c.y, pw * 0.22, ph * 0.22, '#eaa9ac');
    for (const a of [-0.9, -0.5, -0.1]) blob(v, c.x + pw * 0.21, c.y + a * ph * 0.34, pw * 0.07, ph * 0.04, '#c9485c', a);
    blob(v, c.x + pw * 0.27, c.y, pw * 0.13, ph * 0.19, '#eaa9ac');
    blob(v, c.x + pw * 0.32, c.y - ph * 0.04, pw * 0.012, pw * 0.012, '#201418');
    for (const dx of [-0.08, 0.14]) blob(v, c.x + dx * pw, c.y + ph * 0.26, pw * 0.025, ph * 0.16, '#eaa9ac', -0.4);
  }
  const at = img ? { x: px + (338 - 12) * k, y: r.y + (265 - 66) * k } : { x: px + pw * 0.66, y: r.y + ph * 0.75 };
  g.beginPath();
  g.arc(at.x, at.y, 40 * k, 0, TAU);
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2.5;
  g.stroke();
  const zr = Math.max(40, Math.min((r.h - ph - 20) / 2, r.w * 0.28));
  const zx = r.x + r.w - zr - 4;
  const zy = r.y + ph + 14 + zr;
  zoomCircle(v, zx, zy, zr, (box) => {
    if (!v.hide) leg(v, box, s.w);
    else leg(v, box, 0);
  }, { x: at.x, y: at.y + 40 * k });
  const room = zx - zr - r.x - 14;
  const now = regenPhase(s.w);
  (Object.keys(PHASE) as RegenPhase[]).forEach((key, i) => {
    const y = r.y + ph + 24 + i * Math.min(34, (2 * zr - 10) / 5);
    const on = !v.hide && key === now;
    blob(v, r.x + 10, y, on ? 7 : 4.5, on ? 7 : 4.5, on ? v.th.series[1]! : mixColor(v.th.muted, palette(v).base, 0.5));
    const text = v.hide && i > 0 ? '?' : loc(v, PHASE[key]);
    label(v, text, r.x + 24, y + 0.5, { size: fit(v, text, on ? 14 : 13, room - 14, on ? 700 : 400), weight: on ? 700 : 400, color: on ? v.th.text : v.th.muted });
  });
}

/** Schnitt durch die Haut mit Wunde; `w` 0 bis 100 */
export function skin(v: PanelView, r: Rect, deep: boolean, w: number): void {
  const g = v.g;
  const p = palette(v);
  const t = Math.max(0, Math.min(1, w / 100));
  const top = r.y + r.h * 0.2;
  const basal = top + r.h * 0.22;
  const cx = r.x + r.w / 2;
  const half = r.w * 0.17;
  const depth = (deep ? r.h * 0.5 : r.h * 0.16) * (1 - Math.min(1, t * 1.15));
  const dermis = g.createLinearGradient(0, basal, 0, r.y + r.h);
  dermis.addColorStop(0, '#e59a92');
  dermis.addColorStop(1, '#c26f6c');
  roundRect(g, r.x, basal, r.w, r.y + r.h - basal, 8);
  g.fillStyle = dermis;
  g.fill();
  const rnd = seededRandom(9);
  g.strokeStyle = withAlpha('#ffffff', 0.35);
  g.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) {
    const x = r.x + 8 + rnd() * (r.w - 40);
    const y = basal + 16 + rnd() * (r.y + r.h - basal - 28);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 12, y - 7 + rnd() * 14, x + 26, y);
    g.stroke();
  }
  if (deep && t > 0.4) {
    // Narbe: dichte, gleich gerichtete Fasern
    g.save();
    g.globalAlpha = Math.min(1, (t - 0.4) * 2);
    g.beginPath();
    g.moveTo(cx - half, basal);
    g.lineTo(cx, basal + r.h * 0.28);
    g.lineTo(cx + half, basal);
    g.closePath();
    g.fillStyle = '#f1cfc6';
    g.fill();
    g.strokeStyle = '#d8a99f';
    for (let i = 1; i < 6; i++) {
      const y = basal + (r.h * 0.28 * i) / 7;
      const hw = half * (1 - i / 7) * 0.85;
      g.beginPath();
      g.moveTo(cx - hw, y);
      g.lineTo(cx + hw, y);
      g.stroke();
    }
    g.restore();
  }
  // Oberhaut: Zellreihen, unten die Stammzellen
  const cw = Math.max(13, r.w / 30);
  const rows = 4;
  const rh = (basal - top) / rows;
  const n = Math.floor(r.w / cw);
  const step = r.w / n;
  for (let i = 0; i < n; i++) {
    const x = r.x + (i + 0.5) * step;
    const d = Math.abs(x - cx) / half;
    const cut = d < 1 ? depth * (1 - d * 0.6) : 0;
    for (let k = 0; k < rows; k++) {
      const y = top + (k + 0.5) * rh;
      if (y < top + cut) continue;
      const stem = k === rows - 1;
      blob(v, x, y, step * 0.5, rh * (stem ? 0.55 : k === 0 ? 0.34 : 0.48), stem ? p.nucleus : mixColor(p.skin, '#c98a5a', (rows - k) / 8));
    }
  }
  if (depth > 0.5) {
    g.beginPath();
    g.moveTo(cx - half, top - 3);
    g.quadraticCurveTo(cx - half * 0.5, top + depth * 0.85, cx, top + depth);
    g.quadraticCurveTo(cx + half * 0.5, top + depth * 0.85, cx + half, top - 3);
    g.closePath();
    g.fillStyle = mixColor(v.th.series[1]!, '#000000', 0.25);
    g.fill();
  }
  label(v, T(v, 'Oberhaut', 'epidermis'), r.x + 4, top - 12, { size: 12.5, halo: true });
  label(v, T(v, 'Lederhaut', 'dermis'), r.x + 8, r.y + r.h - 14, { size: 12.5, halo: true });
  blob(v, r.x + r.w - 10, top - 12, 5, 5, p.nucleus);
  label(v, T(v, 'Stammzellen (unterste Reihe)', 'stem cells (bottom row)'), r.x + r.w - 20, top - 12, { size: 12, align: 'right' });
}

const INFO: Record<Animal, ReturnType<typeof L>> = {
  planarie: L('Aus Stücken werden ganze Tiere. Möglich machen das Stammzellen im ganzen Körper (Neoblasten). Ein neuer Kopf wächst in 1 bis 2 Wochen.', 'Pieces become whole animals. Stem cells all over the body (neoblasts) make this possible. A new head grows within 1 to 2 weeks.'),
  axolotl: L('Ein ganzes Bein wächst nach. An der Wunde bildet sich ein Blastem, ein Häufchen teilungsfähiger Zellen. Es baut Knochen, Muskeln und Haut neu auf.', 'A whole leg grows back. At the wound a blastema forms, a bud of dividing cells. It rebuilds bone, muscle and skin.'),
  haut: L('Haut, Darm und Blut erneuern sich ständig durch Stammzellen. Ein Bein oder ein Auge wächst beim Menschen nicht nach.', 'Skin, gut and blood are constantly renewed by stem cells. A human leg or eye does not grow back.'),
};

export function drawRegeneration(v: PanelView, r: Rect, s: RegenState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.65, 0.66);
  card(v, main, v.th.series[2]);
  const top = cardTitle(v, main, T(v, 'Nachwachsen', 'Regrowth'), v.th.series[2]);
  const x = main.x + 12;
  const w = main.w - 24;
  let y = top + chipRow(v, x, top, w, ANIMALS.map((a) => ({ id: `tier-${a}`, name: ANIMAL[a], on: s.animal === a, color: v.th.series[2]! })), 3) + 8;
  if (s.animal === 'planarie') y += chipRow(v, x, y, w, CUTS.map((c) => ({ id: `cut-${c}`, name: CUT[c], on: s.cut === c, color: v.th.series[1]! })), 3) + 8;
  if (s.animal === 'haut')
    y += chipRow(v, x, y, w, [
      { id: 'deep-0', name: L('flache Wunde', 'shallow wound'), on: !s.deep, color: v.th.series[1]! },
      { id: 'deep-1', name: L('tiefe Wunde', 'deep wound'), on: s.deep, color: v.th.series[1]! },
    ], 2) + 8;
  const bottom = main.y + main.h - 74;
  const area: Rect = { x, y, w, h: bottom - y };
  if (s.animal === 'planarie') planaria(v, area, s);
  else if (s.animal === 'axolotl') axolotl(v, area, s);
  else {
    const h = Math.min(area.h - 8, area.w * 0.75);
    const q = { x, y: area.y + (area.h - h) / 2, w, h };
    skin(v, q, s.deep, v.hide ? 0 : s.w);
    if (v.hide) veil(v, { x: q.x + w * 0.2, y: q.y + h * 0.5, w: w * 0.6, h: h * 0.4 }, T(v, 'Wie heilt das?', 'How does it heal?'));
  }
  const state = v.hide
    ? '?'
    : s.animal === 'planarie'
      ? s.w >= 100
        ? T(v, `Tag 14: ${pieces(s.cut)} vollständige, kleinere Tiere`, `day 14: ${pieces(s.cut)} complete, smaller animals`)
        : T(v, `Tag ${dayOf(s.w)}: ${pieces(s.cut)} Stücke`, `day ${dayOf(s.w)}: ${pieces(s.cut)} pieces`)
      : s.animal === 'axolotl'
        ? loc(v, PHASE[regenPhase(s.w)])
        : s.w >= 100
          ? s.deep
            ? T(v, 'geheilt, aber mit Narbe', 'healed, but with a scar')
            : T(v, 'vollständig erneuert, ohne Narbe', 'fully renewed, no scar')
          : s.w <= 0
            ? T(v, 'frische Wunde', 'fresh wound')
            : T(v, 'Die Wunde schließt sich', 'The wound is closing');
  label(v, state, main.x + main.w / 2, bottom + 12, { size: fit(v, state, 14, w, 700), weight: 700, align: 'center' });
  track(v, 'w', { x, y: bottom + 28, w, h: 44 }, s.w, 100, [0, 50, 100], (t) => (t === 0 ? T(v, 'Anfang', 'start') : t === 100 ? T(v, 'Ende', 'end') : T(v, 'Zeit (schematisch)', 'time (schematic)')), v.th.series[2]!, s.setW);

  card(v, side);
  const sx = side.x + f.inner;
  const sw = side.w - 2 * f.inner;
  const end = side.y + side.h - 10;
  let sy = side.y + 12;
  sy = block(v, loc(v, ANIMAL[s.animal]), sx, sy, sw, end, { size: 15, weight: 700, gap: 6 });
  sy = block(v, v.hide ? T(v, 'Was wächst hier nach, und woher kommen die neuen Zellen?', 'What grows back here, and where do the new cells come from?') : loc(v, INFO[s.animal]), sx, sy, sw, end);
  if (s.animal === 'haut' && !v.hide) sy = block(v, T(v, 'Auch die Leber kann verlorenes Gewebe teilweise ersetzen. Tiefe Wunden heilen mit einer Narbe.', 'The liver can also replace lost tissue in part. Deep wounds heal with a scar.'), sx, sy, sw, end, { size: 13 });
  const note = T(v, 'Das Schneiden ist hier nur gezeichnet. Bitte nicht an Tieren ausprobieren.', 'The cutting is only drawn here. Please do not try it on animals.');
  if (s.animal !== 'haut') block(v, note, sx, sy, sw, end, { size: 12.5, color: v.th.muted });
}
