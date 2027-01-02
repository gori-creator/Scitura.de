/** Ansicht „Modelle im Lauf der Zeit“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, chip, frame, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { blob, chips, lipid, liquid } from './draw';
import { FINDINGS, FITS, YEARS, type Finding, type Year } from './model';
import { FINDING, FINDING_TEXT, MODEL_NAME, MODEL_TEXT, VERDICT } from './names';

export function membraneModel(v: PanelView, c: Rect, year: Year): void {
  const R = Math.max(5, Math.min(14, c.w / 30, c.h / 16));
  const len = R * 2.9;
  const half = R * 0.6 + len + R + 1;
  const mid = c.y + c.h / 2;
  const top = mid - half + R;
  const bot = mid + half - R;
  const protein = bioColors(v.th).protein;
  const step = R * 2.05;
  const embedded = year === '1972' ? [0.22, 0.6, 0.82] : [];
  const wp = R * 4.4;
  // Lipide füllen jedes Stück zwischen zwei Proteinen bis an deren Rand
  const row = (proteins: readonly number[]): number[] => {
    const out: number[] = [];
    let from = c.x + 3;
    for (const end of [...proteins.map((e) => c.x + c.w * e - wp / 2), c.x + c.w - 3]) {
      const room = end - from;
      const n = Math.max(0, Math.round(room / step));
      for (let i = 0; i < n; i++) out.push(from + ((i + 0.5) * room) / n);
      from = end + wp;
    }
    return out;
  };
  const wobble = (i: number) => (year === '1972' && !v.still ? Math.sin(v.time * 2.4 + i * 1.9) * 0.18 : 0);
  // das dritte Protein steckt nur in der oberen Lage, darunter läuft die untere durch
  row(embedded).forEach((x, i) => lipid(v, x, top, Math.PI / 2, R, { len, wob: wobble(i) }));
  row(embedded.slice(0, 2)).forEach((x, i) => lipid(v, x, bot, -Math.PI / 2, R, { len, wob: -wobble(i) }));
  if (year === '1935')
    for (let x = c.x + R * 2.4; x < c.x + c.w - R; x += R * 4.1) {
      blob(v, x, top - R * 2, R * 4.4, R * 2.3, protein);
      blob(v, x, bot + R * 2, R * 4.4, R * 2.3, protein);
    }
  if (year === '1972') {
    blob(v, c.x + c.w * 0.22, mid, wp, half * 2.25, protein);
    blob(v, c.x + c.w * 0.6, mid, wp, half * 2.15, protein);
    blob(v, c.x + c.w * 0.82, mid - half * 0.55, wp, half * 1.15, protein);
    blob(v, c.x + c.w * 0.42, bot + R * 2, R * 4.4, R * 2.4, protein);
  }
}

export function drawHist(v: PanelView, r: Rect, year: Year, finding: Finding): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.56, 0.4);
  const color = v.th.series[0]!;
  // Modell mit Jahreswahl
  card(v, left);
  YEARS.forEach((y, i) => {
    const w = (left.w - 20 - 14) / 3;
    const q: Rect = { x: left.x + 10 + i * (w + 7), y: left.y + 10, w, h: 32 };
    chip(v, q, y, y === year, color, 14);
    v.hit(`jahr-${y}`, q, y);
  });
  const name = loc(v, MODEL_NAME[year]);
  let y = left.y + 52;
  y += paragraph(v, name, left.x + 12, y, left.w - 24, { size: 14, weight: 700, maxH: 40 }) + 4;
  y += paragraph(v, loc(v, MODEL_TEXT[year]), left.x + 12, y, left.w - 24, { size: 12.5, maxH: 36 }) + 8;
  const scene: Rect = { x: left.x + 8, y, w: left.w - 16, h: left.y + left.h - y - 8 };
  liquid(v, scene, false, () => membraneModel(v, scene, year));

  // Befunde und Urteil
  card(v, right, color);
  label(v, T(v, 'Befund wählen', 'Choose a finding'), right.x + 22, right.y + 22, { size: 14.5, weight: 650 });
  const items = FINDINGS.map((id) => ({ id: `bef-${id}`, name: FINDING[id], on: id === finding, color }));
  let by = right.y + 38;
  by += chips(v, right.x + 10, by, right.w - 20, items, 1, f.narrow ? 25 : 33) + 10;
  const verdict = FITS[finding][year];
  const stampH = f.narrow ? 32 : 40;
  const textRoom = right.y + right.h - by - stampH - 16;
  paragraph(v, loc(v, FINDING_TEXT[finding]), right.x + 14, by, right.w - 28, { size: 13, maxH: textRoom });
  const q: Rect = { x: right.x + 12, y: right.y + right.h - stampH - 10, w: right.w - 24, h: stampH };
  const tone = v.hide ? v.th.muted : verdict === 'ja' ? v.th.series[2]! : verdict === 'nein' ? v.th.series[1]! : v.th.series[3]!;
  roundRect(v.g, q.x, q.y, q.w, q.h, 10);
  v.g.fillStyle = withAlpha(tone, 0.16);
  v.g.fill();
  v.g.strokeStyle = tone;
  v.g.lineWidth = 2;
  v.g.stroke();
  const mark = verdict === 'ja' ? '✓' : verdict === 'nein' ? '✕' : '–';
  label(v, v.hide ? T(v, `Passt er zum Modell ${year}?`, `Does it fit the ${year} model?`) : `${mark}  ${T(v, `Modell ${year}`, `${year} model`)}: ${loc(v, VERDICT[verdict])}`, q.x + q.w / 2, q.y + q.h / 2 + 0.5, { size: 14, weight: 700, align: 'center' });
}
