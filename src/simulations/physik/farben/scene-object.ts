/** Ansicht „Körperfarben“: Gegenstände unter farbigem Licht, Bereiche R, G, B als Diagramm und Tabelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCeilingLamp, drawCeilingLampPhoto, drawObject, drawObjectPhoto } from './art';
import { areas, banner, bannerHeight, box, chips, nf, rgbCss, say, table, text, type Message, type View } from './common';
import { colorName, LIGHTS, objectColorUnder, REFLECT, type LightId, type ObjectId, type Rgb } from './model';
import { colorLabel } from './scene-mix';
import { photos } from './tiles';

export const OBJECTS: readonly ObjectId[] = ['apple', 'leaf', 'banana', 'sky', 'paper', 'coal'];

export const objectLabel = (v: View, o: ObjectId): string =>
  ({
    apple: say(v, 'Apfel', 'apple'),
    leaf: say(v, 'Blatt', 'leaf'),
    banana: say(v, 'Banane', 'banana'),
    sky: say(v, 'Heft', 'exercise book'),
    paper: say(v, 'Papier', 'paper'),
    coal: say(v, 'Kohle', 'coal'),
  })[o];

export const lightLabel = (v: View, l: LightId): string =>
  ({
    white: say(v, 'weißes Licht', 'white light'),
    red: say(v, 'rotes Licht', 'red light'),
    green: say(v, 'grünes Licht', 'green light'),
    blue: say(v, 'blaues Licht', 'blue light'),
    yellow: say(v, 'gelbes Licht', 'yellow light'),
    sodium: say(v, 'Natriumdampflicht', 'sodium light'),
  })[l];

/** Name der gesehenen Farbe; sehr dunkle Farben heißen „fast schwarz“. */
export function seenName(v: View, c: Rgb): string {
  const max = Math.max(...c);
  const name = colorName(c);
  if (name !== 'black' && max < 0.2) return say(v, 'fast schwarz', 'almost black');
  return colorLabel(v, name);
}

function room(v: View, r: Rect, light: LightId, selected: ObjectId): void {
  const g = v.g;
  const L0 = LIGHTS[light];
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = '#20242d';
  g.fill();
  g.clip();
  const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  grad.addColorStop(0, rgbCss(L0, 0.34));
  grad.addColorStop(1, rgbCss(L0, 0.05));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.45, r.y);
  g.lineTo(r.x + r.w * 0.55, r.y);
  g.lineTo(r.x + r.w * 0.97, r.y + r.h);
  g.lineTo(r.x + r.w * 0.03, r.y + r.h);
  g.closePath();
  g.fill();
  const lampImg = v.image('lamp');
  const lw = Math.min(r.w * 0.14, r.h * 0.3, 100);
  if (lampImg) drawCeilingLampPhoto(g, lampImg, r.x + r.w / 2, r.y, lw, L0, v.dpr);
  else drawCeilingLamp(g, r.x + r.w / 2, r.y, lw, L0);
  const cols = r.w < 500 ? 3 : 6;
  const rows = Math.ceil(OBJECTS.length / cols);
  const cw = r.w / cols;
  const top = r.y + r.h * (rows > 1 ? 0.2 : 0.34);
  const rh = (r.y + r.h - 4 - top) / rows;
  OBJECTS.forEach((o, i) => {
    const cx = r.x + cw * ((i % cols) + 0.5);
    const y0 = top + rh * Math.floor(i / cols);
    const R = Math.max(10, Math.min(cw * 0.3, (rh - 38) * 0.48, 46));
    const cy = y0 + (rh - 34) - R * 1.05;
    const c = v.hidden ? ([0.5, 0.5, 0.5] as Rgb) : objectColorUnder(light, REFLECT[o]);
    if (o === selected) {
      roundRect(g, r.x + cw * (i % cols) + 3, y0 + 1, cw - 6, rh - 3, 9);
      g.strokeStyle = 'rgba(255,255,255,0.7)';
      g.lineWidth = 2;
      g.stroke();
    }
    const img = v.image(o);
    if (img) drawObjectPhoto(g, img, o, cx, cy + R * 1.04, R * 0.92, c, v.dpr);
    else drawObject(g, o, cx, cy, R, c);
    text(v, objectLabel(v, o), cx, y0 + rh - 22, { size: 12, weight: 700, color: '#f9fafb', align: 'center' });
    text(v, v.hidden ? '?' : seenName(v, c), cx, y0 + rh - 8, { size: 12, color: '#e5e7eb', align: 'center' });
    v.hit(`obj-${o}`, { x: r.x + cw * (i % cols), y: y0, w: cw, h: rh }, objectLabel(v, o));
  });
  g.restore();
}

/** Säulen: Licht, Rückstrahlung und Ergebnis in den Bereichen Rot, Grün, Blau. */
function bars(v: View, r: Rect, light: Rgb, refl: Rgb, seen: Rgb): void {
  const g = v.g;
  box(v, r);
  text(v, say(v, 'Licht × Rückstrahlung', 'light × reflection'), r.x + 10, r.y + 17, { size: 13, weight: 700 });
  const cols: Rgb[] = [
    [0.93, 0.15, 0.15],
    [0.1, 0.65, 0.2],
    [0.2, 0.35, 0.95],
  ];
  const groups = [light, refl, seen];
  const labels = [say(v, 'Lampe', 'lamp'), say(v, 'wirft zurück', 'reflects'), say(v, 'kommt an', 'arrives')];
  const top = r.y + 28;
  const bottom = r.y + r.h - 24;
  const gw = (r.w - 16) / 3;
  groups.forEach((gr, i) => {
    const x0 = r.x + 8 + i * gw;
    const bw = Math.max(8, (gw - 12) / 3 - 3);
    gr.forEach((val, k) => {
      const x = x0 + 6 + k * (bw + 3);
      g.fillStyle = withAlpha(v.th.text, 0.08);
      g.fillRect(x, top, bw, bottom - top);
      if (!(v.hidden && i === 2)) {
        g.fillStyle = rgbCss(cols[k]!);
        g.fillRect(x, bottom - (bottom - top) * val, bw, (bottom - top) * val);
      }
    });
    text(v, labels[i]!, x0 + gw / 2, bottom + 16, { size: 12, color: v.th.muted, align: 'center' });
  });
}

export function drawObjects(v: View, r: Rect, s: { light: LightId; obj: ObjectId }): void {
  const { light, obj } = s;
  const short: Record<LightId, [string, string]> = {
    white: ['Weiß', 'white'],
    red: ['Rot', 'red'],
    green: ['Grün', 'green'],
    blue: ['Blau', 'blue'],
    yellow: ['Gelb', 'yellow'],
    sodium: ['Natrium', 'sodium'],
  };
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    (Object.keys(short) as LightId[]).map((l) => ({ id: `light-${l}`, label: say(v, short[l][0], short[l][1]), active: l === light })),
    30,
  );
  const A = areas(v, r, 34, 'stack', v.compact ? { a: 0.34, b: 0.2, t: 0.16 } : { a: 0.41, b: 0.27, aw: 0.55 });
  room(v, A.a, light, obj);
  const refl = REFLECT[obj];
  const c = objectColorUnder(light, refl);
  bars(v, A.b, LIGHTS[light], refl, c);
  const names = [say(v, 'Rot', 'red'), say(v, 'Grün', 'green'), say(v, 'Blau', 'blue')];
  const pct = (x: number) => `${nf(v, x * 100)}\u00a0%`;
  const sodium = light === 'sodium';
  table(v, A.t, {
    head: [`${objectLabel(v, obj)} ${say(v, 'unter', 'under')} ${sodium ? 'Na' : say(v, short[light][0], short[light][1])}`, say(v, 'Lampe', 'lamp'), say(v, 'zurück', 'reflects'), say(v, 'kommt an', 'arrives')],
    rows: names.map((n, i) => [n, pct(LIGHTS[light][i]!), pct(refl[i]!), v.hidden ? '?' : pct(c[i]!)]),
    widths: [2, 0.9, 0.9, 1],
  });
  const msg: Message = v.hidden
    ? { tone: 'info', text: say(v, 'Welche Teile des Lampenlichts kann jeder Gegenstand zurückwerfen?', 'Which parts of the lamp light can each object reflect?') }
    : sodium
    ? {
        tone: 'info',
        short: say(v, 'Fast nur gelbes Licht: alles sieht gelb, grau oder schwarz aus (vereinfacht).', 'Almost only yellow light: everything looks yellow, grey or black (simplified).'),
        text: say(
          v,
          'Natriumdampflicht ist fast nur Gelb (589 nm). Jeder Gegenstand kann nur dieses Gelb zurückwerfen, heller oder dunkler. Das Modell mischt dafür den Rot- und Grünanteil (vereinfacht).',
          'Sodium light is almost only yellow (589 nm). Each object can only reflect this yellow, brighter or darker. The model mixes its red and green share for this (simplified).',
        ),
      }
    : {
        tone: 'info',
        short: say(v, 'Kein Gegenstand „hat“ Farbe allein: Er wirft zurück, was im Licht steckt.', 'No object has colour by itself: it reflects what is in the light.'),
        text: say(
          v,
          '„Ein roter Apfel ist immer rot“? Nein: Er wirft nur zurück, was im Licht steckt. Ohne Rot im Licht erscheint er dunkel. Rückstrahlung idealisiert.',
          '“A red apple is always red”? No: it only reflects what is in the light. Without red in the light it looks dark. Reflection idealised.',
        ),
      };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, ['fruit', 'sodium', 'sunflower'], 150);
}
