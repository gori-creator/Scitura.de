/**
 * Ansicht „Anwendungen“: Reichweite von Funkmasten, Ortung aus drei Abständen
 * und ein Brückenbogen als Kreisbogen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, pt, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { implicitEq, square } from './formulas';
import { arch, archHeight, clearance, HOUSES, locate, MASTS, reception, STATIONS, type Circle, type Pt } from './model';
import { boundsOf, dot, drawPlane, ring, type Plane } from './plane';
import { drawTiles } from './tiles';

export type AppId = 'mast' | 'ortung' | 'bruecke';

export interface MastState {
  app: 'mast';
  /** Reichweite von Mast 1 in km */
  r: number;
  /** zweiter Mast eingeschaltet */
  two: boolean;
  p: Pt;
}
export interface LocateState {
  app: 'ortung';
  p: Pt;
  /** Messfehler an Station 3 in km */
  err: number;
  /** 1–3: Kreise nacheinander, 3 mit Geraden und Lösung */
  step: number;
}
export interface BridgeState {
  app: 'bruecke';
  /** Spannweite, Pfeilhöhe in m */
  s: number;
  h: number;
  /** Fahrzeugmitte, Breite und Höhe in m */
  x: number;
  w: number;
  hv: number;
}
export type AppState = MastState | LocateState | BridgeState;

const mastsOf = (s: MastState): Circle[] => (s.two ? [{ ...MASTS[0]!, r: s.r }, MASTS[1]!] : [{ ...MASTS[0]!, r: s.r }]);

export function appMessage(v: View, s: AppState): Message {
  if (s.app === 'mast') {
    if (v.veiled) return { tone: 'info', text: v.say('Vergleiche den Abstand zum Mast mit der Reichweite.', 'Compare the distance to the mast with the range.') };
    const q = reception(mastsOf(s), s.p);
    if (!q.covered.length) return { tone: 'no', text: v.say('Kein Empfang: Der Standort liegt außerhalb aller Kreise.', 'No reception: the location lies outside all circles.') };
    if (q.covered.length > 1) return { tone: 'ok', text: v.say('Beide Masten reichen her. Hier kann das Handy von einem zum anderen wechseln.', 'Both masts reach this point. Here the phone can switch from one to the other.') };
    return { tone: 'ok', text: v.say(`Empfang von Mast ${q.covered[0]! + 1}. Im Modell ist die Reichweite ein Kreis; in Wirklichkeit stören Gelände und Gebäude.`, `Reception from mast ${q.covered[0]! + 1}. In the model the range is a circle; in reality terrain and buildings interfere.`) };
  }
  if (s.app === 'ortung') {
    if (s.step < 3) return { tone: 'info', text: s.step === 1 ? v.say('Ein Abstand: Der Standort liegt irgendwo auf diesem Kreis.', 'One distance: the location is somewhere on this circle.') : v.say('Zwei Abstände: Es bleiben höchstens zwei Punkte übrig. Erst ein dritter Kreis entscheidet.', 'Two distances: at most two points remain. Only a third circle decides.') };
    if (v.veiled) return { tone: 'info', text: v.say('Subtrahiere die Kreisgleichungen paarweise, dann bleiben zwei lineare Gleichungen.', 'Subtract the circle equations in pairs; two linear equations remain.') };
    if (s.err > 0) return { tone: 'no', text: v.say(`Messfehler ${nf(v, s.err)} km: Die drei Kreise treffen sich nicht mehr in einem Punkt.`, `Measuring error ${nf(v, s.err)} km: the three circles no longer meet in one point.`) };
    return { tone: 'ok', text: v.say('Alle drei Kreise treffen sich (bis auf die Rundung der Messwerte) in einem Punkt: dem Standort.', 'All three circles meet (up to the rounding of the measurements) in one point: the location.') };
  }
  const a = arch(s.s, s.h);
  const q = clearance(a, s.s, s.x, s.w, s.hv);
  if (v.veiled) return { tone: 'info', text: v.say('Berechne Radius und Mittelpunkt des Bogens, dann die Höhe an der äußeren Fahrzeugecke.', 'Compute radius and centre of the arch, then the height at the outer corner of the vehicle.') };
  return q.fits
    ? { tone: 'ok', text: v.say(`Passt: An der äußeren Ecke ist der Bogen ${nf(v, q.edge)} m hoch, ${nf(v, Math.max(0, q.gap))} m Luft.`, `It fits: at the outer corner the arch is ${nf(v, q.edge)} m high, ${nf(v, Math.max(0, q.gap))} m to spare.`) }
    : { tone: 'no', text: v.say(`Passt nicht: Die obere Ecke stößt an den Bogen (Höhe dort ${nf(v, q.edge)} m).`, `Does not fit: the upper corner hits the arch (height there ${nf(v, q.edge)} m).`) };
}

export function appResult(v: View, s: AppState): string {
  if (s.app === 'mast') {
    const q = reception(mastsOf(s), s.p);
    return q.covered.length ? v.say(`Empfang (Mast ${q.covered.map((i) => i + 1).join(' und ')})`, `reception (mast ${q.covered.map((i) => i + 1).join(' and ')})`) : v.say('kein Empfang', 'no reception');
  }
  if (s.app === 'ortung') {
    const q = locate(s.p, s.err);
    return v.say(`Standort ≈ ${pt(v, q.p)} km`, `location ≈ ${pt(v, q.p)} km`);
  }
  const a = arch(s.s, s.h);
  return `r ${eqs(a.r)} ${nf(v, a.r)} m`;
}

function mastLines(v: View, s: MastState): Line[] {
  const masts = mastsOf(s);
  const q = reception(masts, s.p);
  const out: Line[] = masts.map((m, i) => ({ s: v.say(`Mast ${i + 1}: $${square(v, 'x', m.a)} + ${square(v, 'y', m.b)} ≤ ${nf(v, m.r * m.r, 4)}$`, `Mast ${i + 1}: $${square(v, 'x', m.a)} + ${square(v, 'y', m.b)} ≤ ${nf(v, m.r * m.r, 4)}$`), color: v.th.series[i ? 3 : 0], weight: 700 }));
  out.push({ s: v.say(`Standort P${pt(v, s.p)} km`, `location P${pt(v, s.p)} km`), color: v.th.series[1], gap: 6 });
  if (v.veiled) return [...out, veiledLine(v)];
  q.dist.forEach((d, i) => {
    const inside = q.covered.includes(i);
    out.push({ s: v.say(`Abstand zu Mast ${i + 1} ${eqs(d)} ${nf(v, d)} km ${inside ? '≤' : '>'} ${nf(v, masts[i]!.r)} km`, `distance to mast ${i + 1} ${eqs(d)} ${nf(v, d)} km ${inside ? '≤' : '>'} ${nf(v, masts[i]!.r)} km`) });
  });
  const list = HOUSES.map((h) => `${h.de} ${reception(masts, h.p).covered.length ? '✓' : '✗'}`).join('  ');
  out.push({ s: v.say(`Häuser mit Empfang: ${list}`, `houses with reception: ${list}`), gap: 6 });
  return out;
}

function locateLines(v: View, s: LocateState): Line[] {
  const q = locate(s.p, s.err);
  const n = Math.max(1, Math.min(3, s.step));
  const colors = [v.th.series[0]!, v.th.series[3]!, v.th.series[4]!];
  const out: Line[] = q.measured.slice(0, n).map((r, i) => ({ s: v.say(`Station ${i + 1} ${pt(v, STATIONS[i]!)}: r = ${nf(v, r)} km`, `station ${i + 1} ${pt(v, STATIONS[i]!)}: r = ${nf(v, r)} km`), color: colors[i], weight: 700 }));
  if (n < 2) return out;
  if (v.veiled) return [...out, veiledLine(v)];
  out.push({ s: v.say('Kreis 1 − Kreis 2 (Gerade):', 'circle 1 − circle 2 (line):'), gap: 6 });
  out.push({ s: `$${implicitEq(v, q.l12.u, q.l12.v, q.l12.w)}$` });
  if (n < 3) return out;
  out.push({ s: v.say('Kreis 1 − Kreis 3:', 'circle 1 − circle 3:') });
  out.push({ s: `$${implicitEq(v, q.l13.u, q.l13.v, q.l13.w)}$` });
  out.push({ s: v.say(`Lösung: P′ ≈ ${pt(v, q.p)} km`, `solution: P′ ≈ ${pt(v, q.p)} km`), weight: 700, gap: 4 });
  out.push({ s: v.say(`Abweichung an Station 1: ${nf(v, Math.abs(q.miss[0]))} km, an 3: ${nf(v, Math.abs(q.miss[2]))} km`, `mismatch at station 1: ${nf(v, Math.abs(q.miss[0]))} km, at 3: ${nf(v, Math.abs(q.miss[2]))} km`) });
  return out;
}

function bridgeLines(v: View, s: BridgeState): Line[] {
  const a = arch(s.s, s.h);
  const q = clearance(a, s.s, s.x, s.w, s.hv);
  const out: Line[] = [{ s: v.say(`Spannweite s = ${nf(v, s.s)} m, Pfeilhöhe h = ${nf(v, a.h)} m`, `span s = ${nf(v, s.s)} m, rise h = ${nf(v, a.h)} m`) }];
  if (v.veiled) return [...out, veiledLine(v)];
  out.push({ s: '$r = \\f{(s/2)^2 + h^2}{2h}$', gap: 4 });
  out.push({ s: `$r = \\f{${nf(v, s.s / 2)}^2 + ${nf(v, a.h)}^2}{2·${nf(v, a.h)}}$ ${eqs(a.r)} ${nf(v, a.r)} m`, weight: 700 });
  out.push({ s: v.say(`Mittelpunkt M(0 | ${nf(v, a.b)}) m, unterhalb der Fahrbahn, wenn h < s/2`, `centre M(0 | ${nf(v, a.b)}) m, below the road if h < s/2`) });
  out.push({ s: v.say(`Fahrzeug ${nf(v, s.w)} m breit, ${nf(v, s.hv)} m hoch`, `vehicle ${nf(v, s.w)} m wide, ${nf(v, s.hv)} m high`), gap: 6, color: v.th.series[1] });
  const corner = Math.abs(s.x) + s.w / 2;
  if (corner > s.s / 2) out.push({ s: v.say('Die Ecke liegt außerhalb der Spannweite.', 'The corner is outside the span.'), weight: 700 });
  else {
    out.push({ s: v.say(`Ecke bei x = ${nf(v, corner)} m: y = b + √(r² − x²)`, `corner at x = ${nf(v, corner)} m: y = b + √(r² − x²)`) });
    const rest = q.gap < 0 ? v.say(`es fehlen ≈ ${nf(v, -q.gap)} m`, `short by ≈ ${nf(v, -q.gap)} m`) : v.say(`Luft ≈ ${nf(v, q.gap)} m`, `clearance ≈ ${nf(v, q.gap)} m`);
    out.push({ s: `y ≈ ${nf(v, q.edge)} m, ${rest}`, weight: 700 });
  }
  return out;
}

function drawMast(v: View, r: Rect, s: MastState, pl: Plane): void {
  titleRow(v, v.say('Handymast: Reichweite als Kreis', 'Mobile mast: range as a circle'), r.w, v.say('Längen in km', 'lengths in km'));
  const bottom = footer(v, r, appMessage(v, s));
  const a = areas(v, r, bottom, 0.45);
  drawTiles(v, a.tiles, ['funkmast', 'handy']);
  const masts = mastsOf(s);
  drawPlane(v, pl, a.plot, boundsOf(masts, [s.p, ...HOUSES.map((h) => h.p)]), () => {
    masts.forEach((m, i) => {
      ring(pl, m, v.th.series[i ? 3 : 0]!, { fill: 0.1 });
      dot(pl, [m.a, m.b], `M_${i + 1}`, v.th.series[i ? 3 : 0]!, [-8, 16], 5);
    });
    for (const h of HOUSES) {
      const has = !v.veiled && reception(masts, h.p).covered.length > 0;
      dot(pl, h.p, v.say(h.de, h.en), has ? v.th.series[2]! : v.th.muted, [8, -8], 4);
    }
    pl.plot.segment([masts[0]!.a, masts[0]!.b], s.p, { color: v.th.series[1], width: 1.6, dash: [5, 4] });
    dot(pl, s.p, 'P', v.th.series[1]!, [9, 16], 5.5);
  });
  rows(v, a.card, mastLines(v, s));
}

function drawLocate(v: View, r: Rect, s: LocateState, pl: Plane): void {
  titleRow(v, v.say('Ortung mit drei Abständen', 'Locating with three distances'), r.w, v.say(`Schritt ${s.step} von 3`, `step ${s.step} of 3`));
  const bottom = footer(v, r, appMessage(v, s));
  const a = areas(v, r, bottom, 0.45);
  drawTiles(v, a.tiles, ['satellit', 'seismograph']);
  const q = locate(s.p, s.err);
  const colors = [v.th.series[0]!, v.th.series[3]!, v.th.series[4]!];
  const circles = STATIONS.map((p, i) => ({ a: p[0], b: p[1], r: q.measured[i]! }));
  const all = circles.slice(0, s.step);
  drawPlane(v, pl, a.plot, boundsOf(all, STATIONS as Pt[]), () => {
    all.forEach((c, i) => ring(pl, c, colors[i]!, { width: 2 }));
    if (!v.veiled && s.step >= 2) {
      const lines = s.step >= 3 ? [q.l12, q.l13] : [q.l12];
      for (const l of lines) {
        if (Math.abs(l.v) < 1e-9) pl.plot.vline(l.w / l.u, { color: v.th.muted, width: 1.5, dash: [6, 4] });
        else pl.plot.line([0, l.w / l.v], [1, (l.w - l.u) / l.v], { color: v.th.muted, width: 1.5, dash: [6, 4] });
      }
    }
    STATIONS.forEach((p, i) => dot(pl, p, `S_${i + 1}`, colors[i]!, [8, 16], 5));
    if (!v.veiled && s.step >= 3) dot(pl, q.p, 'P', v.th.series[1]!, [9, -10], 5.5);
  });
  rows(v, a.card, locateLines(v, s));
}

/** Zeichnung des Bogens mit Mauerwerk und Fahrzeug. */
function drawBridge(v: View, r: Rect, s: BridgeState, pl: Plane): void {
  titleRow(v, v.say('Brückenbogen als Kreisbogen', 'A bridge arch as a circular arc'), r.w, v.say('Längen in m', 'lengths in m'));
  const bottom = footer(v, r, appMessage(v, s));
  const a = areas(v, r, bottom, 0.42);
  drawTiles(v, a.tiles, ['steinbruecke', 'tunnel']);
  const ar = arch(s.s, s.h);
  const half = s.s / 2;
  const q = clearance(ar, s.s, s.x, s.w, s.hv);
  const top = Math.max(ar.h, s.hv) + 2;
  drawPlane(
    v,
    pl,
    a.plot,
    { x0: -half - 1, x1: half + 1, y0: -1, y1: top },
    () => {
      const plot = pl.plot;
      // Mauerwerk über dem Bogen
      const n = 48;
      const line: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const x = -half + (s.s * i) / n;
        line.push([x, archHeight(ar, s.s, x)]);
      }
      plot.polygon([[-half - 1, 0], ...line, [half + 1, 0], [half + 1, top], [-half - 1, top]], { fill: withAlpha(v.th.series[3]!, v.th.dark ? 0.32 : 0.2) });
      plot.polyline(line, { color: v.th.series[3], width: 3 });
      plot.hline(0, { color: v.th.axis, width: 2 });
      // Fahrzeug
      const color = v.veiled ? v.th.muted : q.fits ? v.th.series[2]! : v.th.series[1]!;
      const g = v.g;
      const [x0, y0] = plot.toPx(s.x - s.w / 2, s.hv);
      const [x1, y1] = plot.toPx(s.x + s.w / 2, 0);
      g.save();
      roundRect(g, x0, y0, x1 - x0, y1 - y0, 4);
      g.fillStyle = withAlpha(color, 0.3);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = color;
      for (const x of [x0 + (x1 - x0) * 0.22, x1 - (x1 - x0) * 0.22]) {
        g.beginPath();
        g.arc(x, y1 - 3, Math.min(6, (x1 - x0) * 0.1), 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      const edgeX = s.x >= 0 ? s.x + s.w / 2 : s.x - s.w / 2;
      if (!v.veiled && Math.abs(edgeX) <= half) dot(pl, [edgeX, q.edge], 'E', color, [edgeX >= 0 ? 8 : -8, -10], 4);
      dot(pl, [0, ar.h], 'h', v.th.series[3]!, [8, -10], 3);
    },
    top / 2 - 0.5,
  );
  rows(v, a.card, bridgeLines(v, s));
}

export function drawApp(v: View, r: Rect, s: AppState, pl: Plane): void {
  if (s.app === 'mast') drawMast(v, r, s, pl);
  else if (s.app === 'ortung') drawLocate(v, r, s, pl);
  else drawBridge(v, r, s, pl);
}
