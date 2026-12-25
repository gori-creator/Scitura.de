/** Ansicht „Regenbogen“: Strahl im Tropfen, Landschaft, Winkelkurve und Tabelle. */
import { drawPerson, drawPersonPhoto, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chart } from './chart';
import { areas, banner, bannerHeight, box, chips, fx, lightCss, say, table, text, type Message, type View } from './common';
import { dropAngle, rainbowAngle, waterIndex, wavelengthToRgb } from './model';
import { photos } from './tiles';

export const RAIN_ROWS: readonly { id: 'red' | 'green' | 'blue'; nm: number }[] = [
  { id: 'red', nm: 660 },
  { id: 'green', nm: 540 },
  { id: 'blue', nm: 440 },
];

/** Strahlweg im Einheitskreis: Eintritt, Reflexion hinten, Austritt und Richtung danach. */
export function rayPath(b: number, lam: number): { pts: [number, number][]; out: [number, number] } {
  // Farbaufspaltung zur Verdeutlichung achtfach vergrößert
  const n = waterIndex(550) + (waterIndex(lam) - waterIndex(550)) * 8;
  const a = Math.asin(b);
  const be = Math.asin(b / n);
  const P1: [number, number] = [-Math.cos(a), b];
  // im Tropfen: jede Sehne überstreicht den Mittelpunktswinkel π − 2β
  const step = Math.PI - 2 * be;
  const ang2 = Math.PI - a - step;
  const ang3 = ang2 - step;
  const theta = 4 * be - 2 * a;
  return {
    pts: [P1, [Math.cos(ang2), Math.sin(ang2)], [Math.cos(ang3), Math.sin(ang3)]],
    out: [-Math.cos(theta), -Math.sin(theta)],
  };
}

function drop(v: View, r: Rect, rb: number, phase: number): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.clip();
  box(v, r);
  const head = v.compact ? 4 : 22;
  const R = Math.min(r.w * 0.3, (r.h - head - 22) * 0.4);
  const cx = r.x + r.w * 0.58;
  const cy = r.y + head + (r.h - head - 22) * 0.46;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = withAlpha(th.series[0]!, 0.12);
  g.fill();
  g.strokeStyle = withAlpha(th.series[0]!, 0.6);
  g.lineWidth = 2;
  g.stroke();
  if (!v.compact) text(v, say(v, 'Regentropfen (stark vergrößert)', 'raindrop (greatly enlarged)'), r.x + 10, r.y + 16, { size: 12, color: th.muted, weight: 600 });
  const b = rb / 100;
  const P = (q: [number, number]): [number, number] => [cx + q[0] * R, cy - q[1] * R];
  const [ex, ey] = P([-Math.sqrt(1 - b * b), b]);
  g.strokeStyle = th.text;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(r.x + 8, ey);
  g.lineTo(ex, ey);
  g.stroke();
  text(v, say(v, 'Sonnenlicht', 'sunlight'), r.x + 10, ey + 15, { size: 12, weight: 600 });
  // Strahlen nicht in die Textzeilen laufen lassen
  g.save();
  g.beginPath();
  g.rect(r.x, r.y + head, r.w, r.h - head - 22);
  g.clip();
  RAIN_ROWS.forEach(({ nm }) => {
    const { pts, out } = rayPath(b, nm);
    const col = lightCss(nm);
    const last = P(pts[2]!);
    const len = R * 2;
    const seg = [P(pts[0]!), P(pts[1]!), last, [last[0] + out[0] * len, last[1] - out[1] * len] as [number, number]];
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.beginPath();
    seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    const u = (phase * 0.4) % 1;
    const k = Math.min(2, Math.floor(u * 3));
    const f = u * 3 - k;
    const a0 = seg[k]!;
    const a1 = seg[k + 1]!;
    g.beginPath();
    g.arc(a0[0] + (a1[0] - a0[0]) * f, a0[1] + (a1[1] - a0[1]) * f, 3.5, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  });
  g.restore();
  const angle = v.hidden
    ? say(v, 'Rückkehrwinkel: ?', 'return angle: ?')
    : say(v, `Rückkehr: Rot ${fx(v, dropAngle(b, waterIndex(660)), 1)}°, Blau ${fx(v, dropAngle(b, waterIndex(440)), 1)}°`, `return: red ${fx(v, dropAngle(b, waterIndex(660)), 1)}°, blue ${fx(v, dropAngle(b, waterIndex(440)), 1)}°`);
  text(v, angle, r.x + 10, r.y + r.h - 8, { size: 12, weight: 700 });
  g.restore();
}

function landscape(v: View, r: Rect): void {
  const g = v.g;
  const th = v.th;
  const ground = r.y + r.h * 0.78;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, ground);
  sky.addColorStop(0, th.dark ? '#2c3442' : '#8e99a8');
  sky.addColorStop(1, th.dark ? '#4a5a70' : '#d9e4ef');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, ground - r.y);
  const meadow = g.createLinearGradient(0, ground, 0, r.y + r.h);
  meadow.addColorStop(0, th.dark ? '#2f5a3a' : '#7fb069');
  meadow.addColorStop(1, th.dark ? '#1d3a26' : '#4f8a45');
  g.fillStyle = meadow;
  g.fillRect(r.x, ground, r.w, r.y + r.h - ground);
  const photo = v.image('meadow');
  if (photo) {
    // rechte Bildhälfte (Regenfront), Horizont bei y ≈ 590 von 900 auf die Bodenlinie legen
    const HZ = 590;
    const k = Math.max(r.w / 800, (ground - r.y) / HZ, (r.y + r.h - ground) / (900 - HZ));
    const sw = r.w / k;
    const sh = r.h / k;
    const sx = Math.min(1600 - sw, Math.max(800, 1200 - sw / 2));
    const sy = Math.max(0, Math.min(900 - sh, HZ - (ground - r.y) / k));
    g.drawImage(photo, sx, sy, sw, sh, r.x, r.y, r.w, r.h);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  }
  const ox = r.x + r.w * 0.17;
  const ph = Math.max(34, Math.min(80, r.h * 0.34));
  const viewer = v.image('viewer');
  const eye: [number, number] = viewer
    ? drawPersonPhoto(g, viewer, { x: ox, footY: ground + ph * 0.04, h: ph * 0.97, top: 25, bottom: 995, footX: 190, dpr: v.dpr, veil: th.dark ? withAlpha(th.bg, 0.3) : undefined })(185, 100)
    : drawPerson(g, th, ox, ground + ph * 0.04, ph, { shirt: th.series[0]!, facing: 1 }).head;
  text(v, say(v, 'Sonne im Rücken', 'Sun behind you'), r.x + 8, r.y + r.h - 7, { size: 12, weight: 600, color: '#ffffff' });
  // Bogen um den Gegenpunkt der Sonne (knapp unter dem Horizont)
  const ax = r.x + r.w * 0.62;
  const ay = ground + r.h * 0.05;
  const Rb = Math.min(r.w * 0.34, r.h * 0.66);
  if (!v.hidden) {
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, ground - r.y);
    g.clip();
    // Rot außen (größter Winkel), Violett innen
    for (let l = 420; l <= 680; l += 6) {
      const [a, b, c] = wavelengthToRgb(l);
      g.strokeStyle = `rgba(${a},${b},${c},0.85)`;
      g.lineWidth = Math.max(1.6, Rb * 0.014);
      g.beginPath();
      // Abstände zur Verdeutlichung vergrößert
      g.arc(ax, ay, Rb * (1 + (rainbowAngle(l) - rainbowAngle(550)) / 14), Math.PI, 2 * Math.PI);
      g.stroke();
    }
    g.restore();
    g.setLineDash([4, 4]);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(eye[0], eye[1]);
    g.lineTo(ax, ay);
    g.moveTo(eye[0], eye[1]);
    g.lineTo(ax, ay - Rb);
    g.stroke();
    g.setLineDash([]);
    const tx = eye[0] + (ax - eye[0]) * 0.34;
    const ty = eye[1] + (ay - Rb - eye[1]) * 0.12;
    roundRect(g, tx - 17, ty - 9, 34, 18, 5);
    g.fillStyle = withAlpha(th.bg, 0.85);
    g.fill();
    text(v, '42°', tx, ty + 4, { size: 12, weight: 700, align: 'center' });
  } else text(v, '?', ax, ay - Rb * 0.5, { size: 30, weight: 800, color: '#ffffff', align: 'center' });
  g.restore();
}

export function drawRain(v: View, r: Rect, s: { rb: number; phase: number }): void {
  const g = v.g;
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    [
      { id: 'rb-30', label: say(v, 'nahe Mitte', 'near centre'), active: s.rb === 30 },
      { id: 'rb-60', label: say(v, 'weiter außen', 'further out'), active: s.rb === 60 },
      { id: 'rb-86', label: say(v, 'Bogen\u00adwinkel', 'bow angle'), active: s.rb === 86 },
      { id: 'rb-95', label: say(v, 'am Rand', 'at the edge'), active: s.rb === 95 },
    ],
    30,
  );
  const A = areas(v, r, 34, 'stack', v.compact ? { a: 0.37, b: 0.16, t: 0.16 } : { a: 0.4, b: 0.28, aw: 0.46 });
  const wide = !v.compact;
  const d: Rect = wide ? { x: A.a.x, y: A.a.y, w: Math.round(A.a.w * 0.48), h: A.a.h } : { x: A.a.x, y: A.a.y, w: A.a.w, h: Math.round(A.a.h * 0.6) };
  const l: Rect = wide ? { x: d.x + d.w + 8, y: A.a.y, w: A.a.w - d.w - 8, h: A.a.h } : { x: A.a.x, y: d.y + d.h + 4, w: A.a.w, h: A.a.h - d.h - 4 };
  drop(v, d, s.rb, s.phase);
  landscape(v, l);
  const c = chart(v, A.b, {
    title: say(v, 'Rückkehrwinkel je nach Einfallspunkt', 'Return angle by entry point'),
    x: [0, 100],
    y: [0, 50],
    xTicks: [0, 25, 50, 75, 100],
    yTicks: [0, 20, 40],
    yUnit: '°',
    xLabel: say(v, 'Abstand von der Mitte in %', 'distance from centre in %'),
    xShort: ' %',
  });
  if (!v.hidden) {
    c.curve((x) => dropAngle(x / 100, waterIndex(660)), lightCss(660), 2.4);
    c.curve((x) => dropAngle(x / 100, waterIndex(440)), lightCss(440), 2.4);
    for (const nm of [660, 440]) {
      g.beginPath();
      g.arc(c.px(s.rb), c.py(dropAngle(s.rb / 100, waterIndex(nm))), 4.5, 0, Math.PI * 2);
      g.fillStyle = lightCss(nm);
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.4;
      g.stroke();
    }
  }
  const word = { red: say(v, 'Rot', 'red'), green: say(v, 'Grün', 'green'), blue: say(v, 'Blau', 'blue') };
  table(v, A.t, {
    head: [say(v, 'Farbe', 'colour'), 'λ in nm', 'n (Wasser)'.replace('Wasser', say(v, 'Wasser', 'water')), say(v, 'größter Winkel', 'largest angle')],
    rows: RAIN_ROWS.map((row) => [word[row.id], String(row.nm), fx(v, waterIndex(row.nm), 3), v.hidden ? '?' : `${fx(v, rainbowAngle(row.nm), 1)}°`]),
    colors: RAIN_ROWS.map((row) => lightCss(row.nm)),
    widths: [1.2, 0.8, 1.1, 1.3],
  });
  const msg: Message = v.hidden
    ? { tone: 'info', text: say(v, 'Jeder Tropfen bricht, spiegelt und bricht noch einmal. Wohin schaut, wer einen Regenbogen sieht?', 'Each drop refracts, reflects and refracts again. Which way does someone look who sees a rainbow?') }
    : {
        tone: 'info',
        short: say(v, 'Sonne im Rücken, Rot außen (42°), Blau innen (40°). Aufspaltung vergrößert.', 'Sun behind you, red outside (42°), blue inside (40°). Split enlarged.'),
        text: say(
          v,
          'Sonne im Rücken: Der Bogen steht um den Punkt gegenüber der Sonne, Rot außen (etwa 42°), Blau innen (etwa 40°). Aufspaltung in den Zeichnungen vergrößert.',
          'Sun behind you: the bow surrounds the point opposite the Sun, red outside (about 42°), blue inside (about 40°). Colour split enlarged in the drawings.',
        ),
      };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, v.hidden ? ['drop', 'sun'] : ['rainbow', 'spray', 'drop'], 140);
}
