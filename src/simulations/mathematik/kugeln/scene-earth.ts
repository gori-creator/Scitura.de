/** „Breitenkreise“ und „Blick vom Satelliten“: die Erde als Kugel. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ballDisc } from './scene-form';
import { num } from '../../../sim-core/math';
import { arc, cards, dot, line, split, tag, type View } from '../../../sim-core/math-view';
import { EARTH, horizon, latitude, ORBITS, type Orbit } from './views';

export interface Pics {
  earth?: HTMLImageElement;
  pole?: HTMLImageElement;
  sat?: HTMLImageElement;
  iss?: HTMLImageElement;
}

/** Erde als Foto im Kreis, ersatzweise als schattierte Kugel. */
export function globe(v: View, img: HTMLImageElement | undefined, x: number, y: number, r: number, alpha = 1): void {
  if (img) {
    v.g.save();
    v.g.globalAlpha *= alpha;
    drawImageDimmed(v.g, img, v.th.dark ? 0.86 : 1, x - r, y - r, 2 * r, 2 * r);
    v.g.restore();
  } else ballDisc(v, x, y, r, v.th.series[0]!, alpha);
}

/** Satellit mit Mitte (x; y); ersatzweise ein Punkt mit zwei Flügeln. */
export function satellite(v: View, img: HTMLImageElement | undefined, x: number, y: number, w: number): void {
  if (img) {
    const h = (w * img.naturalHeight) / img.naturalWidth;
    drawImageDimmed(v.g, img, v.th.dark ? 0.9 : 1, x - w / 2, y - h / 2, w, h);
    return;
  }
  line(v, x - w / 2, y, x + w / 2, y, v.th.series[0]!, w * 0.12);
  dot(v, x, y, w * 0.13, v.th.series[3]!);
}

/** Dunkler Himmel hinter der Erde. */
export function space(v: View, r: Rect): void {
  const { g } = v;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, '#0a1226');
  sky.addColorStop(1, '#16233f');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.2 + ((i * 37) % 50) / 100})`;
    g.beginPath();
    g.arc(r.x + ((i * 97.3) % 100) * 0.01 * r.w, r.y + ((i * 61.7) % 100) * 0.01 * r.h, 0.6 + ((i * 13) % 7) / 9, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Seitenansicht mit der Ebene in der Höhe d; alle Längen stehen im Dreieck M – M′ – P. */
export function latitudeSide(v: View, box: Rect, x: number, y: number, r: number, phi: number, img: HTMLImageElement | undefined, text: { d: string; rho: string; R: string }): void {
  const a = (phi * Math.PI) / 180;
  const py = y - r * Math.sin(a);
  const px = x + r * Math.cos(a);
  globe(v, img, x, y, r, 0.72);
  const red = '#ff7a59';
  const gold = '#ffd166';
  line(v, x, y - r - 16, x, y + r + 16, 'rgba(255,255,255,0.75)', 1.6, [6, 4]);
  line(v, x - r, y, x + r, y, 'rgba(255,255,255,0.75)', 1.6, [3, 4]);
  line(v, box.x + 8, py, box.x + box.w - 8, py, withAlpha(red, 0.75), 1.6, [8, 5]);
  line(v, x - r * Math.cos(a), py, px, py, red, 3.5);
  line(v, x, y, px, py, '#ffffff', 2.5);
  if (phi > 0) line(v, x, y, x, py, gold, 4);
  if (phi > 8) arc(v, x, y, r * 0.24, 0, a, '#ffffff', 2);
  dot(v, x, y, 5, '#ffffff');
  dot(v, px, py, 6, red);
  if (phi > 0) tag(v, text.d, x - 9, (y + py) / 2, box, { align: 'right', size: 13 });
  if (phi < 86) tag(v, text.rho, (x + px) / 2, py - 14, box, { size: 13 });
  tag(v, text.R, x + (px - x) * 0.56 + 10, y + (py - y) * 0.5 + 12, box, { align: 'left', size: 13 });
}

export function drawEarth(v: View, W: number, H: number, s: { phi: number; secret: boolean; pics: Pics }): void {
  const { th, say, lang, fmt } = v;
  const { scene, side, wide } = split(W, H, 0.64, 0.56);
  const box = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const q = latitude(s.phi);
  space(v, box);
  // Seitenansicht groß, Blick auf den Nordpol klein daneben bzw. darunter
  const r1 = wide ? Math.min(box.w * 0.29, box.h * 0.4) : Math.min(box.w * 0.34, box.h * 0.3);
  const r2 = wide ? Math.min(box.w * 0.155, box.h * 0.3) : Math.min(box.w * 0.2, box.h * 0.135);
  const c1 = { x: wide ? box.x + r1 + 26 : box.x + box.w / 2, y: wide ? box.y + box.h / 2 + 6 : box.y + r1 + 30 };
  const c2 = { x: wide ? box.x + box.w - r2 - 18 : box.x + box.w / 2 - r2, y: wide ? box.y + box.h / 2 : box.y + box.h - r2 - 8 };
  const left: Rect = wide ? { ...box, w: c2.x - r2 - 14 - box.x } : { ...box, h: c2.y - r2 - 8 - box.y };
  const hide = s.secret;
  latitudeSide(v, left, c1.x, c1.y, r1, s.phi, s.pics.earth, { d: hide ? 'd = ?' : 'd', rho: hide ? 'ρ = ?' : 'ρ', R: 'R' });
  if (s.phi >= 8) tag(v, `${num(s.phi, lang)}°`, c1.x + r1 * 0.3, c1.y - 10, left, { align: 'left', size: 12 });
  tag(v, say('von der Seite', 'from the side'), left.x + 6, left.y + 14, left, { align: 'left', size: 12.5 });
  globe(v, s.pics.pole, c2.x, c2.y, r2, 0.9);
  const red = '#ff7a59';
  const pr = (q.rho / EARTH) * r2;
  const { g } = v;
  g.save();
  g.strokeStyle = red;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(c2.x, c2.y, pr, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  if (pr > 14) {
    line(v, c2.x, c2.y, c2.x + pr, c2.y, red, 2.5);
    tag(v, 'ρ', c2.x + pr / 2, c2.y - 12, box, { size: 13 });
  }
  dot(v, c2.x, c2.y, 4, '#ffffff');
  tag(v, say('auf den Nordpol', 'onto the North Pole'), wide ? c2.x : c2.x + r2 + 8, wide ? c2.y - r2 - 18 : c2.y, box, { size: 12.5, align: wide ? 'center' : 'left' });
  const km = (x: number) => (hide ? '= ? km' : `${fmt.rel(x, 0)} ${num(x, lang, 0)} km`);
  const phi = `${num(s.phi, lang)}°`;
  cards(v, side, [
    {
      title: say('Kugel und Ebene', 'Sphere and plane'),
      accent: th.series[0]!,
      rows: [
        { text: say('Erde: M(0 | 0 | 0), R = 6371 km', 'Earth: M(0, 0, 0), R = 6371 km'), optional: !wide },
        { text: say(`Ebene: x₃ = d`, `Plane: x₃ = d`) },
        { text: `d = R · sin(${phi}) ${km(q.d)}`, bold: true },
      ],
    },
    {
      title: say('Radius des Breitenkreises', 'Radius of the circle of latitude'),
      accent: th.series[1]!,
      rows: [{ text: 'ρ² = R² − d²' }, { text: `ρ ${km(q.rho)}`, bold: true }, { text: say(`Gleich: R · cos(${phi})`, `Same as R · cos(${phi})`), muted: true, optional: true }],
    },
    {
      title: say('Einmal um die Erde', 'Once around the Earth'),
      accent: th.series[2]!,
      rows: [
        { text: `2π · ρ ${km(q.len)}`, bold: true },
        { text: hide ? say('Wie viel Prozent vom Äquator?', 'What percentage of the equator?') : say(`Das sind ${num((q.rho / EARTH) * 100, lang, 0)} % des Äquators.`, `That is ${num((q.rho / EARTH) * 100, lang, 0)}% of the equator.`) },
      ],
    },
  ]);
}

/** Erde, Satellit und die beiden Tangenten im Schnitt. */
export function horizonPicture(v: View, box: Rect, h: number, pics: Pics, o: { secret: boolean }): void {
  const R = EARTH;
  const q = horizon(h, R);
  const near = h < R * 0.35;
  const sw = near ? Math.min(74, box.w * 0.2) : Math.min(104, box.w * 0.2);
  const span = 2 * R + h;
  const k = Math.min((box.w - 30 - sw * 0.6 - (near ? sw * 0.75 : 0)) / span, (box.h - 44) / (2 * R));
  const x0 = box.x + (box.w - span * k - sw * (near ? 1.15 : 0.5)) / 2 + R * k;
  const y0 = box.y + box.h / 2;
  const X = (x: number) => x0 + x * k;
  const sx = X(R + h);
  globe(v, pics.earth, x0, y0, R * k, 0.8);
  const red = '#ff7a59';
  const gold = '#ffd166';
  const { g } = v;
  // Sichtbare Kappe
  const th = Math.acos(q.d / R);
  g.save();
  g.beginPath();
  g.arc(x0, y0, R * k, -th, th);
  g.closePath();
  g.fillStyle = 'rgba(255,209,102,0.3)';
  g.fill();
  g.strokeStyle = gold;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(x0, y0, R * k, -th, th);
  g.stroke();
  g.restore();
  for (const e of [-1, 1]) {
    line(v, sx, y0, X(q.d), y0 + e * q.rho * k, gold, 2.2);
    dot(v, X(q.d), y0 + e * q.rho * k, 5, red);
  }
  line(v, X(q.d), y0 - q.rho * k, X(q.d), y0 + q.rho * k, red, 3.5);
  line(v, x0, y0, sx, y0, 'rgba(255,255,255,0.8)', 1.6, [6, 4]);
  line(v, x0, y0, X(q.d), y0 - q.rho * k, '#ffffff', 2.4);
  // Rechter Winkel zwischen Radius und Tangente
  const a = Math.min(12, R * k * 0.12);
  const [ux, uy] = [Math.cos(th), -Math.sin(th)];
  const [bx, by] = [X(q.d), y0 - q.rho * k];
  const [tx, ty] = [-uy, ux];
  line(v, bx - ux * a, by - uy * a, bx - ux * a + tx * a, by - uy * a + ty * a, '#ffffff', 1.6);
  line(v, bx + tx * a, by + ty * a, bx - ux * a + tx * a, by - uy * a + ty * a, '#ffffff', 1.6);
  dot(v, x0, y0, 5, '#ffffff');
  const ix = near ? sx + sw * 0.62 : sx;
  if (near) line(v, sx, y0, ix, y0, 'rgba(255,255,255,0.5)', 1.2);
  satellite(v, near && h <= ORBITS.iss ? pics.iss : pics.sat, ix, y0, sw);
  if (near) dot(v, sx, y0, 4, gold);
  tag(v, 'M', x0 - 9, y0 + 14, box, { align: 'right', size: 13 });
  tag(v, 'R', (x0 + bx) / 2 - 8, (y0 + by) / 2, box, { align: 'right', size: 13 });
  tag(v, o.secret ? 'ρ = ?' : 'ρ', X(q.d) - 8, y0 + q.rho * k * 0.72, box, { align: 'right', size: 13 });
  tag(v, 'h', near ? ix : (X(R) + sx - sw / 2) / 2, y0 + (near ? sw * 0.3 : 16), box, { size: 13 });
  const dy = y0 + Math.min(R * k * 0.12, 18);
  if (q.d * k > 46) tag(v, o.secret ? 'd = ?' : 'd', (x0 + X(q.d)) / 2, dy, box, { size: 13 });
}

export function drawSat(v: View, W: number, H: number, s: { orbit: Orbit; secret: boolean; pics: Pics }): void {
  const { th, say, lang, fmt } = v;
  const { scene, side } = split(W, H, 0.64, 0.5);
  const box = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const h = ORBITS[s.orbit];
  const q = horizon(h);
  space(v, box);
  horizonPicture(v, box, h, s.pics, { secret: s.secret });
  tag(v, say('sichtbarer Teil gelb', 'visible part in yellow'), box.x + 6, box.y + 14, box, { align: 'left', size: 12.5 });
  const km = (x: number) => (s.secret ? '= ? km' : `${fmt.rel(x, 0)} ${num(x, lang, 0)} km`);
  const S = num(EARTH + h, lang);
  cards(v, side, [
    {
      title: say('Tangenten vom Satelliten', 'Tangents from the satellite'),
      accent: th.series[0]!,
      rows: [
        { text: say(`Höhe h = ${num(h, lang)} km, also |MS| = ${S} km`, `Height h = ${num(h, lang)} km, so |MS| = ${S} km`) },
        { text: say('Die Berührpunkte bilden einen Kreis. Dahinter ist Funkstille.', 'The points of contact form a circle. Beyond it there is no signal.'), muted: true, optional: true },
      ],
    },
    {
      title: say('Ebene des Berührkreises', 'Plane of the contact circle'),
      accent: th.series[1]!,
      rows: [{ text: `d = R² : |MS| ${km(q.d)}`, bold: true }, { text: `ρ = √(R² − d²) ${km(q.rho)}`, bold: true }],
    },
    {
      title: say('Wie viel Erde ist zu sehen?', 'How much of the Earth is visible?'),
      accent: th.series[3]!,
      rows: [{ text: say(`Anteil h : (2 · |MS|) ${s.secret ? '= ? %' : `≈ ${num(q.share * 100, lang, 1)} %`}`, `Share h : (2 · |MS|) ${s.secret ? '= ?%' : `≈ ${num(q.share * 100, lang, 1)}%`}`), bold: true }, { text: say('Mehr als die Hälfte geht nie.', 'It can never be more than half.'), muted: true, optional: true }],
    },
  ]);
}
