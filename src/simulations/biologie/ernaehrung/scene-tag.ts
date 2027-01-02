/** Ansicht „Ein Tag“: 24 Stunden mit Grundumsatz und Leistungsumsatz einer Modellperson. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chipRow, fit, frame, label, loc, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { activities, ACTIVITIES, day, DOING, PERSON, PERSONS, round, slotAt, toKj, turnover, type Person } from './model';

export function drawDay(v: PanelView, r: Rect, person: Person, list: string, hour: number, set: (h: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.57, 0.47);
  const who = PERSON[person];
  const acts = activities(list);
  const slots = day(acts);
  const base = v.th.series[0]!;
  const extra = v.th.series[1]!;
  const per = (who.basal[0] + who.basal[1]) / 2 / 24;
  const yTicks = [0, 100, 200, 300, 400, 500];
  const a = chart(v, p, { title: T(v, `Ein Tag von ${who.name}`, `A day of ${who.name}`), accent: base, x1: 24, y1: 500, xTicks: [0, 6, 12, 18, 24], yTicks, xLabel: '', yLabel: T(v, 'kcal je Stunde (Modell)', 'kcal per hour (model)'), extraBottom: f.narrow ? 24 : 44 });
  label(v, T(v, 'Uhr', 'h'), a.left - 8, a.bottom + 13, { size: 12, align: 'right', color: v.th.muted });
  for (const s of slots) {
    const rate = per * DOING[s.doing].factor;
    const x = a.X(s.from);
    const w = a.X(s.to) - x;
    const basal = Math.min(rate, per);
    g.fillStyle = withAlpha(base, 0.75);
    g.fillRect(x, a.Y(basal), w - 0.7, a.bottom - a.Y(basal));
    if (rate > per) {
      g.fillStyle = extra;
      g.fillRect(x, a.Y(rate), w - 0.7, a.Y(per) - a.Y(rate));
    }
  }
  // Zeiger
  const h = Math.min(23.99, hour);
  const now = slotAt(slots, h);
  const hx = a.X(hour);
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(hx, a.top - 2);
  g.lineTo(hx, a.bottom);
  g.stroke();
  g.beginPath();
  g.arc(hx, a.top - 2, 7, 0, Math.PI * 2);
  g.fillStyle = v.th.text;
  g.fill();
  v.grab('h', { x: a.left - 8, y: a.top - 14, w: a.right - a.left + 16, h: a.bottom - a.top + 30 }, (x) => set(Math.round(Math.max(0, Math.min(24, a.invX(x))) * 2) / 2));
  const factor = DOING[now.doing].factor;
  const lo = round((who.basal[0] / 24) * factor, 5);
  const hi = round((who.basal[1] / 24) * factor, 5);
  const clock = (x: number) => `${Math.floor(x)}:${x % 1 ? '30' : '00'}`;
  const line = `${clock(hour)} ${T(v, 'Uhr', '')}: ${loc(v, DOING[now.doing].name)}`.replace(' :', ':');
  const rate = v.hide ? T(v, 'Wie viel Energie je Stunde?', 'How much energy per hour?') : T(v, `etwa ${lo} bis ${hi} kcal je Stunde`, `about ${lo} to ${hi} kcal per hour`);
  const ly = a.bottom + 36;
  label(v, line, p.x + 14, ly, { size: fit(v, line, 13.5, p.w - 28, 700), weight: 700 });
  label(v, rate, p.x + 14, ly + 19, { size: fit(v, rate, 13.5, p.w - 28) });
  const key = [
    { t: T(v, 'Grundumsatz', 'basal rate'), c: withAlpha(base, 0.75) },
    { t: T(v, 'Leistungsumsatz', 'activity'), c: extra },
  ];
  // am Handy erklären die farbigen Streifen darunter die Farben
  (f.narrow ? [] : key).forEach((k, i) => {
    const x = p.x + 14 + i * Math.min(150, (p.w - 28) / 2);
    g.fillStyle = k.c;
    roundRect(g, x, ly + 33, 10, 10, 3);
    g.fill();
    label(v, k.t, x + 15, ly + 38, { size: fit(v, k.t, 12.5, Math.min(150, (p.w - 28) / 2) - 18) });
  });

  card(v, q);
  let y = cardTitle(v, q, T(v, 'Modellperson und Bewegung', 'Model person and activity'), undefined, T(v, 'Wer und was?', 'Who and what?'));
  y += chipRow(v, q.x + 10, y, q.w - 20, PERSONS.map((x) => ({ id: `wer-${x}`, name: { de: f.narrow ? `${PERSON[x].name}, 14` : PERSON[x].name, en: f.narrow ? `${PERSON[x].name}, 14` : PERSON[x].name }, on: x === person, color: base })), 2) + 6;
  if (!f.narrow) {
    label(v, loc(v, who.about), q.x + 14, y + 7, { size: 12.5, color: v.th.muted });
    y += 20;
  }
  y += chipRow(v, q.x + 10, y, q.w - 20, ACTIVITIES.map((x) => ({ id: `tun-${x}`, name: DOING[x].name, on: acts.includes(x), color: extra })), 3) + 10;
  const end = q.y + q.h - 8;
  if (v.hide) {
    veil(v, { x: q.x + 12, y, w: q.w - 24, h: end - y }, T(v, 'Welcher Anteil ist der größte?', 'Which share is the largest?'));
    return;
  }
  const t = turnover(person, acts);
  const span = (x: readonly [number, number], unit: string) => `${v.fmt.num(x[0])} ${T(v, 'bis', 'to')} ${v.fmt.num(x[1])} ${unit}`;
  const act: [number, number] = [t.total[0] - t.basal[0], t.total[1] - t.basal[1]];
  const rows: readonly [string, readonly [number, number], string][] = [
    [T(v, 'Grundumsatz', 'Basal metabolic rate'), t.basal, base],
    [T(v, 'Leistungsumsatz', 'Activity energy'), act, extra],
    [T(v, 'zusammen am Tag', 'together per day'), t.total, v.th.text],
  ];
  const tight = end - y < 190;
  const rh = tight ? 35 : 42;
  rows.forEach(([name, kcal, color], i) => {
    const yy = y + i * rh;
    g.fillStyle = color;
    roundRect(g, q.x + 14, yy + 2, 4, rh - 8, 2);
    g.fill();
    label(v, name, q.x + 26, yy + 9, { size: 13, weight: 650 });
    const s = `${span(kcal, 'kcal')} · ${span([toKj(kcal[0]), toKj(kcal[1])], 'kJ')}`;
    label(v, s, q.x + 26, yy + 25, { size: fit(v, s, 13, q.w - 40) });
  });
  y += rows.length * rh + 2;
  const share = t.basal[0] / t.total[0];
  roundRect(g, q.x + 14, y, q.w - 28, 12, 6);
  g.fillStyle = extra;
  g.fill();
  roundRect(g, q.x + 14, y, (q.w - 28) * share, 12, 6);
  g.fillStyle = base;
  g.fill();
  y += 20;
  const note = f.narrow
    ? T(v, `Grundumsatz ${Math.round(share * 100)} %. Richtwert: ${span(who.ref, 'kcal')}.`, `Basal rate ${Math.round(share * 100)} %. Guide value: ${span(who.ref, 'kcal')}.`)
    : T(
        v,
        `Grundumsatz: etwa ${Math.round(share * 100)} %. Richtwert in diesem Alter: ${span(who.ref, 'kcal')} am Tag, je nach Bewegung.`,
        `Basal rate: about ${Math.round(share * 100)} %. Guide value at this age: ${span(who.ref, 'kcal')} per day, depending on activity.`,
      );
  if (end - y > 13) paragraph(v, note, q.x + 14, y, q.w - 28, { size: 12.5, maxH: end - y, color: v.th.muted });
}

