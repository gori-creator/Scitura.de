/** Ansicht „Gas und Bremse“: Proto-Onkogen und Tumorsuppressorgen in einer Zelle. */
import { mixColor, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, fit, frame, label, meter, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { blob, cell, odd } from './draw';
import { geneState } from './model';
import { CONTROL } from './names';

/** Chromosomenpaar mit je einem antippbaren Gen-Abschnitt (Allel) */
function pair(v: PanelView, cx: number, cy: number, h: number, bad: number, kind: 'onk' | 'sup', color: string): void {
  const g = v.g;
  const w = Math.max(14, h * 0.17);
  const gap = w * 1.7;
  for (let i = 0; i < 2; i++) {
    const x = cx + (i - 0.5) * gap;
    const changed = i < bad;
    // Chromosom mit Einschnürung
    for (const [y0, y1] of [
      [-0.5, -0.06],
      [-0.02, 0.5],
    ] as const) {
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.3)';
      g.shadowBlur = 5;
      g.shadowOffsetY = 2;
      roundRect(g, x - w / 2, cy + y0 * h, w, (y1 - y0) * h, w / 2);
      const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      const base = mixColor(bioColors(v.th).nucleus, v.th.dark ? '#cbd3e2' : '#ffffff', 0.35);
      gr.addColorStop(0, mixColor(base, '#000000', 0.25));
      gr.addColorStop(0.35, mixColor(base, '#ffffff', 0.4));
      gr.addColorStop(1, mixColor(base, '#000000', 0.15));
      g.fillStyle = gr;
      g.fill();
      g.restore();
    }
    // Gen-Abschnitt
    const band = { x: x - w / 2 - 3, y: cy + h * 0.12, w: w + 6, h: h * 0.2 };
    roundRect(g, band.x, band.y, band.w, band.h, 5);
    g.fillStyle = changed ? odd(v) : color;
    g.fill();
    g.strokeStyle = v.th.dark ? '#ffffff' : '#10161f';
    g.lineWidth = changed ? 2.4 : 1;
    g.stroke();
    // Zeichen: Blitz/Kreuz bei Veränderung, Haken sonst
    label(v, changed ? '×' : '✓', x, band.y + band.h / 2 + 0.5, { size: Math.min(17, band.h * 0.9), weight: 800, align: 'center', color: textOn(changed ? odd(v) : color, v.th) });
  }
  const next = bad >= 2 ? 0 : bad + 1;
  const name = kind === 'onk' ? T(v, `Gaspedal-Gen: ${bad} von 2 Allelen verändert`, `Accelerator gene: ${bad} of 2 alleles altered`) : T(v, `Bremsen-Gen: ${bad} von 2 Allelen ausgefallen`, `Brake gene: ${bad} of 2 alleles lost`);
  v.hit(`${kind}-${next}`, { x: cx - gap, y: cy - h / 2 - 4, w: gap * 2, h: h + 8 }, name);
}

/** Pedal auf Bodenplatte; `down` 0 (oben) bis 1 (durchgedrückt) */
function pedal(v: PanelView, cx: number, cy: number, s: number, color: string, down: number, broken: boolean): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx - s, cy + s * 0.62);
  g.lineTo(cx + s, cy + s * 0.62);
  g.stroke();
  const y = cy - s * 0.35 + down * s * 0.5;
  if (broken) {
    // abgebrochene Stange
    g.beginPath();
    g.moveTo(cx, cy + s * 0.62);
    g.lineTo(cx - s * 0.08, cy + s * 0.3);
    g.stroke();
    g.translate(cx + s * 0.2, cy + s * 0.2);
    g.rotate(0.5);
    g.translate(-cx, -y);
  } else {
    g.beginPath();
    g.moveTo(cx, cy + s * 0.62);
    g.lineTo(cx, y);
    g.stroke();
  }
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 2;
  roundRect(g, cx - s * 0.62, y - s * 0.22, s * 1.24, s * 0.4, s * 0.14);
  const gr = g.createLinearGradient(0, y - s * 0.22, 0, y + s * 0.18);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.4));
  gr.addColorStop(1, mixColor(color, '#000000', 0.2));
  g.fillStyle = gr;
  g.fill();
  g.restore();
}

export function drawGene(v: PanelView, r: Rect, onk: number, sup: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.58);
  const st = geneState(onk, sup);
  const gasColor = v.th.series[2]!;
  const brakeColor = v.th.series[0]!;

  card(v, a, v.th.series[4]!);
  const top = cardTitle(v, a, T(v, 'Zwei Gene in einer Körperzelle', 'Two genes in a body cell'), v.th.series[4]!, T(v, 'Zwei Gene der Zelle', 'Two genes of the cell'));
  const bottom = a.y + a.h - 10;
  const cx = a.x + a.w / 2;
  const hintH = 20;
  const pedalH = Math.min(96, (bottom - top) * 0.27);
  const cellH = bottom - top - pedalH - hintH - 34;
  const cy = top + cellH / 2 + 4;
  const rx = Math.min(a.w / 2 - 12, cellH * 0.85);
  const ry = cellH / 2;
  blob(v, cx, cy, rx, ry, mixColor(bioColors(v.th).cytoplasm, v.th.series[0]!, 0.18), true, v.hide || st.control === 'normal' ? 0 : 0.035 * (st.control === 'beides' ? 2 : 1), 6);
  blob(v, cx, cy, rx * 0.82, ry * 0.78, mixColor(bioColors(v.th).nucleus, v.th.dark ? '#1a2231' : '#ffffff', 0.72), false);
  const h = Math.min(ry * 1.15, rx * 1.1, 170);
  pair(v, cx - rx * 0.4, cy, h, onk, 'onk', gasColor);
  pair(v, cx + rx * 0.4, cy, h, sup, 'sup', brakeColor);
  // Namen unter der Zelle, darunter die Pedale als Bild
  const ny = top + cellH + 20;
  const half = a.w / 2 - 14;
  const names: [string, number, string][] = [
    [T(v, 'Gaspedal-Gen', 'accelerator gene'), cx - a.w / 4, gasColor],
    [T(v, 'Bremsen-Gen', 'brake gene'), cx + a.w / 4, brakeColor],
  ];
  for (const [text, x, col] of names) label(v, text, x, ny, { size: fit(v, text, 14, half, 700), weight: 700, align: 'center', color: col });
  const py = ny + 14 + pedalH * 0.5;
  const s = Math.min(pedalH * 0.55, a.w * 0.11);
  // bei verdeckter Lösung bleiben die Pedale neutral
  const gas = !v.hide && st.gas;
  const off = !v.hide && !st.brake;
  pedal(v, cx - a.w / 4, py, s, gas ? odd(v) : gasColor, gas ? 1 : 0.15, false);
  pedal(v, cx + a.w / 4, py, s, off ? odd(v) : brakeColor, !v.hide && sup === 1 ? 0.3 : 0.15, off);
  paragraph(v, T(v, 'Tippe ein Chromosomenpaar an.', 'Tap a pair of chromosomes.'), a.x + 14, bottom - 16, a.w - 28, { size: 12, color: v.th.muted, maxH: 18 });

  card(v, b, v.hide ? v.th.series[4]! : st.control === 'normal' ? v.th.series[2]! : v.th.series[1]!);
  const x = b.x + 14;
  const w = b.w - 28;
  let y = b.y + 12;
  const title = CONTROL[st.control].title[v.lang];
  label(v, v.hide ? T(v, 'Was folgt daraus?', 'What follows?') : title, x, y + 9, { size: fit(v, title, 15.5, w, 700), weight: 700 });
  y += 26;
  meter(v, x, y, w, T(v, 'Teilungsrate (Modell)', 'division rate (model)'), `× ${v.fmt.num(st.divide, 0)}`, v.hide ? null : st.divide / 4, v.th.series[3]!);
  y += 36;
  meter(v, x, y, w, T(v, 'Zelltod bei Schäden (Modell)', 'cell death when damaged (model)'), `${v.fmt.num(st.die * 100, 0)} %`, v.hide ? null : st.die, v.th.series[4]!);
  y += 40;
  const end = b.y + b.h - 10;
  if (v.hide) {
    veil(v, { x, y, w, h: Math.min(90, end - y) }, T(v, 'Lösung verdeckt', 'answer hidden'));
    return;
  }
  y += paragraph(v, CONTROL[st.control].text[v.lang], x, y, w, { size: 14, maxH: end - y }) + 8;
  // Skizze: wie viele neue Zellen in derselben Zeit entstehen
  const cells = st.divide * 2;
  const rows = cells > 4 ? 2 : 1;
  const step = Math.min(34, w / 4);
  const sketchH = rows * step + 22;
  if (end - y > sketchH + 60) {
    label(v, T(v, 'Neue Zellen in gleicher Zeit (Modell)', 'New cells in the same time (model)'), x, y + 8, { size: fit(v, T(v, 'Neue Zellen in gleicher Zeit (Modell)', 'New cells in the same time (model)'), 12.5, w, 700), weight: 700, color: v.th.series[3] });
    for (let i = 0; i < cells; i++) cell(v, x + step / 2 + (i % 4) * step, y + 20 + step / 2 + Math.floor(i / 4) * step, step * 0.42, step * 0.4, st.control !== 'normal', { seed: i + 2 });
    y += sketchH + 6;
  }
  const examples = T(v, 'Beispiele: Ras und Myc (Gaspedal-Gene), das Gen für p53 (Bremsen-Gen).', 'Examples: Ras and Myc (accelerator genes), the gene for p53 (brake gene).');
  const namesH = paragraph(v, examples, x, 0, w, { size: 12.5, draw: false });
  const limit =
    sup === 1
      ? T(v, 'Ein intaktes Allel reicht beim Tumorsuppressorgen meist aus (bei p53 gibt es Ausnahmen).', 'For a tumour suppressor gene one intact allele is usually enough (p53 has exceptions).')
      : T(v, 'Das Pedal ist nur ein Bild: Gene tragen Baupläne für Eiweiße, die die Teilung steuern.', 'The pedal is only a picture: genes hold plans for proteins that steer division.');
  if (end - y > 30) y += paragraph(v, limit, x, y, w, { size: 12.5, color: v.th.muted, maxH: end - y }) + 6;
  if (end - y >= namesH) paragraph(v, examples, x, y, w, { size: 12.5, color: v.th.muted });
}
