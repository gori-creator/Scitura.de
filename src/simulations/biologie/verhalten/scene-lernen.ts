/** Ansichten „Glocke und Futter“, „Lernen am Erfolg“ und „Kosten und Nutzen“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, frame, handle, label, meter, paragraph, photo, split, veil, type Axes, type PanelView } from '../../../sim-core/bio';
import { bellIcon, bowl, foodBox } from './draw';
import { ground } from './scene-angeboren';
import { bell, BEST_H, cleanTrials, climb, drops, H_MAX, H_MIN, MAX_TRIALS, rewarded, STOP, times, TRIALS, type Reward } from './model';

function dots(v: PanelView, ax: Axes, pts: readonly (readonly [number, number, boolean])[], color: string): void {
  const g = v.g;
  g.beginPath();
  for (const [x, y] of pts) g.lineTo(ax.X(x), ax.Y(y));
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.lineJoin = 'round';
  g.stroke();
  for (const [x, y, full] of pts) {
    g.beginPath();
    g.arc(ax.X(x), ax.Y(y), 4.5, 0, Math.PI * 2);
    g.fillStyle = full ? color : v.th.dark ? '#10161f' : '#ffffff';
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.stroke();
  }
}

/* ---------- Klassische Konditionierung ---------- */
/** `since`: Sekunden seit dem letzten Durchgang */
export function drawBell(v: PanelView, r: Rect, folge: string, since: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.52);
  const acc = v.th.series[3]!;
  const list = cleanTrials(folge);
  const s = bell(folge);
  const last = list[list.length - 1];
  card(v, a, acc);
  const y0 = cardTitle(v, a, last === 'k' ? T(v, 'Glocke, dann Futter', 'Bell, then food') : last === 'g' ? T(v, 'Nur die Glocke', 'Only the bell') : T(v, 'Noch nichts gelernt', 'Nothing learned yet'), acc);
  const bh = 38;
  const by = a.y + a.h - 12 - bh;
  const bw = (a.w - 36) / 2;
  (['k', 'g'] as const).forEach((q, i) => {
    const z: Rect = { x: a.x + 14 + i * (bw + 8), y: by, w: bw, h: bh };
    const t = q === 'k' ? T(v, 'Glocke + Futter', 'bell + food') : T(v, 'nur Glocke', 'bell only');
    chip(v, z, t, false, acc, 14);
    v.hit(`reiz-${q}`, z, t);
  });
  const th = f.narrow ? 66 : 80;
  const m: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: by - y0 - th - 10 };
  const floor = ground(v, m, 0.24) + m.h * 0.13;
  const d = Math.min(m.h * 0.84, m.w * 0.56);
  const dog: Rect = { x: m.x + m.w * 0.02, y: floor - d, w: d, h: d };
  photo(v, 'hund', dog);
  const ring = last !== undefined && since < 1.3;
  bellIcon(v, m.x + m.w * 0.88, floor - Math.min(m.h * 0.4, 110), Math.min(m.h * 0.45, 92), ring && !v.still ? Math.sin(since * 22) * 0.3 : 0, ring || v.still);
  const bx = m.x + m.w * 0.66;
  bowl(v, bx, floor + 3, Math.min(90, m.w * 0.22), last === 'k' && (since > 1 || v.still));
  // Speichel: mit Futter immer, sonst so stark wie das Gelernte vor diesem Durchgang
  const before = s.length > 1 ? s[s.length - 2]! : 0;
  const wet = v.hide || !last ? 0 : last === 'k' && since > 1 ? 1 : before;
  const k = Math.round(wet * 6);
  for (let i = 0; i < k; i++) {
    const u = v.still ? 0.3 + i * 0.1 : (v.time * 0.9 + i / k) % 1;
    const x = dog.x + d * 0.93 + (i % 3) * 5;
    const y = dog.y + d * 0.36 + u * (floor - dog.y - d * 0.4);
    g.beginPath();
    g.moveTo(x, y - 7);
    g.quadraticCurveTo(x + 5, y + 1, x, y + 3);
    g.quadraticCurveTo(x - 5, y + 1, x, y - 7);
    g.fillStyle = withAlpha('#57a8e0', 0.9 - u * 0.5);
    g.fill();
  }
  const now = s[s.length - 1]!;
  const text = v.hide
    ? T(v, 'Wie stark fließt der Speichel, wenn die Glocke allein klingelt? Vermute für jeden Durchgang.', 'How much saliva flows when the bell rings alone? Guess for every trial.')
    : !last
      ? T(v, 'Beim Futter fließt Speichel. Das ist angeboren. Die Glocke bewirkt noch nichts: Sie ist ein neutraler Reiz.', 'Food makes saliva flow. That is innate. The bell does nothing yet: it is a neutral stimulus.')
      : last === 'k'
        ? now > 0.8
          ? T(v, 'Die Glocke kündigt Futter an. Jetzt genügt sie allein: Sie ist ein bedingter Reiz geworden.', 'The bell announces food. Now it is enough on its own: it has become a conditioned stimulus.')
          : T(v, 'Die Glocke klingelt kurz vor dem Futter. Mit jedem Durchgang wird die Verbindung stärker.', 'The bell rings just before the food. With every trial the link becomes stronger.')
        : before < 0.05
          ? T(v, 'Die Glocke allein löst fast keinen Speichel aus.', 'The bell alone triggers almost no saliva.')
          : T(v, 'Die Glocke allein löst Speichel aus. Kommt danach kein Futter, wird die Reaktion schwächer.', 'The bell alone triggers saliva. If no food follows, the response becomes weaker.');
  paragraph(v, text, a.x + 14, by - th, a.w - 28, { size: 13.5, maxH: th - 6 });

  const ax = chart(v, b, {
    title: T(v, 'Reaktion auf die Glocke allein', 'Response to the bell alone'),
    accent: v.th.series[0]!,
    x1: MAX_TRIALS,
    y1: 100,
    xTicks: [0, 6, 12, 18, 24],
    yTicks: [0, 50, 100],
    xLabel: T(v, 'Durchgänge', 'trials'),
    yLabel: T(v, 'Stärke in %', 'strength in %'),
  });
  // Art der Durchgänge als Streifen unter der Kurve
  [...list].forEach((c, i) => {
    g.fillStyle = withAlpha(c === 'k' ? v.th.series[2]! : v.th.series[3]!, v.th.dark ? 0.22 : 0.14);
    g.fillRect(ax.X(i), ax.top, ax.X(i + 1) - ax.X(i), ax.bottom - ax.top);
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere den Verlauf', 'Sketch the course'));
  else {
    dots(v, ax, s.map((y, i) => [i, y * 100, true] as const), v.th.series[0]!);
    if (list.length < 15) {
      label(v, T(v, 'grün: mit Futter', 'green: with food'), ax.right - 6, ax.top + 12, { size: 12.5, align: 'right', color: v.th.muted, halo: true });
      label(v, T(v, 'orange: nur Glocke', 'orange: bell only'), ax.right - 6, ax.top + 30, { size: 12.5, align: 'right', color: v.th.muted, halo: true });
    }
  }
}

/* ---------- Lernen am Erfolg ---------- */
export function drawReward(v: PanelView, r: Rect, plan: Reward, stop: boolean, n: number, set: (n: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.46);
  const acc = v.th.series[2]!;
  const t = times(plan, stop);
  const sec = t[n - 1]!;
  const food = rewarded(n, plan, stop);
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, `Versuch ${n}`, `Trial ${n}`), acc);
  const th = f.narrow ? 74 : 100;
  const m: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - th - 36 };
  const floor = ground(v, m, 0.26) + m.h * 0.14;
  // kurze Schleife: Meise an der Klappe, dann geht sie auf
  const u = v.still ? 0.9 : (v.time / 3.2) % 1;
  const open = Math.max(0, Math.min(1, (u - 0.45) / 0.15)) * (u > 0.95 && !v.still ? (1 - u) / 0.05 : 1);
  const bw = Math.min(m.w * 0.46, m.h * 0.78);
  foodBox(v, { x: m.x + m.w - bw - 12, y: floor - bw, w: bw, h: bw }, open, food);
  const s = Math.min(m.h * 0.66, m.w * 0.46);
  const peck = v.still || u > 0.45 ? 0 : Math.max(0, Math.sin(u * 60)) * 7;
  // das Foto schaut nach links: spiegeln, damit die Meise zur Klappe blickt
  v.g.save();
  v.g.translate(m.x + m.w - bw - 14 + peck, floor - s);
  v.g.scale(-1, 1);
  photo(v, 'kohlmeise', { x: 0, y: 0, w: s, h: s });
  v.g.restore();
  const yy = m.y + m.h + 8;
  meter(v, a.x + 14, yy, a.w - 28, T(v, 'Zeit bis zum Öffnen', 'time until it opens'), `${v.fmt.num(sec, 0)} s`, v.hide ? null : sec / 60, acc);
  const text = v.hide
    ? T(v, 'Wird die Meise schneller? Vermute zuerst, dann zeichne die Lernkurve.', 'Does the great tit get faster? Guess first, then draw the learning curve.')
    : plan !== 'nie' && stop && n >= STOP
      ? T(v, 'Seit Versuch 11 bleibt die Kiste leer. Die Meise öffnet immer langsamer, das Verhalten wird seltener.', 'Since trial 11 the box has stayed empty. The great tit opens it more and more slowly, the behaviour becomes rarer.')
      : plan === 'nie'
        ? T(v, 'Ohne Futter lernt die Meise hier nichts. Die Klappe geht nur zufällig auf.', 'Without food the great tit learns nothing here. The flap only opens by chance.')
        : n === 1
          ? T(v, 'Anfangs öffnet die Meise die Klappe zufällig, nach viel Probieren.', 'At first the great tit opens the flap by chance, after a lot of trying.')
          : T(v, 'Auf das Öffnen folgt Futter. Was Erfolg hatte, zeigt das Tier danach öfter und schneller. Das heißt Lernen am Erfolg.', 'Opening is followed by food. What was successful the animal then shows more often and faster. This is learning by success.');
  paragraph(v, text, a.x + 14, a.y + a.h - th + 8, a.w - 28, { size: 13.5, maxH: th - 12 });

  const ax = chart(v, b, {
    title: T(v, 'Lernkurve', 'Learning curve'),
    accent: v.th.series[0]!,
    x1: TRIALS,
    y1: 60,
    xTicks: [0, 5, 10, 15, 20],
    yTicks: [0, 20, 40, 60],
    xLabel: T(v, 'Versuch', 'trial'),
    yLabel: T(v, 'Zeit in Sekunden', 'time in seconds'),
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 8 }, T(v, 'Zeichne die Lernkurve', 'Draw the learning curve'));
  else {
    dots(v, ax, t.slice(0, n).map((y, i) => [i + 1, y, rewarded(i + 1, plan, stop)] as const), v.th.series[0]!);
    label(v, T(v, 'voller Punkt: danach Futter', 'full dot: food afterwards'), ax.right - 6, ax.top + 12, { size: 12.5, align: 'right', color: v.th.muted, halo: true });
  }
  v.grab('n', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (x) => set(Math.round(Math.max(1, Math.min(TRIALS, ((x - ax.left) / (ax.right - ax.left)) * TRIALS)))));
}

/* ---------- Kosten und Nutzen ---------- */
export function drawCosts(v: PanelView, r: Rect, h: number, set: (h: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.42, 0.44);
  const acc = v.th.series[1]!;
  const m1 = (x: number) => v.fmt.num(x, 1);
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, `Abwurf aus ${m1(h)} m`, `Drop from ${m1(h)} m`), acc);
  const m: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - 12 };
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  sky.addColorStop(0, v.th.dark ? '#33526d' : '#cfe6f6');
  sky.addColorStop(1, v.th.dark ? '#4b6a82' : '#eff8fc');
  g.fillStyle = sky;
  g.fillRect(m.x, m.y, m.w, m.h);
  const size = Math.min(70, m.w * 0.3, m.h * 0.2);
  const yb = m.y + m.h - 30;
  const top = m.y + size + 4;
  const Y = (q: number) => yb - (q / H_MAX) * (yb - top);
  // Felsen
  g.beginPath();
  g.moveTo(m.x, yb + 6);
  for (let i = 0; i <= 8; i++) g.lineTo(m.x + (m.w * i) / 8, yb + 2 + ((i * 5) % 4) * 1.5);
  g.lineTo(m.x + m.w, m.y + m.h);
  g.lineTo(m.x, m.y + m.h);
  g.closePath();
  g.fillStyle = v.th.dark ? '#4b5360' : '#9aa3ad';
  g.fill();
  g.restore();
  // Höhenleiste
  const lx = m.x + 36;
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(lx, Y(0));
  g.lineTo(lx, Y(15));
  g.stroke();
  for (const q of [0, 5, 10, 15]) {
    g.beginPath();
    g.moveTo(lx - 5, Y(q));
    g.lineTo(lx, Y(q));
    g.stroke();
    label(v, String(q), lx - 9, Y(q), { size: 12.5, align: 'right' });
  }
  label(v, 'm', lx + 6, Y(15) - 2, { size: 12.5 });
  const cx = m.x + m.w * 0.56;
  // Schnecke fällt: gleichmäßig beschleunigt, kurze Pause am Boden
  const T0 = Math.sqrt((2 * h) / 9.81);
  const w = v.still ? T0 * 0.6 : v.time % (T0 + 1);
  const y = Math.max(0, h - 4.905 * w * w);
  const ss = size * 0.5;
  const shell: Rect = { x: cx - ss / 2, y: Y(y) - ss + 4, w: ss, h: ss };
  if (!photo(v, 'schnecke', shell)) {
    g.beginPath();
    g.arc(cx, Y(y) - ss / 2, ss / 2, 0, Math.PI * 2);
    g.fillStyle = '#a5763e';
    g.fill();
  }
  g.setLineDash([4, 5]);
  g.strokeStyle = withAlpha(acc, 0.7);
  g.beginPath();
  g.moveTo(lx, Y(h));
  g.lineTo(cx, Y(h));
  g.stroke();
  g.setLineDash([]);
  photo(v, 'rabenkraehe', { x: cx - size / 2, y: Y(h) - size - ss * 0.4, w: size, h: size });
  v.grab('h', { x: m.x, y: m.y, w: m.w, h: m.h }, (_x, q) => set(Math.round(Math.max(H_MIN, Math.min(H_MAX, ((yb - q) / (yb - top)) * H_MAX)) * 2) / 2));

  const th = f.narrow ? 104 : 124;
  const ax = chart(v, b, {
    title: T(v, 'Wie viel muss die Krähe steigen?', 'How far does the crow have to climb?'),
    short: T(v, 'Gesamter Aufstieg', 'Total climb'),
    accent: v.th.series[0]!,
    x1: 15,
    y0: 20,
    y1: 50,
    xTicks: [0, 5, 10, 15],
    yTicks: [20, 30, 40, 50],
    xLabel: T(v, 'Abwurfhöhe in m', 'drop height in m'),
    yLabel: T(v, 'Aufstieg gesamt in m', 'total climb in m'),
    extraBottom: th,
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 8 }, T(v, 'Wo liegt die günstigste Höhe?', 'Where is the best height?'));
  else curve(v, ax, 15, (x) => climb(x), v.th.series[0]!, { x0: 1.5 });
  handle(v, ax, h, v.hide ? null : climb(h), acc);
  v.grab('hx', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (x) => set(Math.round(Math.max(H_MIN, Math.min(H_MAX, ((x - ax.left) / (ax.right - ax.left)) * 15)) * 2) / 2));
  const line = v.hide
    ? T(v, 'Würfe im Mittel: ?   Aufstieg gesamt: ?', 'Mean drops: ?   total climb: ?')
    : T(v, `${m1(drops(h))} Würfe · ${m1(h)} m = ${m1(climb(h))} m`, `${m1(drops(h))} drops · ${m1(h)} m = ${m1(climb(h))} m`);
  label(v, line, b.x + 14, ax.bottom + 36, { size: f.narrow ? 14 : 15, weight: 700 });
  const near = Math.abs(h - BEST_H) < 1.1;
  const text = v.hide
    ? T(v, 'Vergleiche niedrige und hohe Abwürfe. Was spart Mühe, was kostet Mühe?', 'Compare low and high drops. What saves effort, what costs effort?')
    : near
      ? T(v, 'Hier ist der Aufwand am kleinsten. Beobachtete Krähen ließen Schnecken im Mittel aus etwa 5 m fallen.', 'Here the effort is smallest. Observed crows dropped whelks from about 5 m on average.')
      : h < BEST_H
        ? T(v, 'So niedrig zerbricht das Gehäuse selten. Die Krähe muss oft auffliegen.', 'From this low the shell rarely breaks. The crow has to fly up often.')
        : T(v, 'Das Gehäuse zerbricht schneller, aber jeder Aufstieg kostet viel Energie.', 'The shell breaks sooner, but every climb costs a lot of energy.');
  paragraph(v, text, b.x + 14, ax.bottom + 50, b.w - 28, { size: 13.5, maxH: th - 40 });
}
