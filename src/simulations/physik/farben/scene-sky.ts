/** Ansicht „Himmel“: Sonne und Himmel, Durchlass der Luft als Kurve und Tabelle, mit und ohne Lufthülle. */
import { roundRect, type Rect } from '../../../sim-core';
import { chart } from './chart';
import { areas, banner, bannerHeight, chips, fx, lightCss, nf, rgbCss, say, table, text, type Message, type View } from './common';
import { airMass, rayleighRatio, sunAndSky, transmission, type Rgb } from './model';
import { photos } from './tiles';

export const SKY_ROWS: readonly number[] = [450, 550, 650];

function scene(v: View, r: Rect, e: number, air: boolean): void {
  const g = v.g;
  const sk = sunAndSky(e);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const horizon = r.y + r.h * 0.78;
  const bright = Math.min(1, 0.25 + e / 25);
  const mix = (a: Rgb, b: Rgb, f: number): Rgb => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const dim = (c: Rgb, f: number): Rgb => [c[0] * f, c[1] * f, c[2] * f];
  if (air) {
    const grad = g.createLinearGradient(0, r.y, 0, horizon);
    // Bei tiefer Sonne bleibt der Himmel oben blau, nur am Horizont wird er orange (angedeutet)
    const low = Math.max(0, Math.min(1, (15 - e) / 11));
    const top = mix(dim(sk.sky, bright * 0.75), [0.13, 0.2, 0.46], low);
    const edge = mix(dim(mix(sk.sky, sk.sun, 0.35), bright), dim(sk.sun, 0.92), low);
    grad.addColorStop(0, rgbCss(top));
    if (low > 0) grad.addColorStop(0.6, rgbCss(mix(mix(top, edge, 0.6), [0.55, 0.32, 0.5], low)));
    grad.addColorStop(1, rgbCss(edge));
    g.fillStyle = grad;
  } else g.fillStyle = '#000000';
  g.fillRect(r.x, r.y, r.w, horizon - r.y);
  if (!air) {
    // Sterne: auf dem Mond ist der Himmel auch am Tag schwarz
    g.fillStyle = '#d1d5db';
    for (let i = 0; i < 30; i++) g.fillRect(r.x + ((i * 97) % Math.round(r.w)), r.y + ((i * 53) % Math.round(horizon - r.y - 10)), 1.6, 1.6);
  }
  const sx = r.x + r.w * 0.15 + (r.w * 0.6 * (70 - e)) / 70;
  const sy = Math.min(horizon - 4, horizon - ((horizon - r.y - 34) * Math.sin((Math.max(0, e) * Math.PI) / 180)) / Math.sin((70 * Math.PI) / 180));
  g.beginPath();
  g.arc(sx, sy, 15, 0, Math.PI * 2);
  g.fillStyle = air ? rgbCss(sk.sun) : '#ffffff';
  g.fill();
  g.fillStyle = air ? '#111a2e' : '#6b7280';
  g.beginPath();
  g.moveTo(r.x, horizon);
  for (let x = 0; x <= r.w + 20; x += 20) g.lineTo(r.x + x, horizon - 5 - 5 * Math.sin(x * 0.03));
  g.lineTo(r.x + r.w, r.y + r.h);
  g.lineTo(r.x, r.y + r.h);
  g.closePath();
  g.fill();
  text(v, `${say(v, 'Sonnenhöhe', 'Sun’s height')} ${nf(v, e)}°`, r.x + 10, r.y + r.h - 10, { size: 13, weight: 700, color: '#f9fafb' });
  text(v, air ? say(v, `Weg durch die Luft ≈ ${fx(v, airMass(e), 1)}-fach`, `path through the air ≈ ${fx(v, airMass(e), 1)}×`) : say(v, 'keine Lufthülle (wie Mond)', 'no atmosphere (like the Moon)'), r.x + r.w - 10, r.y + 18, { size: 12, weight: 700, color: '#f9fafb', align: 'right' });
  g.restore();
}

export function drawSky(v: View, r: Rect, s: { el: number; air: boolean }): void {
  const { el, air } = s;
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    [
      { id: 'el-60', label: say(v, 'Mittag (60°)', 'noon (60°)'), active: el === 60 },
      { id: 'el-2', label: say(v, 'Abend (2°)', 'evening (2°)'), active: el === 2 },
      { id: 'air-1', label: say(v, 'mit Luft', 'with air'), active: air },
      { id: 'air-0', label: say(v, 'ohne Luft', 'without air'), active: !air },
    ],
    30,
  );
  const A = areas(v, r, 34, 'stack', v.compact ? { a: 0.28, b: 0.24, t: 0.14 } : { a: 0.4, b: 0.27, aw: 0.46 });
  scene(v, A.a, el, air);
  const m = airMass(el);
  const c = chart(v, A.b, {
    title: say(v, 'Sonnenlicht, das direkt ankommt', 'Sunlight arriving directly'),
    x: [400, 700],
    y: [0, 110],
    xTicks: [400, 500, 600, 700],
    yTicks: [0, 50, 100],
    yUnit: ' %',
    xLabel: say(v, 'Wellenlänge λ in nm', 'wavelength λ in nm'),
      xShort: ' nm',
    spectrum: true,
  });
  if (!v.hidden) c.curve((l) => 100 * (air ? transmission(l, m) : 1), v.th.text, 2.8);
  table(v, A.t, {
    head: ['λ in nm', say(v, 'Streuung (650 nm = 1)', 'scattering (650 nm = 1)'), say(v, 'kommt an', 'arrives')],
    rows: SKY_ROWS.map((l) => [
      String(l),
      v.hidden ? '?' : air ? fx(v, rayleighRatio(l, 650), 1) : '0',
      v.hidden ? '?' : `${nf(v, 100 * (air ? transmission(l, m) : 1))}\u00a0%`,
    ]),
    colors: SKY_ROWS.map((l) => lightCss(l)),
    widths: [1, 1.8, 1],
  });
  const msg: Message = !air
    ? {
        tone: 'info',
        text: say(v, 'Ohne Luft wird nichts gestreut: Der Himmel ist schwarz, auch wenn die Sonne scheint, und die Sonne ist weiß.', 'Without air nothing is scattered: the sky is black even when the Sun shines, and the Sun is white.'),
      }
    : v.hidden
      ? { tone: 'info', text: say(v, 'Warum ändert sich die Farbe der Sonne mit ihrer Höhe?', 'Why does the colour of the Sun change with its height?') }
      : {
          tone: 'info',
          short: say(v, 'Nicht das Meer färbt den Himmel: Die Luft streut Blau am stärksten (etwa 1/λ⁴).', 'Not the sea colours the sky: air scatters blue most (roughly 1/λ⁴).'),
          text: say(
            v,
            'Nicht das Meer färbt den Himmel: Er ist auch über Land blau. Die Luft streut Blau viel stärker (etwa mit 1/λ⁴). Tief stehend, ist das Blau schon herausgestreut. Vereinfachtes Modell.',
            'The sea does not colour the sky: it is blue over land too. Air scatters blue much more strongly (roughly 1/λ⁴). When the Sun is low, the blue has already been scattered out. Simplified model.',
          ),
        };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, ['daysky', 'dusk', 'sea'], 140);
}
