/** Ansicht „Ein Tag Erdgeschichte“: erst schätzen, dann auflösen (24-Stunden-Uhr oder Meterstab). */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, cover, fit, frame, label, loc, paragraph, split, type PanelView } from '../../../sim-core/bio';
import { TAU, badge, ball, paper, rnd, tag } from './draw';
import { AGE, beforeMidnight, clockText, daySeconds, EVENTS, parseGuesses, position, stickCm, type EventId } from './model';
import { AGE_TEXT, EVENT, EVENT_CAPTION, EVENT_PIC, EVENT_TEXT } from './names';

export type Scale = 'tag' | 'stab';

export const realText = (v: PanelView, e: EventId, scale: Scale): string => {
  if (scale === 'stab') {
    const cm = stickCm(AGE[e]);
    const rest = 100 - cm;
    return rest < 1 ? T(v, `${v.fmt.num(rest * 10, 2)} mm vor dem Ende`, `${v.fmt.num(rest * 10, 2)} mm before the end`) : T(v, `bei ${v.fmt.num(cm, 1)} cm`, `at ${v.fmt.num(cm, 1)} cm`);
  }
  const before = beforeMidnight(AGE[e]);
  return before < 90 ? T(v, `${v.fmt.num(before, 0)} s vor Mitternacht`, `${v.fmt.num(before, 0)} s before midnight`) : T(v, `${clockText(daySeconds(AGE[e]))} Uhr`, clockText(daySeconds(AGE[e])));
};
export const guessText = (v: PanelView, share: number, scale: Scale): string => (scale === 'stab' ? `${v.fmt.num(share * 100, 0)} cm` : T(v, `${clockText(share * 86400)} Uhr`, clockText(share * 86400)));

const eventColor = (v: PanelView, i: number): string => v.th.series[i]!;

function marker(v: PanelView, i: number, x: number, y: number, real: boolean, active: boolean): void {
  const g = v.g;
  const c = eventColor(v, i);
  const r = active ? 12 : 10;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = real ? c : paper(v);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = active ? 3 : 2;
  g.setLineDash(real ? [] : [3, 2.5]);
  g.stroke();
  g.setLineDash([]);
  label(v, String(i + 1), x, y + 0.5, { size: 12, weight: 750, align: 'center', color: real ? paper(v) : v.th.text });
}

function clock(v: PanelView, m: Rect, sel: EventId, guesses: Partial<Record<EventId, number>>, auf: boolean, set: (share: number) => void): void {
  const g = v.g;
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  const R = Math.max(50, Math.min(m.w, m.h) / 2 - 30);
  const ang = (share: number) => share * TAU - Math.PI / 2;
  const pt = (share: number, rad: number): [number, number] => [cx + Math.cos(ang(share)) * rad, cy + Math.sin(ang(share)) * rad];
  // Zifferblatt: Nacht dunkel, Tag hell
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 4;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = mixColor(v.th.series[0]!, paper(v), v.th.dark ? 0.75 : 0.88);
  g.fill();
  g.restore();
  g.strokeStyle = mixColor(v.th.series[0]!, paper(v), 0.3);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.stroke();
  for (let h = 0; h < 24; h++) {
    const major = h % 3 === 0;
    const a = pt(h / 24, R - (major ? 11 : 6));
    const b = pt(h / 24, R - 2);
    g.strokeStyle = v.th.muted;
    g.lineWidth = major ? 2.4 : 1;
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
    if (major) label(v, String(h), ...pt(h / 24, R - 23), { size: 12.5, weight: 650, align: 'center' });
  }
  ball(v, cx, cy, 5, v.th.muted);
  tag(v, T(v, '0 Uhr: Erde entsteht', '00:00 Earth forms'), cx + 96, cy - R - 16, m);
  EVENTS.forEach((e, i) => {
    const guess = guesses[e];
    if (guess !== undefined) {
      g.strokeStyle = withAlpha(eventColor(v, i), e === sel ? 0.9 : 0.35);
      g.lineWidth = 2;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(...pt(guess, R * 0.34));
      g.lineTo(...pt(guess, R * 0.52));
      g.stroke();
      g.setLineDash([]);
      marker(v, i, ...pt(guess, R * 0.57), false, e === sel);
    }
  });
  if (auf)
    EVENTS.forEach((e, i) => {
      const p = position(AGE[e]);
      g.strokeStyle = eventColor(v, i);
      g.lineWidth = e === sel ? 4 : 2.5;
      g.beginPath();
      g.moveTo(...pt(p, R));
      g.lineTo(...pt(p, R + 9));
      g.stroke();
      marker(v, i, ...pt(p, R + 18), true, e === sel);
    });
  v.grab('uhr', { x: cx - R - 20, y: cy - R - 20, w: 2 * R + 40, h: 2 * R + 40 }, (x, y) => {
    const s = (Math.atan2(y - cy, x - cx) + Math.PI / 2) / TAU;
    set((s + 1) % 1);
  });
}

function stick(v: PanelView, m: Rect, sel: EventId, guesses: Partial<Record<EventId, number>>, auf: boolean, set: (share: number) => void): void {
  const g = v.g;
  const vertical = m.w < 460;
  const x0 = vertical ? m.x + m.w * 0.5 - 20 : m.x + 26;
  const y0 = vertical ? m.y + 30 : m.y + m.h * 0.5 - 20;
  const len = vertical ? m.h - 62 : m.w - 52;
  const th = 40;
  const at = (s: number): [number, number] => (vertical ? [x0, y0 + s * len] : [x0 + s * len, y0]);
  const wood = g.createLinearGradient(x0, y0, vertical ? x0 + th : x0, vertical ? y0 : y0 + th);
  wood.addColorStop(0, v.th.dark ? '#b08d52' : '#f6dc9d');
  wood.addColorStop(1, v.th.dark ? '#7d6030' : '#d9ac5a');
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 3;
  roundRect(g, x0, y0, vertical ? th : len, vertical ? len : th, 4);
  g.fillStyle = wood;
  g.fill();
  g.restore();
  const ink = v.th.dark ? '#1a130a' : '#4a3413';
  for (let cm = 0; cm <= 100; cm += 2) {
    const major = cm % 10 === 0;
    const [x, y] = at(cm / 100);
    g.strokeStyle = ink;
    g.lineWidth = major ? 1.6 : 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(vertical ? x + (major ? 12 : 7) : x, vertical ? y : y + (major ? 12 : 7));
    g.stroke();
    if (cm % (vertical ? 10 : len < 480 ? 20 : 10) === 0) label(v, String(cm), vertical ? x + th - 12 : x, vertical ? y : y + th - 13, { size: 11.5, weight: 700, align: 'center', color: ink });
  }
  const end = (de: string, en: string, s: number): void => {
    const [x, y] = at(s);
    if (vertical) tag(v, T(v, de, en), x + th / 2, y + (s ? 18 : -18), m);
    else tag(v, T(v, de, en), x, y + th + 18, m);
  };
  end('Erde entsteht', 'Earth forms', 0);
  end('heute (1 m)', 'today (1 m)', 1);
  EVENTS.forEach((e, i) => {
    const guess = guesses[e];
    if (guess !== undefined) {
      const [x, y] = at(guess);
      const off = e === sel ? 40 : 22;
      const q: [number, number] = vertical ? [x - off, y] : [x, y - off];
      g.strokeStyle = eventColor(v, i);
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(...q);
      g.lineTo(x, y);
      g.stroke();
      g.setLineDash([]);
      marker(v, i, ...q, false, e === sel);
    }
  });
  if (auf)
    EVENTS.forEach((e, i) => {
      const [x, y] = at(position(AGE[e]));
      const off = (e === sel ? 46 : 26) + (e === 'mensch' ? 24 : 0);
      const q: [number, number] = vertical ? [x + th + off, y] : [x, y + th + off + 24];
      g.strokeStyle = eventColor(v, i);
      g.lineWidth = e === sel ? 3.5 : 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(vertical ? x + th : x, vertical ? y : y + th);
      g.lineTo(...q);
      g.stroke();
      marker(v, i, ...q, true, e === sel);
    });
  v.grab('stab', vertical ? { x: x0 - 60, y: y0 - 10, w: th + 120, h: len + 20 } : { x: x0 - 10, y: y0 - 60, w: len + 20, h: th + 120 }, (x, y) => set(Math.max(0, Math.min(1, vertical ? (y - y0) / len : (x - x0) / len))));
}

export function drawTime(v: PanelView, r: Rect, sel: EventId, scale: Scale, guess: string, auf: boolean, set: (share: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.55, 0.52);
  const guesses = parseGuesses(guess);
  const solved = auf && !v.hide;
  const idx = EVENTS.indexOf(sel);
  card(v, p, v.th.series[0]);
  const y0 = cardTitle(v, p, scale === 'tag' ? T(v, 'Die Erdgeschichte als ein Tag', 'Earth’s history as one day') : T(v, 'Die Erdgeschichte als Meterstab', 'Earth’s history as a metre stick'), v.th.series[0], scale === 'tag' ? T(v, 'Ein Tag Erdgeschichte', 'Earth in one day') : T(v, 'Meterstab', 'Metre stick'));
  const m: Rect = { x: p.x + 8, y: y0, w: p.w - 16, h: p.y + p.h - y0 - 44 };
  (scale === 'tag' ? clock : stick)(v, m, sel, guesses, solved, set);
  const hint = solved ? T(v, 'gefüllt: Fund · gestrichelt: dein Tipp', 'filled: evidence · dashed: your guess') : T(v, 'Schätze: Tippe oder ziehe im Bild', 'Guess: tap or drag in the picture');
  const unit = scale === 'tag' ? T(v, '24 Stunden = 4,5 Milliarden Jahre', '24 hours = 4.5 billion years') : T(v, '1 Meter = 4,5 Milliarden Jahre', '1 metre = 4.5 billion years');
  label(v, unit, p.x + p.w / 2, p.y + p.h - 31, { size: fit(v, unit, 13, p.w - 20, 700), weight: 700, align: 'center' });
  label(v, hint, p.x + p.w / 2, p.y + p.h - 13, { size: fit(v, hint, 12, p.w - 20), align: 'center', color: v.th.muted });

  card(v, q);
  const x = q.x + 12;
  const w = q.w - 24;
  let top = q.y + 10;
  (['tag', 'stab'] as const).forEach((s, i) => {
    const z: Rect = { x: x + i * ((w - 6) / 2 + 6), y: top, w: (w - 6) / 2, h: 28 };
    const text = s === 'tag' ? T(v, '24-Stunden-Tag', '24-hour day') : T(v, 'Meterstab', 'metre stick');
    chip(v, z, text, s === scale, v.th.series[0]!, 13);
    v.hit(`mass-${s}`, z, text);
  });
  top += 36;
  const ew = (w - 4 * 6) / 5;
  EVENTS.forEach((e, i) => {
    const z: Rect = { x: x + i * (ew + 6), y: top, w: ew, h: 30 };
    chip(v, z, String(i + 1), e === sel, eventColor(v, i), 14);
    v.hit(`e-${e}`, z, `${i + 1}. ${loc(v, EVENT[e])}`);
  });
  top += 38;
  const title = `${idx + 1}. ${loc(v, EVENT[sel])}`;
  label(v, title, x, top + 8, { size: fit(v, title, 15, w, 700), weight: 700 });
  top += 20;
  label(v, loc(v, AGE_TEXT[sel]), x, top + 8, { size: fit(v, loc(v, AGE_TEXT[sel]), 13.5, w), color: v.th.muted });
  top += 21;

  // Tipp und Ergebnis
  const own = guesses[sel];
  const ownText = `${T(v, 'Dein Tipp', 'Your guess')}: ${own === undefined ? '–' : guessText(v, own, scale)}`;
  label(v, ownText, x, top + 8, { size: 13.5, weight: 600 });
  top += 19;
  const realLine = `${T(v, 'Fund', 'Evidence')}: ${solved ? realText(v, sel, scale) : '?'}`;
  label(v, realLine, x, top + 8, { size: fit(v, realLine, 14.5, w, 750), weight: 750, color: eventColor(v, idx) });
  top += 24;
  const bw = (w - 6) / 2;
  (
    [
      ['frueher', T(v, '◀ früher', '◀ earlier')],
      ['spaeter', T(v, 'später ▶', 'later ▶')],
    ] as const
  ).forEach(([id, text], i) => {
    const z: Rect = { x: x + i * (bw + 6), y: top, w: bw, h: 28 };
    chip(v, z, text, false, v.th.series[0]!, 13);
    v.hit(id, z, text);
  });
  top += 35;

  // Foto zum Ereignis
  const bottom = q.y + q.h - 10;
  const textH = f.narrow ? 36 : 56;
  const picH = bottom - top - textH - 18;
  if (picH > 34) {
    const pr: Rect = { x, y: top, w, h: picH };
    if (!cover(v, EVENT_PIC[sel], pr, 10)) {
      roundRect(g, pr.x, pr.y, pr.w, pr.h, 10);
      g.fillStyle = mixColor(eventColor(v, idx), paper(v), 0.85);
      g.fill();
      g.save();
      g.clip();
      for (let k = 0; k < 14; k++) ball(v, pr.x + rnd(k) * pr.w, pr.y + rnd(k + 5) * pr.h, 4 + 8 * rnd(k + 9), mixColor(eventColor(v, idx), paper(v), 0.4));
      g.restore();
    }
    label(v, loc(v, EVENT_CAPTION[sel]), x, pr.y + pr.h + 10, { size: 11.5, color: v.th.muted });
    if (solved) {
      const sure = sel !== 'mehr';
      const text = sure ? T(v, 'gut belegt', 'well supported') : T(v, 'unsicher', 'uncertain');
      const bw2 = badge(v, null, text, 0, 0, false);
      roundRect(g, pr.x + 6, pr.y + 6, bw2, 20, 10);
      g.fillStyle = paper(v);
      g.fill();
      badge(v, sure ? 'supported' : 'open', text, pr.x + 6, pr.y + 6);
    }
  }
  const note = !solved ? T(v, 'Erst schätzen, dann „Auflösen“.', 'Guess first, then “Reveal”.') : loc(v, EVENT_TEXT[sel]);
  paragraph(v, note, x, bottom - textH, w, { size: 12.5, maxH: textH + 2 });
}
