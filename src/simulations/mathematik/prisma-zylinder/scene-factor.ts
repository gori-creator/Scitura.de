/** Verändern: zwei Zylinder im gleichen Maßstab und die Faktoren für Volumen, Mantel und Oberfläche. */
import type { Rect } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import { scaled } from './model';
import { cylinder, dim, ellipse, fit, glue, label, line, type View } from './ui';

export interface FactorState {
  r: number;
  h: number;
  kr: number;
  kh: number;
}

/** „4-fach“ bzw. „× 4“ */
const times = (x: string, lang: string): string => (lang === 'de' ? `${x}-fach` : `×\u00a0${x}`);

export function drawFactor(v: View, rect: Rect, s: FactorState): void {
  const g = v.g;
  const res = scaled(s.r, s.h, s.kr, s.kh);
  const barsH = Math.max(100, Math.min(150, rect.h * 0.3));
  const area: Rect = { x: rect.x, y: rect.y, w: rect.w, h: rect.h - barsH };
  const R = s.r * s.kr;
  const H = Math.max(s.h, s.h * s.kh);
  // Abstand in Pixeln für Maße zwischen und neben den Zylindern
  const narrow = area.w < 460;
  const gap = narrow ? 36 : 90;
  const k = Math.max(0, Math.min((area.w - gap - (narrow ? 176 : 160)) / (2 * s.r + 2 * R), (area.h - 92) / (H + 0.3 * Math.max(s.r, R))));
  const total = (2 * s.r + 2 * R) * k + gap;
  const x0 = area.x + (area.w - total) / 2;
  // Zylinder samt Beschriftung in der Höhe mittig
  const slack = Math.max(0, area.h - H * k - 2 * R * k * 0.26 - 66);
  const base = area.y + area.h - 34 - R * k * 0.26 - slack / 2;
  const one = (cx: number, r: number, h: number, color: string, head: string, rText: string, hText: string, side: 1 | -1) => {
    const rx = r * k;
    const ry = rx * 0.26;
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.beginPath();
    ellipse(g, cx + 5, base + 3, rx * 1.1, ry * 1.1);
    g.fill();
    g.restore();
    const top = base - h * k;
    cylinder(v, cx, top, base, rx, ry, { color });
    line(v, [cx, top], [cx + rx, top], v.th.text, 1.6);
    label(v, rText, cx, top - ry - 10, { size: 13 });
    dim(v, [cx + side * rx, top], [cx + side * rx, base], hText, [side * 9, 0], { size: 13, maxW: 62 });
    label(v, head, cx, base + ry + 17, { size: 13.5, weight: 700, color: v.th.text, maxW: Math.max(2 * rx + 40, 80) });
  };
  const a = x0 + s.r * k;
  const b = x0 + 2 * s.r * k + gap + R * k;
  one(a, s.r, s.h, v.th.series[0]!, v.say('vorher', 'before'), `r = ${v.fmt.num(s.r, 1)} cm`, `h = ${v.fmt.num(s.h, 1)} cm`, -1);
  one(b, R, s.h * s.kh, v.th.series[1]!, v.say('nachher', 'after'), `r = ${v.fmt.num(R, 1)} cm`, `h = ${v.fmt.num(s.h * s.kh, 1)} cm`, 1);

  // Faktoren als Balken
  const bars = [
    { name: v.say('Volumen V', 'Volume V'), f: res.fv, color: v.th.series[2]! },
    { name: v.say('Mantel M', 'Lateral M'), f: res.fm, color: v.th.series[3]! },
    { name: v.say('Oberfläche O', 'Surface O'), f: res.fo, color: v.th.series[4]! },
  ];
  const max = Math.max(4, ...bars.map((x) => x.f));
  const x = rect.x + 104;
  const w = Math.max(0, rect.w - 104 - 76);
  const rowH = (barsH - 16) / 3;
  bars.forEach((bar, i) => {
    const y = rect.y + rect.h - barsH + 8 + i * rowH;
    const h = Math.max(6, rowH - 10);
    label(v, bar.name, x - 8, y + h / 2, { size: 13, align: 'right', maxW: 96 });
    g.fillStyle = v.th.gridMinor;
    g.fillRect(x, y, w, h);
    if (!v.veiled) {
      g.fillStyle = bar.color;
      g.fillRect(x, y, (w * bar.f) / max, h);
    }
    label(v, v.veiled ? times('?', v.lang) : times(v.fmt.num(bar.f, 2), v.lang), x + w + 8, y + h / 2, { size: 14, weight: 700, align: 'left', maxW: 66 });
  });
}

export function factorCards(v: View, s: FactorState, wide: boolean): Card[] {
  const res = scaled(s.r, s.h, s.kr, s.kh);
  const num = (x: number, d = 2) => v.fmt.num(x, d);
  const pair = (name: string, a: number, b: number, unit: string) => (v.veiled ? `${name}: ?` : glue(`${name}: ${num(a, 1)} → ${num(b, 1)} ${unit}`));
  const values = [
    { text: pair('V', res.a.volume, res.b.volume, 'cm³'), dot: v.th.series[2]! },
    { text: pair('M', res.a.mantle, res.b.mantle, 'cm²'), dot: v.th.series[3]! },
    { text: pair('O', res.a.surface, res.b.surface, 'cm²'), dot: v.th.series[4]! },
  ];
  const why = [
    { text: glue(`V = π · r² · h${v.say(': Faktor ', ': factor ')}${num(s.kr)}² · ${num(s.kh)}`) },
    { text: glue(`M = 2π · r · h${v.say(': Faktor ', ': factor ')}${num(s.kr)} · ${num(s.kh)}`) },
    { text: v.say('O hat zwei Teile, die verschieden wachsen: kein einfacher Faktor, außer r und h wachsen gleich.', 'O has two parts that grow differently: no simple factor unless r and h grow alike.'), muted: true },
  ];
  const title = `r ${times(num(s.kr), v.lang)}, h ${times(num(s.kh), v.lang)}`;
  if (!wide) return [{ title, color: v.th.series[1]!, rows: [...values, why[0]!] }];
  return [
    { title, color: v.th.series[1]!, rows: values },
    { title: v.say('Warum?', 'Why?'), color: v.th.series[2]!, rows: why },
  ];
}
