/**
 * h-Methode an f(x) = x² als Fläche: Das Quadrat x₀ × x₀ wächst um h. Der Zuwachs
 * besteht aus zwei Streifen und einer Ecke; als Streifen der Breite h
 * aneinandergelegt hat er die Länge 2x₀ + h – das ist der Differenzenquotient.
 */
import { withAlpha } from '../../../sim-core';
import { badge, cards, label, line, split, tag, type Grip, type Row, type View } from '../../../sim-core/math-view';

export const AREA_STEPS = 4;

export interface AreaState {
  x0: number;
  h: number;
  /** 1 Quadrat, 2 Zuwachs, 3 durch h teilen, 4 h → 0 */
  step: number;
  secret: boolean;
  setH: (h: number) => void;
}

export function drawArea(v: View, W: number, H: number, s: AreaState): Grip {
  const { g, th, say, fmt } = v;
  const { scene, side, wide } = split(W, H, 0.6, 0.62);
  const { x0, h, step, secret } = s;
  const strip = step >= 3;
  const padL = 44;
  const padT = 34;
  const stripRoom = strip ? 74 : 0;
  // Maßstab fest für h ≤ 1,5: Beim Ziehen bleibt das blaue Quadrat gleich groß
  const size = Math.min((scene.w - padL - 30) / (x0 + 1.5), (scene.h - padT - 40 - stripRoom) / (x0 + 1.5), strip ? (scene.w - padL - 24) / (2 * x0 + 1.5) : 1e9);
  const u = Math.max(1, size);
  const a = x0 * u;
  const d = h * u;
  const left = scene.x + padL + Math.max(0, (scene.w - padL - 30 - (strip ? 2 * x0 + 1.5 : x0 + 1.5) * u) / 2);
  const used = padT + (x0 + 1.5) * u + 40 + stripRoom;
  const bottom = scene.y + (scene.h - used) / 2 + padT + (x0 + 1.5) * u;
  const cBase = th.series[0]!;
  const cStrip = th.series[3]!;
  const cCorner = th.series[1]!;
  const block = (x: number, y: number, w: number, hh: number, color: string, text: string, size2 = 14) => {
    if (w <= 0 || hh <= 0) return;
    g.fillStyle = withAlpha(color, th.dark ? 0.34 : 0.24);
    g.fillRect(x, y, w, hh);
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.strokeRect(x, y, w, hh);
    if (!text) return;
    g.save();
    if (w < 30 && hh > 60) {
      g.translate(x + w / 2, y + hh / 2);
      g.rotate(-Math.PI / 2);
      if (w > 13) label(v, text, 0, 0, hh - 6, { size: Math.min(size2, w - 2), weight: 700, align: 'center' });
    } else if (hh > 13 && w > 22) label(v, text, x + w / 2, y + hh / 2, w - 6, { size: Math.min(size2, hh - 2), weight: 700, align: 'center' });
    g.restore();
  };
  block(left, bottom - a, a, a, cBase, 'x₀²', 20);
  if (step >= 2) {
    block(left + a, bottom - a, d, a, cStrip, 'x₀ · h');
    block(left, bottom - a - d, a, d, cStrip, 'x₀ · h');
    block(left + a, bottom - a - d, d, d, cCorner, 'h²');
  } else {
    // nur der Umriss des größeren Quadrats
    g.save();
    g.strokeStyle = th.muted;
    g.setLineDash([6, 5]);
    g.lineWidth = 1.8;
    g.strokeRect(left, bottom - a - d, a + d, a + d);
    g.restore();
  }
  // Maße
  const dim = (x1: number, y1: number, x2: number, y2: number, text: string, color: string) => {
    line(v, x1, y1, x2, y2, color, 2);
    const vert = Math.abs(x1 - x2) < 1;
    const t = 4;
    if (vert) {
      line(v, x1 - t, y1, x1 + t, y1, color, 2);
      line(v, x1 - t, y2, x1 + t, y2, color, 2);
      tag(v, text, x1 - 7, (y1 + y2) / 2, scene, { color, align: 'right' });
    } else {
      line(v, x1, y1 - t, x1, y1 + t, color, 2);
      line(v, x2, y1 - t, x2, y1 + t, color, 2);
      tag(v, text, (x1 + x2) / 2, y1 + 13, scene, { color });
    }
  };
  dim(left, bottom + 10, left + a, bottom + 10, 'x₀', cBase);
  dim(left + a, bottom + 10, left + a + d, bottom + 10, 'h', cStrip);
  dim(left - 10, bottom, left - 10, bottom - a, 'x₀', cBase);
  if (d > 14) dim(left - 10, bottom - a, left - 10, bottom - a - d, 'h', cStrip);
  if (strip) {
    const y = bottom + 46;
    const sh = Math.min(28, Math.max(3, d));
    block(left, y, a, sh, cStrip, 'x₀', 13);
    block(left + a, y, a, sh, cStrip, 'x₀', 13);
    block(left + 2 * a, y, d, sh, cCorner, '', 13);
    const len = 2 * x0 + h;
    tag(v, `${say('Länge', 'length')} 2x₀ + h${secret ? '' : ` ${fmt.rel(len, 3)} ${fmt.num(len, 3)}`}`, left + a + d / 2, y + sh + 15, scene, { size: 14, weight: 750 });
  }
  badge(v, say(`Schritt ${step} von ${AREA_STEPS}`, `Step ${step} of ${AREA_STEPS}`), scene.x + 10, scene.y + 16, cBase, { lo: scene.x + 6, hi: scene.x + scene.w });

  const q = (x: number, n = 3) => (secret ? '?' : fmt.num(x, n));
  const y0 = x0 * x0;
  const y1 = (x0 + h) ** 2;
  const rows: Row[] = [];
  let title = '';
  let accent = cBase;
  if (step === 1) {
    title = say('f(x) = x² ist eine Quadratfläche', 'f(x) = x² is the area of a square');
    rows.push(
      { text: `f(x₀) = x₀² = ${fmt.num(x0, 2)}² = ${q(y0)}`, big: true },
      { text: say(`Das gestrichelte Quadrat hat die Seite x₀ + h = ${fmt.num(x0 + h, 3)}.`, `The dashed square has side x₀ + h = ${fmt.num(x0 + h, 3)}.`) },
      { text: say('Wie viel Fläche kommt dazu?', 'How much area is added?'), muted: true },
    );
  } else if (step === 2) {
    accent = cStrip;
    title = say('Der Zuwachs Δy', 'The increase Δy');
    rows.push(
      { text: `f(x₀ + h) − f(x₀) = (x₀ + h)² − x₀²` },
      { text: `= 2 · x₀ · h + h²`, big: true },
      { text: `= 2 · ${fmt.num(x0, 2)} · ${fmt.num(h, 3)} + ${fmt.num(h, 3)}² = ${q(y1 - y0, 6)}` },
      { text: say('Zwei Streifen und eine kleine Ecke. Das blaue Quadrat fällt weg.', 'Two strips and a small corner. The blue square cancels.'), muted: true },
    );
  } else if (step === 3) {
    accent = cStrip;
    title = say('Durch h teilen', 'Divide by h');
    rows.push(
      { text: `m = (2 · x₀ · h + h²) : h` },
      { text: `= 2x₀ + h`, big: true },
      { text: `= 2 · ${fmt.num(x0, 2)} + ${fmt.num(h, 3)} = ${q(2 * x0 + h)}` },
      { text: say('Alle Teile sind h breit: Aneinandergelegt ist der Streifen 2x₀ + h lang.', 'Every part is h wide: laid end to end the strip is 2x₀ + h long.'), muted: true },
      { text: say('Kürzen geht, weil h nicht 0 ist.', 'Cancelling is allowed because h is not 0.'), muted: true, optional: true },
    );
  } else {
    accent = th.series[2]!;
    title = say('h gegen 0', 'h tends to 0');
    rows.push(
      { text: `m = 2x₀ + h = ${q(2 * x0 + h)}` },
      { text: secret ? 'f′(x₀) = ?' : `f′(x₀) = 2x₀ = ${fmt.num(2 * x0, 2)}`, big: true, color: accent },
      { text: say('Mit h schrumpft auch die rote Ecke. Übrig bleiben die beiden Längen x₀.', 'As h shrinks, so does the red corner. The two lengths x₀ remain.'), muted: true },
    );
  }
  if (!wide && rows.length > 3) rows.splice(3, 1, { ...rows[3]!, optional: true });
  cards(v, side, [{ title, accent, rows }]);
  // Griff an der rechten oberen Ecke
  const grip: Grip = { x: left + a + d, y: bottom - a - d, drag: (px) => s.setH((px - left - a) / u) };
  return grip;
}
