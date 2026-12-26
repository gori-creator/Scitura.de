/**
 * Ansicht „Energetik“: Energiediagramm der beiden Kettenschritte für das
 * gewählte Halogen (Δ_{r}H aus Bindungsenthalpien), Vergleich Weg A/Weg B,
 * Summe über Bindungsenthalpien und über Bildungsenthalpien (Hess),
 * Halogen-Reihe F–I und die Grenzwellenlängen der Bindungen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawEnergyDiagram, type EnergyStage } from '../../../sim-core/chem';
import { card, cardTitle, formulaUnicode, hbar, L, label, loc, measure, paragraph, pill, wrap, type View } from './common';
import { bondLimits, chainEnergetics, chainProfile, HALOGENS, reactivity, spectralRegion, type Halogen } from './model';

export interface EnergyState {
  x: Halogen;
  path: 'a' | 'b';
  /** Teilansicht: Kettenschritte oder Grenzwellenlängen */
  part: 'kette' | 'licht';
  numbers: boolean;
  /** Wellenlänge der Lampe in nm (Teil „licht“) */
  nm: number;
}

const REACT_TEXT = {
  explosive: L('explosionsartig', 'explosive'),
  fast: L('schnell im Licht', 'fast in light'),
  slow: L('langsam', 'slow'),
  none: L('keine Reaktion', 'no reaction'),
};

function stagesFor(x: Halogen, path: 'a' | 'b', lang: 'de' | 'en'): EnergyStage[] {
  const p = chainProfile(x, path);
  const lab = (de: string, en: string) => ({ de: formulaUnicode(de, x), en: formulaUnicode(en, x) });
  const labels =
    path === 'a'
      ? [lab('X· + CH4', 'X· + CH4'), undefined, lab('HX + CH3·', 'HX + CH3·'), undefined, lab('HX + CH3X', 'HX + CH3X')]
      : [lab('X· + CH4', 'X· + CH4'), undefined, lab('CH3X + H·', 'CH3X + H·'), undefined, lab('CH3X + HX', 'CH3X + HX')];
  void lang;
  return p.map((s, i) => ({ ...s, label: labels[i] }));
}

function drawChainEnergy(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const e = chainEnergetics(s.x);
  const diag: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.58, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.45 };
  card(v, diag, v.th.series[0]);
  const ty = cardTitle(v, diag, v.tr(s.path === 'a' ? 'eTitleA' : 'eTitleB', { x: s.x }), v.th.series[0]);
  // Die Beschriftung der Edukte steht sonst auf der Achse: mit geschützten Leerzeichen davor nach rechts schieben
  const size = Math.max(11, Math.min(14, (diag.w - 16) / 40));
  const space = measure(v, '\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0', size) / 10;
  const shifted = (stages: EnergyStage[]) => {
    const first = stages[0]!;
    if (!first.label) return stages;
    const n = Math.max(0, Math.ceil((2 * (measure(v, first.label[v.lang], size) / 2 - size * 1.2 + 6)) / space));
    const pad = '\u00a0'.repeat(n);
    return [{ ...first, label: { de: pad + first.label.de, en: pad + first.label.en } }, ...stages.slice(1)];
  };
  drawEnergyDiagram(v.g, { x: diag.x + 8, y: ty, w: diag.w - 16, h: diag.y + diag.h - ty - 8 }, {
    stages: shifted(stagesFor(s.x, s.path, v.lang)),
    catalyzed: s.path === 'b' ? shifted(stagesFor(s.x, 'a', v.lang)) : undefined,
    theme: v.th,
    lang: v.lang,
    showEa: false,
    showDeltaH: true,
    unit: s.numbers ? 'kJ/mol' : undefined,
    legend: false,
  });
  if (s.path === 'b') {
    label(v, v.tr('dashedA'), diag.x + diag.w - 14, ty + 6, { size: 11.5, align: 'right', color: v.th.muted });
  }
  // Rechts: Rechnung
  const side: Rect = wide ? { x: r.x + diag.w + pad, y: r.y, w: r.w - diag.w - pad, h: r.h } : { x: r.x, y: r.y + diag.h + pad, w: r.w, h: r.h - diag.h - pad };
  card(v, side);
  let y = cardTitle(v, side, v.tr('calc'));
  const x0 = side.x + 14;
  const w = side.w - 28;
  const f = (n: number) => v.fmt.num(n, 1);
  const sg = (n: number) => v.fmt.signed(n, 1);
  const lines =
    s.path === 'a'
      ? [
          `1) ${formulaUnicode('X· + CH4 → HX + CH3·', s.x)}`,
          `   Δ_{r}H = ${f(e.bonds.ch)} − ${f(e.bonds.hx)} = ${sg(e.step1)} kJ/mol`,
          `2) ${formulaUnicode('CH3· + X2 → CH3X + X·', s.x)}`,
          `   Δ_{r}H = ${f(e.bonds.xx)} − ${f(e.bonds.cx)} = ${sg(e.step2)} kJ/mol`,
          `Σ  Δ_{r}H = ${sg(e.sum)} kJ/mol`,
          v.tr('hess', { v: sg(e.hess) }),
        ]
      : [
          `B1) ${formulaUnicode('X· + CH4 → CH3X + H·', s.x)}`,
          `   Δ_{r}H = ${f(e.bonds.ch)} − ${f(e.bonds.cx)} = ${sg(e.wrong1)} kJ/mol`,
          `B2) ${formulaUnicode('H· + X2 → HX + X·', s.x)}`,
          `   Δ_{r}H = ${f(e.bonds.xx)} − ${f(e.bonds.hx)} = ${sg(e.wrong2)} kJ/mol`,
          v.tr('compareA', { a: sg(e.step1), b: sg(e.wrong1) }),
        ];
  for (const ln of lines) {
    const size = ln.startsWith('   ') ? 12.5 : 13;
    const indent = ln.startsWith('   ') ? 14 : 0;
    const weight = ln.startsWith('Σ') ? 700 : 400;
    const color = indent ? v.th.muted : v.th.text;
    // zu lange Zeilen umbrechen statt aus der Karte laufen
    const parts = measure(v, ln.trimStart(), size, weight) > w - indent ? wrap(v, ln.trimStart(), w - indent, size, weight) : [ln.trimStart()];
    parts.forEach((part, i) => label(v, part, x0 + indent, y + 8 + i * size * 1.3, { size, weight, color }));
    y += size * 1.6 + (parts.length - 1) * size * 1.3;
    if (y > side.y + side.h - 40) break;
  }
  y += 4;
  // Halogen-Reihe: erster Kettenschritt als Balken
  if (y < side.y + side.h - 110) {
    label(v, v.tr('series'), x0, y + 6, { size: 13, weight: 650 });
    y += 18;
    const maxAbs = 150;
    for (const h of HALOGENS) {
      const eh = chainEnergetics(h);
      const color = eh.step1 > 0 ? v.th.series[1]! : v.th.series[2]!;
      const frac = Math.abs(eh.step1) / maxAbs;
      hbar(v, x0, y, w, 12, frac, color, { name: `${h}: ${loc(v, REACT_TEXT[reactivity(h)])}`, value: `${sg(eh.step1)}`, nameW: Math.min(150, w * 0.5) });
      if (h === s.x) {
        v.g.strokeStyle = withAlpha(v.th.text, 0.5);
        v.g.lineWidth = 1;
        v.g.strokeRect(x0 - 4, y - 3, w + 4, 18);
      }
      v.hit(`hal-${h}`, { x: x0 - 4, y: y - 3, w: w + 4, h: 18 }, h);
      y += 22;
    }
    label(v, v.tr('seriesNote'), x0, y + 4, { size: 11.5, color: v.th.muted });
    y += 18;
  }
  const remaining = side.y + side.h - y - 10;
  if (remaining > 40) {
    const note = s.path === 'b' ? v.tr('wrongNote') : s.x === 'Br' ? v.tr('noteBr') : s.x === 'I' ? v.tr('noteI') : s.x === 'F' ? v.tr('noteF') : v.tr('noteCl');
    paragraph(v, note, x0, y, w, { size: 12.5, maxLines: Math.floor(remaining / 17) });
  }
}

/** Sichtbares Spektrum als Farbverlauf (für die Wellenlängenachse). */
function spectrumColor(nm: number): string {
  // grobe Näherung, nur zur Orientierung
  const stops: [number, [number, number, number]][] = [
    [380, [110, 0, 160]],
    [440, [60, 40, 255]],
    [490, [0, 170, 255]],
    [530, [40, 200, 60]],
    [580, [240, 220, 0]],
    [620, [255, 120, 0]],
    [700, [200, 0, 0]],
  ];
  if (nm <= 380) return 'rgb(110,0,160)';
  if (nm >= 700) return 'rgb(200,0,0)';
  for (let i = 1; i < stops.length; i++) {
    const [b, cb] = stops[i]!;
    const [a, ca] = stops[i - 1]!;
    if (nm <= b) {
      const t = (nm - a) / (b - a);
      return `rgb(${ca.map((c, k) => Math.round(c + (cb[k]! - c) * t)).join(',')})`;
    }
  }
  return 'rgb(200,0,0)';
}

function drawLight(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  card(v, r, v.th.series[3]);
  let y = cardTitle(v, r, v.tr('lTitle'), v.th.series[3]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Achse 200 … 800 nm
  const nmMin = 200;
  const nmMax = 800;
  // rechts eine eigene Spalte für „wird gespalten“, damit keine Grenzmarke durch die Wörter läuft
  const statusW = w < 560 ? 20 : Math.max(measure(v, v.tr('splits'), 12, 650), measure(v, v.tr('notSplits'), 12, 650)) + 14;
  const X = (nm: number) => x0 + ((nm - nmMin) / (nmMax - nmMin)) * (w - statusW);
  const axisY = y + 34;
  const g = v.g;
  // Spektrum
  for (let nm = 380; nm < 700; nm += 4) {
    g.fillStyle = withAlpha(spectrumColor(nm), v.th.dark ? 0.55 : 0.4);
    g.fillRect(X(nm), axisY - 14, X(nm + 4) - X(nm) + 0.5, 14);
  }
  g.fillStyle = withAlpha(v.th.series[4]!, 0.12);
  g.fillRect(X(nmMin), axisY - 14, X(380) - X(nmMin), 14);
  label(v, 'UV', (X(nmMin) + X(380)) / 2, axisY - 7, { size: 11, align: 'center', color: v.th.muted });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(X(nmMin), axisY);
  g.lineTo(X(nmMax), axisY);
  g.stroke();
  for (let nm = 200; nm <= 800; nm += 100) {
    g.beginPath();
    g.moveTo(X(nm), axisY);
    g.lineTo(X(nm), axisY + 4);
    g.stroke();
    label(v, String(nm), X(nm), axisY + 13, { size: 11, align: 'center', color: v.th.muted });
  }
  label(v, 'λ in nm', X(nmMax), axisY + 27, { size: 11.5, align: 'right', color: v.th.muted });
  // Lampe (Wellenlänge)
  const lx = X(s.nm);
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(lx, axisY - 26);
  g.lineTo(lx, axisY + 2);
  g.stroke();
  const lampText = v.tr('lamp', { nm: Math.round(s.nm) });
  const half = measure(v, lampText, 12, 650) / 2;
  label(v, lampText, Math.max(x0 + half, Math.min(x0 + w - half, lx)), axisY - 34, { size: 12, align: 'center', weight: 650, color: v.th.series[3], halo: true });
  y = axisY + 40;
  // Bindungen mit Grenzwellenlänge
  const rows = bondLimits();
  const rowH = Math.min(30, (r.y + r.h - y - 90) / rows.length);
  for (const b of rows) {
    const ok = s.nm <= b.nm;
    const color = ok ? v.th.series[2]! : v.th.series[1]!;
    g.fillStyle = withAlpha(color, 0.18);
    g.fillRect(X(nmMin), y + 4, Math.max(0, X(Math.min(nmMax, b.nm)) - X(nmMin)), rowH - 10);
    g.fillStyle = color;
    g.fillRect(X(Math.min(nmMax, b.nm)) - 1.5, y + 2, 3, rowH - 6);
    const narrow = w < 560;
    // nur die Ziffer tiefstellen („H_3C“ setzte sonst auch das C tief)
    const bond = b.bond.replace(/_(\d)/g, '_{$1}');
    const txt = narrow ? `${bond}: λ ≤ ${Math.round(b.nm)} nm` : `${bond}: ${v.fmt.num(b.dH, 1)} kJ/mol → λ ≤ ${Math.round(b.nm)} nm (${loc(v, spectralRegion(b.nm))})`;
    // liegt die Grenzmarke im Bereich der Schrift, steht die Schrift rechts daneben
    const mark = X(Math.min(nmMax, b.nm));
    const tx = mark < x0 + 4 + measure(v, txt, 12) + 6 ? mark + 8 : x0 + 4;
    label(v, txt, tx, y + rowH / 2, { size: 12, halo: true });
    label(v, narrow ? (ok ? '✓' : '✗') : ok ? v.tr('splits') : v.tr('notSplits'), x0 + w, y + rowH / 2, { size: narrow ? 15 : 12, align: 'right', weight: 650, color, halo: true });
    y += rowH;
  }
  y += 6;
  paragraph(v, v.tr('lNote'), x0, y, w, { size: 12.5, maxLines: Math.max(2, Math.floor((r.y + r.h - y - pad) / 17)) });
}

export function drawEnergy(v: View, r: Rect, s: EnergyState): void {
  const pad = 12;
  // Umschalter Kettenschritte / Licht
  v.g.font = `500 12.5px ${v.th.font}`;
  let bx = r.x + pad;
  for (const [id, key] of [
    ['kette', 'partChain'],
    ['licht', 'partLight'],
  ] as const) {
    const text = v.tr(key);
    const w = v.g.measureText(text).width + 28;
    pill(v, `part-${id}`, { x: bx, y: r.y + pad, w, h: 28 }, text, { active: s.part === id });
    bx += w + 6;
  }
  if (s.part === 'kette') {
    for (const [id, key] of [
      ['a', 'pathA'],
      ['b', 'pathB'],
    ] as const) {
      const text = v.tr(key);
      const w = v.g.measureText(text).width + 28;
      if (bx + w > r.x + r.w - pad) break;
      pill(v, `path-${id}`, { x: bx + 8, y: r.y + pad, w, h: 28 }, text, { active: s.path === id, color: v.th.series[1] });
      bx += w + 6;
    }
  }
  const body: Rect = { x: r.x + pad, y: r.y + pad + 38, w: r.w - 2 * pad, h: r.h - 2 * pad - 38 };
  if (s.part === 'licht') drawLight(v, body, s);
  else drawChainEnergy(v, body, s);
}
