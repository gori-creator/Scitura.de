/** Ansicht „Farbensehen“: Spektralfarbe und Bildschirm-Mischung, Zapfenkurven, Reize. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chart } from './chart';
import { areas, banner, bannerHeight, box, chips, lightCss, nf, say, table, text, type Message, type View } from './common';
import { coneFromMix, coneResponse, matchMix, PRIMARY_NM, spectralWord, type SpectralWord } from './model';
import { photos } from './tiles';

export const spectralLabel = (v: View, w: SpectralWord): string =>
  ({
    uv: 'UV',
    violet: say(v, 'Violett', 'violet'),
    blue: say(v, 'Blau', 'blue'),
    cyan: 'Cyan',
    green: say(v, 'Grün', 'green'),
    yellow: say(v, 'Gelb', 'yellow'),
    orange: say(v, 'Orange', 'orange'),
    red: say(v, 'Rot', 'red'),
    ir: 'IR',
  })[w];

export function drawEye(v: View, r: Rect, s: { lam: number; mixe: boolean }): void {
  const g = v.g;
  const th = v.th;
  const { lam, mixe } = s;
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    [450, 530, 580, 650].map((n) => ({ id: `lam-${n}`, label: `${n} nm`, active: lam === n })),
    30,
  );
  const A = areas(v, r, 34, 'split', v.compact ? { a: 0.25, b: 0.27, t: 0.17 } : { a: 0.6, b: 0.66, aw: 0.46 });
  const c = coneResponse(lam);
  const mx = matchMix(lam);
  const cm = coneFromMix(mx[0], mx[1], mx[2]);
  const a = A.a;
  box(v, a);
  // Farbfelder: Spektralfarbe und Bildschirm-Mischung
  const sw = mixe ? (a.w - 30) / 2 : a.w - 20;
  const sh = Math.max(24, Math.min(a.h * 0.26, 66));
  const field = (x: number, label: string, sub: string) => {
    roundRect(g, x, a.y + 8, sw, sh, 9);
    g.fillStyle = v.hidden ? th.grid : lightCss(lam);
    g.fill();
    text(v, label, x + sw / 2, a.y + 8 + sh + 15, { size: 12, weight: 700, align: 'center' });
    text(v, sub, x + sw / 2, a.y + 8 + sh + 30, { size: 12, color: th.muted, align: 'center' });
  };
  field(a.x + 10, say(v, 'Spektralfarbe', 'spectral colour'), `${lam} nm · ${v.hidden ? '?' : spectralLabel(v, spectralWord(lam))}`);
  if (mixe) field(a.x + 20 + sw, say(v, 'Bildschirm', 'screen'), v.hidden ? '?' : `R ${nf(v, mx[0] * 100)} G ${nf(v, mx[1] * 100)} B ${nf(v, mx[2] * 100)}`);
  const by = a.y + a.h - 20;
  const top = a.y + 8 + sh + 42;
  const bh = by - top;
  const names = ['L', 'M', 'S'];
  const cols = [th.series[1]!, th.series[2]!, th.series[0]!];
  const bw = Math.min(26, a.w / 12);
  names.forEach((nm, i) => {
    const groups = mixe ? [c, cm] : [c];
    groups.forEach((val, k) => {
      const x = a.x + 10 + k * (sw + 10) + sw * (0.16 + i * 0.26);
      if (!v.hidden && bh > 8) {
        g.fillStyle = k ? withAlpha(cols[i]!, 0.7) : cols[i]!;
        g.fillRect(x, by - val[i]! * bh, bw, val[i]! * bh);
      }
      text(v, nm, x + bw / 2, by + 15, { size: 12, weight: 700, align: 'center' });
    });
  });
  const d = chart(v, A.b, {
    title: say(v, 'Empfindlichkeit der Zapfen (Modell)', 'Sensitivity of the cones (model)'),
    x: [380, 720],
    y: [0, 110],
    xTicks: [400, 500, 600, 700],
    yTicks: [0, 50, 100],
    yUnit: ' %',
    xLabel: say(v, 'Wellenlänge λ in nm', 'wavelength λ in nm'),
      xShort: ' nm',
    spectrum: true,
  });
  [0, 1, 2].forEach((i) => d.curve((l) => 100 * coneResponse(l)[i]!, cols[i]!, 2.6));
  // Beschriftung der Kurven an ihren Gipfeln
  [564, 534, 420].forEach((nm, i) => text(v, names[i]!, d.px(nm) + (i === 0 ? 12 : i === 1 ? -12 : 0), d.py(104), { size: 13, weight: 700, color: cols[i]!, align: 'center' }));
  g.save();
  g.setLineDash([5, 4]);
  g.strokeStyle = th.text;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(d.px(lam), d.inner.y + 8);
  g.lineTo(d.px(lam), d.inner.y + d.inner.h);
  g.stroke();
  if (mixe) {
    g.strokeStyle = withAlpha(th.muted, 0.6);
    g.setLineDash([2, 4]);
    for (const nm of PRIMARY_NM) {
      g.beginPath();
      g.moveTo(d.px(nm), d.inner.y + 8);
      g.lineTo(d.px(nm), d.inner.y + d.inner.h);
      g.stroke();
    }
  }
  g.restore();
  const pct = (x: number) => (v.hidden ? '?' : `${nf(v, x * 100)}\u00a0%`);
  table(v, A.t, {
    head: [say(v, 'Zapfen', 'cone'), say(v, 'Spektralfarbe', 'spectral'), ...(mixe ? [say(v, 'Bildschirm', 'screen')] : [])],
    rows: [0, 1, 2].map((i) => [
      [say(v, 'L (lang)', 'L (long)'), say(v, 'M (mittel)', 'M (medium)'), say(v, 'S (kurz)', 'S (short)')][i]!,
      pct(c[i]!),
      ...(mixe ? [pct(cm[i]!)] : []),
    ]),
    colors: cols,
    widths: mixe ? [1.4, 1, 1] : [1.4, 1],
  });
  const msg: Message = v.hidden
    ? { tone: 'info', text: say(v, 'Welche Zapfen reizt dieses Licht? Lies die Kurven an der gestrichelten Linie ab.', 'Which cones does this light stimulate? Read the curves at the dashed line.') }
    : mixe
    ? {
        tone: 'info',
        short: say(v, 'Gleicher Zapfenreiz, gleiche Farbe: Rot + Grün wirkt wie Gelb.', 'Same cone stimulus, same colour: red + green looks like yellow.'),
        text: say(
          v,
          'Gleicher Zapfenreiz, gleiche gesehene Farbe: Deshalb kann ein Bildschirm mit Rot und Grün „Gelb“ zeigen, obwohl kein Licht mit 580 nm dabei ist. Kurven vereinfacht.',
          'Same cone stimulus, same colour seen: that is why a screen can show “yellow” with red and green although there is no 580 nm light. Curves simplified.',
        ),
      }
    : {
        tone: 'info',
        text: say(v, 'Jede Lichtfarbe reizt die drei Zapfenarten verschieden stark. Aus dem Vergleich macht das Gehirn die Farbe. Kurven vereinfacht.', 'Each colour of light stimulates the three kinds of cone differently. The brain compares them to make colour. Curves simplified.'),
      };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, ['eye', 'parrot', 'phone'], 150);
}
