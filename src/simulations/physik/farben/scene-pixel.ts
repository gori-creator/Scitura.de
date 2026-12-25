/** Ansicht „Bildschirm“: Gerät von Weitem, Bildpunkte unter der Lupe, Anteile der drei Farben. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawLoupePhoto, drawLoupeRing, drawMonitor, drawMonitorPhoto } from './art';
import { areas, banner, bannerHeight, box, chips, nf, rgbCss, say, text, type Message, type View } from './common';
import { additiveMix, colorName, type Rgb } from './model';
import { colorLabel } from './scene-mix';
import { photos } from './tiles';

export const SCREEN_TARGETS: readonly { id: string; rgb: [number, number, number]; name: [string, string] }[] = [
  { id: 'white', rgb: [100, 100, 100], name: ['Weiß', 'white'] },
  { id: 'yellow', rgb: [100, 100, 0], name: ['Gelb', 'yellow'] },
  { id: 'orange', rgb: [100, 50, 0], name: ['Orange', 'orange'] },
  { id: 'magenta', rgb: [100, 0, 100], name: ['Magenta', 'magenta'] },
  { id: 'black', rgb: [0, 0, 0], name: ['Schwarz', 'black'] },
];

export function drawPixels(v: View, r: Rect, s: { r: number; g: number; b: number }): void {
  const g = v.g;
  const mix = additiveMix(s.r / 100, s.g / 100, s.b / 100);
  const values = [s.r, s.g, s.b];
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    SCREEN_TARGETS.map((t) => ({ id: `screen-${t.id}`, label: say(v, t.name[0], t.name[1]), active: t.rgb.every((x, i) => x === values[i]) })),
    30,
  );
  const A = areas(v, r, 34, 'split', v.compact ? { a: 0.23, b: 0.31, t: 0.17 } : { a: 0.6, b: 0.66, aw: 0.46 });
  // von Weitem: eine Farbe
  const img = v.image('monitor');
  const fr: Rect = { x: A.a.x, y: A.a.y + 16, w: A.a.w, h: A.a.h - 18 };
  const scr = img ? drawMonitorPhoto(g, img, fr.x, fr.y, fr.w, fr.h, v.dpr) : drawMonitor(g, fr.x, fr.y, fr.w, fr.h);
  roundRect(g, scr.x, scr.y, scr.w, scr.h, 4);
  g.fillStyle = rgbCss(mix);
  g.fill();
  text(v, say(v, 'von Weitem', 'from afar'), A.a.x + A.a.w / 2, A.a.y + 12, { size: 13, weight: 700, align: 'center' });
  // aus der Nähe: Bildpunkte unter der Lupe
  const near = A.b;
  text(v, say(v, 'aus der Nähe', 'close up'), near.x + near.w / 2, near.y + 12, { size: 13, weight: 700, align: 'center' });
  const lr = Math.max(20, (Math.min(near.w, near.h - 18) / 2) * (v.compact ? 0.62 : 0.76));
  const lcx = near.x + near.w * 0.46;
  const lcy = near.y + 22 + lr;
  g.save();
  g.beginPath();
  g.arc(lcx, lcy, lr, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = '#000000';
  g.fillRect(lcx - lr, lcy - lr, 2 * lr, 2 * lr);
  if (v.hidden) {
    text(v, '?', lcx, lcy + 16, { size: 48, weight: 800, color: '#9ca3af', align: 'center' });
  } else {
    const cols = 4;
    const cw = (2 * lr) / cols;
    const ch = cw;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < cols; j++) {
        const x = lcx - lr + i * cw;
        const y = lcy - lr + j * ch;
        const sw = cw / 3;
        const parts: Rgb[] = [
          [Math.max(0.1, mix[0]), 0, 0],
          [0, Math.max(0.1, mix[1]), 0],
          [0, 0, Math.max(0.1, mix[2])],
        ];
        parts.forEach((c, k) => {
          roundRect(g, x + k * sw + sw * 0.14, y + ch * 0.08, sw * 0.72, ch * 0.84, Math.min(6, sw * 0.2));
          g.fillStyle = rgbCss(c);
          g.fill();
        });
      }
  }
  g.restore();
  const loupe = v.image('loupe');
  if (loupe) drawLoupePhoto(g, loupe, lcx, lcy, lr, v.dpr);
  else drawLoupeRing(g, lcx, lcy, lr);
  // Anteile
  const tr = A.t;
  box(v, tr);
  text(v, say(v, 'Bildpunkte je Farbe (Anteil der Leuchtstärke)', 'sub-pixels per colour (share of brightness)'), tr.x + 10, tr.y + 17, { size: 12, color: v.th.muted, weight: 600 });
  const rowH = Math.min(30, (tr.h - 50) / 3);
  const labels = [say(v, 'Rot', 'red'), say(v, 'Grün', 'green'), say(v, 'Blau', 'blue')];
  const cols: Rgb[] = [
    [1, 0, 0],
    [0, 0.75, 0],
    [0, 0, 1],
  ];
  values.forEach((value, i) => {
    const y = tr.y + 26 + i * rowH;
    text(v, labels[i]!, tr.x + 10, y + rowH / 2 + 4, { size: 13 });
    const x = tr.x + 62;
    const w = tr.w - 62 - 56;
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fillRect(x, y + 4, w, rowH - 8);
    if (!v.hidden) {
      g.fillStyle = rgbCss(cols[i]!);
      g.fillRect(x, y + 4, (w * value) / 100, rowH - 8);
    }
    text(v, v.hidden ? '?' : `${nf(v, value)}\u00a0%`, tr.x + tr.w - 10, y + rowH / 2 + 4, { size: 13, weight: 700, align: 'right' });
  });
  text(v, v.hidden ? say(v, 'Mischfarbe: ?', 'mixed colour: ?') : `${say(v, 'Mischfarbe', 'mixed colour')}: ${colorLabel(v, colorName(mix))}`, tr.x + 10, tr.y + tr.h - 8, { size: 13, weight: 700 });
  const msg: Message = v.hidden
    ? { tone: 'info', text: say(v, 'Welche der drei Bildpunktsorten leuchten? Überlege, wie sich Licht mischt.', 'Which of the three kinds of dot light up? Think about how light mixes.') }
    : {
    tone: 'info',
    short: say(v, 'Nur R, G, B leuchten. Gelb entsteht erst im Auge.', 'Only R, G, B light up. Yellow arises in the eye.'),
    text: say(
      v,
      'Ein Bildschirm hat nur rote, grüne und blaue Bildpunkte. Gelb entsteht erst im Auge: Die winzigen Punkte verschmelzen, von Weitem siehst du eine Farbe.',
      'A screen only has red, green and blue dots. Yellow only arises in the eye: the tiny dots merge and from afar you see one colour.',
    ),
  };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, v.hidden ? ['phone', 'tv'] : ['phone', 'tv', 'laptop', 'macro'], 150);
}
