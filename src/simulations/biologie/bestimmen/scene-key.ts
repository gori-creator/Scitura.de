/** Ansichten „Schlüssel benutzen“, „Schlüssel bauen“ und „Blätter untersuchen“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, measure, paragraph, plate, split, type PanelView } from '../../../sim-core/bio';
import { picture } from './leaves';
import { bestMean, build, effort, has, KEY, splits, THINGS, TRAITS, walk, type Branch, type SetId, type Thing } from './model';
import { LEAF_INFO, NAMES, QUESTIONS } from './names';

const yesNo = (v: PanelView, y: boolean): string => (y ? T(v, 'ja', 'yes') : T(v, 'nein', 'no'));

export function drawKey(v: PanelView, r: Rect, set: SetId, n: number, answers: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.44, 0.48);
  const acc = v.th.series[2]!;
  const warm = v.th.series[3]!;
  const thing = THINGS[set][n - 1]!;
  const w = walk(set, answers);
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, `Fund ${n}: Wer ist das?`, `Find ${n}: what is it?`), acc);
  const foot = f.narrow ? 108 : 150;
  picture(v, { x: a.x + 18, y: y0 + 4, w: a.w - 36, h: a.y + a.h - y0 - foot - 12 }, thing);
  const fy = a.y + a.h - foot;
  const bw = (a.w - 44) / 3;
  const back: Rect = { x: a.x + 14 + 2 * (bw + 8), y: a.y + a.h - 46, w: bw, h: 34 };
  if (w.next !== null) {
    paragraph(v, loc(v, QUESTIONS[set][KEY[set][w.next - 1]!.q]!.q), a.x + 14, fy, a.w - 28, { size: f.narrow ? 15 : 17, weight: 700, maxH: foot - 52 });
    for (const [i, y] of [true, false].entries()) {
      const q: Rect = { x: a.x + 14 + i * (bw + 8), y: back.y, w: bw, h: 34 };
      plate(v, q, yesNo(v, y), y ? acc : warm, 15, true);
      v.hit(y ? 'antwort-j' : 'antwort-n', q, yesNo(v, y));
    }
  } else {
    const wrong = w.path.find((p) => has(set, thing, KEY[set][p.n - 1]!.q) !== p.yes);
    const name = loc(v, NAMES[w.end!]);
    paragraph(v, T(v, `Ergebnis: ${name}`, `Result: ${name}`), a.x + 14, fy, a.w - 28, { size: 17, weight: 700, maxH: 26 });
    const text = v.hide
      ? T(v, 'Passt das zum Bild? Vergleiche jede Antwort noch einmal.', 'Does this match the picture? Check every answer again.')
      : wrong
        ? T(v, `Das passt nicht zum Bild. Geh zurück und prüfe Frage ${wrong.n}.`, `This does not match the picture. Go back and check question ${wrong.n}.`)
        : T(v, 'Stimmt! Alle Antworten passen zum Bild.', 'Correct! All answers match the picture.');
    paragraph(v, text, a.x + 14, fy + 26, a.w - 28, { size: 14, color: v.hide ? v.th.text : wrong ? warm : acc, weight: 650, maxH: foot - 76 });
  }
  if (w.path.length) {
    chip(v, back, T(v, 'zurück', 'back'), false, acc, 14);
    v.hit('zurueck-1', back, T(v, 'zurück', 'back'));
  }

  card(v, b, v.th.series[0]!);
  const y1 = cardTitle(v, b, T(v, 'Der Schlüssel', 'The key'), v.th.series[0]!);
  const row = (b.y + b.h - y1 - 8) / KEY[set].length;
  KEY[set].forEach((s, i) => {
    const y = y1 + i * row;
    const on = w.next === i + 1;
    const step = w.path.find((p) => p.n === i + 1);
    if (on || step) {
      roundRect(g, b.x + 8, y + 1, b.w - 16, row - 3, 9);
      g.fillStyle = withAlpha(v.th.series[0]!, on ? (v.th.dark ? 0.3 : 0.15) : v.th.dark ? 0.12 : 0.05);
      g.fill();
    }
    label(v, String(i + 1), b.x + 22, y + row / 2, { size: 15, weight: 750, align: 'center', color: v.th.series[0]! });
    const q = loc(v, QUESTIONS[set][s.q]!.q);
    const x = b.x + 38;
    label(v, q, x, y + row * 0.31, { size: fit(v, q, f.narrow ? 13 : 14.5, b.x + b.w - 12 - x, 600), weight: 600 });
    const to = (t: number | Thing) => (typeof t === 'number' ? String(t) : loc(v, NAMES[t]));
    const col = (b.w - 54) / 2;
    for (const [k, y2] of [true, false].entries()) {
      const t = `${yesNo(v, y2)} → ${to(y2 ? s.yes : s.no)}`;
      const sel = step?.yes === y2;
      label(v, t, x + k * col, y + row * 0.72, { size: fit(v, t, f.narrow ? 12.5 : 13.5, col - 6, sel ? 750 : 450), weight: sel ? 750 : 450, color: sel ? (y2 ? acc : warm) : v.th.muted });
    }
  });
}

export function drawBuild(v: PanelView, r: Rect, set: SetId, chosen: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.43);
  const acc = v.th.series[4]!;
  const { root, open, used } = build(set, chosen);
  card(v, a, acc);
  const e = effort(root);
  if (open) {
    const y0 = cardTitle(v, a, T(v, 'Welche Frage teilt diese Gruppe?', 'Which question splits this group?'), acc, T(v, 'Welche Frage teilt sie?', 'Which question splits them?'));
    const per = f.narrow ? 8 : 4;
    const s = Math.min((a.w - 28) / Math.min(per, 4), f.narrow ? 42 : 76, (a.w - 28) / per);
    open.things.forEach((t, i) => picture(v, { x: a.x + 14 + (i % per) * s + 2, y: y0 + Math.floor(i / per) * s + 2, w: s - 4, h: s - 4 }, t));
    const ty = y0 + Math.ceil((f.narrow ? 1 : open.things.length > 4 ? 2 : 1) * s) + 10;
    const list = TRAITS[set];
    const cw = (a.w - 36) / 2;
    const ch = Math.min(38, (a.y + a.h - 8 - ty) / Math.ceil(list.length / 2));
    list.forEach((t, i) => {
      const q: Rect = { x: a.x + 14 + (i % 2) * (cw + 8), y: ty + Math.floor(i / 2) * ch, w: cw, h: ch - 6 };
      const ok = splits(set, open.things, t.id);
      const name = loc(v, QUESTIONS[set][t.id]!.short);
      g.save();
      if (!ok) g.globalAlpha = 0.35;
      chip(v, q, `${name}?`, false, acc, 14);
      g.restore();
      if (ok) v.hit(`frage-${t.key}`, q, name);
    });
  } else {
    const y0 = cardTitle(v, a, T(v, 'Dein Schlüssel ist fertig', 'Your key is finished'), acc);
    const best = bestMean(set);
    let y = y0 + 4;
    y += paragraph(v, T(v, `Im Schnitt braucht man ${v.fmt.num(e.mean, 2)} Fragen bis zum Namen, höchstens ${e.max}.`, `On average it takes ${v.fmt.num(e.mean, 2)} questions to reach the name, at most ${e.max}.`), a.x + 14, y, a.w - 28, { size: 16, weight: 650, maxH: 80 }) + 10;
    paragraph(
      v,
      v.hide
        ? T(v, 'Geht es mit weniger Fragen? Welche Fragen sollten am Anfang stehen?', 'Can it be done with fewer questions? Which questions should come first?')
        : e.mean <= best + 1e-9
          ? T(v, 'Besser geht es mit diesen Merkmalen nicht. Fragen, die eine Gruppe etwa halbieren, sparen Schritte.', 'It cannot be better with these features. Questions that split a group roughly in half save steps.')
          : T(v, `Möglich sind im Schnitt ${v.fmt.num(best, 2)} Fragen. Tipp: Beginne mit Fragen, die eine Gruppe etwa halbieren.`, `An average of ${v.fmt.num(best, 2)} questions is possible. Tip: start with questions that split a group roughly in half.`),
      a.x + 14,
      y,
      a.w - 28,
      { size: 15, maxH: a.y + a.h - y - 52 },
    );
  }

  card(v, b, v.th.series[0]!);
  const y1 = cardTitle(v, b, T(v, `Dein Baum: ${used.length} ${used.length === 1 ? 'Frage' : 'Fragen'}`, `Your tree: ${used.length} ${used.length === 1 ? 'question' : 'questions'}`), v.th.series[0]!);
  const cols = THINGS[set].length;
  const cw = (b.w - 20) / cols;
  const icon = Math.min(cw - 2, 64);
  const levels = Math.max(1, e.max);
  const step = Math.min(92, (b.y + b.h - y1 - icon - 20) / levels);
  const Y = (d: number) => y1 + 16 + d * step;
  const place = (n: Branch, x: number): number => {
    const mid = b.x + 10 + (x + n.things.length / 2) * cw;
    const y = Y(n.depth);
    if (n.q && n.yes && n.no) {
      const mids = [place(n.yes, x), place(n.no, x + n.yes.things.length)];
      const text = `${loc(v, QUESTIONS[set][n.q]!.short)}?`;
      for (const [i, m] of mids.entries()) {
        g.strokeStyle = v.th.series[i ? 3 : 2]!;
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(mid, y + 8);
        g.quadraticCurveTo(m, y + 10, m, Y(n.depth + 1) - 8);
        g.stroke();
      }
      const size = f.narrow ? 12 : 13.5;
      const tw = measure(v, text, size, 650) + 14;
      const q: Rect = { x: Math.max(b.x + 4, Math.min(b.x + b.w - 4 - tw, mid - tw / 2)), y: y - 11, w: tw, h: 22 };
      plate(v, q, text, v.th.series[0]!, size);
      return mid;
    }
    const mine = n === open;
    const H = icon + 4;
    if (n.things.length > 1) {
      roundRect(g, b.x + 10 + x * cw + 1, y - 8, n.things.length * cw - 2, H, 8);
      g.fillStyle = withAlpha(acc, mine ? (v.th.dark ? 0.32 : 0.16) : 0.06);
      g.fill();
      g.strokeStyle = withAlpha(acc, mine ? 1 : 0.35);
      g.lineWidth = mine ? 2 : 1;
      g.stroke();
    }
    n.things.forEach((t, i) => picture(v, { x: b.x + 10 + (x + i) * cw + (cw - icon) / 2 + 1, y: y - 6, w: icon - 2, h: icon }, t));
    return mid;
  };
  place(root, 0);
  if (!used) paragraph(v, T(v, 'Hier wächst dein Baum. Jede Frage teilt eine Gruppe: links „ja“, rechts „nein“. Fertig bist du, wenn jede Gruppe nur noch ein Bild hat.', 'Your tree grows here. Each question splits a group: “yes” on the left, “no” on the right. You are finished when every group has only one picture.'), b.x + 14, y1 + icon + 34, b.w - 28, { size: 14.5, color: v.th.muted, maxH: 110 });
  for (const [i, t] of [T(v, 'ja', 'yes'), T(v, 'nein', 'no')].entries()) {
    const x = b.x + b.w - (i ? 50 : 104);
    g.strokeStyle = v.th.series[i ? 3 : 2]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, b.y + 20);
    g.lineTo(x + 14, b.y + 20);
    g.stroke();
    label(v, t, x + 18, b.y + 20, { size: 12.5, color: v.th.muted });
  }
}

export function drawLeaves(v: PanelView, r: Rect, id: string): void {
  const g = v.g;
  const f = frame(r);
  const ids = THINGS.blaetter;
  const W = r.w - 2 * f.pad;
  const cols = f.narrow ? 4 : 8;
  const cw = (W - (cols - 1) * 6) / cols;
  const ch = f.narrow ? 62 : 76;
  ids.forEach((t, i) => {
    const q: Rect = { x: r.x + f.pad + (i % cols) * (cw + 6), y: r.y + f.pad + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    chip(v, q, '', t === id, v.th.series[2]!);
    picture(v, { x: q.x + 6, y: q.y + 5, w: q.w - 12, h: q.h - 10 }, t);
    v.hit(`blatt-${t}`, q, v.hide ? T(v, `Blatt ${i + 1}`, `Leaf ${i + 1}`) : loc(v, NAMES[t]));
  });
  const y = r.y + f.pad + (f.narrow ? 2 : 1) * (ch + 6) + 4;
  const rest: Rect = { x: r.x, y: y - f.pad, w: r.w, h: r.y + r.h - y + f.pad };
  const [a, b] = split(rest, f, 0.5, 0.5);
  const acc = v.th.series[2]!;
  card(v, a, acc);
  const name = v.hide ? T(v, 'Welcher Baum ist das?', 'Which tree is this?') : loc(v, NAMES[id as Thing]);
  const y0 = cardTitle(v, a, name, acc);
  picture(v, { x: a.x + 14, y: y0 + 2, w: a.w - 28, h: a.y + a.h - y0 - 14 }, id);
  card(v, b, v.th.series[0]!);
  const y1 = cardTitle(v, b, T(v, 'Merkmale', 'Features'), v.th.series[0]!);
  const info = LEAF_INFO[id]!;
  const rows = [
    [T(v, 'Form', 'Shape'), info.form],
    [T(v, 'Rand', 'Edge'), info.rand],
    [T(v, 'Ansatz am Zweig', 'Position on the twig'), info.sitz],
    [T(v, 'Frucht oder Zapfen', 'Fruit or cone'), info.frucht],
  ] as const;
  const rh = Math.min(64, (b.y + b.h - y1 - 6) / 4);
  rows.forEach(([n, t], i) => {
    const yy = y1 + i * rh;
    const s = v.hide ? '?' : loc(v, t);
    label(v, n, b.x + 14, yy + rh * 0.28, { size: 13, color: v.th.muted });
    label(v, s, b.x + 14, yy + rh * 0.66, { size: fit(v, s, 15, b.w - 28, 650), weight: 650 });
    if (i < 3) {
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(b.x + 14, yy + rh - 1);
      g.lineTo(b.x + b.w - 14, yy + rh - 1);
      g.stroke();
    }
  });
}
