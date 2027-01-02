/** Ansicht „Beweglich“: zwei verschmolzene Zellen und die Lipidschicht. */
import { mixColor, roundRect, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, frame, label, meter, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { cholesterol, lipid, liquid, sphere } from './draw';
import { mixing, mobility, PROTEINS_PER_CELL, proteinPlaces } from './model';

export interface FlussState {
  temp: number;
  ung: number;
  chol: boolean;
  minutes: number;
}

const PLACES = proteinPlaces();

export function drawFluss(v: PanelView, r: Rect, s: FlussState): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.52, 0.44);
  const m = mixing(s.minutes, s.temp, s.ung, s.chol);
  const mob = mobility(s.temp, s.ung, s.chol);
  const colors = [v.th.series[2]!, v.th.series[1]!] as const;

  liquid(v, left, false, () => {
    label(v, T(v, `${s.minutes} min nach dem Verschmelzen`, `${s.minutes} min after fusion`), left.x + left.w / 2, left.y + 20, { size: 14, weight: 650, align: 'center' });
    const R = Math.max(40, Math.min((left.w - 30) / 2, (left.h - 82) / 2));
    const cx = left.x + left.w / 2;
    const cy = left.y + 36 + R;
    const g = v.g;
    const gr = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    const cell = bioColors(v.th).cytoplasm;
    gr.addColorStop(0, mixColor(cell, '#ffffff', v.th.dark ? 0.12 : 0.7));
    gr.addColorStop(1, mixColor(cell, bioColors(v.th).membrane, 0.3));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = bioColors(v.th).membrane;
    g.stroke();
    const pr = Math.max(4, R * 0.062);
    if (v.hide) label(v, '?', cx, cy, { size: R * 0.9, weight: 750, align: 'center', color: v.th.series[4] });
    else
      PLACES.forEach((p, i) => {
        const j = v.still ? 0 : mob * 2.2;
        const x = p.x0 + (p.x1 - p.x0) * m;
        const y = p.y0 + (p.y1 - p.y0) * m;
        sphere(v, cx + x * R * 0.88 + Math.sin(v.time * 3 + i) * j, cy + y * R * 0.88 + Math.cos(v.time * 2.6 + i * 2) * j, pr, colors[p.side]);
      });
    const ly = cy + R + 20;
    const names = [T(v, `${PROTEINS_PER_CELL} Maus`, `${PROTEINS_PER_CELL} mouse`), T(v, `${PROTEINS_PER_CELL} Mensch`, `${PROTEINS_PER_CELL} human`)];
    names.forEach((n, i) => {
      const x = cx + (i ? 20 : -96);
      sphere(v, x, ly, 6, colors[i]!);
      label(v, n, x + 11, ly, { size: 12.5 });
    });
  });

  card(v, right, bioColors(v.th).membrane);
  let y = cardTitle(v, right, T(v, 'Blick in die Schicht', 'A look into the layer'), bioColors(v.th).membrane);
  // Ausschnitt über die ganze Breite: Je dichter gepackt, desto mehr Lipide passen hinein
  // Anteil geknickter Schwänze = ungesättigt
  const lh = f.narrow ? 140 : 190;
  const box: Rect = { x: right.x + 12, y, w: right.w - 24, h: lh };
  const g = v.g;
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.fillStyle = mixColor(v.th.series[0]!, v.th.dark ? '#0d1420' : '#ffffff', 0.88);
  g.fill();
  g.clip();
  const R = Math.min(10, box.w / 23);
  const len = box.h / 2 - R * 2.9;
  const loose = 0.5 + mob * 0.62;
  const gap = R * 2.05 + mob * R * 1.3 + (s.ung / 100) * R * 0.7;
  const N = Math.max(2, Math.floor((box.w - 2.4 * R) / gap) + 1);
  const step = (box.w - 2.4 * R) / (N - 1);
  const x0 = box.x + 1.2 * R;
  const kinked = (i: number) => Math.floor(((i + 1) * s.ung) / 100) > Math.floor((i * s.ung) / 100);
  const mid = box.y + box.h / 2;
  for (let i = 0; i < N; i++) {
    const wob = (v.still ? 0.7 : Math.sin(v.time * (1 + 5 * mob) + i * 1.9)) * 0.35 * mob * loose;
    lipid(v, x0 + i * step, mid - len - R * 1.6, Math.PI / 2, R, { len, kink: kinked(i), wob });
    lipid(v, x0 + i * step, mid + len + R * 1.6, -Math.PI / 2, R, { len, kink: kinked(i + 2), wob: -wob });
  }
  if (s.chol)
    for (let i = 1; i < N - 1; i += 3) {
      cholesterol(v, x0 + (i - 0.5) * step, mid - len - R * 1.2, 1, Math.min(6, len / 6.6));
      cholesterol(v, x0 + (i + 0.5) * step, mid + len + R * 1.2, -1, Math.min(6, len / 6.6));
    }
  g.restore();
  y += lh + 12;
  const x = right.x + 14;
  const w = right.w - 28;
  meter(v, x, y, w, T(v, 'Beweglichkeit (Modell)', 'Mobility (model)'), mob < 0.01 ? '< 1 %' : `${Math.round(mob * 100)} %`, v.hide ? null : mob, v.th.series[0]!);
  y += 36;
  meter(v, x, y, w, T(v, 'Durchmischung (Modell)', 'Mixing (model)'), m > 0 && m < 0.01 ? '< 1 %' : `${Math.round(m * 100)} %`, v.hide ? null : m, v.th.series[4]!);
  y += 38;
  const note = v.hide
    ? T(v, 'Vermute: Wie verändern Temperatur, Fettsäuren und Cholesterin die Beweglichkeit?', 'Guess: how do temperature, fatty acids and cholesterol change mobility?')
    : s.temp < 15
    ? T(v, 'Kalt: Die Schwänze liegen geordnet dicht beisammen. Das ist nicht „gefroren wie Eis“, aber zäh.', 'Cold: the tails lie close together in order. This is not "frozen like ice", but viscous.')
    : s.chol
      ? T(v, 'Cholesterin sitzt zwischen den Schwänzen: Bei Wärme bremst es, bei Kälte hält es Abstand.', 'Cholesterol sits between the tails: in warmth it slows them, in the cold it keeps them apart.')
      : s.ung >= 50
        ? T(v, 'Knicke in ungesättigten Schwänzen stören das dichte Packen. Die Schicht bleibt beweglicher.', 'Kinks in unsaturated tails disturb close packing. The layer stays more mobile.')
        : T(v, 'Gerade, gesättigte Schwänze packen dicht. Die Schicht ist zäher.', 'Straight, saturated tails pack tightly. The layer is more viscous.');
  const foot = T(v, 'Ein Lipid kommt in 1 s etwa 2 µm weit.', 'A lipid travels about 2 µm in 1 s.');
  const room = right.y + right.h - y - 8;
  if (room > 30) {
    const h = paragraph(v, note, x, y, w, { size: 13, maxH: room });
    if (room - h > 30) paragraph(v, foot, x, y + h + 8, w, { size: 12.5, color: v.th.muted, maxH: room - h - 8 });
  }
}
