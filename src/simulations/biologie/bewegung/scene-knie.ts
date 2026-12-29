/** Ansicht „Im Gelenk“: Knie von der Seite aufgeschnitten, Teile zum Antippen, mit und ohne Knorpel. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { blob, bodyColors, shade, type P } from './bones';
import { type KneePart } from './model';

export interface KneeState {
  part: KneePart;
  cartilage: boolean;
  /** Beugung im Knie in Grad (nur für das Bild) */
  bend: number;
}

/** Drehpunkt im Entwurfsraum (200 × 300) */
const PIVOT: P = [106, 140];
const BOX = { x0: 32, x1: 176, y0: 14, y1: 286 };

/** Beschriftungen: Teil, Seite (−1 links), Höhe, Punkt; `lower` dreht mit dem Unterschenkel */
const LABELS: readonly { id: KneePart; side: -1 | 1; y: number; at: P; lower?: boolean }[] = [
  { id: 'kapsel', side: -1, y: 92, at: [70, 112] },
  { id: 'knorpel', side: -1, y: 156, at: [82, 166] },
  { id: 'meniskus', side: -1, y: 208, at: [76, 188], lower: true },
  { id: 'kopf', side: 1, y: 112, at: [124, 140] },
  { id: 'band', side: 1, y: 156, at: [108, 176] },
  { id: 'spalt', side: 1, y: 196, at: [126, 184] },
  { id: 'pfanne', side: 1, y: 236, at: [122, 208], lower: true },
];

function knee(v: PanelView, s: KneeState): void {
  const g = v.g;
  const c = bodyColors(v);
  const dark = v.th.dark;
  const sel = v.hide ? null : s.part;
  const markOf = (id: KneePart) => (v.hide ? s.part === id : sel === id);
  const hi = v.th.series[4]!;
  const phi = (-s.bend * Math.PI) / 180;
  const lift = s.cartilage ? 0 : -6;
  const rot = (p: P): P => {
    const x = p[0] - PIVOT[0];
    const y = p[1] + lift - PIVOT[1];
    return [PIVOT[0] + x * Math.cos(phi) - y * Math.sin(phi), PIVOT[1] + x * Math.sin(phi) + y * Math.cos(phi)];
  };
  const lower = (draw: () => void) => {
    g.save();
    g.translate(PIVOT[0], PIVOT[1]);
    g.rotate(phi);
    g.translate(-PIVOT[0], -PIVOT[1] + lift);
    draw();
    g.restore();
  };
  const glow = (on: boolean, draw: () => void) => {
    g.save();
    if (on) {
      g.shadowColor = hi;
      g.shadowBlur = 16;
    }
    draw();
    g.restore();
  };

  // Haut als Andeutung
  g.save();
  g.globalAlpha = dark ? 0.14 : 0.22;
  g.fillStyle = c.skin;
  blob(g, [[58, 10], [46, 80], [36, 135], [50, 180], rot([58, 240]), rot([62, 290]), rot([140, 290]), rot([150, 220]), [164, 170], [156, 110], [142, 10]], 0.7);
  g.fill();
  g.restore();

  // Gelenkkapsel mit Gelenkschmiere
  const capsulePath = () => {
    g.beginPath();
    g.moveTo(80, 92);
    g.bezierCurveTo(50, 112, 52, 170, ...rot([72, 214]));
    g.lineTo(...rot([140, 214]));
    g.bezierCurveTo(168, 178, 162, 112, 124, 90);
    g.closePath();
  };
  capsulePath();
  g.fillStyle = withAlpha(c.fluid, dark ? 0.45 : 0.6);
  g.fill();
  glow(markOf('kapsel'), () => {
    capsulePath();
    g.strokeStyle = markOf('kapsel') ? hi : mixColor(v.th.series[4]!, c.boneDark, 0.55);
    g.lineWidth = markOf('kapsel') ? 5.5 : 4;
    g.stroke();
  });

  // Streckersehne, Kniescheibe und Kniescheibenband
  g.lineCap = 'round';
  for (const [col, w] of [[c.boneDark, 8.4], [c.tendon, 6.6]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(66, 16);
    g.quadraticCurveTo(56, 70, 58, 110);
    g.stroke();
    g.beginPath();
    g.moveTo(56, 136);
    g.quadraticCurveTo(54, 180, ...rot([76, 232]));
    g.stroke();
  }

  // Oberschenkelknochen
  const femur = () => blob(g, [[90, 12], [122, 12], [120, 70], [126, 104], [145, 128], [146, 158], [132, 176], [112, 174], [104, 168], [92, 176], [74, 168], [70, 148], [82, 116], [90, 76]], 0.85);
  femur();
  shade(g, 68, 100, 150, 130, c.boneLight, c.bone, c.boneDark, c.edge, 1.5);
  // Schwammknochen und Markhöhle
  g.save();
  femur();
  g.clip();
  g.fillStyle = withAlpha(c.boneDark, 0.35);
  for (let i = 0; i < 60; i++) {
    const x = 80 + ((i * 37) % 58);
    const y = 100 + ((i * 23) % 62);
    g.beginPath();
    g.ellipse(x, y, 2.2, 1.4, (i % 5) * 0.6, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = withAlpha(v.th.series[3]!, 0.5);
  blob(g, [[100, 10], [112, 10], [111, 76], [105, 92], [100, 74]], 0.8);
  g.fill();
  g.restore();

  // Schienbein mit flacher Pfanne
  const tibia = () => blob(g, [[72, 196], [90, 190], [104, 194], [110, 186], [116, 194], [134, 192], [142, 198], [136, 216], [122, 236], [120, 290], [92, 290], [90, 246], [74, 226], [68, 208]], 0.75);
  lower(() => {
    tibia();
    shade(g, 66, 240, 142, 230, c.boneLight, c.bone, c.boneDark, c.edge, 1.5);
    g.save();
    tibia();
    g.clip();
    g.fillStyle = withAlpha(c.boneDark, 0.35);
    for (let i = 0; i < 36; i++) {
      g.beginPath();
      g.ellipse(78 + ((i * 29) % 58), 204 + ((i * 17) % 28), 2.2, 1.4, (i % 4) * 0.7, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  });

  /** färbt nur den Bereich eines Knochens, der zum Gelenk gehört */
  const area = (shape: () => void, y: number, h: number, from: 'top' | 'bottom') => {
    g.save();
    shape();
    g.clip();
    // weich auslaufen, der Rest des Knochens bleibt ungefärbt
    const edge = from === 'top' ? y : y + h;
    const fade = g.createLinearGradient(0, edge, 0, edge + (from === 'top' ? 24 : -14));
    fade.addColorStop(0, withAlpha(hi, 0));
    fade.addColorStop(1, withAlpha(hi, 0.5));
    g.fillStyle = fade;
    g.fillRect(40, y, 140, h);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(40, from === 'top' ? y + 14 : y, 140, from === 'top' ? h - 14 : h - 8);
    g.clip();
    g.shadowColor = hi;
    g.shadowBlur = 14;
    shape();
    g.strokeStyle = hi;
    g.lineWidth = 2.6;
    g.stroke();
    g.restore();
  };
  if (markOf('kopf')) area(femur, 128, 60, 'top');
  if (markOf('pfanne')) lower(() => area(tibia, 180, 30, 'bottom'));

  // Kniescheibe
  blob(g, [[52, 108], [65, 112], [70, 128], [62, 142], [52, 138], [46, 122]], 0.9);
  shade(g, 44, 110, 72, 140, c.boneLight, c.bone, c.boneDark, c.edge, 1.4);

  // Knorpel
  const cart = (on: boolean) => (on ? mixColor(c.cartilage, hi, 0.55) : c.cartilage);
  if (s.cartilage) {
    const on = markOf('knorpel');
    glow(on, () => {
      g.strokeStyle = cart(on);
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(72, 150);
      g.bezierCurveTo(74, 184, 96, 182, 104, 170);
      g.bezierCurveTo(114, 186, 140, 180, 146, 152);
      g.stroke();
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(66, 116);
      g.quadraticCurveTo(75, 128, 66, 139);
      g.stroke();
      lower(() => {
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(73, 196);
        g.quadraticCurveTo(90, 189, 103, 194);
        g.moveTo(117, 194);
        g.quadraticCurveTo(130, 191, 140, 197);
        g.stroke();
      });
    });
  } else {
    // raue Knochenflächen reiben aufeinander
    g.strokeStyle = c.edge;
    g.lineWidth = 1.6;
    const jag = (x0: number, x1: number, y: number) => {
      g.beginPath();
      for (let i = 0; i <= 10; i++) {
        const x = x0 + ((x1 - x0) * i) / 10;
        const yy = y + (i % 2 ? 4 : -1);
        if (i) g.lineTo(x, yy);
        else g.moveTo(x, yy);
      }
      g.stroke();
    };
    jag(76, 100, 171);
    jag(112, 140, 173);
    const red = v.th.series[1]!;
    const k = v.still ? 1 : 0.7 + 0.3 * Math.sin(v.time * 9);
    for (const [x, y] of [[88, 179], [126, 180]] as const) {
      g.strokeStyle = red;
      g.lineWidth = 2.2;
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.1 + (i / 6) * 0.8) + (i % 2) * 0.2;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 3);
        g.lineTo(x + Math.cos(a) * 14 * k, y + Math.sin(a) * 9 * k);
        g.stroke();
      }
    }
  }

  // Menisken: keilförmige Knorpelscheiben
  if (s.cartilage)
    lower(() => {
      const on = markOf('meniskus');
      glow(on, () => {
        g.fillStyle = on ? mixColor(c.cartilage, hi, 0.55) : mixColor(c.cartilage, v.th.series[0]!, 0.35);
        g.strokeStyle = mixColor(c.cartilage, '#000000', 0.35);
        g.lineWidth = 1.2;
        for (const pts of [[[68, 194], [66, 178], [90, 190]], [[146, 195], [149, 179], [126, 190]]] as const) {
          g.beginPath();
          g.moveTo(pts[0][0], pts[0][1]);
          g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
          g.closePath();
          g.fill();
          g.stroke();
        }
      });
    });

  // Kreuzbänder in der Mitte
  glow(markOf('band'), () => {
    for (const [from, to, w] of [[[100, 160], [120, 196], 6], [[114, 158], [98, 196], 6.5]] as const) {
      const b = rot(to);
      g.strokeStyle = c.edge;
      g.lineWidth = w + 1.6;
      g.beginPath();
      g.moveTo(from[0], from[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
      g.strokeStyle = markOf('band') ? hi : c.tendon;
      g.lineWidth = w;
      g.stroke();
    }
  });
  // Gelenkspalt hervorheben
  if (markOf('spalt')) {
    g.strokeStyle = hi;
    g.lineWidth = 2.4;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.ellipse(108, 185 + lift / 2, 46, s.cartilage ? 10 : 6, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
}

/** nur die Zeichnung, z. B. für Aufgaben: `part` ist farbig, ohne Namen */
export function kneeFigure(v: PanelView, r: Rect, part: KneePart): void {
  const k = Math.min(r.w / (BOX.x1 - BOX.x0), r.h / (BOX.y1 - BOX.y0));
  v.g.save();
  v.g.translate(r.x + r.w / 2 - ((BOX.x0 + BOX.x1) / 2) * k, r.y + r.h / 2 - ((BOX.y0 + BOX.y1) / 2) * k);
  v.g.scale(k, k);
  knee(v, { part, cartilage: true, bend: 12 });
  v.g.restore();
}

function stage(v: PanelView, r: Rect, s: KneeState): void {
  card(v, r);
  clipTo(v, r, () => {
    // Bein und Haut enden am Kartenrand
    v.g.beginPath();
    v.g.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    v.g.clip();
    const narrow = r.w < 480;
    const side = narrow ? 82 : 112;
    const area: Rect = { x: r.x + side - 14, y: r.y + 6, w: r.w - 2 * side + 28, h: r.h - 28 };
    const k = Math.min(area.w / (BOX.x1 - BOX.x0), area.h / (BOX.y1 - BOX.y0));
    const ox = area.x + area.w / 2 - ((BOX.x0 + BOX.x1) / 2) * k;
    const oy = area.y + area.h / 2 - ((BOX.y0 + BOX.y1) / 2) * k;
    const g = v.g;
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h - 21);
    g.clip();
    g.translate(ox, oy);
    g.scale(k, k);
    knee(v, s);
    g.restore();
    const size = narrow ? 11.5 : 13;
    const phi = (-s.bend * Math.PI) / 180;
    for (const l of LABELS) {
      if (!s.cartilage && (l.id === 'knorpel' || l.id === 'meniskus')) continue;
      let [px, py] = l.at;
      if (l.lower) {
        const x = px - PIVOT[0];
        const y = py - PIVOT[1] + (s.cartilage ? 0 : -6);
        px = PIVOT[0] + x * Math.cos(phi) - y * Math.sin(phi);
        py = PIVOT[1] + x * Math.sin(phi) + y * Math.cos(phi);
      }
      const q = { x: ox + px * k, y: oy + py * k };
      const y = oy + l.y * k;
      const left = l.side < 0;
      const x = left ? r.x + 8 : r.x + r.w - 8;
      const on = !v.hide && l.id === s.part;
      const lines = (v.hide ? '?' : v.tr(`kp_${l.id}`)).split('|');
      g.font = `${on ? 700 : 500} ${size}px ${v.th.font}`;
      const w = Math.min(side - 10, Math.max(...lines.map((t) => g.measureText(t).width)));
      const end = left ? x + w + 4 : x - w - 4;
      const col = on || (v.hide && l.id === s.part) ? v.th.series[4]! : v.th.muted;
      g.strokeStyle = col;
      g.lineWidth = col === v.th.muted ? 1 : 1.8;
      g.beginPath();
      g.moveTo(end, y);
      g.lineTo(q.x, q.y);
      g.stroke();
      g.fillStyle = col;
      g.beginPath();
      g.arc(q.x, q.y, 3, 0, Math.PI * 2);
      g.fill();
      lines.forEach((t, i) => label(v, t, x, y + (i - (lines.length - 1) / 2) * (size + 2), { size: fit(v, t, size, side - 8, 700), align: left ? 'left' : 'right', weight: on ? 700 : 500, color: on ? v.th.series[4] : v.th.text, halo: true }));
      const h = Math.max(26, lines.length * (size + 2) + 6);
      v.hit(`knee_${l.id}`, { x: left ? x - 4 : x - w - 4, y: y - h / 2, w: w + 8, h }, v.hide ? undefined : v.tr(`kp_${l.id}`).replace('|', ''));
    }
    label(v, v.tr('kNote'), r.x + r.w / 2, r.y + r.h - 11, { size: fit(v, v.tr('kNote'), 11.5, r.w - 16), align: 'center', color: v.th.muted });
  });
}

function info(v: PanelView, r: Rect, s: KneeState, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[4]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.hide ? v.tr('kQuestion') : v.tr(`kp_${s.part}`).replaceAll('-|', '').replaceAll('|', ' '), v.th.series[4]!);
    const x = r.x + inner;
    const w = r.w - 2 * inner;
    const gap = 6;
    const ch = 30;
    [true, false].forEach((on, i) => {
      const q: Rect = { x: x + i * ((w + gap) / 2), y, w: (w - gap) / 2, h: ch };
      const t = v.tr(on ? 'kWith' : 'kWithout');
      chip(v, q, t, s.cartilage === on, v.th.series[0]!, 13);
      v.hit(`cart_${on ? 1 : 0}`, q, t);
    });
    y += ch + 10;
    const room = () => r.y + r.h - 8 - y;
    const size = narrow ? 12.5 : 13.5;
    const gone = !s.cartilage && (s.part === 'knorpel' || s.part === 'meniskus');
    if (room() > 15) y += paragraph(v, v.tr(v.hide ? 'kHidden' : gone ? 'kGone' : `kx_${s.part}`), x, y, w, { size, maxH: room() }) + 8;
    if (!s.cartilage && !v.hide && room() > 30) y += paragraph(v, v.tr('kRub'), x, y, w, { size, color: v.th.series[1], weight: 600, maxH: room() }) + 8;
    if (!v.hide && room() > 34) paragraph(v, v.tr('kType'), x, y, w, { size: 12, color: v.th.muted, maxH: room() });
  });
}

export function drawKnee(v: PanelView, r: Rect, s: KneeState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.6) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: H };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  stage(v, left, s);
  info(v, right, s, inner, narrow);
}
