/** „Torwinkel“, „Rutschende Leiter“ und „Balken aus einem Stamm“. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { rightMark, wedge } from './scene-figure';
import { num } from '../../../sim-core/math';
import { cards, dot, line, split, tag, type Grip, type Row, type View } from '../../../sim-core/math-view';
import { arcPos, beam, goalCircle, GOAL, LADDER, ladder, onArc } from './views';

type Img = HTMLImageElement | undefined;
const clipBox = (v: View, r: Rect, draw: () => void, radius = 12) => {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  draw();
  v.g.restore();
};

/* ───── Torwinkel ───── */

export interface GoalState {
  x: number;
  y: number;
  others: boolean;
  secret: boolean;
  ball: Img;
  setBall: (x: number, y: number) => void;
}

export function drawGoal(v: View, W: number, H: number, s: GoalState): Grip {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.62, 0.5);
  const box: Rect = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const q = goalCircle(s.x, s.y);
  // Tor oben, Feld darunter; der ganze Bogen soll ins Bild passen
  const u = Math.min(box.w / 15, box.h / 12.4);
  const X = (x: number) => box.x + box.w / 2 + x * u;
  const Y = (y: number) => box.y + 2 * u + y * u;
  const gold = '#ffd34d';
  const post: [readonly [number, number], readonly [number, number]] = [[X(-GOAL), Y(0)], [X(GOAL), Y(0)]];
  const P = [X(s.x), Y(s.y)] as const;
  const M = [X(0), Y(q.k)] as const;
  clipBox(v, box, () => {
    // Rasen mit Mähstreifen
    for (let k = 0; k * 2 * u < box.h + 2 * u; k++) {
      g.fillStyle = k % 2 ? (th.dark ? '#245c33' : '#4f9a55') : th.dark ? '#1f512d' : '#59a65f';
      g.fillRect(box.x, Y(-2) + k * 2 * u, box.w, 2 * u + 1);
    }
    const chalk = 'rgba(255,255,255,0.9)';
    line(v, box.x, Y(0), box.x + box.w, Y(0), chalk, 3);
    dot(v, X(0), Y(8), 3, '#ffffff');
    // Netz hinter der Torlinie
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fillRect(X(-GOAL), Y(-1.3), 2 * GOAL * u, 1.3 * u);
    for (let k = 0; k <= 10; k++) line(v, X(-GOAL + k * 0.5), Y(-1.3), X(-GOAL + k * 0.5), Y(0), 'rgba(255,255,255,0.45)');
    for (let k = 1; k <= 3; k++) line(v, X(-GOAL), Y(-1.3 + k * 0.33), X(GOAL), Y(-1.3 + k * 0.33), 'rgba(255,255,255,0.45)');
    line(v, X(-GOAL), Y(-1.3), X(GOAL), Y(-1.3), chalk, 2);
    line(v, X(-GOAL), Y(-1.3), X(-GOAL), Y(0), chalk, 2);
    line(v, X(GOAL), Y(-1.3), X(GOAL), Y(0), chalk, 2);
    line(v, X(-GOAL), Y(0), X(GOAL), Y(0), '#ffffff', 5);
    // Schussfeld
    g.beginPath();
    g.moveTo(P[0], P[1]);
    g.lineTo(post[0][0], post[0][1]);
    g.lineTo(post[1][0], post[1][1]);
    g.closePath();
    g.fillStyle = 'rgba(255,211,77,0.28)';
    g.fill();
    // Kreis durch Pfosten und Ball
    g.save();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.4;
    g.setLineDash([8, 5]);
    g.beginPath();
    g.arc(M[0], M[1], q.r * u, 0, 2 * Math.PI);
    g.stroke();
    g.restore();
    for (const b of post) {
      line(v, P[0], P[1], b[0], b[1], gold, 2.6);
      dot(v, b[0], b[1], 6, '#ffffff');
    }
    if (!s.secret) {
      for (const b of post) line(v, M[0], M[1], b[0], b[1], 'rgba(255,255,255,0.75)', 1.8, [5, 4]);
      dot(v, M[0], M[1], 5, '#ffffff');
    }
  });
  const text = s.secret ? 'γ = ?' : `${num(q.gamma, lang, 1)}°`;
  const ballAt = (px: number, py: number, k: number, alpha = 1) => {
    const d = Math.max(20, u * 0.95) * k;
    if (s.ball) drawImageDimmed(g, s.ball, (th.dark ? 0.9 : 1) * alpha, px - d / 2, py - d / 2, d, d);
    else dot(v, px, py, d / 2, '#ffffff');
  };
  if (s.others) {
    // Drei weitere Plätze auf demselben Bogen, weit genug weg vom Ball
    const here = arcPos(q.k, [s.x, s.y]);
    for (const t of [0.2, 0.5, 0.8].map((k) => (Math.abs(k - here) < 0.11 ? k + (k < 0.5 ? 0.16 : -0.16) : k))) {
      const a = onArc(q.k, t);
      const [px, py] = [X(a[0]), Y(a[1])];
      if (px < box.x + 12 || px > box.x + box.w - 12 || py > box.y + box.h - 12 || py < Y(0.4)) continue;
      for (const b of post) line(v, px, py, b[0], b[1], 'rgba(255,255,255,0.5)', 1.4);
      ballAt(px, py, 0.75, 0.75);
      if (!s.secret && Math.hypot(px - P[0], py - P[1]) > 90) tag(v, text, px + (a[0] < 0 ? -30 : 30), py + 4, box, { size: 12.5 });
    }
  }
  wedge(v, P, post[0], post[1], 34, gold);
  ballAt(P[0], P[1], 1);
  tag(v, text, P[0], P[1] + Math.max(22, u * 0.5 + 16), box, { size: 16 });
  if (!s.secret) tag(v, 'M', M[0] + 15, M[1] + 2, box, { size: 14 });

  const right = Math.abs(q.gamma - 90) < 1e-6;
  const rows: Row[] = s.secret
    ? [{ text: say('Der Ball wandert auf dem Kreis. Ändert sich der Torwinkel? Vermute zuerst.', 'The ball moves along the circle. Does the shooting angle change? Make a guess first.'), bold: true }]
    : [
        { text: say('Auf dem ganzen Bogen sieht man das Tor unter demselben Winkel.', 'From the whole arc you see the goal under the same angle.') },
        { text: say(`Am Mittelpunkt M ist er doppelt so groß: ${v.fmt.rel(2 * q.gamma, 1)} ${num(2 * q.gamma, lang, 1)}°`, `At the centre M it is twice as big: ${v.fmt.rel(2 * q.gamma, 1)} ${num(2 * q.gamma, lang, 1)}°`), bold: true },
      ];
  cards(v, side, [
    { title: say('Torwinkel γ', 'Shooting angle γ'), accent: th.series[3]!, rows: [{ text: s.secret ? 'γ = ?' : `γ ${v.fmt.rel(q.gamma, 1)} ${num(q.gamma, lang, 1)}°`, big: true }, { text: say(`Ball ${num(s.y, lang)} m vor der Torlinie, Tor 5 m breit`, `ball ${num(s.y, lang)} m from the goal line, goal 5 m wide`), muted: true }] },
    { title: say('Kreis durch Pfosten und Ball', 'Circle through posts and ball'), accent: th.series[0]!, rows },
    ...(s.secret
      ? []
      : [
          {
            title: say('Und Thales?', 'And Thales?'),
            accent: th.series[2]!,
            rows: [
              right
                ? { text: say('Genau hier: M liegt auf der Torlinie, das Tor ist der Durchmesser. γ = 90°.', 'Right here: M lies on the goal line, the goal is the diameter. γ = 90°.'), bold: true }
                : { text: say('Rückt M auf die Torlinie, ist das Tor der Durchmesser und γ = 90°.', 'When M reaches the goal line, the goal is the diameter and γ = 90°.') },
            ],
          },
        ]),
  ]);
  return { x: P[0], y: P[1], drag: (px, py) => s.setBall((px - X(0)) / u, (py - Y(0)) / u) };
}

/* ───── Rutschende Leiter ───── */

export function drawLadder(v: View, W: number, H: number, s: { x: number; secret: boolean; img: Img; setX: (x: number) => void }): Grip {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.58, 0.52);
  const box: Rect = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const wall = Math.max(26, box.w * 0.09);
  const u = Math.min((box.w - wall - 26) / 4.3, (box.h - 56) / 4.3);
  const E = [box.x + wall + Math.max(0, (box.w - wall - 26 - 4.3 * u) / 2), box.y + box.h - 34] as const;
  const X = (x: number) => E[0] + x * u;
  const Y = (y: number) => E[1] - y * u;
  const q = ladder(s.x);
  const violet = th.series[4]!;
  const gold = th.series[3]!;
  clipBox(v, box, () => {
    g.fillStyle = th.dark ? '#1b2a40' : '#e4f1fb';
    g.fillRect(box.x, box.y, box.w, box.h);
    // Ziegelwand
    g.fillStyle = th.dark ? '#6d4438' : '#c98a72';
    g.fillRect(box.x, box.y, E[0] - box.x, box.h);
    const bh = 15;
    for (let k = 0; E[1] - k * bh > box.y; k++) {
      const y = E[1] - k * bh;
      line(v, box.x, y, E[0], y, withAlpha(th.bg, 0.55), 1.4);
      for (let x = E[0] - (k % 2 ? 17 : 34); x > box.x; x -= 34) line(v, x, y, x, y - bh, withAlpha(th.bg, 0.55), 1.4);
    }
    g.fillStyle = th.dark ? '#4a5261' : '#a9b2bd';
    g.fillRect(box.x, E[1], box.w, box.y + box.h - E[1]);
  });
  const top = [X(0), Y(q.h)] as const;
  const foot = [X(s.x), Y(0)] as const;
  const mid = [X(q.mid[0]), Y(q.mid[1])] as const;
  const R = (LADDER / 2) * u;
  // Leiter vom Fuß zur Wand: Foto steht senkrecht, 198 × 1600
  const len = LADDER * u;
  const lw = Math.min(26, (len * 198) / 1600 + 6);
  // Der linke Holm liegt auf der Strecke vom Fuß zur Wand
  g.save();
  g.translate(foot[0], foot[1]);
  g.rotate(-Math.atan2(s.x, q.h));
  if (s.img) drawImageDimmed(g, s.img, th.dark ? 0.9 : 1, 0, -len, lw, len);
  else {
    g.fillStyle = gold;
    g.fillRect(-4, -len, 8, len);
  }
  g.restore();
  if (!s.secret) {
    // Thaleskreis über der Leiter (dünn) und Bahn der Mitte (kräftig)
    clipBox(v, box, () => {
      g.save();
      g.strokeStyle = withAlpha(violet, 0.6);
      g.lineWidth = 1.6;
      g.setLineDash([6, 5]);
      g.beginPath();
      g.arc(mid[0], mid[1], R, 0, 2 * Math.PI);
      g.stroke();
      g.restore();
      g.strokeStyle = gold;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(E[0], E[1], R, -Math.PI / 2, 0);
      g.stroke();
    });
    line(v, E[0], E[1], mid[0], mid[1], violet, 2.6);
    tag(v, '2 m', (E[0] + mid[0]) / 2 + 4, (E[1] + mid[1]) / 2 + 2, box, { size: 14, color: violet });
  }
  if (q.h > 0.5 && s.x > 0.5) rightMark(v, E, top, foot, 18, th.series[2]!);
  dot(v, mid[0], mid[1], 7, violet);
  tag(v, 'M', mid[0] + 18, mid[1] - 12, box, { size: 15, color: violet });
  tag(v, 'E', E[0] - 14, E[1] + 16, box, { size: 15 });
  tag(v, `${num(s.x, lang, 1)} m`, X(s.x / 2), E[1] + 17, box, { size: 13.5 });
  dot(v, foot[0], foot[1], 8, th.series[0]!);
  cards(v, side, [
    { title: say('Die Leiter rutscht', 'The ladder slides'), accent: th.series[0]!, rows: [{ text: say('Sie ist 4 m lang. Auf welcher Linie bewegt sich ihre Mitte M?', 'It is 4 m long. Along which line does its midpoint M move?') }] },
    ...(s.secret
      ? [{ title: say('Deine Vermutung', 'Your guess'), accent: gold, rows: [{ text: say('Gerade, Bogen nach innen oder Bogen nach außen?', 'Straight, curved inwards or curved outwards?'), bold: true }] }]
      : [
          {
            title: say('Umkehrung des Satzes', 'Converse of the theorem'),
            accent: violet,
            rows: [
              { text: say('In der Ecke E ist ein rechter Winkel. Also liegt E auf dem Thaleskreis über der Leiter.', 'There is a right angle in the corner E. So E lies on the Thales circle over the ladder.') },
              { text: say('|ME| = 4 m : 2 = 2 m', '|ME| = 4 m : 2 = 2 m'), bold: true, color: violet },
            ],
          },
          { title: say('Ergebnis', 'Result'), accent: gold, rows: [{ text: say('M bleibt immer 2 m von E entfernt: Die Bahn ist ein Viertelkreis.', 'M always stays 2 m from E: its path is a quarter circle.'), bold: true }, { text: say(`Höhe an der Wand: √(4² − ${num(s.x, lang, 1)}²) ${v.fmt.rel(q.h, 2)} ${num(q.h, lang, 2)} m`, `Height on the wall: √(4² − ${num(s.x, lang, 1)}²) ${v.fmt.rel(q.h, 2)} ${num(q.h, lang, 2)} m`), optional: true }] },
        ]),
  ]);
  return { x: foot[0], y: foot[1], drag: (px) => s.setX((px - E[0]) / u) };
}

/* ───── Balken aus einem Stamm ───── */

export function drawBeam(v: View, W: number, H: number, s: { d: number; b: number; secret: boolean; wood: Img; setB: (b: number) => void }): Grip {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.56, 0.5);
  const cx = scene.x + scene.w / 2;
  const cy = scene.y + scene.h / 2 + 2;
  const q = beam(s.d, s.b);
  // Dünne Stämme sind im Bild auch kleiner
  const R = (Math.min(scene.w, scene.h) / 2 - 16) * (0.62 + (0.38 * s.d) / 60);
  const u = R / (s.d / 2);
  const gold = th.series[3]!;
  const green = th.series[2]!;
  // Rinde und Jahresringe
  const ring = (r: number, color: string, width = 0) => {
    g.beginPath();
    g.arc(cx, cy, r, 0, 2 * Math.PI);
    if (width) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
  };
  ring(R + 9, th.dark ? '#4b3222' : '#6b4a31');
  ring(R, th.dark ? '#9c7247' : '#d9ae78');
  for (let k = 1; k < 14; k++) ring((R * k) / 14, withAlpha(th.dark ? '#5d3f22' : '#9c6b3a', 0.45), k % 3 ? 1.1 : 1.8);
  const [bw, bh] = [(s.b / 2) * u, (q.h / 2) * u];
  const rect = { x: cx - bw, y: cy - bh, w: 2 * bw, h: 2 * bh };
  g.save();
  g.beginPath();
  g.rect(rect.x, rect.y, rect.w, rect.h);
  g.clip();
  if (s.wood) drawImageDimmed(g, s.wood, th.dark ? 0.72 : 1, cx - R, cy - R, 2 * R, 2 * R);
  else {
    g.fillStyle = th.dark ? '#b98d5b' : '#f0cd9b';
    g.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  g.restore();
  const ink = '#2b1a0c';
  g.strokeStyle = ink;
  g.lineWidth = 2.4;
  g.strokeRect(rect.x, rect.y, rect.w, rect.h);
  const corner = [[cx - bw, cy - bh], [cx + bw, cy - bh], [cx + bw, cy + bh], [cx - bw, cy + bh]] as const;
  if (Math.min(bw, bh) > 20) for (let k = 0; k < 4; k++) rightMark(v, corner[k]!, corner[(k + 1) % 4]!, corner[(k + 3) % 4]!, 15, th.dark ? '#0b5d33' : green);
  line(v, corner[3][0], corner[3][1], corner[1][0], corner[1][1], ink, 2.4, [8, 5]);
  dot(v, cx, cy, 5, ink);
  const all: Rect = { x: 2, y: 2, w: scene.w - 4, h: scene.h - 4 };
  tag(v, `d = ${num(s.d, lang)} cm`, cx - bw * 0.42, cy + bh * 0.42, all, { size: 14 });
  tag(v, `b = ${num(s.b, lang)} cm`, cx, cy + bh + 4, all, { size: 14, color: th.series[0] });
  tag(v, s.secret ? 'h = ?' : `h ${v.fmt.rel(q.h, 1)} ${num(q.h, lang, 1)} cm`, cx - bw, cy - bh * 0.25, all, { size: 14, color: th.series[1] });
  dot(v, corner[1][0], corner[1][1], 9, gold);
  cards(v, side, [
    { title: say('Vier rechte Winkel', 'Four right angles'), accent: green, rows: [{ text: say('Alle Ecken liegen auf dem Rand. Die Diagonale geht durch die Mitte, sie ist der Durchmesser. Nach Thales ist jede Ecke rechtwinklig.', 'All corners lie on the edge. The diagonal passes through the centre, it is the diameter. By Thales every corner is a right angle.') }] },
    { title: say('Wie hoch wird der Balken?', 'How tall is the beam?'), accent: th.series[1]!, rows: s.secret ? [{ text: 'h = √(d² − b²) = ?', bold: true }] : [{ text: 'h = √(d² − b²)' }, { text: `h = √(${s.d}² − ${s.b}²) ${v.fmt.rel(q.h, 1)} ${num(q.h, lang, 1)} cm`, bold: true }] },
    {
      title: say('Wie viel Holz wird genutzt?', 'How much wood is used?'),
      accent: gold,
      rows: s.secret
        ? [{ text: say('Bei welcher Breite ist der Balken am größten?', 'Which width gives the largest beam?'), bold: true }]
        : [{ text: say(`${num(q.area, lang, 0)} cm² von ${num(q.log, lang, 0)} cm² ≈ ${num(q.share * 100, lang, 0)} %`, `${num(q.area, lang, 0)} cm² of ${num(q.log, lang, 0)} cm² ≈ ${num(q.share * 100, lang, 0)}%`), bold: true }, { text: say('Am meisten beim Quadrat: etwa 64 %.', 'Most for a square: about 64%.'), optional: true }],
    },
  ]);
  return { x: corner[1][0], y: corner[1][1], drag: (px) => s.setB((2 * (px - cx)) / u) };
}
