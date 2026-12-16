/**
 * Ansicht „Lotus-Effekt“: Wassertropfen auf Glas, glattem Wachs, Lotusblatt
 * und Nano-Textil. Der Tropfen liegt flach, gewölbt oder fast als Kugel
 * (Kontaktwinkel); beim Kippen rollt er ab dem Abrollwinkel ab und nimmt
 * Schmutz mit. Lupe mit der Oberfläche (glatt, Noppen mit Wachs, Fasern).
 * Vertieft mit Kontaktwinkel nach Cassie-Baxter.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, T, zoomCircle, type View } from './common';
import { dirtColor, dropColor, drawTiles, leafColor, paleColor, safetyNote } from './devices';
import { cassie, contactAngle, dropRight, dropShape, ease, hash, SURFACE, SURFACES, WAX_ANGLE, type DropGuess, type SurfaceId } from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface LotusViewState {
  id: SurfaceId;
  tilt: number;
  placed: boolean;
  /** Tropfen ist abgerollt */
  rolled: boolean;
  /** Tropfen fällt (0…1) oder null */
  fall: number | null;
  /** Tropfen rollt (0…1) oder null */
  roll: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const DROP_GUESS_NAME: Record<DropGuess, { de: string; en: string }> = {
  flach: { de: 'liegt flach', en: 'lies flat' },
  gewoelbt: { de: 'ist gewölbt', en: 'is domed' },
  kugel: { de: 'ist fast eine Kugel', en: 'is almost a ball' },
};

const DIRT_N = 16;

/** Oberfläche als kleines Bild (Kachel) */
export function surfaceIcon(v: View, id: SurfaceId, b: Rect): void {
  const g = v.g;
  const base = b.y + b.h * 0.72;
  g.save();
  g.fillStyle = id === 'lotus' ? leafColor(v) : id === 'textil' ? mixColor(v.th.series[4]!, v.th.bg, 0.55) : paleColor(v);
  g.fillRect(b.x + b.w * 0.1, base, b.w * 0.8, b.h * 0.14);
  if (id === 'lotus' || id === 'textil') {
    g.fillStyle = g.fillStyle as string;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.arc(b.x + b.w * (0.15 + i * 0.117), base, b.h * 0.035, Math.PI, 0);
      g.fill();
    }
  }
  g.restore();
  const ang = contactAngle(id);
  drawCap(v, b.x + b.w / 2, base, ang, Math.min(b.w, b.h) * 0.2);
}

/** Tropfen als Kugelkappe mit Kontaktwinkel ang (Grad) auf der Linie y = base, Volumen fest (Bezugsradius rr) */
export function drawCap(v: View, cx: number, base: number, ang: number, rr: number): { R: number; h: number; half: number } {
  const g = v.g;
  const t = (Math.max(5, Math.min(178, ang)) * Math.PI) / 180;
  const c = Math.cos(t);
  const R = rr * (2 / ((2 + c) * (1 - c) ** 2)) ** (1 / 3);
  const cy = base + R * c;
  g.save();
  g.beginPath();
  g.rect(cx - R - 4, base - 2 * R - 4, 2 * R + 8, 2 * R + 4);
  g.clip();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  const grad = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
  grad.addColorStop(0, mixColor(dropColor(v), '#ffffff', 0.55));
  grad.addColorStop(1, dropColor(v));
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.85);
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  return { R, h: R * (1 - c), half: R * Math.sin(t) };
}

export function drawLotusView(v: View, r: Rect, s: LotusViewState): void {
  const lay = testLayout(r, 1, true);
  drawTiles(
    v,
    lay.tiles,
    SURFACES.map((id) => ({ id: `sf:${id}`, text: loc(v, SURFACE[id].short), sel: id === s.id, image: SURFACE[id].image, icon: (b: Rect) => surfaceIcon(v, id, b) })),
    v.th.series[2],
  );
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function lotusHead(v: View, id: SurfaceId): string {
  const sh = dropRight(id);
  return sh === 'kugel' ? T(v, 'Der Tropfen ist fast eine Kugel.', 'The drop is almost a ball.') : sh === 'gewoelbt' ? T(v, 'Der Tropfen ist gewölbt.', 'The drop is domed.') : T(v, 'Der Tropfen läuft flach auseinander.', 'The drop spreads out flat.');
}

function lotusExplain(v: View, s: LotusViewState): string {
  const d = SURFACE[s.id];
  const f = v.fmt;
  let t =
    s.id === 'glas'
      ? T(v, 'Wasser haftet gut an sauberem Glas und benetzt es.', 'Water sticks well to clean glass and wets it.')
      : s.id === 'wachs'
        ? T(v, 'Wachs stößt Wasser ab, aber der Tropfen liegt mit großer Fläche auf.', 'Wax repels water, but the drop rests on a large area.')
        : s.id === 'lotus'
          ? T(v, 'Das Lotusblatt hat winzige Noppen mit Wachskristallen. Der Tropfen liegt nur auf den Spitzen, darunter ist Luft.', 'The lotus leaf has tiny bumps with wax crystals. The drop rests only on the tips, with air underneath.')
          : T(v, 'Die Fasern tragen wasserabweisende Nanoteilchen; der Tropfen liegt nur auf wenigen Punkten.', 'The fibres carry water-repellent nanoparticles; the drop rests on only a few points.');
  if (d.roll === null) t += T(v, ' Auch gekippt bleibt er haften.', ' It sticks even when tilted.');
  else if (s.placed && s.rolled) t += T(v, ` Bei ${f.num(s.tilt, 0)}° rollt er ab und nimmt etwa ${f.num(d.clean * 100, 0)} % des Schmutzes mit.`, ` At ${f.num(s.tilt, 0)}° it rolls off and takes about ${f.num(d.clean * 100, 0)} % of the dirt with it.`);
  else t += T(v, ` Kippe die Fläche auf ${f.num(d.roll, 0)}° oder mehr, dann rollt er ab.`, ` Tilt the surface to ${f.num(d.roll, 0)}° or more and it rolls off.`);
  if (!s.simple) {
    if (d.f !== null) {
      const c = d.f * (Math.cos((WAX_ANGLE * Math.PI) / 180) + 1) - 1;
      t += T(
        v,
        ` Cassie-Baxter: cos θ* = f · (cos 105° + 1) − 1 = ${f.num(d.f, 2)} · ${f.num(Math.cos((WAX_ANGLE * Math.PI) / 180) + 1, 3)} − 1 = ${f.num(c, 3)}, also θ* = ${f.num(cassie(WAX_ANGLE, d.f), 0)}°.`,
        ` Cassie-Baxter: cos θ* = f · (cos 105° + 1) − 1 = ${f.num(d.f, 2)} · ${f.num(Math.cos((WAX_ANGLE * Math.PI) / 180) + 1, 3)} − 1 = ${f.num(c, 3)}, so θ* = ${f.num(cassie(WAX_ANGLE, d.f), 0)}°.`,
      );
    } else t += T(v, ` Kontaktwinkel ${f.num(d.theta, 0)}°.`, ` Contact angle ${f.num(d.theta, 0)}°.`);
  }
  return t;
}

function sideSpec(v: View, s: LotusViewState): SideSpec {
  const accent = v.th.series[2]!;
  const d = SURFACE[s.id];
  const f = v.fmt;
  const ang = contactAngle(s.id);
  return {
    accent,
    question: T(v, `Ein Wassertropfen fällt auf ${loc(v, d.name)}. Wie sieht er aus?`, `A water drop falls onto ${loc(v, d.name)}. What does it look like?`),
    options: (['flach', 'gewoelbt', 'kugel'] as DropGuess[]).map((id) => ({ id, text: loc(v, DROP_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: s.placed && s.fall === null,
    started: s.placed || s.fall !== null,
    hintIdle: T(v, 'Jetzt „Tropfen setzen“ antippen.', 'Now tap “Place drop”.'),
    hintRun: T(v, 'Der Tropfen fällt …', 'The drop is falling …'),
    warn: s.warn,
    result: { swatch: dropColor(v), head: lotusHead(v, s.id), right: dropRight(s.id), text: lotusExplain(v, s) },
    table: {
      head: ['', T(v, 'Wert', 'value'), T(v, 'bedeutet', 'means')],
      rows: [
        [T(v, 'Kontaktwinkel', 'Contact angle'), `${f.num(ang, 0)}°`, ang > 150 ? T(v, 'superhydrophob', 'superhydrophobic') : ang > 90 ? T(v, 'wasserabweisend', 'water-repellent') : T(v, 'benetzbar', 'wettable'), ang > 90],
        [T(v, 'Abrollen', 'Roll-off'), d.roll === null ? T(v, 'nie', 'never') : T(v, `ab ${f.num(d.roll, 0)}°`, `from ${f.num(d.roll, 0)}°`), d.roll !== null && d.roll < 10 ? T(v, 'perlt sofort ab', 'runs off at once') : d.roll === null ? T(v, 'haftet', 'sticks') : T(v, 'erst steil', 'only when steep'), d.roll !== null && d.roll < 10],
        [T(v, 'Schmutz', 'Dirt'), d.roll === null ? '–' : `${f.num(d.clean * 100, 0)} %`, d.clean > 0.8 ? T(v, 'reinigt sich selbst', 'self-cleaning') : T(v, 'bleibt liegen', 'stays'), d.clean > 0.8],
      ],
    },
  };
}

function drawExperiment(v: View, r: Rect, s: LotusViewState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Wassertropfen auf ${loc(v, SURFACE[s.id].name)}`, `Water drop on ${loc(v, SURFACE[s.id].name)}`), accent, loc(v, SURFACE[s.id].short));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const noteH = area.h > 300 ? 30 : 0;
    const scene: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - noteH };
    drawPlateScene(v, scene, s);
    if (noteH) safetyNote(v, area.x, area.y + area.h - 26, area.w, T(v, 'Wasser ist ungefährlich; Pflanzen nicht in den Mund nehmen.', 'Water is harmless; do not put plants in your mouth.'));
  });
}

function drawPlateScene(v: View, r: Rect, s: LotusViewState): void {
  const g = v.g;
  const d = SURFACE[s.id];
  const zr = Math.max(30, Math.min(70, r.h * 0.24, r.w * 0.17));
  const len = Math.min(r.w * 0.78, 380);
  const pivotX = r.x + Math.min(r.w - 40, len + 30);
  const pivotY = r.y + r.h - 34;
  const a = (s.tilt * Math.PI) / 180;
  // Auffangglas unter dem rechten Ende
  const beakerH = Math.min(46, r.h * 0.16);
  const rolledNow = s.placed && s.rolled;
  drawBeaker(g, { x: pivotX + 30, y: r.y + r.h - 2, h: beakerH, theme: v.th, marks: false, level: rolledNow && s.roll === null ? 0.18 : 0.02, liquid: dropColor(v) });
  // Ständer und Kippwinkel
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(pivotX - len - 10, pivotY + 12);
  g.lineTo(pivotX + 4, pivotY + 12);
  g.stroke();
  g.restore();
  // Platte im gedrehten Rahmen: x nach links (−len … 0), oben ist y < 0
  g.save();
  g.translate(pivotX, pivotY);
  g.rotate(a);
  const thick = 10;
  g.fillStyle = s.id === 'lotus' ? leafColor(v) : s.id === 'textil' ? mixColor(v.th.series[4]!, v.th.bg, 0.55) : s.id === 'wachs' ? mixColor(paleColor(v), v.th.series[3]!, 0.12) : paleColor(v);
  g.fillRect(-len, 0, len, thick);
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.strokeRect(-len, 0, len, thick);
  if (s.id === 'lotus' || s.id === 'textil') {
    g.fillStyle = s.id === 'lotus' ? mixColor(leafColor(v), '#ffffff', 0.2) : mixColor(v.th.series[4]!, v.th.bg, 0.45);
    for (let x = -len + 3; x < -2; x += 6) {
      g.beginPath();
      g.arc(x, 0, 2, Math.PI, 0);
      g.fill();
    }
  }
  // Tropfen: Start bei 35 % der Länge von links
  const startX = -len * 0.62;
  const endX = 10;
  const rollP = s.roll !== null ? ease(s.roll) : rolledNow ? 1 : 0;
  const dropX = startX + (endX - startX) * rollP;
  // Schmutz
  for (let i = 0; i < DIRT_N; i++) {
    const x = -len * (0.08 + 0.88 * hash(i * 3.3 + 1));
    const removed = (rolledNow || s.roll !== null) && x > startX - 8 && x < dropX && hash(i * 7.1) < d.clean;
    if (removed) continue;
    g.fillStyle = dirtColor(v);
    g.beginPath();
    g.arc(x, -2.2, 2.2 + hash(i) * 1.2, 0, Math.PI * 2);
    g.fill();
  }
  const rr = Math.min(26, r.h * 0.09);
  const ang = contactAngle(s.id);
  if (s.placed && s.fall === null && rollP < 0.98) {
    const cap = drawCap(v, dropX, 0, ang, rr);
    // Kontaktwinkel (vertieft)
    if (!s.simple && rollP === 0) {
      const t = (ang * Math.PI) / 180;
      const ex = dropX + cap.half;
      g.save();
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 1.6;
      // Winkel durch die Flüssigkeit: von der Fläche (nach innen) bis zur Tangente
      g.beginPath();
      g.moveTo(ex, 0);
      g.lineTo(ex - 30, 0);
      g.moveTo(ex, 0);
      g.lineTo(ex - 30 * Math.cos(t), -30 * Math.sin(t));
      g.stroke();
      g.beginPath();
      g.arc(ex, 0, 14, Math.PI, Math.PI + t);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
  // Winkeltext neben dem Tropfen (ungedreht)
  if (s.placed && s.fall === null && !s.simple && rollP === 0) {
    const px = pivotX + (startX + rr * 1.6) * Math.cos(a);
    const py = pivotY + (startX + rr * 1.6) * Math.sin(a) - rr * 1.9;
    label(v, `θ = ${v.fmt.num(ang, 0)}°`, px + 12, py, { size: 12.5, weight: 700, color: v.th.series[4], halo: true });
  }
  // fallender Tropfen aus der Pipette
  const dropStartX = pivotX + startX * Math.cos(a);
  const plateY = pivotY + startX * Math.sin(a);
  const pipY = r.y + 26;
  if (!s.placed || s.fall !== null) {
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.18);
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(dropStartX - 5, r.y);
    g.lineTo(dropStartX + 5, r.y);
    g.lineTo(dropStartX + 2, pipY);
    g.lineTo(dropStartX - 2, pipY);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    const fy = s.fall === null ? pipY + rr * 0.6 : pipY + rr * 0.6 + (plateY - pipY - rr * 1.2) * s.fall * s.fall;
    g.save();
    g.beginPath();
    g.arc(dropStartX, fy, rr * 0.62, 0, Math.PI * 2);
    g.fillStyle = dropColor(v);
    g.fill();
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  // Neigung
  label(v, T(v, `Neigung ${v.fmt.num(s.tilt, 0)}°`, `tilt ${v.fmt.num(s.tilt, 0)}°`), r.x, r.y + r.h - 10, { size: 12.5, weight: 650 });
  if (d.roll !== null && !s.simple) label(v, T(v, `rollt ab ${v.fmt.num(d.roll, 0)}°`, `rolls from ${v.fmt.num(d.roll, 0)}°`), r.x + 110, r.y + r.h - 10, { size: 12, color: v.th.muted });
  // Lupe auf die Oberfläche
  const zx = r.x + r.w - zr - 4;
  const zy = r.y + zr + 8;
  if (r.w > 300) {
    zoomCircle(v, zx, zy, zr, (box) => drawMicro(v, box, s.id, s.placed && s.fall === null && rollP < 0.98), { x: dropStartX - rr, y: plateY - 4 }, undefined);
    label(v, T(v, s.id === 'glas' || s.id === 'wachs' ? 'Lupe: glatt' : 'Lupe: etwa 0,02 mm', s.id === 'glas' || s.id === 'wachs' ? 'magnified: smooth' : 'magnified: about 0.02 mm'), zx, zy + zr + 12, { size: 11, align: 'center', color: v.th.muted });
  }
}

/** Ausschnitt der Oberfläche unter dem Tropfenrand */
function drawMicro(v: View, b: Rect, id: SurfaceId, wet: boolean): void {
  const g = v.g;
  const base = b.y + b.h * 0.66;
  const water = withAlpha(dropColor(v), 0.95);
  g.save();
  // Untergrund
  g.fillStyle = id === 'lotus' ? leafColor(v) : id === 'textil' ? mixColor(v.th.series[4]!, v.th.bg, 0.5) : id === 'wachs' ? mixColor(paleColor(v), v.th.series[3]!, 0.12) : paleColor(v);
  if (id === 'glas' || id === 'wachs') {
    g.fillRect(b.x, base, b.w, b.h);
    // Wasser: links der Tropfen
    g.fillStyle = wet ? water : 'rgba(0,0,0,0)';
    g.beginPath();
    if (id === 'glas') {
      g.moveTo(b.x, base - b.h * 0.22);
      g.quadraticCurveTo(b.x + b.w * 0.55, base - b.h * 0.12, b.x + b.w * 0.85, base);
      g.lineTo(b.x, base);
    } else {
      g.moveTo(b.x, base - b.h * 0.45);
      g.quadraticCurveTo(b.x + b.w * 0.55, base - b.h * 0.45, b.x + b.w * 0.5, base);
      g.lineTo(b.x, base);
    }
    g.closePath();
    g.fill();
  } else if (id === 'lotus') {
    // Noppen mit Wachshärchen
    const n = 4;
    const w = b.w / n;
    g.fillRect(b.x, base + b.h * 0.12, b.w, b.h);
    for (let i = 0; i < n; i++) {
      const cx = b.x + w * (i + 0.5);
      g.fillStyle = leafColor(v);
      g.beginPath();
      g.ellipse(cx, base + b.h * 0.12, w * 0.26, b.h * 0.2, 0, Math.PI, 0);
      g.fill();
      g.strokeStyle = mixColor(paleColor(v), '#ffffff', 0.4);
      g.lineWidth = 1;
      for (let k = -3; k <= 3; k++) {
        const ax = cx + k * w * 0.07;
        const ay = base + b.h * 0.12 - b.h * 0.2 * Math.sqrt(Math.max(0, 1 - (k / 3.6) ** 2));
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(ax + k * 0.8, ay - 4);
        g.stroke();
      }
    }
    // Tropfen liegt auf den Spitzen, darunter Luft
    g.fillStyle = wet ? water : 'rgba(0,0,0,0)';
    g.beginPath();
    g.moveTo(b.x, base - b.h * 0.12);
    g.lineTo(b.x + b.w * 0.62, base - b.h * 0.12);
    g.quadraticCurveTo(b.x + b.w * 0.78, base - b.h * 0.35, b.x + b.w * 0.6, b.y);
    g.lineTo(b.x, b.y);
    g.closePath();
    g.fill();
  } else {
    // Fasern (Querschnitt) mit Nanoteilchen
    g.fillRect(b.x, base + b.h * 0.2, b.w, b.h);
    for (let i = 0; i < 4; i++) {
      const cx = b.x + b.w * (0.14 + i * 0.25);
      const cy = base + b.h * 0.06;
      g.fillStyle = mixColor(v.th.series[4]!, v.th.bg, 0.45);
      g.beginPath();
      g.arc(cx, cy, b.w * 0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = mixColor(paleColor(v), '#ffffff', 0.4);
      for (let k = 0; k < 10; k++) {
        const t = (k / 10) * Math.PI * 2;
        g.beginPath();
        g.arc(cx + Math.cos(t) * b.w * 0.1, cy + Math.sin(t) * b.w * 0.1, 1.8, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = wet ? water : 'rgba(0,0,0,0)';
    g.beginPath();
    g.moveTo(b.x, base - b.h * 0.08);
    g.lineTo(b.x + b.w * 0.58, base - b.h * 0.08);
    g.quadraticCurveTo(b.x + b.w * 0.75, base - b.h * 0.3, b.x + b.w * 0.6, b.y);
    g.lineTo(b.x, b.y);
    g.closePath();
    g.fill();
  }
  g.restore();
  if (wet && (id === 'lotus' || id === 'textil')) label(v, T(v, 'Luft', 'air'), b.x + b.w * 0.5, base + b.h * 0.02, { size: 11, align: 'center', color: v.th.muted, halo: true });
}

/** Formname aus dem Kontaktwinkel (für Ansagen) */
export const shapeName = (ang: number): DropGuess => dropShape(ang);
