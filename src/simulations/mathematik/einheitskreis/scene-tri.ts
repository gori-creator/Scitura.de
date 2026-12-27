/** „Vom Dreieck zum Kreis“: rechtwinkliges Dreieck mit Hypotenuse 1 bzw. r, dann weiter um den Kreis. */
import { withAlpha } from '../../../sim-core';
import { quadrant, refAngle } from './model';
import { angleMark, arc, cards, dot, head, line, measure, split, tag, trigValue, type Grip, type Row, type View } from './ui';

export interface TriState {
  /** Winkel in Grad (0 … 360). */
  deg: number;
  /** Länge der Hypotenuse (1 … 3). */
  r: number;
  secret: boolean;
  setDeg: (deg: number) => void;
}

const ROMAN = ['', 'I', 'II', 'III', 'IV'];

export function drawTriangle(v: View, W: number, H: number, s: TriState): Grip {
  const { scene, side } = split(W, H);
  const th = v.th;
  const col = { sin: th.series[1]!, cos: th.series[0]!, a: th.series[3]!, big: th.series[4]! };
  const rad = (s.deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const sn = Math.sin(rad);
  const first = s.deg <= 90;
  const Rm = Math.max(1, s.r);
  // Ausschnitt: im I. Quadranten nur dieser Viertelkreis (groß), sonst der ganze Kreis
  const xr = first ? [-0.2 * Rm, 1.2 * Rm] : [-1.3 * Rm, 1.3 * Rm];
  const yr = first ? [-0.2 * Rm, 1.14 * Rm] : [-1.24 * Rm, 1.24 * Rm];
  const k = Math.max(1, Math.min((scene.w - 16) / (xr[1]! - xr[0]!), (scene.h - 16) / (yr[1]! - yr[0]!)));
  const ox = scene.x + scene.w / 2 - (k * (xr[0]! + xr[1]!)) / 2;
  const oy = scene.y + scene.h / 2 + (k * (yr[0]! + yr[1]!)) / 2;
  const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k];
  const g = v.g;

  // Achsen
  const left = first ? -0.08 * Rm : -1.22 * Rm;
  const low = first ? -0.08 * Rm : -1.18 * Rm;
  line(v, ...P(left, 0), ...P(1.14 * Rm, 0), th.axis, 1.4);
  line(v, ...P(0, low), ...P(0, 1.08 * Rm), th.axis, 1.4);
  head(v, ...P(1.16 * Rm, 0), 0, th.axis, 8);
  head(v, ...P(0, 1.1 * Rm), -Math.PI / 2, th.axis, 8);
  const end = first ? Math.PI / 2 : Math.PI * 2 - 1e-4;
  arc(v, ox, oy, k, 0, end, th.muted, 2.5);
  if (Math.abs(s.r - 1) > 1e-9) arc(v, ox, oy, k * s.r, 0, end, withAlpha(col.big, 0.8), 2);
  // Großes Dreieck (Hypotenuse r), darin das mit Hypotenuse 1
  const big = s.r;
  const fill = (len: number, color: string, alpha: number) => {
    g.save();
    g.beginPath();
    g.moveTo(ox, oy);
    g.lineTo(...P(len * c, 0));
    g.lineTo(...P(len * c, len * sn));
    g.closePath();
    g.fillStyle = withAlpha(color, alpha);
    g.fill();
    g.restore();
  };
  fill(big, Math.abs(big - 1) > 1e-9 ? col.big : col.a, 0.1);
  const legs = (len: number, width: number, alpha: number) => {
    g.save();
    g.globalAlpha = alpha;
    line(v, ox, oy, ...P(len * c, 0), col.cos, width);
    line(v, ...P(len * c, 0), ...P(len * c, len * sn), col.sin, width);
    line(v, ox, oy, ...P(len * c, len * sn), th.text, width > 4 ? 3 : 2);
    g.restore();
  };
  if (Math.abs(big - 1) > 1e-9) {
    // das kleine Dreieck zum Vergleich
    fill(1, col.a, 0.2);
    legs(big, 5, 1);
    legs(1, 3, 0.75);
  } else legs(1, 5, 1);

  // rechter Winkel am Fußpunkt
  const q = Math.min(12, Math.abs(c) * big * k * 0.4, Math.abs(sn) * big * k * 0.4);
  if (q > 4) {
    const [fx, fy] = P(big * c, 0);
    const dx = c >= 0 ? -q : q;
    const dy = sn >= 0 ? -q : q;
    line(v, fx + dx, fy, fx + dx, fy + dy, th.muted, 1.5);
    line(v, fx + dx, fy + dy, fx, fy + dy, th.muted, 1.5);
  }
  angleMark(v, ox, oy, Math.min(34, big * k * 0.22), rad, col.a, s.deg % 360 ? 'α' : '', scene);
  // über 90°: der spitze Winkel zur x-Achse
  if (!first && quadrant(s.deg) > 1) {
    const base = c < 0 ? Math.PI : 2 * Math.PI;
    const r2 = Math.min(58, big * k * 0.4);
    arc(v, ox, oy, r2, Math.min(rad, base), Math.max(rad, base), col.big, 2);
    const mid = (rad + base) / 2;
    tag(v, 'β', ox + Math.cos(mid) * (r2 + 13), oy - Math.sin(mid) * (r2 + 13), scene, { color: col.big });
  }

  // Radius-Marken erst jetzt, damit kein Dreieck darüber liegt
  tag(v, '1', ox + k, oy + (sn < 0 ? -12 : 13), scene, { size: 12, color: th.muted });
  if (Math.abs(s.r - 1) > 1e-9) tag(v, `r = ${v.fmt.num(s.r)}`, ox + k * s.r, oy + (s.r - 1 < 0.6 ? 30 : 13), scene, { size: 12, color: col.big });

  const [px, py] = P(big * c, big * sn);
  dot(v, px, py, 7, th.text);
  if (Math.abs(big - 1) > 1e-9) dot(v, ...P(c, sn), 5, th.text, true);
  tag(v, 'P', px + (c >= 0 ? 14 : -14), py - (sn >= 0 ? 13 : -15), scene, { size: 16 });

  // Beschriftungen außen an den Seiten
  const name = (n: string) => (Math.abs(big - 1) > 1e-9 ? `r · ${n} α` : `${n} α`);
  const sx = c >= -1e-9 ? 1 : -1;
  const sy = sn >= -1e-9 ? 1 : -1;
  // Seitennamen nur, solange α ein Winkel im Dreieck ist
  const inTriangle = s.deg <= 90;
  if (Math.abs(sn) * big * k > 24) {
    const [x, y] = P(big * c, (big * sn) / 2);
    const o = { color: col.sin, align: sx > 0 ? ('left' as const) : ('right' as const) };
    if (inTriangle) tag(v, v.say('Gegenkathete', 'opposite'), x + sx * 11, y - 9, scene, o);
    tag(v, name('sin'), x + sx * 11, y + (inTriangle ? 9 : 0), scene, o);
  }
  if (Math.abs(c) * big * k > 24) {
    const [x, y] = P((big * c) / 2, 0);
    tag(v, inTriangle ? `${v.say('Ankathete', 'adjacent')} ${name('cos')}` : name('cos'), x, y + sy * 18, scene, { color: col.cos });
  }
  if (big * k > 60) {
    const [mx, my] = P((big * c) / 2, (big * sn) / 2);
    // Normale der Hypotenuse, weg vom Fußpunkt
    let nx = -sn;
    let ny = c;
    if (nx * (big * c - (big * c) / 2) + ny * (0 - (big * sn) / 2) > 1e-9) (nx = -nx), (ny = -ny);
    const text = Math.abs(big - 1) > 1e-9 ? `r = ${v.fmt.num(big)}` : v.say('Hypotenuse 1', 'hypotenuse 1');
    const off = 13 + (Math.abs(nx) * measure(v, text, 13, 650)) / 2;
    tag(v, text, mx + nx * off, my - ny * off, scene, { color: th.text });
  }

  const val = (fn: 'sin' | 'cos') => (s.secret ? '= ?' : trigValue(v, s.deg, fn));
  const angle = `α = ${v.fmt.num(s.deg, 1)}°`;
  const len = (fn: 'sin' | 'cos') => {
    const x = s.r * (fn === 'sin' ? sn : c);
    return s.secret ? '= ?' : `${v.fmt.rel(x, 3)} ${v.fmt.num(x, 3)}`;
  };
  const rows: Row[] = [];
  if (Math.abs(s.r - 1) < 1e-9) {
    rows.push({ text: `sin α ${val('sin')}`, color: col.sin, bold: true }, { text: `cos α ${val('cos')}`, color: col.cos, bold: true });
  } else {
    rows.push(
      { text: `${first ? v.say('Gegenkathete', 'opposite') : v.say('y-Wert von P', 'y-coordinate of P')} ${len('sin')}`, color: col.sin, bold: true },
      { text: `${first ? v.say('Ankathete', 'adjacent') : v.say('x-Wert von P', 'x-coordinate of P')} ${len('cos')}`, color: col.cos, bold: true },
      { text: `${len('sin').replace(/^[=≈] /, '')} : ${v.fmt.num(s.r)} ${val('sin')} = sin α`, color: col.sin },
      { text: `${len('cos').replace(/^[=≈] /, '')} : ${v.fmt.num(s.r)} ${val('cos')} = cos α`, color: col.cos },
    );
    if (s.secret) rows.splice(2, 2, { text: first ? v.say('Seite : r = sin α bzw. cos α', 'side : r = sin α or cos α') : v.say('Wert : r = sin α bzw. cos α', 'value : r = sin α or cos α') });
  }
  const quad = quadrant(s.deg);
  const why: Row[] = [];
  if (s.deg > 0 && s.deg < 90) {
    why.push({ text: v.say('sin α = Gegenkathete : Hypotenuse', 'sin α = opposite : hypotenuse') }, { text: v.say('cos α = Ankathete : Hypotenuse', 'cos α = adjacent : hypotenuse') });
    why.push({
      text:
        Math.abs(s.r - 1) < 1e-9
          ? v.say('Mit Hypotenuse 1 sind die Katheten selbst sin α und cos α.', 'With hypotenuse 1, the legs themselves are sin α and cos α.')
          : v.say('Alle Seiten werden r-mal so lang. Die Verhältnisse bleiben gleich.', 'All sides grow by the factor r. The ratios stay the same.'),
      muted: true,
    });
  } else if (s.deg <= 90) {
    why.push(
      { text: v.say('Das Dreieck ist zu einer Strecke geworden.', 'The triangle has collapsed into a segment.') },
      { text: v.say('Die Koordinaten von P geben trotzdem sin α und cos α:', 'The coordinates of P still give sin α and cos α:') },
      { text: 'P (r · cos α | r · sin α)', bold: true },
    );
  } else {
    why.push({
      text: v.say('Hier gibt es kein rechtwinkliges Dreieck mit dem Winkel α. Darum gilt für jeden Winkel:', 'There is no right triangle with angle α here. So for every angle we define:'),
    });
    why.push({ text: 'P (r · cos α | r · sin α)', bold: true });
    if (quad > 1) {
      why.push({
        text: s.secret
          ? v.say('Längen wie beim spitzen Winkel β, Vorzeichen nach dem Quadranten.', 'Lengths as for the acute angle β, signs given by the quadrant.')
          : v.say(`Längen wie bei β = ${v.fmt.num(refAngle(s.deg), 1)}°, ${ROMAN[quad]}. Quadrant: sin α ${sn > 0 ? '> 0' : '< 0'}, cos α ${c > 0 ? '> 0' : '< 0'}.`, `Lengths as for β = ${v.fmt.num(refAngle(s.deg), 1)}°, quadrant ${ROMAN[quad]}: sin α ${sn > 0 ? '> 0' : '< 0'}, cos α ${c > 0 ? '> 0' : '< 0'}.`),
        muted: true,
      });
    }
  }
  cards(v, side, [
    { title: angle, accent: col.a, rows },
    { title: first ? v.say('Vom Dreieck …', 'From the triangle …') : v.say('… zum Kreis', '… to the circle'), accent: th.muted, rows: why },
  ]);
  return { x: px, y: py, drag: (x, y) => s.setDeg((Math.atan2(oy - y, x - ox) * 180) / Math.PI) };
}
