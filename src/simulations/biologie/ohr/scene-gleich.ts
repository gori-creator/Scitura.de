/** Ansicht „Gleichgewicht“: Bogengang mit Gallertkuppel beim Drehen, Vorhofsäckchen beim Neigen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { palette } from './ear';
import { cupula, felt, headSpeed, MOVES, SPIN_END, T0, T1, type Move } from './model';
import { MOVE } from './names';

export interface GleichState {
  move: Move;
  /** Zeit im Ablauf in Sekunden */
  t: number;
  phase: number;
}

function hairCells(v: PanelView, x: number, y: number, w: number, bend: number): void {
  const g = v.g;
  g.fillStyle = mixColor(v.th.series[0]!, v.th.dark ? '#111827' : '#ffffff', 0.35);
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 1.5;
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const cx = x + ((i + 0.5) * w) / 7;
    roundRect(g, cx - w / 20, y, w / 10, w / 5.5, w / 30);
    g.fill();
    g.beginPath();
    for (const dx of [-3, 0, 3]) {
      g.moveTo(cx + dx, y);
      g.quadraticCurveTo(cx + dx, y - w / 14, cx + dx + bend, y - w / 7);
    }
    g.stroke();
  }
}

/** Ringförmiger Bogengang (von oben), Kuppel unten in der Erweiterung */
function ring(v: PanelView, r: Rect, s: GleichState): void {
  const g = v.g;
  const c = palette(v);
  const R = Math.max(30, Math.min(r.w * 0.34, r.h * 0.33));
  const cx = r.x + r.w / 2;
  const cy = r.y + R + R * 0.24 + 6;
  const W = R * 0.34;
  const turned = turnAngle(s.t);
  const d = cupula(s.t);
  // Wände und Flüssigkeit
  g.lineWidth = W + 5;
  g.strokeStyle = c.innerEdge;
  g.beginPath();
  g.arc(cx, cy, R, 0, 2 * Math.PI);
  g.stroke();
  g.lineWidth = W;
  g.strokeStyle = c.innerLight;
  g.stroke();
  // Erweiterung (Ampulle) unten
  g.beginPath();
  g.ellipse(cx, cy + R, R * 0.48, W * 0.95, 0, 0, 2 * Math.PI);
  g.fillStyle = c.innerLight;
  g.strokeStyle = c.innerEdge;
  g.lineWidth = 2.5;
  g.fill();
  g.stroke();
  // Teilchen in der Flüssigkeit: relativ zum Gang bewegen sie sich, wie die Kuppel ausgelenkt ist
  g.fillStyle = withAlpha(c.innerEdge, 0.8);
  const flow = flowAngle(s.t);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 2 * Math.PI - flow + turned;
    const dx = cx + Math.cos(a) * R;
    const dy = cy + Math.sin(a) * R;
    if (Math.abs(dx - cx) < R * 0.5 && dy > cy) continue;
    g.beginPath();
    g.arc(dx, dy + (i % 2 ? 1 : -1) * W * 0.18, Math.max(2, W * 0.08), 0, 2 * Math.PI);
    g.fill();
  }
  // Gallertkuppel: positiv ausgelenkt = gegen die Drehrichtung (der Kopf dreht im Uhrzeigersinn, unten also nach rechts)
  const base = cy + R + W * 0.72;
  const tip = cy + R - W * 0.82;
  const off = Math.max(-1, Math.min(1, d)) * R * 0.3;
  g.beginPath();
  g.moveTo(cx - W * 0.45, base);
  g.quadraticCurveTo(cx - W * 0.35 + off * 0.5, (base + tip) / 2, cx - W * 0.14 + off, tip);
  g.quadraticCurveTo(cx + off, tip - W * 0.16, cx + W * 0.14 + off, tip);
  g.quadraticCurveTo(cx + W * 0.35 + off * 0.5, (base + tip) / 2, cx + W * 0.45, base);
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.8);
  g.fill();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 2;
  g.stroke();
  hairCells(v, cx - W * 0.9, base, W * 1.8, off * 0.18);
  // Drehpfeil
  if (headSpeed(s.t) > 0.05) {
    g.strokeStyle = v.th.series[1]!;
    g.fillStyle = v.th.series[1]!;
    g.lineWidth = 3;
    const rr = R * 0.45;
    g.beginPath();
    g.arc(cx, cy, rr, -2.4, 0.4);
    g.stroke();
    const ex = cx + Math.cos(0.4) * rr;
    const ey = cy + Math.sin(0.4) * rr;
    g.beginPath();
    g.moveTo(ex - Math.sin(0.4) * 10, ey + Math.cos(0.4) * 10);
    g.lineTo(ex + Math.cos(0.4) * 6, ey + Math.sin(0.4) * 6);
    g.lineTo(ex - Math.cos(0.4) * 6, ey - Math.sin(0.4) * 6);
    g.fill();
  }
  label(v, T(v, 'Kopf dreht', 'head turns'), cx, cy - 7, { size: fit(v, T(v, 'Kopf dreht', 'head turns'), 12.5, R * 0.72, 700), align: 'center', weight: 700 });
  label(v, headSpeed(s.t) > 0.05 ? T(v, 'ja', 'yes') : T(v, 'nein', 'no'), cx, cy + 10, { size: 12.5, align: 'center' });
  const yb = base + W * 0.36 + 16;
  if (yb < r.y + r.h - 4) label(v, T(v, 'Gallertkuppel auf Haarzellen', 'jelly cupula on hair cells'), cx, yb, { size: fit(v, T(v, 'Gallertkuppel auf Haarzellen', 'jelly cupula on hair cells'), 12, r.w - 8), align: 'center', color: v.th.muted });
}

/** Drehwinkel des Gangs (nur zur Anschauung, langsam) */
function turnAngle(t: number): number {
  return 0.9 * Math.max(0, Math.min(t, T1) - T0);
}
/** Bewegung der Flüssigkeit gegenüber dem Gang: Integral der Kuppelauslenkung */
function flowAngle(t: number): number {
  let a = 0;
  for (let u = 0; u < t; u += 0.1) a += cupula(u) * 0.1 * 0.9;
  return a;
}

/** Vorhofsäckchen: Kalksteinchen auf Gallerte ziehen beim Neigen die Härchen mit */
function otolith(v: PanelView, r: Rect, s: GleichState): void {
  const g = v.g;
  const tilt = v.still ? 0.45 : 0.5 * Math.sin(s.phase * 0.9);
  const w = Math.min(r.w * 0.76, r.h * 1.1);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.52;
  g.save();
  g.translate(cx, cy);
  g.rotate(tilt);
  const slide = tilt * w * 0.14;
  roundRect(g, -w / 2, w * 0.16, w, w * 0.08, 5);
  g.fillStyle = v.th.dark ? '#8c7f68' : '#e6d2aa';
  g.fill();
  hairCells(v, -w / 2, w * 0.04, w, slide * 0.7);
  // Gallerte
  g.beginPath();
  g.moveTo(-w * 0.47, w * 0.03);
  g.lineTo(-w * 0.47 + slide, -w * 0.12);
  g.lineTo(w * 0.47 + slide, -w * 0.12);
  g.lineTo(w * 0.47, w * 0.03);
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.5);
  g.fill();
  g.fillStyle = v.th.dark ? '#e8e4da' : '#b9b2a2';
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1;
  for (let i = 0; i < 34; i++) {
    const x = -w * 0.45 + slide + ((i % 17) / 16) * w * 0.9 + (i > 16 ? 5 : 0);
    const y = -w * 0.135 - (i > 16 ? w * 0.045 : 0) - ((i * 5) % 3);
    g.beginPath();
    g.ellipse(x, y, w * 0.024, w * 0.02, i, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
  }
  g.restore();
  // Schwerkraft
  const ax = r.x + r.w - 20;
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ax, r.y + 14);
  g.lineTo(ax, r.y + 52);
  g.stroke();
  g.beginPath();
  g.moveTo(ax, r.y + 62);
  g.lineTo(ax - 6, r.y + 50);
  g.lineTo(ax + 6, r.y + 50);
  g.fill();
  label(v, T(v, 'Schwerkraft', 'gravity'), ax + 8, r.y + 74, { size: 11.5, align: 'right', color: v.th.muted });
  const cap = T(v, 'Kalksteinchen auf Gallerte', 'tiny chalk stones on jelly');
  label(v, cap, cx, r.y + r.h - 8, { size: fit(v, cap, 12.5, r.w - 8), align: 'center', color: v.th.muted });
}

function left(v: PanelView, r: Rect, s: GleichState): void {
  card(v, r);
  const tilt = s.move === 'neigen';
  clipTo(v, r, () => {
    const y = cardTitle(v, r, tilt ? T(v, 'Vorhofsäckchen (Lagesinn)', 'Otolith organ (sense of position)') : T(v, 'Bogengang (Drehsinn)', 'Semicircular canal (rotation)'), undefined, tilt ? T(v, 'Lagesinn', 'Position sense') : T(v, 'Drehsinn', 'Rotation sense'));
    const box = { x: r.x + 8, y, w: r.w - 16, h: r.y + r.h - y - 6 };
    if (tilt) otolith(v, box, s);
    else ring(v, box, s);
  });
}

function right(v: PanelView, r: Rect, s: GleichState): void {
  card(v, r, v.th.series[3]!);
  const g = v.g;
  clipTo(v, r, () => {
    const x = r.x + 12;
    const w = r.w - 24;
    const cols = r.w > 420 ? 3 : 2;
    const bw = (w - (cols - 1) * 6) / cols;
    MOVES.forEach((m, i) => {
      const q = { x: x + (i % cols) * (bw + 6), y: r.y + 12 + Math.floor(i / cols) * 36, w: bw, h: 31 };
      chip(v, q, MOVE[m][v.lang], m === s.move, v.th.series[3]!, 13);
      v.hit(`bew-${m}`, q, MOVE[m][v.lang]);
    });
    let y = r.y + 12 + Math.ceil(MOVES.length / cols) * 36 + 6;
    if (s.move === 'neigen') {
      paragraph(
        v,
        v.hide
          ? T(v, 'Was geschieht mit den Härchen, wenn der Kopf sich neigt?', 'What happens to the hairs when the head tilts?')
          : T(v, 'Die Steinchen sind schwerer als die Flüssigkeit um sie herum. Neigst du den Kopf, ziehen sie die Gallerte ein Stück mit. Die Härchen biegen sich. So meldet das Ohr die Lage zur Schwerkraft und auch, wenn du im Auto anfährst oder im Aufzug startest.', 'The stones are heavier than the fluid around them. When you tilt your head, they drag the jelly along a little. The hairs bend. In this way the ear reports the position relative to gravity, and also when a car or lift starts moving.'),
        x,
        y,
        w,
        { size: 14, maxH: r.y + r.h - y - 8 },
      );
      return;
    }
    // Verlauf der Auslenkung
    const ch = Math.max(60, Math.min(150, r.y + r.h - y - 120));
    label(v, T(v, 'Auslenkung der Kuppel', 'Deflection of the cupula'), x, y + 6, { size: 12, color: v.th.muted });
    y += 16;
    const left = x + 4;
    const span = w - 8;
    const mid = y + ch / 2;
    const X = (t: number) => left + (t / SPIN_END) * span;
    g.fillStyle = withAlpha(v.th.series[1]!, 0.1);
    g.fillRect(X(T0), y, X(T1) - X(T0), ch);
    label(v, T(v, 'Drehung', 'rotation'), (X(T0) + X(T1)) / 2, y + 9, { size: 11.5, align: 'center', color: v.th.muted });
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(left, mid);
    g.lineTo(left + span, mid);
    g.stroke();
    if (!v.hide) {
      g.strokeStyle = v.th.series[3]!;
      g.lineWidth = 2.6;
      g.beginPath();
      for (let i = 0; i <= 160; i++) {
        const t = (i / 160) * SPIN_END;
        const yy = mid - cupula(t) * ch * 0.42;
        if (i) g.lineTo(X(t), yy);
        else g.moveTo(X(t), yy);
      }
      g.stroke();
      g.fillStyle = v.th.series[1]!;
      g.beginPath();
      g.arc(X(s.t), mid - cupula(s.t) * ch * 0.42, 5.5, 0, 2 * Math.PI);
      g.fill();
    } else label(v, '?', left + span / 2, mid, { size: 36, weight: 750, align: 'center', color: v.th.series[4] });
    y += ch + 8;
    const f = felt(s.t);
    const feel = v.hide ? T(v, 'Man glaubt: ?', 'You feel: ?') : f === 1 ? T(v, 'Man spürt: Ich drehe mich.', 'You feel: I am turning.') : f === -1 ? T(v, 'Man glaubt: Ich drehe mich zurück!', 'You feel: I am turning back!') : T(v, 'Man spürt keine Drehung.', 'You feel no rotation.');
    label(v, feel, x, y + 9, { size: fit(v, feel, 14.5, w, 750), weight: 750 });
    y += 24;
    const why: Record<Exclude<Move, 'neigen'>, [string, string]> = {
      ruhe: ['Kopf in Ruhe: Die Kuppel steht aufrecht.', 'Head at rest: the cupula stands upright.'],
      start: ['Der Gang dreht mit dem Kopf. Die Flüssigkeit ist träge und bleibt zunächst zurück. Sie drückt die Kuppel zur Seite.', 'The canal turns with the head. The fluid is sluggish and lags behind at first. It pushes the cupula aside.'],
      dauer: ['Nach einiger Zeit dreht die Flüssigkeit mit. Die Kuppel richtet sich auf. Man spürt die Drehung kaum noch.', 'After a while the fluid turns along. The cupula stands up again. The rotation is hardly felt any more.'],
      stopp: ['Der Kopf steht, die Flüssigkeit läuft weiter. Die Kuppel biegt sich andersherum: Alles scheint sich zu drehen.', 'The head stops, the fluid keeps moving. The cupula bends the other way: everything seems to spin.'],
    };
    if (!v.hide && r.y + r.h - y > 16) paragraph(v, T(v, ...why[s.move as Exclude<Move, 'neigen'>]), x, y, w, { size: 13.5, maxH: r.y + r.h - y - 8 });
  });
}

export function drawGleich(v: PanelView, r: Rect, s: GleichState): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.48, 0.48);
  left(v, a, s);
  right(v, b, s);
}
