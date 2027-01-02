/** Venusfliegenfalle: Sinneshaare berühren, Zählwerk mitlesen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, photo, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { closed, counted, DIGEST, trap, WINDOW } from './model';
import { colors, lines, spine, tube } from './draw';

export interface TrapState {
  n: number;
  dt: number;
  /** Zuklappen 0 (offen) bis 1 */
  shut: number;
  /** Sekunden seit dem ersten Reiz, null ohne laufende Uhr */
  since: number | null;
}

function leaves(v: PanelView, cx: number, base: number, L: number, shut: number, digest: boolean): void {
  const g = v.g;
  const c = colors(v);
  const open = 44 * (1 - shut) + 3;
  for (const side of [-1, 1] as const) {
    g.save();
    g.translate(cx, base);
    g.rotate((side * open * Math.PI) / 180);
    g.scale(side, 1);
    // Lappen nach außen gewölbt, Innenseite bei x = 0
    const W = L * 0.36;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(W * 1.25, -L * 0.02, W * 1.35, -L * 0.82, W * 0.2, -L);
    g.bezierCurveTo(-W * 0.05, -L * 0.7, -W * 0.05, -L * 0.3, 0, 0);
    const gr = g.createLinearGradient(0, -L * 0.5, W, -L * 0.5);
    gr.addColorStop(0, mixColor(c.red, '#ffffff', digest ? 0.02 : 0.15));
    gr.addColorStop(0.55, mixColor(c.red, '#000000', 0.15));
    gr.addColorStop(0.8, c.green);
    gr.addColorStop(1, mixColor(c.green, '#000000', 0.3));
    g.fillStyle = gr;
    g.fill();
    // Randborsten, gekrümmt über den Rand nach innen
    g.strokeStyle = mixColor(c.green, '#ffffc0', 0.3);
    g.lineCap = 'round';
    g.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const px = W * 0.2 * (1 - t) + W * 0.9 * t * (1 - t) * 2.2;
      const py = -L * (1 - t * 0.55);
      g.beginPath();
      g.moveTo(px, py);
      g.quadraticCurveTo(px - W * 0.15, py - L * 0.14, px - W * 0.42, py - L * 0.14 + (i === 0 ? -L * 0.02 : 0));
      g.stroke();
    }
    g.restore();
  }
}

/** Lage eines Sinneshaares auf der Innenseite */
function hairPos(cx: number, base: number, L: number, shut: number, side: number, f: number) {
  const a = ((44 * (1 - shut) + 3) * Math.PI) / 180;
  const x = cx + side * (Math.sin(a) * L * f + Math.cos(a) * L * 0.02);
  const y = base - Math.cos(a) * L * f + Math.sin(a) * L * 0.02;
  return { x, y };
}

export function drawTrap(v: PanelView, r: Rect, s: TrapState): void {
  const g = v.g;
  const c = colors(v);
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.55);
  const state = trap(s.n, s.dt);
  const known = !v.hide;
  const shut = known ? s.shut : 0;
  card(v, a);
  const yt = cardTitle(v, a, T(v, 'Fangblatt im Schnitt', 'Trap leaf, cut open'), undefined, T(v, 'Fangblatt', 'Trap leaf'));
  const cx = a.x + a.w / 2;
  const base = a.y + a.h - 70;
  const L = Math.min((base - yt - 36) / 1.12, a.w * 0.56);
  tube(v, spine(cx, a.y + a.h - 36, 0, a.y + a.h - 36 - base, 0), 22, 14, c.green);
  // Insekt zwischen den Lappen
  if (s.n > 0) {
    const fy = base - L * 0.5;
    g.save();
    g.fillStyle = v.th.dark ? '#c3ccd9' : '#2b3140';
    g.beginPath();
    g.ellipse(cx, fy, 8, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(cx, fy - 15, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = withAlpha(c.water, 0.4);
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + d * 13, fy + 3, 7, 14, -d * 0.7, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  leaves(v, cx, base, L, shut, state === 'verdaut');
  if (shut < 0.6)
    for (const side of [-1, 1])
      [0.34, 0.52, 0.7].forEach((fr, i) => {
        const p = hairPos(cx, base, L, shut, side, fr);
        g.strokeStyle = v.th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - side * L * 0.09, p.y - L * 0.035);
        g.stroke();
        g.beginPath();
        g.arc(p.x - side * L * 0.09, p.y - L * 0.035, 3, 0, Math.PI * 2);
        g.fillStyle = v.th.text;
        g.fill();
        v.hit(`hair-${side > 0 ? 'r' : 'l'}${i}`, { x: p.x - side * L * 0.09 - 12, y: p.y - L * 0.035 - 12, w: 24, h: 24 }, T(v, `Sinneshaar ${side < 0 ? 'links' : 'rechts'} ${i + 1} berühren`, `Touch trigger hair ${side < 0 ? 'left' : 'right'} ${i + 1}`));
      });
  const status = !known
    ? T(v, 'Klappt die Falle zu?', 'Will the trap close?')
    : state === 'offen'
      ? T(v, 'Tippe ein Sinneshaar an.', 'Tap a trigger hair.')
      : state === 'gemerkt'
        ? s.since === null
          ? T(v, 'Ein Reiz: Die Falle bleibt offen.', 'One stimulus: the trap stays open.')
          : s.since > WINDOW
            ? T(v, `${Math.floor(s.since)} s gewartet: zu lange.`, `Waited ${Math.floor(s.since)} s: too long.`)
            : T(v, `Noch einmal! ${Math.floor(s.since)} s seit dem Reiz`, `Again! ${Math.floor(s.since)} s since the stimulus`)
        : state === 'vergessen'
          ? T(v, 'Zu lange Pause: Die Falle bleibt offen.', 'Pause too long: the trap stays open.')
          : state === 'zu'
            ? T(v, 'Zugeklappt!', 'Shut!')
            : T(v, 'Zu, Verdauung beginnt.', 'Shut, digestion begins.');
  label(v, status, cx, a.y + a.h - 18, { size: fit(v, status, 14, a.w - 20, 700), weight: 700, align: 'center' });

  card(v, b, c.red);
  const yb = cardTitle(v, b, T(v, 'Zählwerk', 'Counter'), c.red);
  const x = b.x + 14;
  const w = b.w - 28;
  const count = known ? counted(s.n, s.dt) : Math.min(s.n, DIGEST);
  const d = Math.min(38, (w - 4 * 8) / DIGEST);
  for (let i = 0; i < DIGEST; i++) {
    const px = x + d / 2 + i * ((w - d) / (DIGEST - 1));
    const on = i < count && (known || i === 0);
    g.beginPath();
    g.arc(px, yb + d / 2, d / 2 - 1, 0, Math.PI * 2);
    g.fillStyle = on ? c.red : withAlpha(v.th.text, 0.08);
    g.fill();
    g.strokeStyle = on ? c.red : withAlpha(v.th.text, 0.3);
    g.lineWidth = 2;
    g.stroke();
    label(v, String(i + 1), px, yb + d / 2 + 1, { size: 14, weight: 700, align: 'center', color: on ? '#ffffff' : v.th.muted });
  }
  let y = yb + d + 8;
  label(v, T(v, '2: zuklappen', '2: shut'), x + d / 2 + (w - d) / 4, y + 6, { size: 12, align: 'center', color: v.th.muted });
  label(v, T(v, '5: verdauen', '5: digest'), x + w, y + 6, { size: 12, align: 'right', color: v.th.muted });
  y += 26;
  // Zeitstrahl für den Abstand
  const X = (t: number) => x + (t / 60) * w;
  label(v, T(v, `Abstand der Reize: ${s.dt} s`, `Time between stimuli: ${s.dt} s`), x, y + 6, { size: 13.5, weight: 700 });
  y += 20;
  roundRect(g, x, y, w, 14, 7);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  if (known) {
    roundRect(g, x, y, X(WINDOW) - x, 14, 7);
    g.fillStyle = withAlpha(c.green, 0.55);
    g.fill();
  }
  g.beginPath();
  g.arc(Math.max(x + 8, Math.min(x + w - 8, X(s.dt))), y + 7, 9, 0, Math.PI * 2);
  g.fillStyle = v.th.series[0]!;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  for (const t of [0, 30, 60]) label(v, `${t} s`, X(t), y + 28, { size: 12, align: t === 0 ? 'left' : t === 60 ? 'right' : 'center', color: v.th.muted });
  y += 44;
  const end = b.y + b.h - 8;
  const ph = Math.min(110, Math.max(0, end - y), w * 0.34);
  const has = ph > 60 && photo(v, 'flytrap', { x: b.x + b.w - ph - 10, y: end - ph, w: ph, h: ph });
  if (v.hide) {
    if (end - y > 60) veil(v, { x, y, w: has ? w - ph - 4 : w, h: end - y }, T(v, 'Wie zählt die Falle?', 'How does the trap count?'));
    return;
  }
  lines(
    v,
    [
      T(v, 'Meist sind zwei Reize innerhalb von etwa 30 Sekunden nötig. Selten genügt einer. Die Zeit hängt von der Temperatur ab.', 'Usually two stimuli within about 30 seconds are needed. Rarely one is enough. The time depends on temperature.'),
      closed(state) ? T(v, 'Jedes Zuklappen kostet Energie: nicht zum Spaß reizen.', 'Each snap costs energy: do not trigger it for fun.') : T(v, '„Zählen“ ist ein Bild: Es sind elektrische Signale.', '“Counting” is a picture: these are electrical signals.'),
    ],
    x,
    y,
    has ? w - ph - 6 : w,
    end,
    13,
  );
}
