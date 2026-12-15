/**
 * Ansicht „Formen“: vier Kristalle unter der Lupe (Kochsalz, Alaun,
 * Kandiszucker, Schneeflocke). Kristall antippen, dann die passende Form
 * (Würfel, Achtflächner, Säule, Sechseck-Stern). „Prüfen“ zeigt ✓/✗.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { drawCrystal, drawCrystalPhoto, drawMagnifier, shapeWord } from './devices';
import { FORM_ITEMS, FORM_NAME, FORM_SHAPE, FORM_TEXT, formScore, SHAPES, type Shape } from './model';

export interface FormenState {
  forms: (Shape | null)[];
  /** gewählter Kristall (Index) oder −1 */
  sel: number;
  checked: boolean;
  simple: boolean;
  warn: boolean;
}

export function drawFormenView(v: View, r: Rect, s: FormenState): void {
  const pad = 10;
  const narrow = r.w < 560;
  let exp: Rect;
  let side: Rect;
  if (!narrow) {
    const ew = Math.round((r.w - 3 * pad) * 0.6);
    exp = { x: pad, y: pad, w: ew, h: r.h - 2 * pad };
    side = { x: 2 * pad + ew, y: pad, w: r.w - 3 * pad - ew, h: r.h - 2 * pad };
  } else {
    const eh = Math.round((r.h - 3 * pad) * 0.62);
    exp = { x: pad, y: pad, w: r.w - 2 * pad, h: eh };
    side = { x: pad, y: 2 * pad + eh, w: r.w - 2 * pad, h: r.h - 3 * pad - eh };
  }
  drawFormCard(v, exp, s);
  drawFormSide(v, side, s);
}

function drawFormCard(v: View, r: Rect, s: FormenState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Kristalle unter der Lupe', 'Crystals under the magnifier'), accent, T(v, 'Unter der Lupe', 'Magnifier'));
  const g = v.g;
  const btnH = Math.max(52, Math.min(74, r.h * 0.18));
  const gridTop = y0 + 4;
  const gridH = r.y + r.h - 14 - btnH - 10 - gridTop;
  const gap = 10;
  const cols = 4;
  const rows = 1;
  const useTwo = (r.w - 28 - gap * 3) / 4 < 90 || gridH > (r.w - 28) * 0.55;
  const cc = useTwo ? 2 : cols;
  const rr = useTwo ? 2 : rows;
  const cw = (r.w - 28 - gap * (cc - 1)) / cc;
  const ch = (gridH - gap * (rr - 1)) / rr;
  const sc = formScore(s.forms);
  FORM_ITEMS.forEach((it, i) => {
    const b: Rect = { x: r.x + 14 + (i % cc) * (cw + gap), y: gridTop + Math.floor(i / cc) * (ch + gap), w: cw, h: ch };
    const sel = s.sel === i;
    const given = s.forms[i];
    const ok = s.checked && given ? given === FORM_SHAPE[it] : null;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fillStyle = sel ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
    g.fill();
    g.strokeStyle = ok === true ? v.th.series[2]! : ok === false ? v.th.series[1]! : sel ? accent : withAlpha(v.th.text, 0.18);
    g.lineWidth = sel || ok !== null ? 2.2 : 1;
    g.stroke();
    g.restore();
    // Lupe mit Kristall
    const lr = Math.max(10, Math.min(b.w * 0.3, (b.h - 46) * 0.42));
    const lcx = b.x + b.w / 2 - lr * 0.15;
    const lcy = b.y + 10 + lr;
    g.save();
    g.beginPath();
    g.arc(lcx, lcy, lr, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.12 : 0.06);
    g.fill();
    g.clip();
    drawCrystalPhoto(v, it, { x: lcx - lr * 0.9, y: lcy - lr * 0.9, w: lr * 1.8, h: lr * 1.8 }, FORM_SHAPE[it]);
    g.restore();
    drawMagnifier(v, lcx, lcy, lr);
    const nm = loc(v, FORM_NAME[it]);
    let size = 13.5;
    while (size > 10 && measure(v, nm, size, 700) > b.w - 10) size -= 0.5;
    label(v, nm, b.x + b.w / 2, b.y + b.h - 28, { size, align: 'center', weight: 700 });
    const shapeText = given ? shapeWord(v, given) : '?';
    label(v, (ok === true ? '✓ ' : ok === false ? '✗ ' : '') + shapeText, b.x + b.w / 2, b.y + b.h - 11, {
      size: 12.5,
      align: 'center',
      color: ok === true ? v.th.series[2] : ok === false ? v.th.series[1] : given ? v.th.text : v.th.muted,
      weight: given ? 600 : 400,
    });
    v.hit(`kr:${i}`, b, nm);
  });
  // Form-Knöpfe unten
  const by = r.y + r.h - 14 - btnH;
  const bw = (r.w - 28 - gap * (SHAPES.length - 1)) / SHAPES.length;
  SHAPES.forEach((sh, j) => {
    const b: Rect = { x: r.x + 14 + j * (bw + gap), y: by, w: bw, h: btnH };
    const active = s.sel >= 0;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fillStyle = active ? withAlpha(v.th.series[4]!, v.th.dark ? 0.2 : 0.08) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
    g.fill();
    g.strokeStyle = active ? withAlpha(v.th.series[4]!, 0.8) : withAlpha(v.th.text, 0.2);
    g.lineWidth = active ? 1.8 : 1;
    g.stroke();
    g.restore();
    const icon = Math.min(b.h * 0.17, b.w * 0.16);
    drawCrystal(v, sh, b.x + b.w / 2, b.y + 5 + icon * 1.2, icon, mixColor(v.th.series[4]!, v.th.bg, v.th.dark ? 0.3 : 0.4), 0);
    const w = shapeWord(v, sh);
    let size = 13;
    while (size > 10 && measure(v, w, size, 600) > b.w - 8) size -= 0.5;
    if (measure(v, w, size, 600) > b.w - 8 && w.includes('-')) {
      // zu lang: am Bindestrich auf zwei Zeilen
      const k = w.indexOf('-') + 1;
      label(v, w.slice(0, k), b.x + b.w / 2, b.y + b.h - 21, { size, align: 'center', weight: 600 });
      label(v, w.slice(k), b.x + b.w / 2, b.y + b.h - 9, { size, align: 'center', weight: 600 });
    } else {
      label(v, w, b.x + b.w / 2, b.y + b.h - 11, { size, align: 'center', weight: 600 });
    }
    v.hit(`fo:${j}`, b, w);
  });
  if (s.checked) {
    label(v, T(v, `${sc.right} von 4 richtig`, `${sc.right} of 4 right`), r.x + r.w - 16, r.y + 22, { size: 13, align: 'right', weight: 700, color: sc.right === 4 ? v.th.series[2] : v.th.series[1] });
  }
}

function drawFormSide(v: View, r: Rect, s: FormenState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const sc = formScore(s.forms);
  const title = s.checked ? T(v, 'Ergebnis', 'Result') : T(v, 'Aufgabe', 'Task');
  let y = cardTitle(v, r, title, accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  if (!s.checked) {
    y +=
      paragraph(
        v,
        s.sel >= 0
          ? T(v, `${loc(v, FORM_NAME[FORM_ITEMS[s.sel]!])}: Tippe jetzt unten die passende Form an.`, `${loc(v, FORM_NAME[FORM_ITEMS[s.sel]!])}: now tap the matching shape below.`)
          : T(v, 'Welche Form hat welcher Kristall?', 'Which crystal has which shape?'),
        x0,
        y,
        w,
        { size: 15, weight: 700, maxH: 44 },
      ) + 8;
    const hint = T(
      v,
      'Tippe einen Kristall an, dann seine Form. Wenn alle vier eine Form haben: „Prüfen“. Tipp: Achte auf die Kanten und Ecken.',
      'Tap a crystal, then its shape. When all four have a shape: “Check”. Tip: look at the edges and corners.',
    );
    y += paragraph(v, hint, x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y - 4 }) + 8;
    if (!s.simple && y < bottom - 40)
      paragraph(
        v,
        T(v, 'Ein Achtflächner hat acht Dreiecke als Flächen: zwei Pyramiden, Boden an Boden.', 'An octahedron has eight triangles as faces: two pyramids joined at the base.'),
        x0,
        y,
        w,
        { size: 13, color: v.th.muted, maxH: bottom - y - 4 },
      );
    return;
  }
  const head = sc.right === 4 ? T(v, 'Alle vier richtig!', 'All four right!') : T(v, `${sc.right} von 4 richtig`, `${sc.right} of 4 right`);
  label(v, head, x0, y + 8, { size: 16, weight: 700, color: sc.right === 4 ? v.th.series[2] : v.th.series[1] });
  y += 26;
  const show = s.sel >= 0 ? s.sel : FORM_ITEMS.findIndex((_, i) => s.forms[i] !== FORM_SHAPE[FORM_ITEMS[i]!]);
  const idx = show >= 0 ? show : 0;
  const it = FORM_ITEMS[idx]!;
  y += paragraph(v, `${loc(v, FORM_NAME[it])}: ${shapeWord(v, FORM_SHAPE[it])}.`, x0, y, w, { size: 14, weight: 700, maxH: 40 }) + 4;
  y += paragraph(v, loc(v, FORM_TEXT[it]), x0, y, w, { size: 13.5, maxH: Math.max(20, bottom - y - 60) }) + 8;
  if (y < bottom - 30)
    paragraph(
      v,
      T(
        v,
        'Jeder Stoff hat seine eigene Kristallform, weil sich seine Teilchen immer im gleichen Muster anordnen. Tippe einen Kristall an, um mehr zu lesen.',
        'Every substance has its own crystal shape because its particles always arrange in the same pattern. Tap a crystal to read more.',
      ),
      x0,
      y,
      w,
      { size: 13, color: v.th.muted, maxH: bottom - y - 4 },
    );
}
