/** Ansicht „Durchleuchten“: Unterarm-Modell, Schwächung, Bildstreifen und Profil. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, chips, mainColor, polyline, say, table, text, title, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { ARM_HALF, BONE_CENTERS, BONE_HALF, OBSTACLE_RANGE, contrastOf, halfValue, imageAt, layersAt, muOf, type Material, type Phantom } from './model';

export interface XrayState extends Phantom {
  hidden: boolean;
}

export const materialName = (t: Pick<Tv, 'lang'>, m: Material): string =>
  ({
    air: say(t, 'Luft', 'air'),
    water: say(t, 'Wasser', 'water'),
    tissue: say(t, 'Weichteile', 'soft tissue'),
    bone: say(t, 'Knochen', 'bone'),
    aluminium: say(t, 'Aluminium', 'aluminium'),
    lead: say(t, 'Blei', 'lead'),
  })[m];

/** Bildhelligkeit 0…1: proportional zur Schwächung Σμ·d (feste „Fensterung“, hell = dicht). */
export const WINDOW = 6;
export function brightness(p: Phantom, x: number): number {
  return Math.min(1, Math.max(0, -Math.log(Math.max(1e-30, imageAt(p, x))) / WINDOW));
}

/** Prozentwert mit passender Stellenzahl (kleine Anteile nicht als 0 ausgeben). */
export function percent(t: Pick<Tv, 'fmt'>, share: number): string {
  const x = share * 100;
  if (x > 0 && x < 0.001) return `< ${t.fmt.num(0.001, 3)} %`;
  return `${t.fmt.num(x, x >= 10 ? 1 : x >= 1 ? 2 : 3)} %`;
}

export function xrayRows(t: Pick<Tv, 'lang' | 'fmt'>, s: XrayState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const c = contrastOf(s.energy, s.thickness, s.bone);
  const rows = [
    [say(t, 'μ Weichteile', 'μ soft tissue'), `${t.fmt.fixed(muOf('tissue', s.energy), 3)} 1/cm`],
    [say(t, 'μ Knochen', 'μ bone'), `${t.fmt.fixed(muOf('bone', s.energy), 3)} 1/cm`],
    [say(t, 'durch Gewebe', 'through tissue'), hide(percent(t, c.tissue))],
    [say(t, 'durch Gewebe und Knochen', 'through tissue and bone'), hide(percent(t, c.bone))],
    [say(t, 'Kontrast', 'Contrast'), hide(`${t.fmt.num(c.contrast * 100, 0)} %`)],
    [say(t, 'Halbwertsdicke Gewebe', 'Half-value layer tissue'), hide(`${t.fmt.fixed(halfValue(muOf('tissue', s.energy)), 2)} cm`)],
  ];
  if (s.obstacle !== 'none') {
    const x = (OBSTACLE_RANGE[0] + OBSTACLE_RANGE[1]) / 2;
    const m = layersAt(s, x).find((l) => l.material !== 'tissue' && l.material !== 'bone');
    if (m) rows.push([say(t, `Stelle ${materialName(t, m.material)}: Durchlass`, `At ${materialName(t, m.material)}: transmission`), hide(percent(t, imageAt(s, x)))]);
  }
  return rows;
}

export function xrayMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: XrayState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wird das Bild bei höherer Energie kontrastreicher?', 'Predict: does the image gain contrast at higher energy?') };
  const c = contrastOf(s.energy, s.thickness, s.bone);
  if (s.obstacle === 'pb') return { tone: 'no', text: say(t, 'Blei schluckt fast alles. Darum schützen Schürzen und Wände aus Blei; bei höherer Energie braucht man mehr davon.', 'Lead absorbs almost everything. That is why aprons and walls contain lead; higher energy needs more of it.') };
  if (s.obstacle === 'air') return { tone: 'info', text: say(t, 'Luft schwächt kaum: Die Stelle erscheint dunkler als das Gewebe ringsum.', 'Air barely attenuates: the spot appears darker than the tissue around it.') };
  if (s.energy >= 80) return { tone: 'no', text: say(t, `Harte Strahlung durchdringt mehr, aber der Kontrast Knochen–Gewebe sinkt (hier ${t.fmt.num(c.contrast * 100, 0)} %). Mehr Energie heißt nicht besseres Bild.`, `Hard radiation penetrates more, but bone–tissue contrast drops (here ${t.fmt.num(c.contrast * 100, 0)} %). More energy does not mean a better image.`) };
  return { tone: 'ok', text: say(t, 'Knochen schwächen stärker als Weichteile: Sie erscheinen im Bild hell. Weiche Strahlung bringt Kontrast, wird aber stärker im Körper aufgenommen.', 'Bone attenuates more than soft tissue: it appears bright. Soft radiation gives contrast but is absorbed more in the body.') };
}

export function xrayShots(v: Pick<View, 'lang'>, s: XrayState): Shot[] {
  const extra: Shot =
    s.obstacle === 'pb'
      ? { key: 'blei', caption: say(v, 'Bleiblech', 'lead sheet') }
      : s.obstacle === 'al'
        ? { key: 'alu', caption: say(v, 'Aluminiumstück', 'piece of aluminium') }
        : { key: 'knochen', caption: say(v, 'Knochen enthalten Calcium', 'bones contain calcium') };
  return [
    extra,
    { key: 'handbild', caption: say(v, 'Röntgenbild einer Hand', 'X-ray image of a hand') },
    { key: 'bleiblock', caption: say(v, 'Blei als Abschirmung', 'lead as shielding') },
    { key: 'wasser', caption: say(v, 'Wasser ≈ Weichteile', 'water ≈ soft tissue') },
    { key: 'kassette', caption: say(v, 'Detektor statt Film', 'detector instead of film') },
    { key: 'schirm', caption: say(v, 'Leuchtschirm', 'fluorescent screen') },
    { key: 'schuerze', caption: say(v, 'Bleischürze', 'lead apron') },
    { key: 'scanner', caption: say(v, 'Gepäckkontrolle', 'baggage check') },
    { key: 'kofferbild', caption: say(v, 'Koffer im Röntgenbild', 'suitcase in X-rays') },
  ];
}

/** Querschnitt des Arms mit Strahlen von oben. */
function section(v: View, rr: Rect, s: XrayState): void {
  card(v, rr);
  const g = v.g;
  const cx = rr.x + rr.w / 2;
  const half = rr.w / 2 - 14;
  const X = (x: number) => cx + x * half;
  const top = rr.y + 34;
  const h = rr.h - 42;
  const mid = top + h / 2;
  const rad = Math.max(2, Math.min(h / 2 - 2, (s.thickness / 30) * (h / 2) + h * 0.1));
  for (let i = -6; i <= 6; i++) polyline(v, [[X(i / 7), rr.y + 22], [X(i / 7), mid - rad - 3]], withAlpha(v.th.series[1]!, 0.55), 1.4);
  g.save();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.3);
  g.strokeStyle = v.th.text;
  g.beginPath();
  g.ellipse(cx, mid, ARM_HALF * half, rad, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (s.bone > 0) {
    g.fillStyle = withAlpha(v.th.text, 0.45);
    for (const c of BONE_CENTERS) {
      g.beginPath();
      g.ellipse(X(c), mid, BONE_HALF * half, Math.min(rad * 0.8, (s.bone / 30) * (h / 2) + 6), 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  if (s.obstacle !== 'none') {
    const [a, b] = OBSTACLE_RANGE;
    g.fillStyle = s.obstacle === 'air' ? v.th.bg : withAlpha(v.th.series[s.obstacle === 'pb' ? 0 : 4]!, 0.9);
    const oh = Math.min(rad, 4 + s.obstacleThickness * 6);
    g.fillRect(X(a), s.obstacle === 'air' ? mid - oh / 2 : mid - rad - 6, X(b) - X(a), oh);
    g.strokeRect(X(a), s.obstacle === 'air' ? mid - oh / 2 : mid - rad - 6, X(b) - X(a), oh);
  }
  g.restore();
  text(v, say(v, 'Strahlen von oben', 'rays from above'), rr.x + 10, rr.y + 17, { color: v.th.muted });
}

/** Bildstreifen wie auf dem Detektor: hell = stark geschwächt. */
function strip(v: View, rr: Rect, s: XrayState): void {
  const g = v.g;
  const n = 160;
  const cx = rr.x + rr.w / 2;
  const half = rr.w / 2 - 14;
  g.save();
  // Untergrund dunkel, dichte Stellen werden aufgehellt: in beiden Farbschemata gleich herum.
  const base = v.th.dark ? v.th.bg : v.th.text;
  const light = v.th.dark ? v.th.text : v.th.bg;
  g.fillStyle = base;
  g.fillRect(cx - half, rr.y, half * 2, rr.h);
  if (!s.hidden)
    for (let i = 0; i < n; i++) {
      const x = -1 + (2 * (i + 0.5)) / n;
      g.fillStyle = withAlpha(light, brightness(s, x));
      g.fillRect(cx - half + (i * half * 2) / n, rr.y, (half * 2) / n + 0.6, rr.h);
    }
  g.strokeStyle = v.th.text;
  g.strokeRect(cx - half, rr.y, half * 2, rr.h);
  g.restore();
}

/** Durchlass I/I₀ über der Bildposition. */
function profile(v: View, rr: Rect, s: XrayState): void {
  card(v, rr);
  const n = 200;
  const values = Array.from({ length: n + 1 }, (_, i) => [-1 + (2 * i) / n, imageAt(s, -1 + (2 * i) / n)] as const);
  const a = axes(v, rr, { xMin: -1, xMax: 1, yMax: 1.05, yNumbers: true, xTicks: [], xLabel: say(v, 'Lage quer zum Arm', 'position across the arm'), yLabel: 'I / I₀' });
  if (s.hidden) return;
  polyline(v, values.map(([x, y]) => [a.x(x), a.y(y)] as const), mainColor(v), 2.2);
}

export function drawXray(v: View, r: Rect, s: XrayState): void {
  title(v, say(v, `Durchleuchten bei ${s.energy} keV`, `Radiography at ${s.energy} keV`), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    (['none', 'al', 'pb', 'air'] as const).map((o) => ({ id: `ob-${o}`, label: { none: say(v, 'nichts', 'nothing'), al: 'Al', pb: 'Pb', air: say(v, 'Luft', 'air') }[o], active: s.obstacle === o })),
    4,
    30,
  ) + 8;
  const p = page(v, r, y);
  const h = (p.wide ? p.bottom : p.limit) - y;
  const secH = Math.min(p.wide ? 190 : 104, h * (p.wide ? 0.34 : 0.28));
  const stripH = p.wide ? 56 : 30;
  section(v, { x: p.left.x, y, w: p.left.w, h: secH }, s);
  strip(v, { x: p.left.x, y: y + secH + 6, w: p.left.w, h: stripH }, s);
  let yy = y + secH + stripH + 12;
  const rows = xrayRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  if (p.wide) {
    profile(v, { x: p.left.x, y: yy, w: p.left.w, h: Math.max(110, p.bottom - yy) }, s);
    const th = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.25, 1], rowH: 23 });
    tail(v, p, y + th + 8, xrayMessage(v, s), xrayShots(v, s));
  } else {
    const short = [rows[2]!, rows[3]!, rows[4]!, ...(rows[6] ? [rows[6]!] : [rows[1]!])];
    const room = p.limit - yy;
    const pH = Math.min(120, room - 100);
    if (pH >= 90) {
      profile(v, { x: p.left.x, y: yy, w: p.left.w, h: pH }, s);
      yy += pH + 8;
    }
    yy += table(v, p.left.x, yy, p.left.w, head, short, { widths: [1.45, 1], rowH: 19 }) + 8;
    tail(v, p, yy, xrayMessage(v, s), xrayShots(v, s));
  }
}
