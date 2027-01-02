/** Mountainbike-Strecke im Schnitt, maßstäblich: Steigung in Prozent und Grad an jeder Stelle. */
import { drawImageDimmed, roundRect, withAlpha } from '../../../sim-core';
import { slopeAngle, TRAIL, trail, trailSlope } from './model';
import { cards, dot, label, line, rel, roundBox, split, tag, type Grip, type View } from '../../../sim-core/math-view';

export interface HillState {
  x: number;
  d: number;
  secret: boolean;
  bike?: HTMLImageElement;
  setX: (x: number) => void;
}

/** Verkehrsschild mit Steigung in Prozent (Dreieck mit rotem Rand). */
function warning(v: View, cx: number, bot: number, s: number, text: string, up: boolean): void {
  const g = v.g;
  g.save();
  const top = bot - s * 0.94;
  const tri = (k: number) => {
    const my = bot - (bot - top) * 0.36;
    const q = (x: number, y: number): [number, number] => [cx + (x - cx) * k, my + (y - my) * k];
    g.beginPath();
    g.moveTo(...q(cx, top));
    g.lineTo(...q(cx + s * 0.56, bot));
    g.lineTo(...q(cx - s * 0.56, bot));
    g.closePath();
  };
  g.lineJoin = 'round';
  g.fillStyle = '#c8102e';
  g.strokeStyle = '#c8102e';
  g.lineWidth = 5;
  tri(1);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  tri(0.76);
  g.fill();
  // Keil im Schild: steigt oder fällt nach rechts
  g.fillStyle = '#1b1f27';
  g.beginPath();
  const w = s * 0.27;
  const y = bot - s * 0.13;
  g.moveTo(cx - w, y);
  g.lineTo(cx + w, y);
  g.lineTo(up ? cx + w : cx - w, y - s * 0.15);
  g.closePath();
  g.fill();
  label(v, text, cx, y - s * 0.235, s * 0.46, { size: Math.max(11, s * 0.16), weight: 800, align: 'center', color: '#1b1f27' });
  g.restore();
}

export function drawHillRide(v: View, W: number, H: number, s: HillState): Grip {
  const { g, th, say, fmt } = v;
  const { scene, side, wide } = split(W, H, 0.64, 0.5);
  const box = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 };
  const u = Math.min((box.w - 20) / TRAIL, (box.h - 90) / 44);
  const left = box.x + (box.w - TRAIL * u) / 2;
  const ground = box.y + box.h - 40 - Math.max(0, (box.h - 90 - 60 * u) * 0.3);
  const X = (x: number) => left + x * u;
  const Y = (y: number) => ground - y * u;
  const dark = th.dark;
  // Himmel, ferne Hügel, Wiese
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, box.y, 0, ground);
  sky.addColorStop(0, dark ? '#152238' : '#bcdcf7');
  sky.addColorStop(1, dark ? '#24364f' : '#eef7fd');
  g.fillStyle = sky;
  g.fillRect(box.x, box.y, box.w, box.h);
  const far = (base: number, amp: number, k: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(box.x, box.y + box.h);
    for (let px = box.x; px <= box.x + box.w; px += 6) {
      const t = (px - box.x) / box.w;
      g.lineTo(px, base - amp * (0.6 + 0.4 * Math.sin(t * k + 1) + 0.25 * Math.sin(t * k * 2.3)));
    }
    g.lineTo(box.x + box.w, box.y + box.h);
    g.fill();
  };
  far(Y(20), box.h * 0.16, 6, dark ? '#2b425c' : '#c3d9e6');
  far(Y(12), box.h * 0.12, 9, dark ? '#2c4c4c' : '#a9cdb4');
  const soil = g.createLinearGradient(0, Y(30), 0, box.y + box.h);
  soil.addColorStop(0, dark ? '#3d6b3c' : '#8cc46f');
  soil.addColorStop(1, dark ? '#2a4327' : '#5d9a4c');
  g.fillStyle = soil;
  g.beginPath();
  g.moveTo(box.x, box.y + box.h);
  const x0 = (box.x - left) / u;
  const x1 = (box.x + box.w - left) / u;
  for (let i = 0; i <= 160; i++) g.lineTo(X(x0 + ((x1 - x0) * i) / 160), Y(trail(x0 + ((x1 - x0) * i) / 160)));
  g.lineTo(box.x + box.w, box.y + box.h);
  g.fill();
  // Weg
  g.strokeStyle = dark ? '#b08a5c' : '#9a6b3f';
  g.lineWidth = 6;
  g.beginPath();
  for (let i = 0; i <= 160; i++) {
    const x = x0 + ((x1 - x0) * i) / 160;
    if (i) g.lineTo(X(x), Y(trail(x)) + 2);
    else g.moveTo(X(x), Y(trail(x)) + 2);
  }
  g.stroke();
  // Entfernungen
  for (let x = 0; x <= TRAIL; x += 50) {
    line(v, X(x), ground + 6, X(x), ground + 12, '#ffffff', 2);
    tag(v, `${x} m`, X(x), ground + 24, box, { size: 12, weight: 600 });
  }
  const m = trailSlope(s.x);
  const y = trail(s.x);
  const cx = X(s.x);
  const cy = Y(y);
  const x2 = Math.min(TRAIL, s.x + s.d);
  const real = x2 - s.x;
  const avg = real > 0 ? (trail(x2) - y) / real : m;
  const ct = th.series[2]!;
  const cs = th.series[3]!;
  // Tangente
  const reach = 62;
  const k = Math.hypot(1, m);
  line(v, cx - (reach / k), cy + (m * reach) / k, cx + reach / k, cy - (m * reach) / k, dark ? '#0c1526' : '#ffffff', 7);
  line(v, cx - (reach / k), cy + (m * reach) / k, cx + reach / k, cy - (m * reach) / k, ct, 3.5);
  if (real > 0) {
    line(v, cx, cy, X(x2), Y(trail(x2)), dark ? '#0c1526' : '#ffffff', 6);
    line(v, cx, cy, X(x2), Y(trail(x2)), cs, 3, [7, 6]);
    // Fähnchen am zweiten Punkt
    line(v, X(x2), Y(trail(x2)), X(x2), Y(trail(x2)) - 30, '#5b3a1e', 3);
    g.fillStyle = cs;
    g.beginPath();
    g.moveTo(X(x2), Y(trail(x2)) - 30);
    g.lineTo(X(x2) + 18, Y(trail(x2)) - 23);
    g.lineTo(X(x2), Y(trail(x2)) - 16);
    g.fill();
  }
  // Fahrrad, am Hang ausgerichtet
  const bw = Math.max(46, Math.min(84, box.w * 0.13));
  g.save();
  g.translate(cx, cy);
  g.rotate(-Math.atan(m));
  if (s.bike) {
    const bh = (bw * s.bike.naturalHeight) / s.bike.naturalWidth;
    drawImageDimmed(g, s.bike, dark ? 0.82 : 1, -bw / 2, -bh, bw, bh);
  } else {
    const r = bw * 0.18;
    for (const sx of [-1, 1]) {
      g.strokeStyle = dark ? '#dfe5ee' : '#20242c';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(sx * bw * 0.3, -r, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = '#e8641b';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-bw * 0.3, -r);
    g.lineTo(-bw * 0.12, -bw * 0.42);
    g.lineTo(bw * 0.2, -bw * 0.44);
    g.lineTo(0, -r);
    g.lineTo(-bw * 0.3, -r);
    g.moveTo(bw * 0.2, -bw * 0.5);
    g.lineTo(bw * 0.3, -r);
    g.stroke();
  }
  g.restore();
  dot(v, cx, cy, 5, ct);
  // Schild links oben
  const ss = Math.min(74, box.h * 0.3);
  roundBox(v, { x: box.x + 8, y: box.y + 8, w: ss * 1.5, h: ss * 1.2 }, withAlpha(th.bg, 0.72));
  const pct = Math.round(Math.abs(m) * 100);
  warning(v, box.x + 8 + ss * 0.75, box.y + 8 + ss * 1.07, ss, s.secret ? '? %' : `${fmt.num(pct)} %`, m >= 0);
  g.restore();

  const q = (t: string) => (s.secret ? '= ?' : t);
  const ang = slopeAngle(m);
  const flat = Math.abs(m) < 0.005;
  cards(v, side, [
    {
      title: say('Genau hier (Tangente)', 'Right here (tangent)'),
      accent: ct,
      rows: [
        { text: say(`x = ${fmt.num(s.x)} m, Höhe ${fmt.rel(y, 1)} ${fmt.num(y, 1)} m`, `x = ${fmt.num(s.x)} m, height ${fmt.rel(y, 1)} ${fmt.num(y, 1)} m`) },
        { text: `H′(${fmt.num(s.x)}) ${q(rel(v, m))}`, big: true, color: ct },
        { text: say(`Steigung ${q(`${fmt.rel(m * 100, 0)} ${fmt.num(m * 100, 0)} %`)}, Winkel ${q(`${fmt.rel(ang, 1)} ${fmt.num(ang, 1)}°`)}`, `Gradient ${q(`${fmt.rel(m * 100, 0)} ${fmt.num(m * 100, 0)}%`)}, angle ${q(`${fmt.rel(ang, 1)} ${fmt.num(ang, 1)}°`)}`) },
        ...(s.secret ? [] : [{ text: flat ? say('Fast eben.', 'Almost level.') : m > 0 ? say(`Auf 100 m waagrecht geht es hier ${fmt.num(pct)} m hoch.`, `For every 100 m across it goes up ${fmt.num(pct)} m here.`) : say(`Auf 100 m waagrecht geht es hier ${fmt.num(pct)} m hinunter.`, `For every 100 m across it goes down ${fmt.num(pct)} m here.`), muted: true, optional: !wide }]),
      ],
    },
    {
      title: say('Bis zum Fähnchen (Sekante)', 'Up to the flag (secant)'),
      accent: cs,
      rows:
        real > 0
          ? [
              { text: `ΔH : Δx ${s.secret ? '= ?' : `${rel(v, trail(x2) - y, 1)} m : ${fmt.num(real)} m`}` },
              { text: say(`im Mittel ${q(`${fmt.rel(avg * 100, 0)} ${fmt.num(avg * 100, 0)} %`)}`, `on average ${q(`${fmt.rel(avg * 100, 0)} ${fmt.num(avg * 100, 0)}%`)}`), bold: true, color: cs },
              { text: say('Der Mittelwert verrät nicht, wie steil es dazwischen wird.', 'The average does not tell how steep it gets in between.'), muted: true, optional: true },
            ]
          : [{ text: say('Das Fähnchen steht am Rad. Vergrößere Δx.', 'The flag is at the bike. Increase Δx.') }],
    },
  ]);
  return { x: cx, y: cy - bw * 0.25, drag: (px) => s.setX((px - left) / u) };
}
