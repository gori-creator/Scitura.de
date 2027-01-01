/** Ansicht: zehn Dinge an sechs Kennzeichen prüfen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, paragraph, photo, split, type PanelView } from '../../../sim-core/bio';
import { clip, desk, virus } from './draw';
import { cleanGuess, MARKS, rightGuess, SIGNS, THINGS, VERDICT, type Mark, type Thing } from './model';
import { MARK, SIGN, THING, VERDICT_TEXT, WHY } from './names';

const TAU = Math.PI * 2;
export const PHOTO: Partial<Record<Thing, string>> = { hund: 'hund', eiche: 'eiche', pilze: 'pilze', samen: 'leinsamen', schneckenhaus: 'schneckenhaus', kerze: 'kerze', roboter: 'lernroboter', auto: 'auto', kristall: 'alaunkristall' };
/** freier Rand unter dem Gegenstand im Foto, Anteil der Bildhöhe */
const BELOW: Partial<Record<Thing, number>> = { hund: 0.15, eiche: 0.08, pilze: 0.08, samen: 0.21, schneckenhaus: 0.04, kerze: 0.03, roboter: 0.04, kristall: 0.12 };
export function drawThing(v: PanelView, t: Thing, r: Rect): void {
  const key = PHOTO[t];
  if (!key) virus(v.g, r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) / 2);
  else if (!photo(v, key, r)) label(v, loc(v, THING[t]), r.x + r.w / 2, r.y + r.h / 2, { size: 13, align: 'center' });
}
const markColor = (v: PanelView, m: Mark): string => (m === 'ja' || m === 'ruht' ? v.th.series[2]! : m === 'nein' ? v.th.series[1]! : v.th.series[3]!);
/** Haken, Kreuz oder Welle in einem Kreis */
function sign(v: PanelView, x: number, y: number, r: number, m: Mark): void {
  const g = v.g;
  const c = markColor(v, m);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = Math.max(2, r * 0.24);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  if (m === 'ja' || m === 'ruht') {
    g.moveTo(x - r * 0.45, y + r * 0.02);
    g.lineTo(x - r * 0.1, y + r * 0.38);
    g.lineTo(x + r * 0.48, y - r * 0.35);
  } else if (m === 'nein') {
    g.moveTo(x - r * 0.36, y - r * 0.36);
    g.lineTo(x + r * 0.36, y + r * 0.36);
    g.moveTo(x + r * 0.36, y - r * 0.36);
    g.lineTo(x - r * 0.36, y + r * 0.36);
  } else {
    g.moveTo(x - r * 0.5, y + r * 0.1);
    g.bezierCurveTo(x - r * 0.2, y - r * 0.5, x + r * 0.2, y + r * 0.5, x + r * 0.5, y - r * 0.1);
  }
  g.stroke();
}

export function drawCheck(v: PanelView, r: Rect, thing: Thing, guess: string, active: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.44, 0.4);
  const acc = v.th.series[2]!;
  const s = cleanGuess(guess);
  const all = !s.includes('-');
  card(v, p, acc);
  const y0 = cardTitle(v, p, T(v, `Lebt das? ${THING[thing].de}`, `Is it alive? ${THING[thing].en}`), acc);
  const cw = (p.w - 24) / 5;
  const ch = Math.min(f.narrow ? 46 : 62, cw);
  const gh = ch * 2 + 6;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - gh - 22 };
  clip(v, m, () => {
    desk(v, m, 0.64);
    const big = Math.min(m.h * 0.86, m.w * 0.8);
    const flat = thing === 'auto' || thing === 'samen' || thing === 'roboter' || thing === 'schneckenhaus' ? 0.78 : 1;
    const z: Rect = { x: m.x + m.w / 2 - (big * 1.25) / 2, y: m.y + m.h * 0.93 - big * flat, w: big * 1.25, h: big * flat };
    if (thing !== 'virus') {
      g.beginPath();
      g.ellipse(m.x + m.w / 2, m.y + m.h * 0.9, big * 0.42, big * 0.045, 0, 0, TAU);
      g.fillStyle = 'rgba(25,15,5,0.28)';
      g.fill();
    }
    drawThing(v, thing, thing === 'virus' ? { x: z.x, y: m.y + m.h * 0.08, w: z.w, h: m.h * 0.84 } : { ...z, y: z.y + z.h * (BELOW[thing] ?? 0) });
    if (thing === 'virus' && !f.narrow) label(v, T(v, 'stark vergrößertes Modell', 'greatly enlarged model'), m.x + 10, m.y + m.h - 12, { size: 13, color: '#2a1a0c' });
  });
  THINGS.forEach((t, i) => {
    const z: Rect = { x: p.x + 12 + (i % 5) * cw + 2, y: m.y + m.h + 10 + Math.floor(i / 5) * (ch + 6), w: cw - 4, h: ch };
    chip(v, z, '', t === thing, acc);
    drawThing(v, t, { x: z.x + 5, y: z.y + 5, w: z.w - 10, h: z.h - 10 });
    v.hit(`ding-${t}`, z, loc(v, THING[t]));
  });

  card(v, q);
  const yt = cardTitle(v, q, all && !v.hide ? loc(v, VERDICT_TEXT[VERDICT[thing]]) : T(v, 'Prüfe die sechs Kennzeichen', 'Check the six signs'));
  const foot = f.narrow ? 66 : 92;
  const rh = Math.min(54, (q.y + q.h - yt - foot - 4) / 6);
  const bw = f.narrow ? 46 : 58;
  SIGNS.forEach((k, i) => {
    const y = yt + i * rh;
    const c = s[i]!;
    const truth = MARKS[thing][i]!;
    const z: Rect = { x: q.x + 10, y: y + 2, w: q.w - 20, h: rh - 4 };
    const open = c !== '-' && !v.hide;
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = open ? withAlpha(markColor(v, truth), v.th.dark ? 0.2 : 0.12) : withAlpha(v.th.text, 0.045);
    g.fill();
    if (i === active && c !== '-') {
      g.strokeStyle = open ? markColor(v, truth) : v.th.series[0]!;
      g.lineWidth = 2;
      g.stroke();
    }
    const name = loc(v, SIGN[k]);
    const right = bw * 2 + 14;
    label(v, name, z.x + 12, z.y + z.h / 2, { size: fit(v, name, 15, z.w - right - 18, 600), weight: 600 });
    if (open) {
      const text = loc(v, MARK[truth]);
      const size = fit(v, text, 14, right - 34, 650);
      sign(v, z.x + z.w - 18, z.y + z.h / 2, Math.min(12, z.h * 0.36), truth);
      label(v, text, z.x + z.w - 36, z.y + z.h / 2, { size, weight: 650, align: 'right' });
      v.hit(`zeile-${i}`, z, `${name}: ${text}`);
    } else
      (['j', 'n'] as const).forEach((a, j) => {
        const b: Rect = { x: z.x + z.w - right + 8 + j * (bw + 4), y: z.y + 3, w: bw, h: z.h - 6 };
        const t = a === 'j' ? T(v, 'ja', 'yes') : T(v, 'nein', 'no');
        chip(v, b, t, c === a, v.th.series[0]!, 14);
        v.hit(`wahl-${i}${a}`, b, `${name}: ${t}`);
      });
  });
  const c = s[active] ?? '-';
  const ty = yt + rh * 6 + 8;
  if (v.hide) {
    const n = [...s].filter((x) => x !== '-').length;
    paragraph(v, T(v, `${n} von 6 entschieden. Lebt das? Begründe deine Antwort.`, `${n} of 6 decided. Is it alive? Give reasons.`), q.x + 16, ty, q.w - 32, { size: f.narrow ? 14 : 15, maxH: foot - 8 });
  } else if (c === '-') paragraph(v, T(v, 'Entscheide selbst: ja oder nein? Danach siehst du die Begründung.', 'Decide for yourself: yes or no? Then you will see the reason.'), q.x + 16, ty, q.w - 32, { size: f.narrow ? 14 : 15, maxH: foot - 8 });
  else {
    const lead = c === 'z' ? '' : rightGuess(thing, active, c) ? T(v, 'Richtig. ', 'Correct. ') : T(v, 'Nicht ganz. ', 'Not quite. ');
    paragraph(v, lead + loc(v, WHY[thing][active]!), q.x + 16, ty, q.w - 32, { size: f.narrow ? 14 : 15, maxH: foot - 8 });
  }
}
