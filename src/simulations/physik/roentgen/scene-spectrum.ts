/** Ansicht „Spektrum“: Bremsstrahlung, Grenze (Duane-Hunt), Linien und Schalenbild. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { axes, card, chips, dot, line, mainColor, polyline, say, table, text, title, badColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { hasLines, lambdaMin, lambdaOf, planckFrom, spectrumEnergy, spectrumLambda, bremsPeak, type Anode } from './model';
import { ANODE_PHOTO, anodeName } from './scene-tube';

export interface SpectrumState {
  anode: Anode;
  U: number;
  I: number;
  /** Zweite Spannung zum Vergleich (kV) oder 0. */
  U2: number;
  axis: 'l' | 'e';
  hidden: boolean;
}

/** Rechtes Ende der Wellenlängenachse in pm: Grenze, Bremsmaximum und Linien passen hinein. */
export function lambdaAxisMax(s: Pick<SpectrumState, 'U' | 'U2' | 'anode'>): number {
  const soft = Math.max(lambdaMin(s.U), s.U2 ? lambdaMin(s.U2) : 0);
  const line = hasLines(s.U, s.anode) ? lambdaOf(s.anode.Ka) * 1.4 : 0;
  const raw = Math.max(5 * soft, line);
  return Math.ceil(raw / 20) * 20;
}

export function energyAxisMax(s: Pick<SpectrumState, 'U' | 'U2'>): number {
  return Math.ceil((Math.max(s.U, s.U2) * 1.08) / 10) * 10;
}

/** Abgetastete Kurve (x in pm bzw. keV, y relativ). Linien werden fein abgetastet. */
export function samples(s: SpectrumState, U: number, max: number): [number, number][] {
  const out: [number, number][] = [];
  const f = (x: number) => (s.axis === 'l' ? spectrumLambda(x, U, s.anode, s.I) : spectrumEnergy(x, U, s.anode, s.I));
  const peaks = [s.anode.Ka, s.anode.Kb].map((E) => (s.axis === 'l' ? lambdaOf(E) : E));
  const xs: number[] = [];
  for (let i = 0; i <= 240; i++) xs.push((max * i) / 240);
  for (const p of peaks) for (let k = -12; k <= 12; k++) xs.push(p * (1 + k * 0.0025));
  xs.push(s.axis === 'l' ? lambdaMin(U) : U);
  xs.sort((a, b) => a - b);
  for (const x of xs) if (x > 0 && x <= max) out.push([x, f(x)]);
  return out;
}

export function spectrumRows(t: Pick<Tv, 'lang' | 'fmt'>, s: SpectrumState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const lm = lambdaMin(s.U);
  const lines = hasLines(s.U, s.anode);
  const rows = [
    [say(t, 'Grenzwellenlänge', 'Cut-off wavelength'), hide(`${t.fmt.num(lm, 2)} pm`)],
    [say(t, 'größte Photonenenergie', 'largest photon energy'), `${t.fmt.num(s.U, 0)} keV`],
    [say(t, 'h aus dieser Grenze', 'h from this limit'), hide(`${t.fmt.fixed(planckFrom(s.U, lm) / 1e-34, 3)}·10⁻³⁴ J·s`)],
    [say(t, 'K-Schwelle der Anode', 'K threshold of the anode'), `${t.fmt.num(s.anode.K, 2)} kV`],
    [say(t, 'Kα-Linie', 'Kα line'), hide(lines ? `${t.fmt.num(lambdaOf(s.anode.Ka), 1)} pm` : say(t, 'keine', 'none'))],
    [say(t, 'Kβ-Linie', 'Kβ line'), hide(lines ? `${t.fmt.num(lambdaOf(s.anode.Kb), 1)} pm` : say(t, 'keine', 'none'))],
  ];
  if (s.U2) rows.push([say(t, `Vergleich ${t.fmt.num(s.U2, 0)} kV: Grenze`, `Comparison ${t.fmt.num(s.U2, 0)} kV: limit`), hide(`${t.fmt.num(lambdaMin(s.U2), 2)} pm`)]);
  return rows;
}

export function spectrumMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: SpectrumState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wo beginnt das Spektrum?', 'Predict: where does the spectrum start?') };
  if (!hasLines(s.U, s.anode))
    return { tone: 'info', text: say(t, `Unter ${t.fmt.num(s.anode.K, 2)} kV kann kein Elektron ein K-Elektron herausschlagen: nur Bremsstrahlung, keine K-Linien.`, `Below ${t.fmt.num(s.anode.K, 2)} kV no electron can knock out a K electron: only bremsstrahlung, no K lines.`) };
  return s.axis === 'e'
    ? { tone: 'ok', text: say(t, 'Über der Energie ist das Bremsspektrum eine fallende Gerade. Die kürzeste Wellenlänge gehört zur größten Energie e·U.', 'Plotted against energy, the bremsstrahlung is a falling straight line. The shortest wavelength belongs to the largest energy e·U.') }
    : { tone: 'ok', text: say(t, 'Die Grenze hängt nur von U ab, die Linien nur vom Anodenmaterial. Der Strom ändert nur die Höhe.', 'The limit depends only on U, the lines only on the anode metal. The current changes only the height.') };
}

export function spectrumShots(v: Pick<View, 'lang'>, s: SpectrumState): Shot[] {
  return [
    { key: ANODE_PHOTO[s.anode.id], caption: say(v, `Anode: ${anodeName(v, s.anode)}`, `anode: ${anodeName(v, s.anode)}`) },
    { key: 'zaehlgeraet', caption: say(v, 'zählt die Quanten', 'counts the quanta') },
    { key: 'schulgeraet', caption: say(v, 'Schulröntgengerät', 'school X-ray apparatus') },
    { key: 'zaehlrohr', caption: say(v, 'Zählrohr als Detektor', 'counter tube as detector') },
    { key: 'lif', caption: say(v, 'Kristall zerlegt die Strahlung', 'a crystal splits the radiation') },
    { key: 'geraet', caption: say(v, 'Röntgengerät', 'X-ray machine') },
  ];
}

function chart(v: View, rr: Rect, s: SpectrumState): void {
  card(v, rr);
  const byL = s.axis === 'l';
  const max = byL ? lambdaAxisMax(s) : energyAxisMax(s);
  const main = samples(s, s.U, max);
  const other = s.U2 ? samples(s, s.U2, max) : [];
  const yTop = 1.25 * Math.max(1e-12, ...main.map((q) => q[1]), ...other.map((q) => q[1]), byL ? (bremsPeak(Math.max(s.U, s.U2), s.anode.Z) * s.I) / 10 : 0);
  const a = axes(v, rr, {
    xMax: max,
    yMax: yTop,
    yNumbers: false,
    xLabel: byL ? say(v, 'Wellenlänge λ in pm', 'wavelength λ in pm') : say(v, 'Photonenenergie E in keV', 'photon energy E in keV'),
    yLabel: say(v, 'Intensität (relativ)', 'intensity (relative)'),
  });
  if (s.hidden) return;
  const pts = (list: [number, number][]) => list.map(([x, y]) => [a.x(x), a.y(y)] as const);
  if (s.U2) polyline(v, pts(other), v.th.muted, 1.8, [6, 4]);
  polyline(v, pts(main), mainColor(v), 2.2);
  const limit = byL ? lambdaMin(s.U) : s.U;
  polyline(v, [[a.x(limit), a.area.y], [a.x(limit), a.area.y + a.area.h]], badColor(v), 1.4, [3, 3]);
  const g = v.g;
  const label = byL ? 'λ_min' : 'E_max';
  const lx = a.x(limit);
  const right = lx + 50 < a.area.x + a.area.w;
  subText(g, label, lx + (right ? 4 : -4), a.area.y + 9, { size: 13, family: v.th.font, weight: 700, color: badColor(v), align: right ? 'left' : 'right', halo: v.th.bg });
  if (hasLines(s.U, s.anode)) {
    const xa = a.x(byL ? lambdaOf(s.anode.Ka) : s.anode.Ka);
    const xb = a.x(byL ? lambdaOf(s.anode.Kb) : s.anode.Kb);
    // Beim Vergleich über die höhere der beiden Kurven schreiben, damit keine Linie durch die Schrift läuft.
    const value = (E: number, U: number) => (byL ? spectrumLambda(lambdaOf(E), U, s.anode, s.I) : spectrumEnergy(E, U, s.anode, s.I));
    const peakY = (E: number) => a.y(Math.max(value(E, s.U), s.U2 ? value(E, s.U2) : 0));
    // Kα liegt bei größerer Wellenlänge (kleinerer Energie) als Kβ: Beschriftung jeweils nach außen.
    const alphaRight = xa > xb;
    subText(g, 'K_α', xa + (alphaRight ? 4 : -4), Math.max(a.area.y + 26, peakY(s.anode.Ka) + 4), { size: 13, family: v.th.font, weight: 700, color: v.th.text, align: alphaRight ? 'left' : 'right', halo: v.th.bg });
    subText(g, 'K_β', xb + (alphaRight ? -4 : 4), Math.max(a.area.y + 26, peakY(s.anode.Kb) - 4), { size: 13, family: v.th.font, weight: 700, color: v.th.text, align: alphaRight ? 'right' : 'left', halo: v.th.bg });
  }
  dot(v, a.x(limit), a.y(0), 3.5, badColor(v));
}

/** Schalen K, L, M mit den Übergängen, die die Linien erzeugen. */
function shells(v: View, rr: Rect, s: SpectrumState): void {
  card(v, rr);
  const open = hasLines(s.U, s.anode);
  text(v, say(v, `Schalen in ${anodeName(v, s.anode)}`, `Shells in ${anodeName(v, s.anode)}`), rr.x + 10, rr.y + 18, { weight: 700 });
  const x0 = rr.x + 34;
  const x1 = rr.x + rr.w - 14;
  const ys = { M: rr.y + 36, L: rr.y + rr.h * 0.5, K: rr.y + rr.h - 14 };
  for (const [name, y] of Object.entries(ys)) {
    polyline(v, [[x0, y], [x1, y]], withAlpha(v.th.text, 0.6), 2);
    text(v, name, x0 - 8, y + 4, { align: 'right', weight: 700 });
  }
  const hole = x0 + (x1 - x0) * 0.2;
  dot(v, hole, ys.K, 6, open ? v.th.bg : mainColor(v));
  v.g.save();
  v.g.strokeStyle = mainColor(v);
  v.g.lineWidth = 2;
  v.g.beginPath();
  v.g.arc(hole, ys.K, 6, 0, Math.PI * 2);
  v.g.stroke();
  v.g.restore();
  if (!open) {
    line(v, say(v, 'K-Schale voll: keine Linien', 'K shell full: no lines'), rr.x + rr.w / 2, ys.L - 8, rr.w - 20, { align: 'center', color: badColor(v) });
    return;
  }
  const ax = x0 + (x1 - x0) * 0.42;
  const bx = x0 + (x1 - x0) * 0.72;
  const g = v.g;
  g.save();
  g.strokeStyle = badColor(v);
  g.fillStyle = badColor(v);
  g.lineWidth = 2;
  for (const [x, from] of [[ax, ys.L], [bx, ys.M]] as const) {
    g.beginPath();
    g.moveTo(x, from);
    g.lineTo(x, ys.K - 8);
    g.stroke();
    g.beginPath();
    g.moveTo(x, ys.K - 1);
    g.lineTo(x - 5, ys.K - 11);
    g.lineTo(x + 5, ys.K - 11);
    g.closePath();
    g.fill();
  }
  g.restore();
  subText(g, 'K_α', ax + 8, (ys.L + ys.K) / 2 + 4, { size: 13, family: v.th.font, weight: 700, color: v.th.text, align: 'left', halo: v.th.bg });
  subText(g, 'K_β', bx + 8, (ys.L + ys.K) / 2 + 4, { size: 13, family: v.th.font, weight: 700, color: v.th.text, align: 'left', halo: v.th.bg });
}

export function drawSpectrum(v: View, r: Rect, s: SpectrumState): void {
  title(v, say(v, 'Spektrum der Röhre', 'Spectrum of the tube'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'ax-l', label: say(v, 'über λ', 'against λ'), active: s.axis === 'l' },
      { id: 'ax-e', label: say(v, 'über Energie', 'against energy'), active: s.axis === 'e' },
      { id: `cmp-${s.U2 ? '0' : '1'}`, label: say(v, 'Vergleich', 'Compare'), active: !!s.U2 },
    ],
    3,
    30,
  ) + 8;
  const p = page(v, r, y);
  const chartH = p.wide ? Math.min(360, (p.bottom - y) * 0.68) : Math.min(200, (p.limit - y) * 0.48);
  chart(v, { x: p.left.x, y, w: p.left.w, h: chartH }, s);
  const rows = spectrumRows(v, s);
  if (p.wide) {
    const sh = p.bottom - y - chartH - 8;
    if (sh >= 90) shells(v, { x: p.left.x, y: y + chartH + 8, w: p.left.w, h: Math.min(170, sh) }, s);
    const th = table(v, p.right.x, y, p.right.w, [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')], rows, { widths: [1.2, 1], rowH: 22 });
    tail(v, p, y + th + 8, spectrumMessage(v, s), spectrumShots(v, s));
  } else {
    const short = [rows[0]!, rows[1]!, rows[4]!, rows[3]!, ...(s.U2 ? [rows[6]!] : [rows[2]!])];
    const th = table(v, p.left.x, y + chartH + 8, p.left.w, [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')], short, { widths: [1.25, 1], rowH: 19 });
    tail(v, p, y + chartH + th + 16, spectrumMessage(v, s), spectrumShots(v, s));
  }
}
