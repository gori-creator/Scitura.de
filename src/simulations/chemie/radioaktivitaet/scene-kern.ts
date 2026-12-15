/**
 * Ansicht „Kerne und Isotope“: Ausschnitt der Nuklidkarte (Wasserstoff bis
 * Sauerstoff) zum Antippen, daneben das Kernbild mit Name, Kernsymbol,
 * Zerfallsart, Halbwertszeit und natürlicher Häufigkeit. Die Zeile derselben
 * Protonenzahl ist hervorgehoben (Isotope).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { isotopesOf } from '../../../sim-core/chem';
import { card, cardTitle, drawNucSymbol, hlText, label, loc, measure, modeColor, modeName, neutronColor, nucSymbolWidth, paragraph, protonColor, T, type View } from './common';
import { drawChart, drawNucleus } from './devices';
import { chartNuclide, elementName, nuclideName, nzRatio, stabilityHint, symbolOf } from './model';

export interface KernState {
  z: number;
  n: number;
  simple: boolean;
}

/** Zeile der natürlichen Häufigkeit (leer, wenn nichts bekannt ist) */
export function abundanceText(v: View, z: number, a: number): string {
  const iso = isotopesOf(z).find((i) => i.a === a);
  if (!iso) return '';
  const el = loc(v, elementName(z));
  if (iso.abundance > 0) return T(v, `Anteil im natürlichen ${el}: ${v.fmt.sig(iso.abundance, 3)} %`, `Share in natural ${el.toLowerCase()}: ${v.fmt.sig(iso.abundance, 3)} %`);
  if (iso.radioactive) return T(v, 'Kommt in der Natur nur in Spuren vor.', 'Occurs in nature only in traces.');
  return '';
}

export function drawKernView(v: View, r: Rect, s: KernState): void {
  const pad = 10;
  const narrow = r.w < 600;
  const chartRect: Rect = narrow ? { x: pad, y: pad + 18, w: r.w - 2 * pad, h: r.h * 0.6 } : { x: pad, y: pad + 18, w: Math.round((r.w - 3 * pad) * 0.64), h: r.h - 2 * pad - 18 };
  label(v, T(v, 'Nuklidkarte: Protonenzahl Z ↑, Neutronenzahl N →', 'Chart of nuclides: proton number Z ↑, neutron number N →'), pad + 2, pad + 6, { size: 12, color: v.th.muted });
  const bottom = drawChart(v, chartRect, { sel: { z: s.z, n: s.n }, row: true });
  const cardRect: Rect = narrow ? { x: pad, y: bottom + pad, w: r.w - 2 * pad, h: r.h - bottom - 2 * pad } : { x: chartRect.x + chartRect.w + pad, y: pad, w: r.w - chartRect.w - 3 * pad, h: r.h - 2 * pad };
  drawKernCard(v, cardRect, s);
}

function drawKernCard(v: View, c: Rect, s: KernState): void {
  const g = v.g;
  const a = s.z + s.n;
  const known = chartNuclide(s.z, s.n);
  const mode = known?.mode ?? 'stable';
  const accent = known ? modeColor(v, mode) : v.th.muted;
  card(v, c, v.th.series[5]);
  const name = nuclideName(s.z, a, true)[v.lang];
  let y = cardTitle(v, c, name, v.th.series[5], nuclideName(s.z, a)[v.lang]);
  const x0 = c.x + 14;
  const w = c.w - 28;
  const R = Math.max(30, Math.min(66, (c.h - 250) / 2 + 20, w * 0.26));
  const cx = x0 + R + 4;
  const cy = y + R + 4;
  drawNucleus(v, cx, cy, R, s.z, s.n);
  // rechts: Kernsymbol und Zahlen
  const tx = cx + R + 16;
  const symSize = 30;
  const sw = nucSymbolWidth(v, a, s.z, symbolOf(s.z), symSize);
  drawNucSymbol(v, tx, cy - R + 20, a, s.z, symbolOf(s.z), symSize);
  void sw;
  const room = x0 + w - tx;
  let ty = cy - R + 54;
  const longLines = [
    T(v, `${s.z} ${s.z === 1 ? 'Proton' : 'Protonen'} (Z)`, `${s.z} ${s.z === 1 ? 'proton' : 'protons'} (Z)`),
    T(v, `${s.n} ${s.n === 1 ? 'Neutron' : 'Neutronen'} (N)`, `${s.n} ${s.n === 1 ? 'neutron' : 'neutrons'} (N)`),
    T(v, `Massenzahl A = ${a}`, `mass number A = ${a}`),
  ];
  // passt eine Zeile nicht, zeigt sie nur die Kurzform (Z, N oder A)
  const shortLines = [`Z = ${s.z}`, `N = ${s.n}`, `A = ${a}`];
  const infoLines = longLines.map((l, i) => (measure(v, l, 12, 600) <= room ? l : shortLines[i]!));
  for (const line of infoLines) {
    if (ty > cy + R + 6) break;
    label(v, line, tx, ty, { size: measure(v, line, 13.5, 600) > room ? 12 : 13.5, weight: 600 });
    ty += 18;
  }
  y = cy + R + 10;
  // Legende Proton / Neutron
  g.save();
  for (const [i, [col, text]] of ([[protonColor(v), T(v, 'Proton', 'proton')], [neutronColor(v), T(v, 'Neutron', 'neutron')]] as [string, string][]).entries()) {
    const lx = x0 + i * 92;
    g.beginPath();
    g.arc(lx + 6, y + 6, 6, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.stroke();
    label(v, text, lx + 17, y + 6, { size: 12, color: v.th.muted });
  }
  g.restore();
  y += 24;
  // Status
  const status = known ? (mode === 'stable' ? T(v, 'stabil', 'stable') : `${modeName(v, mode)} · ${T(v, 'Halbwertszeit', 'half-life')} ${hlText(v, known.hl!)}`) : T(v, 'Diesen Kern gibt es nicht (oder er zerfällt sofort).', 'This nucleus does not exist (or decays at once).');
  const lines = Math.max(1, Math.ceil(measure(v, status, 13.5, 700) / (w - 24)));
  const ch = 12 + lines * 18;
  roundRect(g, x0, y, w, ch, 8);
  g.fillStyle = withAlpha(accent, v.th.dark ? 0.25 : 0.14);
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 1.6;
  g.stroke();
  paragraph(v, status, x0 + 12, y + 5, w - 24, { size: 13.5, weight: 700, lineHeight: 18 });
  y += ch + 10;
  const bottom = c.y + c.h - 10;
  const ab = abundanceText(v, s.z, a);
  if (ab) y += paragraph(v, ab, x0, y, w, { size: 13.5, maxH: 40 }) + 6;
  const el = loc(v, elementName(s.z));
  const iso = T(
    v,
    `Alle Kästchen in dieser Zeile sind ${el}: Isotope haben gleich viele Protonen, aber verschieden viele Neutronen.`,
    `All boxes in this row are ${el.toLowerCase()}: isotopes have the same number of protons but different numbers of neutrons.`,
  );
  y += paragraph(v, iso, x0, y, w, { size: 13.5, color: v.th.muted, maxH: Math.max(18, bottom - y) }) + 6;
  if (!s.simple && known && y < bottom - 18) {
    let extra = T(v, `Verhältnis N/Z = ${v.fmt.num(nzRatio(s.z, s.n), 2)}.`, `Ratio N/Z = ${v.fmt.num(nzRatio(s.z, s.n), 2)}.`);
    const h = stabilityHint(s.z, s.n);
    if (h === 'tooManyNeutrons') extra += T(v, ' Zu viele Neutronen: ein Neutron wird zum Proton (β⁻).', ' Too many neutrons: a neutron becomes a proton (β⁻).');
    else if (h === 'tooFewNeutrons') extra += T(v, ' Zu wenige Neutronen: ein Proton wird zum Neutron (β⁺ oder Einfang).', ' Too few neutrons: a proton becomes a neutron (β⁺ or capture).');
    paragraph(v, extra, x0, y, w, { size: 13.5, maxH: Math.max(18, bottom - y) });
  }
  if (a > 26) label(v, T(v, 'Kernbild vereinfacht', 'nucleus picture simplified'), x0, bottom - 4, { size: 12, color: v.th.muted });
}
