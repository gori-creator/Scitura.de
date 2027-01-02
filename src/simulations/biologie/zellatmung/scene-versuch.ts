/** Ansichten „Hefeversuch“ (Luftballon auf der Flasche) und „Muskeln beim Sport“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, fluidCard, frame, handle, label, paragraph, T, veil, type PanelView } from '../../../sim-core/bio';
import { ball, C, photo, plate } from './draw';
import { aerobicShare, YEAST_MINUTES, yeastGas } from './model';

export interface Trial {
  t: number;
  sugar: number;
}

export interface YeastView {
  t: number;
  sugar: number;
  /** Fortschritt der laufenden Stunde (0 … 1), null = noch nicht gestartet, 1 = fertig */
  run: number | null;
  done: readonly Trial[];
}

const MAX_ML = 600;

function bottle(v: PanelView, r: Rect, s: YeastView): void {
  const g = v.g;
  const bench = v.image('bench');
  if (bench) {
    const k = Math.max(r.w / bench.width, r.h / bench.height);
    g.drawImage(bench, r.x + (r.w - bench.width * k) / 2, r.y + r.h - bench.height * k, bench.width * k, bench.height * k);
    if (v.th.dark) {
      g.fillStyle = withAlpha(v.th.bg, 0.5);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  }
  const min = (s.run ?? 0) * YEAST_MINUTES;
  const ml = v.hide ? 0 : yeastGas(min, s.t, s.sugar);
  const cx = r.x + r.w * 0.5;
  const floor = r.y + r.h - 16;
  const bh = Math.min(r.h * 0.46, 190);
  const bw = bh * 0.52;
  const neck = bw * 0.28;
  const top = floor - bh;
  const sh = top + bh * 0.34;
  // Wasserbad
  const tub: Rect = { x: cx - bw * 1.15, y: floor - bh * 0.5, w: bw * 2.3, h: bh * 0.5 + 6 };
  const water = v.th.series[0]!;
  const tubPath = (): void => roundRect(g, tub.x, tub.y, tub.w, tub.h, 10);
  tubPath();
  g.fillStyle = withAlpha(water, 0.3);
  g.fill();
  // Ballon: wächst mit dem Volumen, schlaff bei 0
  const rad = Math.cbrt((ml + 12) / 620) * Math.min(r.h * 0.2, r.w * 0.26);
  const red = v.th.series[1]!;
  g.save();
  const by = top - rad * 1.02;
  if (ml < 15) {
    // schlaffer Ballon hängt über den Flaschenhals
    const n = neck * 0.55;
    g.beginPath();
    g.moveTo(cx - n, top + 8);
    g.bezierCurveTo(cx - n, top - bh * 0.16, cx + n * 1.2, top - bh * 0.2, cx + n * 2.6, top - bh * 0.02);
    g.bezierCurveTo(cx + n * 4, top + bh * 0.16, cx + n * 3.1, top + bh * 0.3, cx + n * 2.3, top + bh * 0.19);
    g.bezierCurveTo(cx + n * 1.9, top + bh * 0.06, cx + n * 1.3, top - 2, cx + n, top + 8);
    g.closePath();
    const lg = g.createLinearGradient(cx - n, 0, cx + n * 3.4, 0);
    lg.addColorStop(0, mixColor(red, '#ffffff', 0.35));
    lg.addColorStop(1, mixColor(red, '#000000', 0.18));
    g.fillStyle = lg;
    g.fill();
  } else {
    const gr = g.createRadialGradient(cx - rad * 0.35, by - rad * 0.4, rad * 0.1, cx, by, rad * 1.1);
    gr.addColorStop(0, mixColor(red, '#ffffff', 0.6));
    gr.addColorStop(0.45, red);
    gr.addColorStop(1, mixColor(red, '#000000', 0.3));
    g.beginPath();
    g.moveTo(cx - neck * 0.45, top + 2);
    g.bezierCurveTo(cx - neck * 0.5, top - rad * 0.3, cx - rad * 1.12, by + rad * 0.55, cx - rad, by);
    g.arc(cx, by, rad, Math.PI, 0);
    g.bezierCurveTo(cx + rad * 1.12, by + rad * 0.55, cx + neck * 0.5, top - rad * 0.3, cx + neck * 0.45, top + 2);
    g.closePath();
    g.fillStyle = gr;
    g.fill();
  }
  g.restore();
  // Flasche mit Hefelösung
  const glass = (): void => {
    g.beginPath();
    g.moveTo(cx - neck / 2, top);
    g.lineTo(cx - neck / 2, top + bh * 0.16);
    g.bezierCurveTo(cx - neck / 2, sh - bh * 0.04, cx - bw / 2, sh - bh * 0.06, cx - bw / 2, sh + bh * 0.08);
    g.lineTo(cx - bw / 2, floor - 8);
    g.quadraticCurveTo(cx - bw / 2, floor, cx - bw / 2 + 8, floor);
    g.lineTo(cx + bw / 2 - 8, floor);
    g.quadraticCurveTo(cx + bw / 2, floor, cx + bw / 2, floor - 8);
    g.lineTo(cx + bw / 2, sh + bh * 0.08);
    g.bezierCurveTo(cx + bw / 2, sh - bh * 0.06, cx + neck / 2, sh - bh * 0.04, cx + neck / 2, top + bh * 0.16);
    g.lineTo(cx + neck / 2, top);
    g.closePath();
  };
  glass();
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.12 : 0.45);
  g.fill();
  g.save();
  glass();
  g.clip();
  const ly = floor - bh * 0.42;
  const yeast = g.createLinearGradient(0, ly, 0, floor);
  yeast.addColorStop(0, v.th.dark ? '#a98f63' : '#e7d3a6');
  yeast.addColorStop(1, v.th.dark ? '#8b7349' : '#cfb47c');
  g.fillStyle = yeast;
  g.fillRect(cx - bw / 2, ly, bw, floor - ly);
  const speed = !v.hide && s.run !== null && s.run < 1 ? yeastGas(min + 1, s.t, s.sugar) - yeastGas(min, s.t, s.sugar) : 0;
  const n = Math.round(Math.min(1, speed / 6) * 22);
  for (let i = 0; i < n; i++) {
    const u = (v.time * (0.5 + (i % 5) * 0.08) + i * 0.37) % 1;
    g.beginPath();
    g.arc(cx - bw * 0.42 + ((i * 0.618) % 1) * bw * 0.84, floor - 4 - u * (floor - ly - 4), 1.6 + (i % 3), 0, Math.PI * 2);
    g.fillStyle = withAlpha('#ffffff', 0.75);
    g.fill();
  }
  // Schaum
  if (n > 2) {
    g.fillStyle = withAlpha('#fffaf0', 0.85);
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.arc(cx - bw / 2 + ((i + 0.5) / 12) * bw, ly, 4 + (i % 3), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  glass();
  g.strokeStyle = withAlpha(v.th.dark ? '#dbe6f5' : '#5f7690', 0.75);
  g.lineWidth = 2;
  g.stroke();
  // Wasser vor der Flasche, Rand der Wanne
  tubPath();
  g.fillStyle = withAlpha(water, 0.2);
  g.fill();
  g.strokeStyle = withAlpha(v.th.dark ? '#dbe6f5' : '#5f7690', 0.8);
  g.lineWidth = 2.5;
  g.stroke();
  const th = v.image('therm');
  const thH = bh * 0.86;
  if (th) g.drawImage(th, tub.x + tub.w - bw * 0.42, floor - thH - 4, (thH * th.width) / th.height, thH);
  const tag = `${v.fmt.num(s.t, 0)} °C`;
  plate(v, { x: r.x + 10, y: r.y + 10, w: 74, h: 28 }, tag, mixColor(v.th.series[0]!, v.th.series[1]!, Math.min(1, s.t / 60)), 14.5, true);
  const sug = T(v, `${v.fmt.num(s.sugar, 1)} g Zucker`, `${v.fmt.num(s.sugar, 1)} g of sugar`);
  plate(v, { x: r.x + r.w - 112, y: r.y + 10, w: 102, h: 28 }, sug, v.th.series[3]!, 13.5, true);
  const clock = s.run === null ? T(v, 'Bereit', 'Ready') : `${v.fmt.num(Math.round(min), 0)} min`;
  plate(v, { x: r.x + 10, y: r.y + 44, w: 74, h: 26 }, clock, v.th.muted, 13.5);
}

export function drawYeast(v: PanelView, r: Rect, s: YeastView): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const a: Rect = { x: f.pad, y: f.pad, w: f.narrow ? W : W * 0.44, h: f.narrow ? H * 0.47 : H };
  const textH = f.narrow ? 78 : 104;
  const rx = f.narrow ? f.pad : a.x + a.w + f.gap;
  const rw = f.narrow ? W : W - a.w - f.gap;
  const ry = f.narrow ? a.y + a.h + f.gap : f.pad;
  const b: Rect = { x: rx, y: ry, w: rw, h: r.h - f.pad - ry - textH - f.gap };
  const t: Rect = { x: rx, y: b.y + b.h + f.gap, w: rw, h: textH };
  fluidCard(v, a, () => bottle(v, a, s));
  const acc = v.th.series[1]!;
  const ax = chart(v, b, { title: T(v, 'Kohlenstoffdioxid im Ballon', 'Carbon dioxide in the balloon'), short: T(v, 'CO₂ im Ballon', 'CO₂ in the balloon'), accent: acc, x1: YEAST_MINUTES, y1: MAX_ML, xTicks: [0, 10, 20, 30, 40, 50, 60], yTicks: [0, 100, 200, 300, 400, 500, 600], xLabel: T(v, 'Zeit in min', 'time in min'), yLabel: 'mL' });
  (v.hide ? [] : s.done).forEach((d, i) => {
    const col = v.th.series[[0, 2, 3, 4, 5][i % 5]!]!;
    curve(v, ax, YEAST_MINUTES, (x) => yeastGas(x, d.t, d.sugar), withAlpha(col, 0.75), { width: 2, dash: [6, 4] });
    const end = yeastGas(YEAST_MINUTES, d.t, d.sugar);
    label(v, `${v.fmt.num(d.t, 0)} °C, ${v.fmt.num(d.sugar, 1)} g`, ax.right - 4, ax.Y(end) - 9, { size: 11.5, align: 'right', color: col, halo: true });
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 12 }, T(v, 'Skizziere deine Vermutung im Heft', 'Sketch your guess in your notebook'));
  else if (s.run !== null) {
    const now = s.run * YEAST_MINUTES;
    if (now > 0.3) curve(v, ax, now, (x) => yeastGas(x, s.t, s.sugar), acc, { width: 3.2 });
    ball(v, ax.X(now), ax.Y(yeastGas(now, s.t, s.sugar)), 6, acc);
  }
  card(v, t);
  const ml = Math.round(yeastGas(YEAST_MINUTES, s.t, s.sugar));
  const text =
    s.run !== 1
      ? T(v, 'Flasche mit Hefe und Traubenzuckerlösung im Wasserbad. Stelle Temperatur und Zucker ein, vermute und starte den Versuch.', 'Bottle with yeast and glucose solution in a water bath. Set temperature and sugar, make a guess and start the experiment.')
      : v.hide
        ? T(v, 'Die Stunde ist um. Wie voll ist der Ballon? Vermute, dann decke auf.', 'The hour is over. How full is the balloon? Guess, then reveal.')
        : s.sugar === 0
          ? T(v, 'Ohne Zucker entsteht kein Gas: Die Hefe hat nichts zu vergären. Dieser Kontrollversuch zeigt, dass das CO₂ aus dem Zucker kommt.', 'Without sugar no gas forms: the yeast has nothing to ferment. This control shows that the CO₂ comes from the sugar.')
          : s.t >= 50
            ? T(v, `Nur etwa ${ml} mL: Bei dieser Hitze verlieren die Enzyme der Hefe ihre Form.`, `Only about ${ml} mL: in this heat the enzymes of the yeast lose their shape.`)
            : s.t <= 12
              ? T(v, `Nur etwa ${ml} mL: In der Kälte arbeitet die Hefe sehr langsam. Darum geht Teig im Kühlschrank langsam.`, `Only about ${ml} mL: in the cold the yeast works very slowly. That is why dough rises slowly in the fridge.`)
              : T(v, `Etwa ${ml} mL CO₂ in einer Stunde. Ändere nur eine Sache und wiederhole den Versuch.`, `About ${ml} mL of CO₂ in one hour. Change only one thing and repeat the experiment.`);
  paragraph(v, `${text} ${T(v, 'Modellwerte.', 'Model values.')}`, t.x + 14, t.y + 11, t.w - 28, { size: 14, maxH: t.h - 18 });
}

/* ---------- Muskeln beim Sport ---------- */

export function drawSport(v: PanelView, r: Rect, sec: number, set: (s: number) => void): void {
  const g = v.g;
  const c = C(v);
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const a: Rect = { x: f.pad, y: f.pad, w: f.narrow ? W : W * 0.42, h: f.narrow ? H * 0.47 : H };
  const b: Rect = f.narrow ? { x: f.pad, y: a.y + a.h + f.gap, w: W, h: H - a.h - f.gap } : { x: a.x + a.w + f.gap, y: f.pad, w: W - a.w - f.gap, h: H };
  const aer = aerobicShare(sec);
  const acc = v.th.series[2]!;
  card(v, a, acc);
  const dur = sec < 60 ? `${v.fmt.num(sec, 0)} s` : `${Math.floor(sec / 60)} min${sec % 60 ? ` ${Math.round(sec % 60)} s` : ''}`;
  const y = cardTitle(v, a, T(v, `So schnell wie möglich: ${dur}`, `As fast as possible: ${dur}`), acc, dur);
  // Straße mit Radfahrer
  const sceneH = f.narrow ? a.h * 0.44 : a.h * 0.4;
  const s: Rect = { x: a.x + 10, y: y + 2, w: a.w - 20, h: sceneH };
  g.save();
  roundRect(g, s.x, s.y, s.w, s.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, s.y, 0, s.y + s.h);
  sky.addColorStop(0, v.th.dark ? '#1b2b40' : '#bfe0f7');
  sky.addColorStop(1, v.th.dark ? '#26384c' : '#eaf6fd');
  g.fillStyle = sky;
  g.fillRect(s.x, s.y, s.w, s.h);
  const ground = s.y + s.h * 0.8;
  g.fillStyle = v.th.dark ? '#2c4631' : '#9ccb86';
  g.beginPath();
  g.moveTo(s.x, ground);
  for (let i = 0; i <= 24; i++) g.lineTo(s.x + (i / 24) * s.w, ground - 14 - Math.sin(i * 0.5 + (v.still ? 0 : v.time * 0.35)) * 8);
  g.lineTo(s.x + s.w, ground);
  g.fill();
  g.fillStyle = v.th.dark ? '#3a3f47' : '#8d949d';
  g.fillRect(s.x, ground, s.w, s.h);
  g.strokeStyle = withAlpha('#ffffff', 0.8);
  g.lineWidth = 3;
  g.setLineDash([22, 18]);
  g.lineDashOffset = v.still ? 0 : (v.time * (150 - sec * 0.3)) % 40;
  g.beginPath();
  g.moveTo(s.x, ground + s.h * 0.13);
  g.lineTo(s.x + s.w, ground + s.h * 0.13);
  g.stroke();
  g.restore();
  const rh = s.h * 0.84;
  photo(v, 'rider', { x: s.x + s.w / 2 - rh * 0.7, y: s.y + s.h * 0.94 - rh, w: rh * 1.4, h: rh });
  // Anteile als Balken
  let yy = s.y + s.h + 12;
  const x = a.x + 14;
  const w = a.w - 28;
  const parts = [
    [T(v, 'Zellatmung (mit O₂)', 'Respiration (with O₂)'), aer, v.th.series[0]!],
    [T(v, 'ohne Sauerstoff', 'without oxygen'), 100 - aer, v.th.series[1]!],
  ] as const;
  for (const [name, val, col] of parts) {
    label(v, name, x, yy + 7, { size: fit(v, name, 13, w - 52) });
    label(v, v.hide ? '? %' : `${v.fmt.num(val, 0)} %`, x + w, yy + 7, { size: 14, weight: 750, align: 'right' });
    roundRect(g, x, yy + 17, w, 9, 4.5);
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fill();
    if (!v.hide) {
      roundRect(g, x, yy + 17, (w * val) / 100, 9, 4.5);
      g.fillStyle = col;
      g.fill();
    }
    yy += 37;
  }
  const text = v.hide
    ? T(v, 'Woher kommt das ATP bei einem kurzen Sprint, woher bei mehreren Minuten?', 'Where does the ATP come from in a short sprint, and where over several minutes?')
    : sec <= 25
      ? T(v, 'Ein kurzer Sprint läuft fast ohne Sauerstoff: erst mit dem Vorrat Kreatinphosphat, dann mit Milchsäuregärung. Beides ist schnell, hält aber nicht lange.', 'A short sprint runs almost without oxygen: first on stored creatine phosphate, then on lactic acid fermentation. Both are fast but do not last.')
      : sec <= 90
        ? T(v, 'Beide Wege arbeiten zugleich. Nach gut einer Minute liefert die Zellatmung schon die Hälfte.', 'Both pathways work at the same time. After a little more than a minute respiration already supplies half.')
        : T(v, 'Jetzt liefert vor allem die Zellatmung das ATP. Darum atmen wir schneller. Das Lactat wird in Herz, Muskeln und Leber weiterverwertet.', 'Now respiration supplies most of the ATP. That is why we breathe faster. Lactate is used further in the heart, muscles and liver.');
  if (a.y + a.h - yy > 24) paragraph(v, text, x, yy, w, { size: 13.5, maxH: a.y + a.h - yy - 8 });

  const ax = chart(v, b, {
    title: T(v, 'Anteil der Zellatmung an der Energie', 'Share of respiration in the energy supply'),
    short: T(v, 'Anteil der Zellatmung', 'Share of respiration'),
    accent: v.th.series[0]!,
    x1: 240,
    y1: 100,
    xTicks: [0, 30, 60, 90, 120, 150, 180, 210, 240],
    yTicks: [0, 20, 40, 60, 80, 100],
    xLabel: T(v, 'Dauer der Anstrengung in s', 'duration of the effort in s'),
    yLabel: '%',
    extraBottom: 18,
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 12 }, T(v, 'Kurve verdeckt: erst selbst überlegen', 'Curve hidden: think first'));
  else {
    curve(v, ax, 240, aerobicShare, v.th.series[0]!, { x0: 10, fill: true });
    label(v, T(v, 'Zellatmung', 'respiration'), ax.X(190), ax.Y(34), { size: 13, weight: 650, align: 'center', halo: true });
    label(v, T(v, 'ohne O₂', 'without O₂'), ax.X(48), ax.Y(78), { size: 13, weight: 650, align: 'center', color: c.o2, halo: true });
  }
  handle(v, ax, sec, v.hide ? null : aer, v.th.series[0]!);
  v.grab('sec', { x: ax.left - 8, y: ax.top - 8, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 24 }, (px) => set(Math.max(10, Math.min(240, ax.invX(px)))));
  const src = T(v, 'Mittelwerte aus Messungen (Gastin 2001), gerundet', 'Averages from measurements (Gastin 2001), rounded');
  label(v, src, b.x + 14, ax.bottom + 31, { size: fit(v, src, 11.5, b.w - 24), color: v.th.muted });
}
