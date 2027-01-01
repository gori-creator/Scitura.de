/** Ansichten: Merkspanne, Vergessen und Wiederholen, Verbindungen zwischen Nervenzellen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, meter, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { rnd, smooth } from './draw';
import { chunks, DAYS, known, receptors, repeats, SLOTS, strength } from './model';
import { calm, clip } from './scene-hirn';

const TAU = Math.PI * 2;
export type Span = 'bereit' | 'zeigen' | 'eingabe' | 'richtig' | 'falsch';
const groups = (s: string, on: boolean): string[] => (on ? (s.match(/.{1,3}/g) ?? []) : [...s]);

export function drawSpan(v: PanelView, r: Rect, phase: Span, seq: string, typed: string, grouped: boolean, best: readonly [number, number], left: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.62);
  const n = seq.length;
  const acc = phase === 'richtig' ? v.th.series[2]! : phase === 'falsch' ? v.th.series[1]! : v.th.series[0]!;
  card(v, p, acc);
  const title = { bereit: T(v, `${n} Ziffern merken`, `Remember ${n} digits`), zeigen: T(v, 'Einprägen', 'Memorise'), eingabe: T(v, 'Tippe die Ziffern ein', 'Type in the digits'), richtig: T(v, 'Richtig!', 'Correct!'), falsch: T(v, `Du hast ${typed} getippt`, `You typed ${typed}`) }[phase];
  const y0 = cardTitle(v, p, title, acc);
  const dh = f.narrow ? 62 : 84;
  const d: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: dh };
  // Anzeige
  roundRect(g, d.x, d.y, d.w, d.h, 11);
  g.fillStyle = v.th.dark ? '#0d151f' : '#1d2b3a';
  g.fill();
  const show = phase === 'zeigen' || phase === 'richtig' || phase === 'falsch';
  const text = phase === 'eingabe' ? typed.padEnd(n, '·') : show ? seq : '•'.repeat(n);
  const parts = groups(text, grouped);
  const size = Math.min(f.narrow ? 32 : 40, (d.w - 30) / (n * 0.78 + (grouped ? parts.length * 0.5 : 0)));
  const step = size * 0.78;
  const gap = grouped ? size * 0.55 : 0;
  let x = d.x + d.w / 2 - (n * step + (parts.length - 1) * gap) / 2;
  let i = 0;
  for (const t of parts) {
    for (const c of t) {
      const bad = phase === 'falsch' && typed[i] !== seq[i];
      label(v, c, x + step / 2, d.y + d.h / 2, { size, weight: 700, align: 'center', color: bad ? '#ff8a75' : phase === 'richtig' ? '#7fe0a5' : '#f3f7fb' });
      x += step;
      i++;
    }
    x += gap;
  }
  if (phase === 'zeigen') {
    roundRect(g, d.x + 10, d.y + d.h - 9, (d.w - 20) * left, 4, 2);
    g.fillStyle = '#ffd34d';
    g.fill();
  }
  // Tastenfeld
  const ky = d.y + d.h + 10;
  const kh = p.y + p.h - 12 - ky;
  const cols = 5;
  const gapK = 7;
  const w = (p.w - 24 - gapK * (cols - 1)) / cols;
  const h = Math.min(84, (kh - gapK * 2) / 3);
  for (let k = 0; k < 10; k++) {
    const c = (k + 1) % 10;
    const z: Rect = { x: p.x + 12 + (k % cols) * (w + gapK), y: ky + Math.floor(k / cols) * (h + gapK), w, h };
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    const on = phase === 'eingabe';
    g.fillStyle = withAlpha(v.th.text, on ? 0.09 : 0.04);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, on ? 0.4 : 0.14);
    g.lineWidth = 1.3;
    g.stroke();
    label(v, String(c), z.x + z.w / 2, z.y + z.h / 2 + 1, { size: 21, weight: 700, align: 'center', color: on ? v.th.text : v.th.muted });
    if (on) v.hit(`ziffer-${c}`, z, String(c));
  }
  const bz: Rect = { x: p.x + 12, y: ky + 2 * (h + gapK), w: p.w - 24, h };
  const bt = phase === 'zeigen' ? T(v, 'Verdecken und eintippen', 'Hide and type') : phase === 'eingabe' ? T(v, 'Letzte Ziffer löschen', 'Delete last digit') : T(v, 'Ziffern zeigen', 'Show digits');
  chip(v, bz, bt, phase !== 'eingabe', acc, 15);
  v.hit(phase === 'zeigen' ? 'verdecken' : phase === 'eingabe' ? 'loeschen' : 'zeigen', bz, bt);

  card(v, q, v.th.series[4]!);
  const y1 = cardTitle(v, q, T(v, 'Plätze im Arbeitsgedächtnis', 'Places in working memory'), v.th.series[4]!, T(v, 'Arbeitsgedächtnis', 'Working memory'));
  const c = chunks(n, grouped);
  const un = groups(seq, grouped);
  const sw = (q.w - 24 - 3 * 7) / 4;
  const sh = f.narrow ? 42 : 72;
  for (let j = 0; j < SLOTS; j++) {
    const z: Rect = { x: q.x + 12 + j * (sw + 7), y: y1 + 4, w: sw, h: sh };
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    const full = j < c;
    g.fillStyle = full ? withAlpha(v.th.series[4]!, v.th.dark ? 0.34 : 0.17) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = full ? v.th.series[4]! : withAlpha(v.th.text, 0.25);
    g.setLineDash(full ? [] : [5, 4]);
    g.lineWidth = 1.5;
    g.stroke();
    g.setLineDash([]);
    if (full) {
      const t = show && !v.hide ? un[j]! : '?'.repeat(un[j]!.length);
      label(v, t, z.x + sw / 2, z.y + sh / 2 + 1, { size: fit(v, t, 18, sw - 8, 700), weight: 700, align: 'center' });
    }
  }
  const over = Math.max(0, c - SLOTS);
  const ty = y1 + sh + 14;
  label(v, over ? T(v, `${c} Stücke, ${over} ohne Platz`, `${c} chunks, ${over} without a place`) : T(v, `${c} Stücke passen hinein`, `${c} chunks fit in`), q.x + 14, ty + 7, { size: 15, weight: 700, color: over ? v.th.series[1]! : v.th.series[2]! });
  const h2 = paragraph(v, f.narrow ? T(v, 'Etwa 4 Stücke haben gleichzeitig Platz. Gruppen machen aus vielen Ziffern wenige Stücke.', 'About 4 chunks fit at the same time. Groups turn many digits into few chunks.') : T(v, 'Etwa 4 Stücke haben gleichzeitig Platz. Ein Stück kann eine Ziffer, ein Wort oder eine Gruppe sein. Darum merken wir uns Telefonnummern in Gruppen.', 'About 4 chunks fit at the same time. A chunk can be a digit, a word or a group. That is why we remember phone numbers in groups.'), q.x + 14, ty + 22, q.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: q.y + q.h - ty - (f.narrow ? 60 : 140) });
  const my = f.narrow ? q.y + q.h - 32 : Math.max(ty + 34 + h2, q.y + q.h - 92);
  if (f.narrow) label(v, T(v, `Rekord: einzeln ${best[0] || '–'}, in Gruppen ${best[1] || '–'}`, `Record: single ${best[0] || '–'}, in groups ${best[1] || '–'}`), q.x + 14, my + 14, { size: 14, weight: 650 });
  else {
    meter(v, q.x + 14, my, q.w - 28, T(v, 'Dein Rekord: einzelne Ziffern', 'Your record: single digits'), best[0] ? String(best[0]) : '–', best[0] / 12, v.th.series[0]!);
    meter(v, q.x + 14, my + 42, q.w - 28, T(v, 'Dein Rekord: in Gruppen', 'Your record: in groups'), best[1] ? String(best[1]) : '–', best[1] / 12, v.th.series[4]!);
  }
}

const WORDS: readonly (readonly [string, string])[] = [['tree', 'Baum'], ['bird', 'Vogel'], ['brain', 'Gehirn'], ['leaf', 'Blatt'], ['bone', 'Knochen'], ['seed', 'Samen'], ['root', 'Wurzel'], ['blood', 'Blut'], ['heart', 'Herz'], ['wing', 'Flügel'], ['skin', 'Haut'], ['nerve', 'Nerv'], ['shell', 'Muschel'], ['lung', 'Lunge'], ['cell', 'Zelle'], ['frog', 'Frosch'], ['deer', 'Reh'], ['owl', 'Eule'], ['bee', 'Biene'], ['ant', 'Ameise']];
export function drawForget(v: PanelView, r: Rect, day: number, n: number, gap: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.52);
  const u = known(day, n, gap);
  const k = Math.round(u * 20);
  const acc = v.th.series[2]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? T(v, '20 neue Vokabeln', '20 new words') : T(v, `Noch ${k} von 20 Vokabeln`, `Still ${k} of 20 words`), acc);
  const th = f.narrow ? 46 : 66;
  const cols = f.narrow ? 5 : 4;
  const rows = 20 / cols;
  const gp = 6;
  const w = (p.w - 24 - gp * (cols - 1)) / cols;
  const h = (p.y + p.h - th - y0 - 8 - gp * (rows - 1)) / rows;
  for (let i = 0; i < 20; i++) {
    // feste, gemischte Reihenfolge des Vergessens
    const on = !v.hide && ((i * 7 + 3) % 20) < k;
    const z: Rect = { x: p.x + 12 + (i % cols) * (w + gp), y: y0 + 4 + Math.floor(i / cols) * (h + gp), w, h };
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.18)';
    g.shadowBlur = on ? 5 : 2;
    g.shadowOffsetY = on ? 2 : 1;
    roundRect(g, z.x, z.y, z.w, z.h, 6);
    g.fillStyle = on ? (v.th.dark ? '#e9eef4' : '#ffffff') : v.th.dark ? '#242f3d' : '#d5dde6';
    g.fill();
    g.restore();
    if (on) {
      g.fillStyle = acc;
      g.fillRect(z.x + 6, z.y + h / 2 - 0.5, z.w - 12, 1);
      const [en, de] = WORDS[i]!;
      const a = v.lang === 'de' ? en : de;
      const b = v.lang === 'de' ? de : en;
      label(v, a, z.x + w / 2, z.y + h * 0.27, { size: fit(v, a, 13, w - 6, 650), weight: 650, align: 'center', color: '#1a2532' });
      label(v, b, z.x + w / 2, z.y + h * 0.75, { size: fit(v, b, 12.5, w - 6), align: 'center', color: '#3c4b5b' });
    } else label(v, '?', z.x + w / 2, z.y + h / 2 + 1, { size: 16, weight: 700, align: 'center', color: v.th.muted });
  }
  const ty = p.y + p.h - th + 4;
  const plan = n === 0 ? T(v, 'Nur einmal gelernt, nie wiederholt.', 'Learned once, never repeated.') : T(v, `${n}-mal wiederholt, ${gap === 0 ? 'alles am ersten Tag' : `Abstand ${gap} ${gap === 1 ? 'Tag' : 'Tage'}`}.`, `Repeated ${n} ${n === 1 ? 'time' : 'times'}, ${gap === 0 ? 'all on the first day' : `${gap} ${gap === 1 ? 'day' : 'days'} apart`}.`);
  paragraph(v, `${plan} ${v.hide ? T(v, 'Wie viele Vokabeln sitzen noch?', 'How many words are still there?') : gap === 0 && n > 0 ? T(v, 'Das hilft nur wenig.', 'That helps only a little.') : n > 1 && gap >= 2 ? T(v, 'Das Vergessen wird viel langsamer.', 'Forgetting becomes much slower.') : ''}`, p.x + 14, ty + 2, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 8 });

  const ax = chart(v, q, {
    title: v.hide ? T(v, `Tag ${v.fmt.num(day, 0)}`, `Day ${v.fmt.num(day, 0)}`) : T(v, `Tag ${v.fmt.num(day, 0)}: ${v.fmt.num(u * 100, 0)} % gekonnt`, `Day ${v.fmt.num(day, 0)}: ${v.fmt.num(u * 100, 0)} % known`),
    accent: acc,
    x1: DAYS,
    y1: 100,
    xTicks: [0, 5, 10, 15, 20, 25, 30],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: T(v, 'Tage nach dem Lernen', 'days after learning'),
    yLabel: T(v, 'gekonnt in %', 'known in %'),
  });
  for (const d of repeats(n, gap)) {
    if (gap === 0) break;
    g.strokeStyle = withAlpha(v.th.series[4]!, 0.6);
    g.lineWidth = 1.6;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(ax.X(d), ax.top);
    g.lineTo(ax.X(d), ax.bottom);
    g.stroke();
    g.setLineDash([]);
  }
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
    handle(v, ax, day, null, acc);
  } else {
    const line = (reps: number, a: number, col: string, wd: number, dash: number[]): void => {
      g.beginPath();
      g.moveTo(ax.X(0), ax.Y(100));
      const marks = [0, ...(a > 0 ? repeats(reps, a) : []), DAYS];
      for (let j = 1; j < marks.length; j++) {
        const [d0, d1] = [marks[j - 1]!, marks[j]!];
        for (let i = 1; i <= 240; i++) {
          const d = d0 + (i / 240) ** 2 * (d1 - d0) * 0.9999; // gleich nach dem Lernen feiner
          g.lineTo(ax.X(d), ax.Y(known(d, reps, a) * 100));
        }
        if (j < marks.length - 1) g.lineTo(ax.X(d1), ax.Y(100));
      }
      g.strokeStyle = col;
      g.lineWidth = wd;
      g.lineJoin = 'round';
      g.setLineDash(dash);
      g.stroke();
      g.setLineDash([]);
    };
    if (n > 0) line(0, 0, withAlpha(v.th.text, 0.4), 2, [6, 5]);
    if (n > 0) label(v, T(v, 'nie wiederholt', 'never repeated'), ax.right - 2, ax.Y(known(DAYS, 0, 0) * 100) + 14, { size: 12.5, align: 'right', color: v.th.muted });
    line(n, gap, acc, 3, []);
    handle(v, ax, day, u * 100, acc);
  }
  v.grab('tag', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(DAYS, ax.invX(x))))));
}

export function drawLink(v: PanelView, r: Rect, u: number, pause: number, set: (u: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.54, 0.54);
  const s = strength(u, pause);
  const acc = v.th.series[4]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, T(v, 'Verbindung zwischen zwei Nervenzellen', 'Connection between two nerve cells'), acc, T(v, 'Eine Synapse', 'A synapse'));
  const th = f.narrow ? 72 : 76;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  const shown = v.hide ? 1 : s;
  const nr = receptors(shown);
  clip(v, m, () => {
    calm(v, m);
    const X = (a: number) => m.x + a * m.w;
    const Y = (b: number) => m.y + b * m.h;
    const pre = v.th.series[0]!;
    const post = v.th.series[3]!;
    const wide = (0.1 + 0.075 * shown) * m.w; // Dorn wird breiter
    // Endknöpfchen von oben
    const c1 = g.createLinearGradient(0, m.y, 0, Y(0.5));
    c1.addColorStop(0, mixColor(pre, v.th.dark ? '#101a26' : '#ffffff', 0.55));
    c1.addColorStop(1, mixColor(pre, v.th.dark ? '#101a26' : '#ffffff', 0.35));
    g.fillStyle = c1;
    smooth(g, [[X(0.45), Y(-0.1)], [X(0.44), Y(0.1)], [X(0.28), Y(0.2)], [X(0.24), Y(0.36)], [X(0.32), Y(0.46)], [X(0.5), Y(0.47)], [X(0.68), Y(0.46)], [X(0.76), Y(0.36)], [X(0.72), Y(0.2)], [X(0.56), Y(0.1)], [X(0.55), Y(-0.1)]], true);
    g.fill();
    g.strokeStyle = pre;
    g.lineWidth = 2.5;
    g.stroke();
    // Bläschen mit Botenstoff
    const R = Math.min(m.w, m.h) * 0.032;
    for (let i = 0; i < 16; i++) {
      const x = X(0.315 + 0.053 * (i % 8) + 0.018 * (rnd(i * 2) - 0.5));
      const y = Y(0.25 + 0.11 * (i >> 3) + 0.05 * ((i % 8) % 2) + 0.02 * rnd(i));
      g.beginPath();
      g.arc(x, y, R, 0, TAU);
      g.fillStyle = v.th.dark ? '#22324a' : '#ffffff';
      g.fill();
      g.strokeStyle = pre;
      g.lineWidth = 1.3;
      g.stroke();
      g.fillStyle = acc;
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.arc(x + Math.cos(j * 1.57) * R * 0.42, y + Math.sin(j * 1.57) * R * 0.42, R * 0.2, 0, TAU);
        g.fill();
      }
    }
    // Dorn der empfangenden Zelle von unten
    const top = Y(0.62);
    const c2 = g.createLinearGradient(0, top, 0, m.y + m.h);
    c2.addColorStop(0, mixColor(post, v.th.dark ? '#101a26' : '#ffffff', 0.4));
    c2.addColorStop(1, mixColor(post, v.th.dark ? '#101a26' : '#ffffff', 0.6));
    g.fillStyle = c2;
    smooth(g, [[m.x - 30, Y(0.9)], [X(0.3), Y(0.9)], [X(0.455), Y(0.86)], [X(0.455), Y(0.79)], [X(0.5) - wide, Y(0.71)], [X(0.5) - wide * 0.8, top], [X(0.5), top - 2], [X(0.5) + wide * 0.8, top], [X(0.5) + wide, Y(0.71)], [X(0.545), Y(0.79)], [X(0.545), Y(0.86)], [X(0.7), Y(0.9)], [m.x + m.w + 30, Y(0.9)], [m.x + m.w + 30, Y(1.2)], [m.x - 30, Y(1.2)]], true);
    g.fill();
    g.strokeStyle = post;
    g.lineWidth = 2.5;
    g.stroke();
    // Empfänger (Rezeptoren) in der Membran
    const span = wide * 1.45;
    const rw = Math.min(13, (span / nr) * 0.62);
    for (let i = 0; i < nr; i++) {
      const x = X(0.5) - span / 2 + (span * (i + 0.5)) / nr;
      g.fillStyle = v.th.series[2]!;
      roundRect(g, x - rw / 2, top - 9, rw, 17, 3);
      g.fill();
      g.fillStyle = v.th.dark ? '#0e1620' : '#ffffff';
      g.fillRect(x - rw * 0.13, top - 9, rw * 0.26, 9);
    }
    // Botenstoff wandert durch den Spalt
    const t = v.still ? 0.5 : (v.time * 0.55) % 1;
    for (let i = 0; i < 26; i++) {
      const a = 0.5 + (rnd(i * 3) - 0.5) * 0.3 + (rnd(i * 7) - 0.5) * 0.12 * t;
      const y = Y(0.475) + (top - 10 - Y(0.475)) * Math.min(1, t * (0.8 + 0.5 * rnd(i * 5)));
      g.globalAlpha = Math.min(1, (1 - t) * 4);
      g.beginPath();
      g.arc(X(a), y, R * 0.28, 0, TAU);
      g.fillStyle = acc;
      g.fill();
    }
    g.globalAlpha = 1;
    const size = f.narrow ? 12.5 : 13.5;
    label(v, T(v, 'sendende Zelle', 'sending cell'), X(0.03), Y(0.09), { size, weight: 600 });
    label(v, T(v, 'empfangende Zelle', 'receiving cell'), X(0.03), Y(0.95), { size, weight: 600 });
    label(v, T(v, 'Botenstoff', 'messenger'), X(0.97), Y(0.525), { size, weight: 600, align: 'right', color: acc });
    label(v, T(v, 'Empfänger', 'receptors'), X(0.97), Y(0.79), { size, weight: 600, align: 'right', color: v.th.series[2]! });
  });
  paragraph(v, v.hide ? T(v, 'Was ändert sich an der Verbindung, wenn du oft übst?', 'What changes in the connection if you practise often?') : pause > 0 ? T(v, 'Ohne Übung wird die Verbindung wieder schwächer, aber nicht ganz so schwach wie am Anfang.', 'Without practice the connection becomes weaker again, but not quite as weak as at the start.') : u === 0 ? T(v, 'Vor dem Üben: wenige Empfänger, das Signal kommt nur schwach an.', 'Before practice: few receptors, the signal arrives weakly.') : T(v, 'Oft benutzte Verbindungen bekommen mehr Empfänger. Das Signal wird stärker.', 'Connections used often get more receptors. The signal becomes stronger.'), p.x + 14, m.y + m.h + 9, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 6 });

  const num = v.fmt.num(s, 1);
  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Stärke der Verbindung', 'Strength of the connection') : s < 1.05 ? T(v, 'Signal: noch schwach', 'Signal: still weak') : T(v, `Signal: ${num}-mal so stark`, `Signal: ${num} times as strong`),
    accent: v.th.series[2]!,
    x1: 30,
    y1: 3.5,
    xTicks: [0, 5, 10, 15, 20, 25, 30],
    yTicks: [0, 1, 2, 3],
    xLabel: T(v, 'Zahl der Übungen', 'number of practice sessions'),
    yLabel: T(v, 'Stärke (Modell, vorher = 1)', 'strength (model, before = 1)'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
    handle(v, ax, u, null, v.th.series[2]!);
  } else {
    if (pause > 0) curve(v, ax, 30, (x) => strength(x), withAlpha(v.th.text, 0.35), { dash: [6, 5], width: 2 });
    curve(v, ax, 30, (x) => strength(x, pause), v.th.series[2]!, { width: 3 });
    if (pause > 0) label(v, T(v, 'ohne Pause', 'without a break'), ax.right - 4, ax.Y(strength(30)) - 12, { size: 12.5, align: 'right', color: v.th.muted });
    handle(v, ax, u, s, v.th.series[2]!);
  }
  v.grab('u', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(30, ax.invX(x))))));
}
