/** Ansicht „Keimungsversuch“: Kontrolle und eigener Versuch nebeneinander, Tag für Tag. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { beanSeed, colors, leafShape, oval, shade, stroke } from './art';
import { changedConditions, CONTROL, germDay, germinated, germRate, MAX_DAY, SEEDS, TEMP, type Conditions, type SeedKind } from './model';

export interface KeimState {
  kind: SeedKind;
  cond: Conditions;
  /** Tag, stetig */
  day: number;
  /** Tag in der Überschrift, falls die Schale einen anderen zeigt (verdeckte Lösung) */
  shownDay?: number;
}

/** Ein Samen oder Keimling; (x, y) liegt auf der Watte, `len` ist die Länge im Licht nach fünf Tagen */
function seedling(v: PanelView, x: number, y: number, len: number, kind: SeedKind, age: number | null, c2: { dark: boolean; wet: boolean; day: number; i: number }): void {
  const g = v.g;
  const c = colors(v);
  const swollen = c2.wet && c2.day >= 0.5 ? 1.25 : 1;
  const u = len / 46;
  const tilt = ((c2.i * 37) % 9) / 9 - 0.5;
  const seed = () => {
    if (kind === 'kresse') {
      if (swollen > 1) oval(g, x, y, 5.4 * u, 4 * u, 'rgba(255,255,255,0.55)', withAlpha('#7a8aa0', 0.5), 0.8, tilt);
      oval(g, x, y, 3.6 * u * swollen, 2.5 * u * swollen, shade(g, x, y - 3 * u, x, y + 3 * u, '#c2682c', '#7c3510'), '#56220a', 0.8, tilt);
    } else beanSeed(v, x, y, 13 * u * swollen, 8.5 * u * swollen, tilt);
  };
  if (age === null) {
    seed();
    return;
  }
  // Keimwurzel zuerst, dann der Stängel
  const rootLen = len * 0.22 * Math.min(1, 0.4 + age / 2);
  stroke(g, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x - 5 * u, y + rootLen * 0.5, x - 2 * u + tilt * 8 * u, y + rootLen);
  }, v.th.dark ? '#e9e4d2' : '#cfc6a4', Math.max(1.8, 2.6 * u));
  const grow = Math.max(0, Math.min(1, (age - 0.5) / 4));
  const h = len * grow * (c2.dark ? 1.9 : 1);
  seed();
  if (h < 1) return;
  const stem = c2.dark ? (v.th.dark ? '#efe8c0' : '#d9cf8f') : v.th.dark ? '#8fbf55' : '#6f9f36';
  const tx = x + tilt * h * (c2.dark ? 0.5 : 0.28);
  const ty = y - h;
  const hook = age < 2.2 ? 1 : 0;
  stroke(g, () => {
    g.moveTo(x, y - 1);
    g.quadraticCurveTo(x - tilt * h * 0.2, y - h * 0.6, tx, ty);
    if (hook) g.quadraticCurveTo(tx + 3 * u, ty - 5 * u, tx + 7 * u, ty + 1 * u);
  }, c2.dark ? mixColor(stem, '#6a6030', 0.35) : mixColor(stem, '#000000', 0.25), Math.max(2.6, (kind === 'bohne' ? 5.4 : 3.6) * u));
  stroke(g, () => {
    g.moveTo(x, y - 1);
    g.quadraticCurveTo(x - tilt * h * 0.2, y - h * 0.6, tx, ty);
    if (hook) g.quadraticCurveTo(tx + 3 * u, ty - 5 * u, tx + 7 * u, ty + 1 * u);
  }, stem, Math.max(1.4, (kind === 'bohne' ? 3.6 : 2.2) * u));
  const leaf = c2.dark ? '#e7d65e' : v.th.dark ? '#7fc44a' : '#4f9a2c';
  const leafDark = c2.dark ? '#c4b23c' : '#31701c';
  const open = c2.dark ? 0.18 : Math.max(0, Math.min(1, (age - 1.5) / 1.5));
  const ex = hook ? tx + 7 * u : tx;
  const ey = hook ? ty + 1 * u : ty;
  const size = (kind === 'bohne' ? 13 : 8.5) * u * (c2.dark ? 0.62 : 0.6 + 0.4 * open);
  for (const s of [-1, 1]) {
    const a = -Math.PI / 2 + s * (0.18 + open * 1.2);
    if (kind === 'kresse') {
      // Kresse: dreiteilige Keimblätter
      for (const d of [-0.55, 0, 0.55]) leafShape(v, ex, ey, a + d * (0.35 + open * 0.65), size * (d ? 0.72 : 1), { color: leaf, dark: leafDark, width: 0.5 });
    } else leafShape(v, ex, ey, a, size, { color: c2.dark ? leaf : mixColor(leaf, '#e8e0a8', 0.35), dark: leafDark, width: 0.55 });
  }
  if (kind === 'bohne' && !c2.dark && age > 5) for (const s of [-1, 1]) leafShape(v, ex, ey - 3 * u, -Math.PI / 2 + s * 0.7, 20 * u * Math.min(1, (age - 5) / 4), { color: c.leaf, dark: c.leafDark, width: 0.75 });
}

function cotton(v: PanelView, cx: number, cy: number, rx: number, ry: number, wet: boolean): void {
  const g = v.g;
  const img = v.image('cotton');
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = wet ? (v.th.dark ? '#b9cbe0' : '#e2eefb') : v.th.dark ? '#e3e0d8' : '#fbf9f2';
  g.fill();
  g.clip();
  if (img) {
    g.globalAlpha = wet ? 0.8 : 1;
    g.drawImage(img, cx - rx * 1.15, cy - ry * 1.5, rx * 2.3, ry * 3);
    g.globalAlpha = 1;
  } else {
    const rnd = seededRandom(11);
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd());
      oval(g, cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, rx * 0.14, ry * 0.3, wet ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.75)', wet ? 'rgba(120,150,190,0.25)' : 'rgba(150,140,115,0.25)', 0.8);
    }
  }
  if (wet) {
    g.fillStyle = 'rgba(90,160,235,0.16)';
    g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  }
  g.restore();
}

/** Schale oder Glas mit zehn Samen; `r` ist der freie Platz */
function vessel(v: PanelView, r: Rect, s: KeimState, cond: Conditions): void {
  const g = v.g;
  const dark = !cond.licht;
  const jar = !cond.luft;
  const glass = v.th.dark ? 'rgba(200,225,255,0.55)' : 'rgba(90,120,160,0.6)';
  const rx = Math.min(r.w * 0.44, r.h * 1.15);
  const ry = Math.min(rx * 0.22, r.h * 0.14);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - ry - 10;
  const space = cy - ry - r.y - 6;
  const len = Math.max(12, Math.min(space / (s.kind === 'bohne' ? 2.1 : 1.85), rx * (s.kind === 'bohne' ? 0.4 : 0.34)));
  const wall = jar ? Math.min(space * 0.72, rx * 0.8) : ry * 0.9;
  // Glas hinten
  oval(g, cx, cy + 7, rx * 1.06, ry * 1.12, 'rgba(0,0,0,0.14)');
  oval(g, cx, cy - wall, rx, ry, 'rgba(180,215,250,0.14)', glass, 1.4);
  g.fillStyle = 'rgba(180,215,250,0.12)';
  g.fillRect(cx - rx, cy - wall, rx * 2, wall);
  cotton(v, cx, cy, rx * 0.93, ry * 0.9, cond.wasser && !jar);
  // zehn Samen in zwei Reihen
  for (let i = 0; i < SEEDS; i++) {
    const back = i < 5;
    const k = i % 5;
    const x = cx + (k - 2) * rx * 0.34 + (back ? rx * 0.08 : -rx * 0.08);
    const y = cy + (back ? -ry * 0.38 : ry * 0.34);
    const d = germDay(s.kind, cond, i);
    const age = d === null || d > s.day ? null : s.day - d;
    seedling(v, x, y, len, s.kind, age, { dark, wet: cond.wasser && !jar, day: s.day, i });
  }
  if (jar && cond.wasser) {
    const top = cy - wall * 0.8;
    g.beginPath();
    g.moveTo(cx - rx, top);
    g.lineTo(cx - rx, cy);
    g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    g.lineTo(cx + rx, top);
    g.fillStyle = 'rgba(80,150,230,0.24)';
    g.fill();
    // Ölschicht schwimmt oben
    g.beginPath();
    g.moveTo(cx - rx, top - 11);
    g.lineTo(cx - rx, top);
    g.ellipse(cx, top, rx, ry, 0, Math.PI, 0, true);
    g.lineTo(cx + rx, top - 11);
    g.fillStyle = 'rgba(240,180,30,0.75)';
    g.fill();
    oval(g, cx, top - 11, rx, ry, 'rgba(250,205,70,0.55)', '#a87a10', 1);
  }
  // Glas vorn
  g.beginPath();
  g.moveTo(cx - rx, cy - wall);
  g.lineTo(cx - rx, cy);
  g.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
  g.lineTo(cx + rx, cy - wall);
  g.strokeStyle = glass;
  g.lineWidth = 1.8;
  g.stroke();
  g.beginPath();
  g.ellipse(cx, cy - wall, rx, ry, 0, 0, Math.PI);
  g.stroke();
  stroke(g, () => {
    g.moveTo(cx - rx * 0.86, cy - wall + ry * 0.7);
    g.lineTo(cx - rx * 0.86, cy + ry * 0.2);
  }, 'rgba(255,255,255,0.6)', 3);
  if (jar && !cond.wasser) {
    // Deckel
    oval(g, cx, cy - wall - 6, rx * 1.02, ry, shade(g, cx - rx, 0, cx + rx, 0, '#b8c0cc', '#77808f'), '#565f6d', 1.4);
    g.fillStyle = shade(g, cx - rx, 0, cx + rx, 0, '#a9b1bd', '#6d7685');
    g.fillRect(cx - rx * 1.02, cy - wall - 6, rx * 2.04, 7);
  }
}

/** Kurzbeschreibung der Bedingungen */
export function conditionText(v: PanelView, c: Conditions): string {
  const water = !c.luft ? (c.wasser ? v.tr('cd_oil') : `${v.tr('cd_dry')}, ${v.tr('cd_noair')}`) : c.wasser ? v.tr('cd_wet') : v.tr('cd_dry');
  return `${water} · ${v.tr('cd_temp', { t: v.fmt.num(c.warm ? TEMP.warm : TEMP.cold, 0) })} · ${v.tr(c.licht ? 'cd_light' : 'cd_dark')}`;
}

function panel(v: PanelView, r: Rect, s: KeimState, cond: Conditions, title: string, accent: string): void {
  const g = v.g;
  card(v, r, accent);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  if (!cond.licht) {
    // dunkler Kasten
    g.fillStyle = v.th.dark ? '#05080d' : '#3a4354';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  const ink = !cond.licht ? '#f4f6fb' : v.th.text;
  const soft = !cond.licht ? '#c5cddb' : v.th.muted;
  label(v, title, r.x + 14, r.y + 19, { size: 15, weight: 700, color: ink });
  const day = v.tr('day', { d: Math.floor(s.shownDay ?? s.day) });
  label(v, day, r.x + r.w - 12, r.y + 19, { size: 13.5, weight: 700, align: 'right', color: ink });
  const y = r.y + 32;
  const th = paragraph(v, conditionText(v, cond), r.x + 14, y, r.w - 28, { size: 12.5, color: soft, maxH: 34 });
  const foot = 32;
  const room: Rect = { x: r.x + 6, y: y + th, w: r.w - 12, h: r.h - (y + th - r.y) - foot };
  vessel(v, room, s, cond);
  if (!cond.warm) {
    g.fillStyle = 'rgba(110,170,255,0.13)';
    g.fillRect(r.x, r.y, r.w, r.h);
    // Eiskristall
    const x = r.x + r.w - 24;
    const yy = y + th + 16;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      stroke(g, () => {
        g.moveTo(x - Math.cos(a) * 9, yy - Math.sin(a) * 9);
        g.lineTo(x + Math.cos(a) * 9, yy + Math.sin(a) * 9);
      }, !cond.licht ? '#a9d2ff' : '#3f8ae0', 2);
    }
  }
  const n = germinated(s.kind, cond, Math.floor(s.day));
  const count = v.hide ? '?' : `${v.tr('sprouted', { n, a: SEEDS })} · ${v.tr('rate', { p: v.fmt.num(germRate(n, SEEDS) * 100, 0) })}`;
  label(v, count, r.x + r.w / 2, r.y + r.h - 15, { size: fit(v, count, 14, r.w - 20, 700), weight: 700, align: 'center', color: ink });
  g.restore();
}

function controls(v: PanelView, r: Rect, s: KeimState, inner: number, narrow: boolean): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const w = r.w - 2 * inner;
    const h = 30;
    const gp = 6;
    let y = r.y + 10;
    const keys = ['wasser', 'luft', 'warm', 'licht'] as const;
    const cw = (w - 3 * gp) / 4;
    keys.forEach((k, i) => {
      const q: Rect = { x: r.x + inner + i * (cw + gp), y, w: cw, h };
      const on = s.cond[k];
      chip(v, q, `${on ? '✓' : '✕'} ${v.tr(`cond_${k}`)}`, on, on ? v.th.series[2]! : v.th.series[1]!, 13.5);
      v.hit(`cond_${k}`, q, v.tr('toggle', { c: v.tr(`cond_${k}`) }));
    });
    y += h + gp;
    const sorts: SeedKind[] = ['kresse', 'bohne'];
    const sw = narrow ? (w - gp) / 2 : Math.min(120, w * 0.16);
    sorts.forEach((k, i) => {
      const q: Rect = { x: r.x + inner + i * (sw + gp), y, w: sw, h };
      chip(v, q, v.tr(`s_${k}`), s.kind === k, v.th.series[0]!, 13.5);
      v.hit(`sorte_${k}`, q, v.tr(`s_${k}`));
    });
    // Zeitleiste
    const tx = narrow ? r.x + inner + 8 : r.x + inner + 2 * sw + 2 * gp + 16;
    const ty = narrow ? y + h + 14 : y + h / 2;
    const tw = r.x + r.w - inner - tx - 8;
    roundRect(g, tx, ty - 3, tw, 6, 3);
    g.fillStyle = withAlpha(v.th.text, 0.16);
    g.fill();
    for (let d = 0; d <= MAX_DAY; d++) oval(g, tx + (tw * d) / MAX_DAY, ty, 2, 2, v.th.muted);
    oval(g, tx + (tw * Math.min(MAX_DAY, s.day)) / MAX_DAY, ty, 7, 7, v.th.series[0]!, v.th.dark ? '#0f1620' : '#ffffff', 2);
    for (let d = 0; d <= MAX_DAY; d += 2) {
      v.hit(`day_${d}`, { x: tx + (tw * d) / MAX_DAY - tw / MAX_DAY, y: ty - 11, w: (2 * tw) / MAX_DAY, h: 22 });
    }
    y = narrow ? ty + 16 : y + h + 8;
    const n = changedConditions(s.cond);
    const fair = v.tr(n === 0 ? 'fair0' : n === 1 ? 'fair1' : 'fair2', { n });
    y += paragraph(v, fair, r.x + inner, y, w, { size: narrow ? 13 : 14, weight: 700, color: n > 1 ? v.th.series[1] : v.th.series[0], maxH: 36 }) + 4;
    const notes = [!s.cond.licht && !v.hide ? v.tr('darkNote') : '', !s.cond.warm && s.kind === 'bohne' && !v.hide ? v.tr('coldBean') : '', v.tr('safety'), v.tr('keimNote')].filter(Boolean).join(' ');
    paragraph(v, notes, r.x + inner, y, w, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y - 4 });
  });
}

export function drawKeim(v: PanelView, r: Rect, s: KeimState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const ctrlH = narrow ? Math.min(210, Math.round(H * 0.3)) : Math.min(172, Math.round(H * 0.34));
  const top = H - ctrlH - gap;
  // verdeckte Lösung: die eigene Schale bleibt beim Anfang, sonst verrät sie das Ergebnis
  const own: KeimState = v.hide ? { ...s, day: 0, shownDay: s.day } : s;
  if (narrow) {
    const h = (top - gap) / 2;
    panel(v, { x: pad, y: pad, w: full, h }, s, CONTROL, v.tr('control'), v.th.series[2]!);
    panel(v, { x: pad, y: pad + h + gap, w: full, h }, own, s.cond, v.tr('yours'), v.th.series[0]!);
  } else {
    const w = (full - gap) / 2;
    panel(v, { x: pad, y: pad, w, h: top }, s, CONTROL, v.tr('control'), v.th.series[2]!);
    panel(v, { x: pad + w + gap, y: pad, w, h: top }, own, s.cond, v.tr('yours'), v.th.series[0]!);
  }
  controls(v, { x: pad, y: pad + top + gap, w: full, h: ctrlH }, s, inner, narrow);
}

/** Bild zur Aufgabe: Schale mit ihren Bedingungen am Anfang, ohne Ergebnis */
export function dishFigure(v: PanelView, r: Rect, cond: Conditions): void {
  const w = Math.min(r.w, r.h * 1.7, 420);
  const h = Math.min(r.h, w * 0.75);
  const q: Rect = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
  if (!cond.licht) {
    roundRect(v.g, q.x, q.y, q.w, q.h, 12);
    v.g.fillStyle = v.th.dark ? '#05080d' : '#3a4354';
    v.g.fill();
  }
  const th = paragraph(v, conditionText(v, cond), q.x + 10, q.y + 8, q.w - 20, { size: 13, weight: 650, color: cond.licht ? v.th.text : '#f4f6fb', maxH: 36 });
  vessel(v, { x: q.x + 6, y: q.y + 8 + th, w: q.w - 12, h: q.h - th - 14 }, { kind: 'kresse', cond, day: 0 }, cond);
}
