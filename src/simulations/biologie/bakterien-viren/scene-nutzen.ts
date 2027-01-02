/** Ansicht „Nützlich oder nicht?“: acht Beispiele mit Ort und Lupe. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, paragraph, split, type PanelView } from '../../../sim-core/bio';
import { EXAMPLES, HARMFUL, type Example } from './model';
import { EXAMPLE } from './names';
import { ball, inside, palette, rod, TAU } from './draw';

/** die große Szene; gibt die Stelle zurück, auf die die Lupe zeigt */
function scenery(v: PanelView, ex: Example, r: Rect): [number, number] {
  const g = v.g;
  const p = palette(v);
  const s = Math.min(r.w / 1.25, r.h);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const P = (x: number, y: number): [number, number] => [cx + x * s, cy + y * s];
  const shape = (pts: readonly (readonly [number, number])[], fill: string | CanvasGradient, edge?: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...P(x, y)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = 2;
      g.stroke();
    }
  };
  const line = (pts: readonly (readonly [number, number])[], width: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...P(x, y)));
    g.stroke();
  };
  const grad = (a: string, b: string, y0: number, y1: number) => {
    const gr = g.createLinearGradient(0, cy + y0 * s, 0, cy + y1 * s);
    gr.addColorStop(0, a);
    gr.addColorStop(1, b);
    return gr;
  };
  if (ex === 'joghurt') {
    const img = v.image('yog');
    if (img) {
      const k = (s * 0.9) / Math.max(img.width, img.height);
      g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
    } else rod(v, cx, cy, s * 0.6, s * 0.46, TAU / 4, '#f0eee2');
    return P(0.05, -0.12);
  }
  if (ex === 'darm') {
    const pink = '#e79a94';
    const tube = (pts: readonly (readonly [number, number])[], w: number) => {
      line(pts, w * s + 4, mixColor(pink, '#000000', 0.35));
      line(pts, w * s, pink);
      line(pts, w * s * 0.3, mixColor(pink, '#ffffff', 0.4));
    };
    // Dickdarm mit seinen Ausbuchtungen als Rahmen
    const colon: (readonly [number, number])[] = [
      [-0.35, 0.3],
      [-0.36, -0.27],
      [0.36, -0.29],
      [0.37, 0.23],
      [0.1, 0.34],
      [0.04, 0.45],
    ];
    const bumps: [number, number][] = [];
    for (let i = 0; i < colon.length - 2; i++) {
      const [x0, y0] = colon[i]!;
      const [x1, y1] = colon[i + 1]!;
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.085);
      for (let k = 0; k < n; k++) bumps.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
    const dick = '#d9857f';
    tube(colon, 0.1);
    for (const [x, y] of bumps) ball(v, ...P(x, y), s * 0.068, dick);
    // Dünndarm: Schlingen übereinander
    for (const [x, y, rad, a0] of [
      [-0.16, -0.12, 0.09, 0.3],
      [0.03, -0.13, 0.085, 2.6],
      [0.18, -0.07, 0.08, 4.2],
      [-0.12, 0.03, 0.095, 4.9],
      [0.1, 0.04, 0.09, 1.1],
      [-0.02, -0.03, 0.08, 5.6],
      [-0.17, 0.16, 0.08, 1.9],
      [0.03, 0.17, 0.095, 3.4],
      [0.19, 0.12, 0.075, 0.6],
    ] as const)
      tube(
        Array.from({ length: 22 }, (_, i) => {
          const a = a0 + (i / 21) * 4.6;
          return [x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.75] as const;
        }),
        0.06,
      );
    return P(0.36, -0.02);
  }
  if (ex === 'boden' || ex === 'knoellchen') {
    shape([[-0.6, 0], [0.6, 0], [0.6, 0.46], [-0.6, 0.46]], grad('#8a6a48', '#4d3826', 0, 0.46));
    const rnd = seededRandom(5);
    for (let i = 0; i < 40; i++) ball(v, ...P(rnd() * 1.1 - 0.55, 0.05 + rnd() * 0.37), s * 0.008, i % 3 ? '#a98c68' : '#c9b394');
    if (ex === 'boden') {
      for (const [x, y, a, col] of [
        [-0.3, -0.02, -0.25, '#b8862f'],
        [0.02, -0.05, 0.2, '#a2592a'],
        [0.3, -0.01, -0.1, '#8b7a2c'],
        [0.15, 0.04, 0.5, '#7a4f23'],
      ] as const) {
        const [px, py] = P(x, y);
        g.save();
        g.translate(px, py);
        g.rotate(a);
        g.beginPath();
        g.moveTo(-s * 0.18, 0);
        g.quadraticCurveTo(0, -s * 0.13, s * 0.18, 0);
        g.quadraticCurveTo(0, s * 0.11, -s * 0.18, 0);
        g.fillStyle = col;
        g.fill();
        g.strokeStyle = mixColor(col, '#000000', 0.35);
        g.lineWidth = 1.5;
        g.stroke();
        g.beginPath();
        g.moveTo(-s * 0.2, 0);
        g.lineTo(s * 0.15, 0);
        g.stroke();
        g.restore();
      }
      return P(0.1, 0.16);
    }
    line([[0, 0.02], [0, -0.36]], s * 0.025, '#4f8f3a');
    for (const [x, y, a] of [
      [-0.13, -0.33, 0.4],
      [0.13, -0.3, -0.4],
      [0, -0.42, Math.PI / 2],
    ] as const) {
      const [px, py] = P(x, y);
      g.beginPath();
      g.ellipse(px, py, s * 0.12, s * 0.065, a, 0, TAU);
      g.fillStyle = grad('#79c257', '#3f7d2e', -0.45, -0.25);
      g.fill();
    }
    const root = '#e9dcc0';
    for (const pts of [
      [[0, 0], [0.01, 0.16], [-0.03, 0.32], [0, 0.42]],
      [[0, 0.06], [-0.14, 0.14], [-0.26, 0.27], [-0.36, 0.3]],
      [[0, 0.1], [0.16, 0.2], [0.22, 0.33], [0.34, 0.38]],
      [[-0.14, 0.14], [-0.16, 0.3]],
      [[0.16, 0.2], [0.32, 0.18]],
    ] as const)
      line(pts, s * 0.016, root);
    for (const [x, y] of [
      [-0.14, 0.14],
      [-0.23, 0.24],
      [0.17, 0.21],
      [0.23, 0.32],
      [-0.01, 0.2],
    ] as const)
      ball(v, ...P(x, y), s * 0.033, '#d98c86');
    return P(0.18, 0.21);
  }
  if (ex === 'klaer') {
    shape([[-0.55, -0.22], [0.55, -0.22], [0.55, 0.34], [-0.55, 0.34]], v.th.dark ? '#5b6472' : '#b9c0ca', v.th.muted);
    shape([[-0.5, -0.13], [0.5, -0.13], [0.5, 0.29], [-0.5, 0.29]], grad('#9a8a66', '#6b5a3c', -0.13, 0.29));
    line([[-0.4, -0.36], [-0.4, 0.23], [0.4, 0.23]], s * 0.022, v.th.dark ? '#aab4c2' : '#5d6877');
    const t = v.still ? 0 : v.time;
    for (let i = 0; i < 34; i++) {
      const u = (((i * 0.618) % 1) + t * 0.22) % 1;
      ball(v, ...P(-0.35 + ((i * i * 0.137 + 0.11 * i) % 1) * 0.76, 0.21 - u * 0.33), s * (0.008 + (i % 3) * 0.004), '#dfeaf2');
    }
    label(v, T(v, 'Luft', 'air'), ...P(-0.33, -0.33), { size: 12, weight: 650 });
    return P(0.2, 0.08);
  }
  if (ex === 'haut') {
    shape([[-0.5, -0.06], [0.5, -0.06], [0.5, 0.12], [-0.5, 0.12]], grad('#e8b490', '#d99a78', -0.06, 0.12));
    shape([[-0.5, 0.12], [0.5, 0.12], [0.5, 0.42], [-0.5, 0.42]], grad('#efb4ad', '#e59a93', 0.12, 0.42));
    for (let i = 0; i < 8; i++) shape([[-0.5 + i * 0.125, -0.06], [-0.47 + i * 0.125, -0.11], [-0.38 + i * 0.125, -0.105], [-0.375 + i * 0.125, -0.06]], i % 2 ? '#f0c3a1' : '#e8b490');
    line([[-0.18, 0.28], [-0.2, 0.1], [-0.14, -0.08], [-0.05, -0.34]], s * 0.016, '#5a3a25');
    for (const [x, y] of [
      [0.22, 0.28],
      [0.27, 0.25],
      [0.26, 0.31],
    ] as const) {
      g.strokeStyle = '#b85a66';
      g.lineWidth = s * 0.016;
      g.beginPath();
      g.arc(...P(x, y), s * 0.032, 0, TAU);
      g.stroke();
    }
    line([[0.24, 0.27], [0.24, -0.08]], s * 0.012, mixColor('#e8b490', '#000000', 0.25));
    return P(0.12, -0.09);
  }
  if (ex === 'karies') {
    const crown = (dx: number) => {
      g.beginPath();
      g.moveTo(...P(-0.28 + dx, -0.2));
      g.bezierCurveTo(...P(-0.26 + dx, -0.42), ...P(-0.08 + dx, -0.36), ...P(0 + dx, -0.3));
      g.bezierCurveTo(...P(0.08 + dx, -0.36), ...P(0.26 + dx, -0.42), ...P(0.28 + dx, -0.2));
      g.bezierCurveTo(...P(0.3 + dx, 0.05), ...P(0.2 + dx, 0.1), ...P(0.18 + dx, 0.2));
      g.bezierCurveTo(...P(0.16 + dx, 0.34), ...P(0.14 + dx, 0.46), ...P(0.1 + dx, 0.44));
      g.bezierCurveTo(...P(0.05 + dx, 0.4), ...P(0.05 + dx, 0.16), ...P(0 + dx, 0.16));
      g.bezierCurveTo(...P(-0.05 + dx, 0.16), ...P(-0.05 + dx, 0.4), ...P(-0.1 + dx, 0.44));
      g.bezierCurveTo(...P(-0.14 + dx, 0.46), ...P(-0.16 + dx, 0.34), ...P(-0.18 + dx, 0.2));
      g.bezierCurveTo(...P(-0.2 + dx, 0.1), ...P(-0.3 + dx, 0.05), ...P(-0.28 + dx, -0.2));
      g.closePath();
    };
    crown(0);
    g.fillStyle = grad('#ffffff', '#e4dcc8', -0.4, 0.45);
    g.fill();
    g.strokeStyle = '#a79f8b';
    g.lineWidth = 2;
    g.stroke();
    g.save();
    crown(0);
    g.clip();
    // Belag und eine dunkle Stelle im Schmelz
    for (const [x, y, rad] of [
      [-0.24, -0.06, 0.075],
      [-0.22, -0.16, 0.055],
      [-0.27, -0.13, 0.05],
    ] as const) {
      g.beginPath();
      g.arc(...P(x, y), s * rad, 0, TAU);
      g.fillStyle = withAlpha('#c9a94a', 0.65);
      g.fill();
    }
    g.beginPath();
    g.ellipse(...P(-0.25, -0.1), s * 0.028, s * 0.044, -0.35, 0, TAU);
    g.fillStyle = '#5e4326';
    g.fill();
    g.restore();
    shape([[-0.5, 0.14], [-0.22, 0.14], [-0.14, 0.26], [-0.14, 0.46], [-0.5, 0.46]], '#e8908c');
    shape([[0.5, 0.14], [0.22, 0.14], [0.14, 0.26], [0.14, 0.46], [0.5, 0.46]], '#e8908c');
    return P(-0.18, -0.16);
  }
  // Salmonellen: Schüssel mit aufgeschlagenem Ei und zwei Eier
  g.beginPath();
  g.ellipse(...P(-0.06, 0.04), s * 0.4, s * 0.13, 0, 0, TAU);
  g.fillStyle = v.th.dark ? '#6a7486' : '#cfd6e2';
  g.fill();
  g.beginPath();
  g.moveTo(...P(-0.46, 0.04));
  g.bezierCurveTo(...P(-0.4, 0.4), ...P(0.28, 0.4), ...P(0.34, 0.04));
  g.ellipse(...P(-0.06, 0.04), s * 0.4, s * 0.13, 0, 0, Math.PI);
  g.fillStyle = grad(v.th.dark ? '#aab4c4' : '#f4f6fa', v.th.dark ? '#59637a' : '#bcc5d4', 0.04, 0.34);
  g.fill();
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.5;
  g.stroke();
  g.beginPath();
  g.ellipse(...P(-0.08, 0.05), s * 0.27, s * 0.085, 0, 0, TAU);
  g.fillStyle = '#f4ead0';
  g.fill();
  ball(v, ...P(-0.1, 0.035), s * 0.065, '#f0b429');
  for (const [x, y] of [
    [0.38, 0.24],
    [0.24, 0.33],
  ] as const) {
    g.beginPath();
    g.ellipse(...P(x, y), s * 0.09, s * 0.115, 0.9, 0, TAU);
    g.fillStyle = grad('#f3ddc4', '#c99d76', y - 0.11, y + 0.11);
    g.fill();
  }
  return P(0.06, 0.05);
}

/** Lupe mit den Bakterien (Form: Stäbchen oder Kugeln in Ketten und Haufen) */
function lens(v: PanelView, ex: Example, cx: number, cy: number, R: number, from: [number, number]): void {
  const g = v.g;
  const p = palette(v);
  const a = Math.atan2(from[1] - cy, from[0] - cx);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.setLineDash([3, 4]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(...from);
  g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
  g.stroke();
  g.setLineDash([]);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = v.th.dark ? '#0d131c' : '#fbfcfe';
  g.fill();
  g.clip();
  const col = mixColor(v.hide ? v.th.series[4]! : HARMFUL.includes(ex) ? p.bad : p.good, p.base, 0.15);
  const t = v.still ? 0 : v.time;
  const wob = (i: number) => Math.sin(t * 1.3 + i * 2.1) * R * 0.025;
  if (ex === 'karies' || ex === 'haut') {
    const chains =
      ex === 'karies'
        ? [
            [-0.65, -0.3, 0.35],
            [-0.5, 0.25, -0.2],
            [-0.1, 0.55, -0.6],
            [0, -0.65, 0.5],
          ]
        : [];
    chains.forEach(([x, y, dir], i) => {
      for (let j = 0; j < 6; j++) ball(v, cx + (x! + j * 0.17 * Math.cos(dir!)) * R + wob(i), cy + (y! + j * 0.17 * Math.sin(dir!) + Math.sin(j) * 0.04) * R, R * 0.095, col);
    });
    if (ex === 'haut')
      [
        [-0.35, -0.25],
        [0.35, 0.05],
        [-0.15, 0.45],
      ].forEach(([x, y], i) => {
        for (const [dx, dy] of [
          [0, 0],
          [0.17, 0.03],
          [0.06, 0.16],
          [-0.12, 0.13],
          [0.07, -0.14],
        ] as const)
          ball(v, cx + (x! + dx) * R + wob(i), cy + (y! + dy) * R, R * 0.1, col);
      });
  } else {
    const round = ex === 'boden';
    [
      [-0.45, -0.35, 0.5],
      [0.25, -0.5, -0.4],
      [0.4, 0.05, 1.1],
      [-0.2, 0.08, -0.2],
      [-0.55, 0.35, -1],
      [0.1, 0.52, 0.3],
    ].forEach(([x, y, dir], i) => {
      if (round && i % 2) ball(v, cx + x! * R + wob(i), cy + y! * R, R * 0.13, col);
      else if (ex === 'joghurt' && i % 2) for (let j = 0; j < 3; j++) ball(v, cx + x! * R + j * R * 0.15, cy + y! * R + wob(i), R * 0.09, col);
      else rod(v, cx + x! * R, cy + y! * R + wob(i), R * (ex === 'knoellchen' ? 0.4 : 0.5), R * 0.19, dir!, col);
    });
  }
  g.restore();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 2.4;
  g.stroke();
}

export function drawUseful(v: PanelView, r: Rect, ex: Example, guess: string): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.5);
  const info = EXAMPLE[ex];
  const bad = HARMFUL.includes(ex);
  const c = v.hide ? v.th.series[4]! : bad ? v.th.series[1]! : v.th.series[2]!;
  inside(v, a, () => {
    card(v, a, c);
    const top = cardTitle(v, a, loc(v, info.name), c);
    const R = Math.min(a.w * 0.17, a.h * 0.22);
    const lx = a.x + a.w - R - 12;
    const ly = top + R + 4;
    const sy = top + R * 0.9;
    const from = scenery(v, ex, { x: a.x + 10, y: sy, w: a.w - 20, h: a.y + a.h - sy - 30 });
    lens(v, ex, lx, ly, R, from);
    const where = loc(v, info.where);
    label(v, where, a.x + a.w / 2, a.y + a.h - 14, { size: fit(v, where, 13.5, a.w - 24, 650), weight: 650, align: 'center' });
    label(v, T(v, 'Lupe', 'magnified'), lx, ly + R + 11, { size: 11.5, align: 'center', color: v.th.muted, halo: true });
  });
  inside(v, b, () => {
    card(v, b);
    const cols = b.w > 420 ? 4 : 2;
    const w = (b.w - 20 - (cols - 1) * 6) / cols;
    const rows = Math.ceil(EXAMPLES.length / cols);
    const rowH = 30;
    EXAMPLES.forEach((e, i) => {
      const q: Rect = { x: b.x + 10 + (i % cols) * (w + 6), y: b.y + 10 + Math.floor(i / cols) * (rowH + 5), w, h: rowH };
      chip(v, q, loc(v, EXAMPLE[e].short), e === ex, v.th.series[0]!, 13);
      v.hit(`bsp-${e}`, q, loc(v, EXAMPLE[e].name));
    });
    let y = b.y + 10 + rows * (rowH + 5) + 6;
    if (v.hide) {
      label(v, T(v, 'Nützt oder schadet das?', 'Helpful or harmful?'), b.x + 12, y + 10, { size: 14.5, weight: 700 });
      y += 26;
      const bw = (b.w - 26) / 2;
      for (const [i, id, text, col] of [
        [0, 'n', T(v, 'eher nützlich', 'mostly helpful'), v.th.series[2]!],
        [1, 's', T(v, 'kann schaden', 'can harm'), v.th.series[1]!],
      ] as const) {
        const q: Rect = { x: b.x + 10 + i * (bw + 6), y, w: bw, h: 34 };
        chip(v, q, text, guess === id, col, 13);
        v.hit(`g-${id}`, q, text);
      }
      paragraph(v, guess ? T(v, 'Deine Vermutung ist notiert. Begründe sie, dann zeige die Lösung.', 'Your guess is noted. Give reasons, then show the solution.') : T(v, 'Tippe deine Vermutung an und begründe sie.', 'Tap your guess and give reasons.'), b.x + 12, y + 44, b.w - 24, { size: 13, maxH: b.y + b.h - y - 52, color: v.th.muted });
    } else {
      const verdict = bad ? T(v, 'Kann krank machen', 'Can cause illness') : T(v, 'Für uns oder die Natur nützlich', 'Useful for us or for nature');
      roundRect(v.g, b.x + 10, y, b.w - 20, 28, 8);
      v.g.fillStyle = withAlpha(c, v.th.dark ? 0.3 : 0.16);
      v.g.fill();
      label(v, verdict, b.x + b.w / 2, y + 14, { size: fit(v, verdict, 13.5, b.w - 32, 700), weight: 700, align: 'center' });
      y += 38;
      paragraph(v, loc(v, info.text), b.x + 12, y, b.w - 24, { size: 13.5, maxH: b.y + b.h - y - 10 });
    }
  });
}
