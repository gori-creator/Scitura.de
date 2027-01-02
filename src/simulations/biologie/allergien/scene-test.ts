/** Ansicht „Testfelder“: gezeichneter Hauttest mit Kontrollfeldern; Befund und Beschwerden getrennt. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, cardTitle, chip, fit, frame, label, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { complete, dropped, FIELDS, person, type Field } from './model';
import { ball, framed, inside, palette, sketch, TAU } from './draw';
import { FIELD, PERSON_TEXT, VERDICT, VERDICTS } from './names';

export interface TestState {
  person: number;
  d: string;
  u: string;
}

const PHOTO: Partial<Record<Field, { key: string; draw: (v: PanelView, r: Rect) => void }>> = {
  birke: { key: 'birch', draw: sketch.catkin },
  graeser: { key: '', draw: sketch.grass },
  milbe: { key: 'mite', draw: sketch.mite },
  katze: { key: 'cat', draw: sketch.cat },
  erdnuss: { key: 'peanut', draw: (v, r) => sketch.nuts(v, r, true) },
  nuss: { key: 'nuts', draw: (v, r) => sketch.nuts(v, r) },
};

/** Fläschchen für die beiden Kontrollen */
function bottle(v: PanelView, r: Rect, color: string): void {
  const g = v.g;
  const w = Math.min(r.w * 0.46, r.h * 0.5);
  const cx = r.x + r.w / 2;
  const b = r.y + r.h * 0.94;
  const h = Math.min(r.h * 0.6, w * 1.3);
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  gr.addColorStop(0, mixColor(color, '#000000', 0.18));
  gr.addColorStop(0.35, mixColor(color, '#ffffff', 0.55));
  gr.addColorStop(1, mixColor(color, '#000000', 0.2));
  g.fillStyle = gr;
  roundRect(g, cx - w / 2, b - h, w, h, w * 0.18);
  g.fill();
  g.fillStyle = v.th.dark ? '#aab4c3' : '#5c6678';
  roundRect(g, cx - w * 0.28, b - h - w * 0.28, w * 0.56, w * 0.3, 3);
  g.fill();
}

function swatch(v: PanelView, field: Field, r: Rect): void {
  const ph = PHOTO[field];
  if (ph) framed(v, ph.key, r, (q) => ph.draw(v, q), ph.key === 'mite' ? 'cover' : 'contain');
  else framed(v, '', r, (q) => bottle(v, q, field === 'salz' ? v.th.series[0]! : v.th.series[1]!));
}

function arm(v: PanelView, r: Rect, s: TestState): void {
  const g = v.g;
  const p = palette(v);
  const who = person(s.person);
  const narrow = r.w < 520;
  cardTitle(v, r, T(v, 'Hauttest am Unterarm', 'Skin prick test on the forearm'), v.th.series[3]!, T(v, 'Hauttest', 'Skin test'));
  const sw = Math.min(narrow ? 40 : 56, (r.h - 110) / 5.4);
  const top = r.y + 40;
  const bottom = r.y + r.h - 8;
  const blockH = sw + 20; // Bild und Name
  const armY = top + blockH + 6;
  const armH = bottom - blockH - 6 - armY;
  // Unterarm mit Hand (links Ellenbogen, rechts Hand)
  const x0 = r.x - 6;
  const x1 = r.x + r.w * 0.86;
  const cy = armY + armH / 2;
  const h0 = armH / 2;
  const h1 = armH * 0.38;
  const skin = g.createLinearGradient(0, armY, 0, armY + armH);
  skin.addColorStop(0, mixColor(p.skin, '#000000', 0.12));
  skin.addColorStop(0.3, mixColor(p.skin, '#ffffff', 0.28));
  skin.addColorStop(1, mixColor(p.skin, '#000000', 0.2));
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 5;
  g.fillStyle = skin;
  g.beginPath();
  g.moveTo(x0, cy - h0);
  g.bezierCurveTo(r.x + r.w * 0.3, cy - h0, r.x + r.w * 0.6, cy - h1, x1, cy - h1);
  // Hand mit Daumen und Fingern
  g.bezierCurveTo(x1 + r.w * 0.03, cy - h1 * 1.25, x1 + r.w * 0.08, cy - h1 * 1.2, x1 + r.w * 0.17, cy - h1 * 0.92);
  g.lineTo(r.x + r.w + 10, cy - h1 * 0.75);
  g.lineTo(r.x + r.w + 10, cy + h1 * 0.85);
  g.bezierCurveTo(x1 + r.w * 0.09, cy + h1 * 1.05, x1 + r.w * 0.03, cy + h1, x1, cy + h1);
  g.bezierCurveTo(r.x + r.w * 0.6, cy + h1, r.x + r.w * 0.3, cy + h0, x0, cy + h0);
  g.closePath();
  g.fill();
  g.restore();
  g.strokeStyle = withAlpha('#7a4a2e', 0.35);
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (const f of [-0.35, 0.05, 0.45]) {
    g.beginPath();
    g.moveTo(x1 + r.w * 0.09, cy + h1 * f);
    g.quadraticCurveTo(x1 + r.w * 0.13, cy + h1 * (f + 0.03), r.x + r.w, cy + h1 * (f + 0.02));
    g.stroke();
  }
  // 8 Felder: 4 Spalten × 2 Reihen, links die Kontrollen
  const colW = (x1 - r.x - 10) / 4;
  const fr = Math.min(colW * 0.3, armH * 0.17);
  FIELDS.forEach((field, i) => {
    const col = i >> 1;
    const row = i % 2;
    const x = r.x + 10 + colW * (col + 0.5);
    const y = cy + (row ? 1 : -1) * armH * 0.19;
    const drop = dropped(s.d, i);
    const wheal = drop && who.positive.includes(field);
    if (wheal) {
      const red = g.createRadialGradient(x, y, fr * 0.2, x, y, fr * 1.25);
      red.addColorStop(0, withAlpha('#d8362f', 0.75));
      red.addColorStop(0.65, withAlpha('#d8362f', 0.35));
      red.addColorStop(1, withAlpha('#d8362f', 0));
      g.fillStyle = red;
      g.beginPath();
      g.arc(x, y, fr * 1.25, 0, TAU);
      g.fill();
      ball(v, x, y, fr * 0.56, mixColor(p.skin, '#ffffff', 0.4));
    }
    g.strokeStyle = withAlpha('#35206b', 0.75);
    g.lineWidth = 1.6;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.arc(x, y, fr, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    if (drop) {
      g.beginPath();
      g.arc(x, y, fr * 0.3, 0, TAU);
      g.fillStyle = withAlpha(field === 'salz' ? '#bfe0ff' : '#ffe9a8', 0.8);
      g.fill();
      g.strokeStyle = withAlpha('#5a4020', 0.4);
      g.lineWidth = 1;
      g.stroke();
      ball(v, x - fr * 0.1, y - fr * 0.1, fr * 0.07, '#ffffff');
    }
    // Bild und Name außerhalb des Arms
    const by = row ? bottom - blockH : top;
    const q = { x: x - sw / 2, y: row ? by + 2 : by, w: sw, h: sw };
    swatch(v, field, q);
    const name = FIELD[field][v.lang];
    label(v, name, x, q.y + sw + 10, { size: fit(v, name, 12.5, colW - 4, 600), weight: 600, align: 'center' });
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(x, row ? q.y - 1 : q.y + sw + 18);
    g.lineTo(x, row ? y + fr : y - fr);
    g.stroke();
    g.setLineDash([]);
    v.hit(`drop-${i}`, { x: x - colW / 2 + 2, y: row ? cy : top, w: colW - 4, h: row ? bottom - cy : cy - top }, T(v, `Tropfen auf das Feld ${FIELD[field].de}`, `Drop on the field ${FIELD[field].en}`));
  });
}

/** Vergleich: Haut ohne und mit Quaddel, wenn noch Platz ist */
function wheals(v: PanelView, x: number, y: number, w: number, h: number): void {
  if (h < 70) return;
  const g = v.g;
  const skin = palette(v).skin;
  const rad = Math.min((h - 22) / 2, w * 0.2, 44);
  [T(v, 'ohne Quaddel', 'no wheal'), T(v, 'Quaddel', 'wheal')].forEach((name, i) => {
    const cx = x + w * (0.25 + i * 0.5);
    const cy = y + (h - 20) / 2;
    const gr = g.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad);
    gr.addColorStop(0, mixColor(skin, '#ffffff', 0.25));
    gr.addColorStop(1, mixColor(skin, '#000000', 0.1));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    g.fill();
    if (i) {
      const red = g.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad * 0.9);
      red.addColorStop(0, withAlpha('#d8362f', 0.75));
      red.addColorStop(1, withAlpha('#d8362f', 0));
      g.fillStyle = red;
      g.beginPath();
      g.arc(cx, cy, rad * 0.9, 0, TAU);
      g.fill();
      ball(v, cx, cy, rad * 0.4, mixColor(skin, '#ffffff', 0.4));
    } else {
      ball(v, cx, cy, rad * 0.16, '#ffe9a8');
    }
    label(v, name, cx, cy + rad + 12, { size: 12, align: 'center', color: v.th.muted });
  });
}

function info(v: PanelView, r: Rect, s: TestState): void {
  const col = v.th.series[4]!;
  const who = person(s.person);
  const x = r.x + 10;
  const w = r.w - 20;
  let y = cardTitle(v, r, T(v, 'Beschwerden und Befund', 'Symptoms and finding'), col, T(v, 'Befund', 'Finding'));
  const bw = (w - 18) / 4;
  'ABCD'.split('').forEach((n, i) => {
    const q = { x: x + i * (bw + 6), y, w: bw, h: 28 };
    chip(v, q, bw > 66 ? `Person ${n}` : n, s.person === i + 1, col);
    v.hit(`p-${i + 1}`, q, `Person ${n}`);
  });
  y += 36;
  y += paragraph(v, PERSON_TEXT[s.person - 1]![v.lang], x, y, w, { size: 14, weight: 650, maxH: 60 }) + 8;
  if (!complete(s.d)) {
    const left = FIELDS.filter((_, i) => !dropped(s.d, i)).length;
    const task = T(v, `Setze auf jedes Feld einen Tropfen. Noch ${left} ${left === 1 ? 'Feld' : 'Felder'}.`, `Put a drop on every field. ${left} ${left === 1 ? 'field' : 'fields'} to go.`);
    y += paragraph(v, task, x, y, w, { size: 13.5, maxH: 44 }) + 8;
    const hint = T(v, 'Kochsalz darf nichts auslösen, Histamin muss eine Quaddel machen. So prüft man den Test.', 'Saline must cause nothing, histamine must raise a wheal. This checks the test.');
    if (r.y + r.h - y > 60) y += paragraph(v, hint, x, y, w, { size: 13, color: v.th.muted, maxH: r.y + r.h - y - 26 }) + 8;
    wheals(v, x, y, w, r.y + r.h - 26 - y);
  } else {
    label(v, T(v, 'Dein Urteil:', 'Your judgement:'), x, y + 6, { size: 13, weight: 650 });
    y += 17;
    VERDICTS.forEach((k, i) => {
      const q = { x, y: y + i * 32, w, h: 28 };
      const name = VERDICT[k].name[v.lang];
      chip(v, q, name, s.u === k, col);
      v.hit(`u-${k}`, q, name);
    });
    y += 100;
    const rest = r.y + r.h - y - 26;
    if (v.hide) veil(v, { x, y, w, h: Math.max(30, Math.min(rest, 70)) }, '');
    else if (s.u) {
      const ok = s.u === who.verdict;
      const text = ok ? `${T(v, 'Richtig.', 'Correct.')} ${VERDICT[who.verdict].why[v.lang]}` : T(v, 'Noch nicht. Prüfe zuerst die Kontrollen, dann die Beschwerden.', 'Not yet. Check the controls first, then the symptoms.');
      y += paragraph(v, text, x, y, w, { size: 13, maxH: rest, color: ok ? v.th.series[2] : undefined, weight: 600 }) + 8;
      wheals(v, x, y, w, r.y + r.h - 26 - y);
    } else wheals(v, x, y, w, r.y + r.h - 26 - y);
  }
  const warn = T(v, 'Nur in der Arztpraxis, nie selbst testen.', 'Only at a doctor’s, never test yourself.');
  label(v, warn, x + w / 2, r.y + r.h - 13, { size: fit(v, warn, 12, w), align: 'center', color: v.th.muted });
}

export function drawTest(v: PanelView, r: Rect, s: TestState): void {
  const [a, b] = split(r, frame(r), 0.63, 0.52);
  inside(v, a, () => arm(v, a, s), v.th.series[3]);
  inside(v, b, () => info(v, b, s), v.th.series[4]);
}
