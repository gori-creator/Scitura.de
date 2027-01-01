/** „Gleichung umformen“: Blick von oben und von vorn auf die Kugel, daneben die Rechnung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { cards, dot, line, paper, split, tag, type Row, type View } from '../../../sim-core/math-view';
import { FORM_STEPS, FORMS, formSteps } from './views';
import { num } from '../../../sim-core/math';

/** Kugel als schattierte Scheibe mit Rand. */
export function ballDisc(v: View, x: number, y: number, r: number, color: string, alpha = 1): void {
  if (r <= 0) return;
  const { g, th } = v;
  g.save();
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  grad.addColorStop(0, withAlpha(th.dark ? '#ffffff' : '#ffffff', (th.dark ? 0.35 : 0.85) * alpha));
  grad.addColorStop(0.35, withAlpha(color, 0.18 * alpha));
  grad.addColorStop(1, withAlpha(color, 0.42 * alpha));
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = color;
  g.stroke();
  g.restore();
}

export function drawForm(v: View, W: number, H: number, s: { no: number; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.5, 0.46);
  const f = FORMS[Math.max(0, Math.min(FORMS.length - 1, s.no - 1))]!;
  const c = th.series[0]!;
  const done = s.step >= FORM_STEPS && !s.secret;
  const r = Math.sqrt(Math.max(0, f.r2));
  const gap = 10;
  const half: Rect = wide ? { x: 8, y: 30, w: scene.w - 16, h: (scene.h - 30 - gap - 26) / 2 } : { x: 6, y: 26, w: (scene.w - 12 - gap) / 2, h: scene.h - 30 };
  const views = [
    { i: 0, j: 1, name: say('Blick von oben', 'View from above') },
    { i: 1, j: 2, name: say('Blick von vorn', 'View from the front') },
  ];
  views.forEach(({ i, j, name }, k) => {
    const box = wide ? { ...half, y: half.y + k * (half.h + gap + 20) } : { ...half, x: half.x + k * (half.w + gap) };
    const p = paper(v, box, [-5, 7], [-4.6, 7], { equal: true, xName: `x${'₁₂₃'[i]}`, yName: `x${'₁₂₃'[j]}`, tick: 1, numbers: wide, grid: true });
    tag(v, name, box.x + 4, box.y - 13, { x: 0, y: 0, w: W, h: H }, { align: 'left', size: 13 });
    if (!done) {
      tag(v, s.step >= 3 && s.secret ? 'M = ?' : '?', box.x + box.w * 0.72, box.y + box.h * 0.3, box, { size: 20, color: th.muted });
      return;
    }
    const [x, y] = [p.X(f.m[i]!), p.Y(f.m[j]!)];
    if (f.r2 < 0) {
      tag(v, say('keine Kugel', 'no sphere'), box.x + box.w * 0.72, box.y + box.h * 0.3, box, { size: 15, color: th.series[1] });
      return;
    }
    p.clip(() => {
      ballDisc(v, x, y, r * p.sx, c);
      line(v, x, p.Y(0), x, y, withAlpha(th.text, 0.6), 1.4, [4, 4]);
      line(v, p.X(0), y, x, y, withAlpha(th.text, 0.6), 1.4, [4, 4]);
      if (r > 0) line(v, x, y, x + r * p.sx * 0.8, y - r * p.sx * 0.6, th.series[1]!, 2.5);
    });
    dot(v, x, y, 5, th.text);
    tag(v, 'M', x - 9, y - 11, box, { align: 'right', size: 14 });
  });
  const steps = formSteps(f, lang).slice(0, s.step);
  const rows: Row[] = [];
  steps.forEach((t, k) => {
    const last = k === steps.length - 1;
    const hide = s.secret && k === FORM_STEPS - 1;
    rows.push({ text: `${k + 1}. ${t.title[lang === 'de' ? 0 : 1]}`, muted: true, optional: !last });
    if (hide) rows.push({ text: say('Lies M und r ab: ?', 'Read off M and r: ?'), bold: true });
    else for (const x of t.lines) rows.push({ text: x, color: last ? c : undefined, bold: last });
  });
  const list = [{ title: say(`Gleichung ${s.no}: Schritt ${s.step} von ${FORM_STEPS}`, `Equation ${s.no}: step ${s.step} of ${FORM_STEPS}`), accent: c, rows }];
  if (done && f.r2 >= 0) {
    const sep = lang === 'de' ? ' | ' : ', ';
    const pt = `(${f.m.map((x) => num(x, lang)).join(sep)})`;
    list.push({ title: f.r2 === 0 ? say('Nur ein Punkt', 'Just one point') : say('Kugel', 'Sphere'), accent: th.series[1]!, rows: [{ text: f.r2 === 0 ? `M${pt}` : `M${pt}, r ${Number.isInteger(r) ? '=' : '≈'} ${num(r, lang, 2)}`, big: true }] });
  }
  cards(v, side, list);
}
