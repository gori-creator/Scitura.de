/** Ansicht „Alltag“: eigene Jahresbilanz aus natürlicher Strahlung, Reisen und Medizin. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, banner, box, chips, columns, line, mainColor, nice, okColor, say, table, text, title, warnColor, type Message, type View } from './common';
import { balance, LIMITS, RADON_REFERENCE, type BalanceRow, type Personal } from './model';
import { photoGrid, type ImageKey } from './tiles';

export interface DailyState extends Personal {
  /** Zwei gleich große Dosen natürlicher und künstlicher Herkunft nebeneinander. */
  compare: boolean;
  hidden: boolean;
}

export const ROW_NAMES: Record<BalanceRow['id'], [string, string]> = {
  radon: ['Radon in der Wohnung', 'Radon at home'],
  cosmic: ['Höhenstrahlung', 'Cosmic radiation'],
  ground: ['Boden und Gestein', 'Ground and rock'],
  food: ['Essen und Trinken', 'Food and drink'],
  flight: ['Flüge Frankfurt – New York', 'Flights Frankfurt – New York'],
  dental: ['Zahnröntgen', 'Dental X-rays'],
  chest: ['Röntgen Brustkorb', 'Chest X-rays'],
  ct: ['Computertomografie', 'CT scan'],
};

export function dailyMessage(v: Pick<View, 'lang' | 'fmt'>, s: DailyState): Message {
  if (s.compare)
    return {
      tone: 'ok',
      text: say(
        v,
        '1 mSv ist 1 mSv: Die effektive Dosis berücksichtigt die Strahlungsart schon. Ob die Quelle natürlich oder künstlich ist, ändert die Wirkung nicht.',
        '1 mSv is 1 mSv: the effective dose already accounts for the type of radiation. Whether the source is natural or artificial does not change the effect.',
      ),
    };
  if (s.hidden) return { tone: 'info', text: say(v, 'Zähle die Beiträge selbst zusammen.', 'Add up the contributions yourself.') };
  const b = balance(s);
  const high = s.radon > RADON_REFERENCE;
  if (high)
    return { tone: 'no', text: say(v, `${s.radon} Bq/m³ liegen über dem Referenzwert von ${RADON_REFERENCE} Bq/m³. Lüften und eine Messung sind dann sinnvoll.`, `${s.radon} Bq/m³ is above the reference level of ${RADON_REFERENCE} Bq/m³. Ventilating and having it measured make sense.`) };
  return {
    tone: 'info',
    text: say(
      v,
      `Zusammen ${nice(v, b.total)} mSv in diesem Jahr, davon ${nice(v, b.natural)} mSv natürlich. Der Grenzwert von ${LIMITS.public} mSv gilt nur für Zusätzliches aus Anlagen, nicht für Natur und Medizin.`,
      `${nice(v, b.total)} mSv this year, ${nice(v, b.natural)} mSv of it natural. The limit of ${LIMITS.public} mSv applies only to additional exposure from facilities, not to nature or medicine.`,
    ),
  };
}

/** Gestapelte Balken: natürlich, Reisen, Medizin, mit Vergleichswerten. */
function bars(v: View, rr: Rect, s: DailyState): void {
  const b = balance(s);
  const groups: { name: string; value: number; color: string }[] = s.compare
    ? [
        { name: say(v, 'Radon (natürlich)', 'radon (natural)'), value: 1, color: okColor(v) },
        { name: say(v, 'Röntgen (künstlich)', 'X-ray (artificial)'), value: 1, color: altColor(v) },
      ]
    : [
        { name: say(v, 'natürlich', 'natural'), value: b.natural, color: okColor(v) },
        { name: say(v, 'Flüge', 'flights'), value: b.travel, color: warnColor(v) },
        { name: say(v, 'Medizin', 'medicine'), value: b.medical, color: altColor(v) },
        { name: say(v, 'Summe', 'total'), value: b.total, color: mainColor(v) },
      ];
  const max = Math.max(s.compare ? 2 : 3, ...groups.map((g) => g.value)) * 1.1;
  const rowH = (rr.h - 8) / groups.length;
  const nameW = s.compare ? Math.min(160, rr.w * 0.48) : Math.min(150, rr.w * 0.34);
  groups.forEach((gr, i) => {
    const y = rr.y + 4 + i * rowH;
    line(v, gr.name, rr.x + 8, y + rowH / 2 + 4, nameW - 10, { size: 13, weight: 600 });
    const bx = rr.x + nameW;
    const bw = rr.w - nameW - 82;
    const h = Math.min(26, rowH - 8);
    box(v, { x: bx, y: y + (rowH - h) / 2, w: bw, h });
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(gr.color, 0.8);
    g.fillRect(bx, y + (rowH - h) / 2, s.hidden ? 0 : (bw * gr.value) / max, h);
    g.restore();
    text(v, s.hidden ? '? mSv' : `${nice(v, gr.value)} mSv`, rr.x + rr.w - 8, y + rowH / 2 + 4, { align: 'right', weight: 700 });
  });
}

export function drawDaily(v: View, r: Rect, s: DailyState): void {
  title(v, say(v, 'Strahlung im Alltag', 'Radiation in daily life'), r.w);
  const w = r.w - 16;
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, w, [{ id: 'vg-' + (s.compare ? '0' : '1'), label: say(v, 'Gleiche Dosis: natürlich gegen künstlich', 'Same dose: natural vs artificial'), active: s.compare }], 1) + 8;
  const col = columns(v, r, y, 0.52);
  const bottom = r.y + r.h - 6;
  const barH = s.compare ? 100 : col.wide ? 190 : 132;
  box(v, { x: col.left.x, y, w: col.left.w, h: barH });
  bars(v, { x: col.left.x, y, w: col.left.w, h: barH }, s);
  const b = balance(s);
  const yl = y + barH + 8;
  const tx = col.wide ? col.right.x : col.left.x;
  const tw = col.wide ? col.right.w : col.left.w;
  let yr = col.wide ? y : yl;
  if (!s.compare) {
    const rows = b.rows.map((row) => [say(v, ...ROW_NAMES[row.id]), s.hidden ? '?' : `${v.fmt.fixed(row.dose, 2)} mSv`]);
    rows.push([say(v, 'Summe', 'Total'), s.hidden ? '?' : `${v.fmt.fixed(b.total, 2)} mSv`]);
    yr += table(v, tx, yr, tw, [say(v, 'Beitrag', 'Contribution'), say(v, 'Dosis', 'Dose')], rows, { widths: [1.7, 1], mark: rows.length - 1, rowH: col.wide ? 23 : 18 }) + 8;
  }
  yr += banner(v, tx, yr, tw, dailyMessage(v, s)) + 8;
  const pick = (key: ImageKey, de: string, en: string) => ({ key, caption: say(v, de, en) });
  const list = s.compare
    ? [pick('radonmesser', 'Radon messen', 'measuring radon'), pick('roentgen', 'Röntgengerät', 'X-ray machine'), pick('banane', 'Kalium-40 im Essen', 'potassium-40 in food')]
    : [pick('fenster', 'Lüften senkt Radon', 'airing lowers radon'), pick('flugzeug', 'mehr Höhenstrahlung', 'more cosmic rays'), pick(s.ct === 'none' ? 'zahn' : 'ct', s.ct === 'none' ? 'Zahnröntgen' : 'CT-Gerät', s.ct === 'none' ? 'dental X-ray' : 'CT scanner')];
  const all = s.compare
    ? [...list, pick('haus', 'Radon im Haus', 'radon indoors'), pick('milch', 'Kalium-40', 'potassium-40'), pick('erde', 'Höhenstrahlung', 'cosmic rays'), pick('dosimeter', 'gleiche Dosis, gleiche Wirkung', 'same dose, same effect'), pick('zahn', 'künstlich', 'artificial'), pick('granit', 'natürlich', 'natural')]
    : [
        ...list,
        pick('granit', 'Gestein strahlt', 'rock radiates'),
        pick('kartoffel', 'Essen enthält Spuren', 'food contains traces'),
        pick('berg', 'in der Höhe mehr', 'more at altitude'),
        pick('boden', 'Boden', 'ground'),
        pick('brot', 'Lebensmittel', 'foods'),
        pick('sonne', 'Weltraum', 'space'),
      ];
  if (col.wide) {
    photoGrid(v, col.left.x, yl, col.left.w, bottom, all.slice(0, 6), 200);
    if (bottom - yr > 90) photoGrid(v, tx, yr, tw, bottom, all.slice(6), 170);
  } else photoGrid(v, tx, yr, tw, bottom, all, 120);
}
