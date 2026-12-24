/** Ansicht „Nachweis“: Spuren in einem Schichtendetektor und Paarbildung in der Blasenkammer. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { box, chips, line, mainColor, polyline, say, table, title, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { BUBBLE_B, BUBBLE_LOSS, DET_IDS, DETECTOR, LAYERS, momentumMeV, PAIR_THRESHOLD, pairKinetic, radiusCm, sagitta, trackRadius, TRACKER_R, type DetId, type Layer, type Signal } from './model';

export interface DetectorState {
  view: 'sch' | 'bk';
  particle: DetId;
  /** Impuls in GeV/c. */
  p: number;
  /** Magnetfeld in T. */
  B: number;
  /** Photonenenergie in MeV (Blasenkammer). */
  E: number;
  hidden: boolean;
}

export const LAYER_NAMES: Record<Layer, [string, string]> = {
  spur: ['Spur', 'tracker'],
  em: ['EM-Kalor.', 'EM calo'],
  had: ['Had.-Kalor.', 'had calo'],
  muon: ['Myonen', 'muon'],
};
/** Kurze Namen über den Schichten am Handy. */
const SHORT_LAYERS: Record<Layer, [string, string]> = { spur: ['Spur', 'track'], em: ['EM', 'EM'], had: ['Had.', 'had'], muon: ['Myonen', 'muon'] };
const SIGNAL_NAMES: Record<Signal, [string, string]> = {
  none: ['–', '–'],
  track: ['Spur', 'track'],
  trace: ['wenig', 'little'],
  shower: ['Schauer', 'shower'],
};

export function detectorMessage(v: Tv, s: DetectorState): Message {
  if (s.view === 'bk') {
    if (s.E <= PAIR_THRESHOLD) return { tone: 'no', text: say(v, `Unter ${v.fmt.num(PAIR_THRESHOLD, 3)} MeV entsteht kein Paar: Die Energie reicht nicht für zwei Ruhemassen.`, `Below ${v.fmt.num(PAIR_THRESHOLD, 3)} MeV no pair is made: not enough energy for two rest masses.`) };
    return { tone: 'info', text: say(v, 'Das Photon hinterlässt keine Spur. Elektron und Positron laufen entgegengesetzt, die Spiralen werden enger, weil sie Energie verlieren.', 'The photon leaves no track. Electron and positron curve opposite ways; the spirals tighten as they lose energy.') };
  }
  const d = DETECTOR[s.particle];
  const map: Record<DetId, [string, string]> = {
    e: ['Elektron: Spur plus Schauer im elektromagnetischen Kalorimeter.', 'Electron: a track plus a shower in the electromagnetic calorimeter.'],
    ep: ['Positron: wie das Elektron, aber in die andere Richtung gekrümmt.', 'Positron: like the electron but curved the other way.'],
    mu: ['Myon: durchquert alles. Nur die äußeren Myonenkammern bestätigen es.', 'Muon: passes through everything. The outer muon chambers confirm it.'],
    gamma: ['Photon: keine Spur (neutral), aber Schauer im elektromagnetischen Kalorimeter.', 'Photon: no track (neutral) but a shower in the electromagnetic calorimeter.'],
    pip: ['Geladenes Pion: Spur und Schauer im hadronischen Kalorimeter.', 'Charged pion: track and shower in the hadronic calorimeter.'],
    p: ['Proton: wie das Pion; unterscheiden lässt es sich über Masse, Energie und Flugzeit.', 'Proton: like the pion; tell them apart by mass, energy and flight time.'],
    n: ['Neutron: keine Spur, aber Schauer im hadronischen Kalorimeter.', 'Neutron: no track but a shower in the hadronic calorimeter.'],
    nu: ['Neutrino: keine Spur, kein Schauer. Man erkennt es daran, dass Impuls fehlt.', 'Neutrino: no track, no shower. It is recognised by the missing momentum.'],
  };
  return { tone: d.id === 'nu' ? 'no' : 'info', text: say(v, ...map[d.id]) };
}

export const detectorShots = (v: Pick<View, 'lang'>, view: 'sch' | 'bk'): Shot[] =>
  view === 'bk'
    ? [
        { key: 'blasenkammer', caption: say(v, 'Blasenkammer', 'bubble chamber') },
        { key: 'nebelkammer', caption: say(v, 'Nebelkammer im Physikraum', 'cloud chamber') },
        { key: 'magnet', caption: say(v, 'Magnetfeld krümmt Bahnen', 'a magnetic field bends tracks') },
        { key: 'pet', caption: say(v, 'PET: Positron trifft Elektron', 'PET: positron meets electron') },
      ]
    : [
        { key: 'detektor', caption: say(v, 'Teilchendetektor', 'particle detector') },
        { key: 'silizium', caption: say(v, 'Spurdetektor aus Silicium', 'silicon tracker') },
        { key: 'kristall', caption: say(v, 'Kalorimeter-Kristall', 'calorimeter crystal') },
        { key: 'draht', caption: say(v, 'Driftkammer', 'drift chamber') },
        { key: 'photomultiplier', caption: say(v, 'Lichtsensor', 'light sensor') },
        { key: 'dipol', caption: say(v, 'Magnet im Beschleuniger', 'accelerator magnet') },
      ];

/** Schematischer Querschnitt: Teilchen läuft von links durch die Schichten. */
function layers(v: View, r: Rect, s: DetectorState, phase: number): void {
  box(v, r);
  const d = DETECTOR[s.particle];
  const x0 = r.x + 34;
  const x1 = r.x + r.w - 10;
  const top = r.y + 26;
  const bot = r.y + r.h - 8;
  const bounds = [x0, x0 + (x1 - x0) * 0.36, x0 + (x1 - x0) * 0.55, x0 + (x1 - x0) * 0.78, x1];
  const colors = [v.th.series[5]!, v.th.series[2]!, v.th.series[3]!, v.th.series[0]!];
  LAYERS.forEach((l, i) => {
    v.g.save();
    v.g.fillStyle = withAlpha(colors[i]!, v.th.dark ? 0.18 : 0.1);
    v.g.fillRect(bounds[i]!, top, bounds[i + 1]! - bounds[i]! - 2, bot - top);
    v.g.restore();
    line(v, v.compact ? say(v, ...SHORT_LAYERS[l]) : say(v, ...LAYER_NAMES[l]), (bounds[i]! + bounds[i + 1]!) / 2, r.y + 17, bounds[i + 1]! - bounds[i]! - 4, { size: 12, weight: 700, color: v.th.muted, align: 'center' });
  });
  const y0 = (top + bot) / 2;
  /** Krümmung überhöht gezeichnet: proportional zu |q|·B/p. */
  const k = d.q === 0 ? 0 : Math.max(-1, Math.min(1, (s.B / Math.max(0.5, s.p)) * 1.2)) * -d.q;
  const yAt = (x: number): number => y0 + k * (((x - x0) / (x1 - x0)) ** 2) * (bot - top) * 0.42;
  const stopIdx = d.stops === null ? 4 : LAYERS.indexOf(d.stops) + 1;
  const endX = d.stops === null ? x1 : bounds[stopIdx - 1]! + (bounds[stopIdx]! - bounds[stopIdx - 1]!) * 0.5;
  const head = x0 + (endX - x0) * Math.min(1, phase * 1.25);
  const pts: [number, number][] = [];
  for (let x = x0; x <= head; x += 3) pts.push([x, yAt(x)]);
  if (d.q !== 0) polyline(v, pts, mainColor(v), 2.6);
  else if (d.id !== 'nu') polyline(v, pts, v.th.muted, 2, [3, 6]);
  else polyline(v, pts, withAlpha(v.th.muted, 0.55), 1.5, [2, 9]);
  // Treffer und Schauer
  LAYERS.forEach((l, i) => {
    const sig = d.hits[l];
    if (sig === 'none') return;
    const a = bounds[i]!;
    const b = bounds[i + 1]!;
    if (head < a) return;
    if (sig === 'shower') {
      const sx = a + (b - a) * 0.15;
      if (head < sx) return;
      const sy = yAt(sx);
      for (let j = -3; j <= 3; j++) polyline(v, [[sx, sy], [Math.min(b - 6, sx + (b - a) * 0.62), sy + j * Math.min(11, (bot - top) / 12)]], colors[i]!, 1.6);
      return;
    }
    for (let j = 1; j <= (sig === 'track' ? 4 : 2); j++) {
      const x = a + ((b - a) * j) / (sig === 'track' ? 5 : 3);
      if (x > head || d.q === 0) continue;
      v.g.save();
      v.g.fillStyle = sig === 'track' ? v.th.text : withAlpha(v.th.text, 0.45);
      v.g.beginPath();
      v.g.arc(x, yAt(x), sig === 'track' ? 3 : 2.4, 0, Math.PI * 2);
      v.g.fill();
      v.g.restore();
    }
  });
  subText(v.g, d.sym, r.x + 18, y0, { size: 16, family: v.th.mathFont, weight: 700, color: v.th.text, align: 'center', baseline: 'middle' });
}

export function radiusText(v: Pick<Tv, 'lang' | 'fmt'>, s: DetectorState): string {
  const d = DETECTOR[s.particle];
  const r = trackRadius(s.p, s.B, d.q);
  if (!Number.isFinite(r)) return say(v, 'gerade Bahn', 'straight track');
  return r >= 100 ? `${v.fmt.num(r, 0)} m` : `${v.fmt.num(r, r >= 10 ? 1 : 2)} m`;
}

export function sagittaText(v: Pick<Tv, 'lang' | 'fmt'>, s: DetectorState): string {
  const d = DETECTOR[s.particle];
  if (d.q === 0) return say(v, 'keine (neutral)', 'none (neutral)');
  const h = sagitta(trackRadius(s.p, s.B, d.q));
  if (h === null) return say(v, 'Kreis im Spurdetektor', 'curls up in the tracker');
  return h === 0 ? '0 mm' : h >= 0.1 ? `${v.fmt.num(h * 100, 0)} cm` : h >= 0.01 ? `${v.fmt.num(h * 100, 1)} cm` : `${v.fmt.num(h * 1000, 1)} mm`;
}

/** Spiralen nach der Paarbildung. */
function bubble(v: View, r: Rect, s: DetectorState, phase: number): void {
  box(v, r, { fill: withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.05) });
  const vx = r.x + r.w * 0.3;
  const vy = r.y + r.h * 0.5;
  const pxPerCm = Math.min(r.w / 30, r.h / 18) * 1.1;
  subText(v.g, say(v, `B = ${v.fmt.num(BUBBLE_B, 1)} T aus der Ebene`, `B = ${v.fmt.num(BUBBLE_B, 1)} T out of the page`), r.x + 10, r.y + 17, { size: 12, family: v.th.font, weight: 600, color: v.th.muted, align: 'left' });
  const Ek = pairKinetic(s.E);
  const end = Ek > 0 ? vx : r.x + r.w - 16;
  const gamma = v.th.series[3]!;
  const pts: [number, number][] = [];
  for (let x = r.x + 12; x <= end; x += 2) pts.push([x, vy + 5 * Math.sin((x - r.x) / 6 - phase * 12)]);
  polyline(v, pts, gamma, 2, [6, 4]);
  subText(v.g, `γ (${v.fmt.num(s.E, 1)} MeV)`, r.x + 14, vy - 16, { size: 13, family: v.th.mathFont, weight: 700, color: gamma, align: 'left' });
  if (Ek <= 0) {
    line(v, say(v, `zu wenig Energie: nötig sind ${v.fmt.num(PAIR_THRESHOLD, 3)} MeV`, `too little energy: ${v.fmt.num(PAIR_THRESHOLD, 3)} MeV needed`), r.x + r.w / 2, vy + 44, r.w - 20, { size: 13, weight: 700, color: gamma, align: 'center' });
    return;
  }
  const track = (sign: 1 | -1, color: string, label: string, ly: number): void => {
    let x = 0;
    let y = 0;
    let ang = 0;
    let E = Ek;
    const ds = 0.04;
    const path: [number, number][] = [[vx, vy]];
    for (let n = 0; n < 6000 && E > 0.02; n++) {
      ang += (sign * ds) / radiusCm(momentumMeV(E));
      x += ds * Math.cos(ang);
      y += ds * Math.sin(ang);
      E -= BUBBLE_LOSS * ds;
      path.push([vx + x * pxPerCm, vy + y * pxPerCm]);
    }
    const shown = Math.max(2, Math.ceil(path.length * Math.min(1, phase * 1.4)));
    v.g.save();
    v.g.beginPath();
    v.g.rect(r.x + 2, r.y + 24, r.w - 4, r.h - 26);
    v.g.clip();
    polyline(v, path.slice(0, shown), color, 2);
    v.g.restore();
    subText(v.g, label, r.x + 14, ly, { size: 14, family: v.th.mathFont, weight: 700, color, align: 'left' });
  };
  // Bei B aus der Ebene wird das positive Teilchen auf dem Bildschirm nach unten abgelenkt.
  track(1, v.th.series[1]!, say(v, 'e⁺ (nach unten)', 'e⁺ (downwards)'), r.y + r.h - 12);
  track(-1, v.th.series[0]!, say(v, 'e⁻ (nach oben)', 'e⁻ (upwards)'), r.y + 36);
  v.g.save();
  v.g.fillStyle = v.th.text;
  v.g.beginPath();
  v.g.arc(vx, vy, 3.5, 0, Math.PI * 2);
  v.g.fill();
  v.g.restore();
}

export function drawDetector(v: View, r: Rect, s: DetectorState, phase: number): void {
  title(v, s.view === 'bk' ? say(v, 'Paarbildung in der Blasenkammer', 'Pair production in a bubble chamber') : say(v, 'Spuren im Detektor', 'Tracks in a detector'), r.w);
  const y = r.y + 30;
  const pg = page(v, r, y);
  const col = pg.left;
  let ly = y;
  ly += chips(v, col.x, ly, col.w, [{ id: 'dt-sch', label: say(v, 'Schichten', 'layers'), active: s.view === 'sch' }, { id: 'dt-bk', label: say(v, 'Blasenkammer', 'bubble chamber'), active: s.view === 'bk' }], 2, 30) + 8;
  if (s.view === 'sch') {
    ly += chips(v, col.x, ly, col.w, DET_IDS.map((id) => ({ id: `dp-${id}`, label: DETECTOR[id].sym, aria: DETECTOR[id].name[v.lang], active: id === s.particle })), 8, 30) + 8;
  }
  const h = pg.wide ? Math.min(330, pg.bottom - ly - (s.view === 'sch' ? 26 : 8)) : s.view === 'bk' ? 240 : 190;
  const area: Rect = { x: col.x, y: ly, w: col.w, h };
  if (s.view === 'bk') bubble(v, area, s, phase);
  else layers(v, area, s, phase);
  ly += h + 6;
  if (s.view === 'sch' && pg.wide) line(v, say(v, 'Schematisch: Krümmung überhöht, Schichtdicken nicht maßstäblich.', 'Schematic: curvature exaggerated, layer widths not to scale.'), col.x, ly + 12, col.w, { size: 12, color: v.th.muted });
  const right = pg.wide ? pg.right : { x: col.x, y: ly, w: col.w, h: pg.bottom - ly };
  let ry = right.y;
  const q = s.hidden ? '?' : null;
  if (s.view === 'bk') {
    const Ek = pairKinetic(s.E);
    const rows: string[][] = [
      [say(v, 'Photon Eγ', 'photon Eγ'), `${v.fmt.num(s.E, 1)} MeV`],
      [say(v, 'Schwelle', 'threshold'), `${v.fmt.num(PAIR_THRESHOLD, 3)} MeV`],
      [say(v, 'je Teilchen', 'each particle'), q ?? (Ek > 0 ? `${v.fmt.num(Ek, 2)} MeV` : '–')],
      [say(v, 'Radius am Anfang', 'initial radius'), q ?? (Ek > 0 ? `${v.fmt.num(radiusCm(momentumMeV(Ek)), 1)} cm` : '–')],
    ];
    ry += table(v, right.x, ry, right.w, [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')], rows, { widths: [1.3, 1], rowH: v.compact ? 20 : 23 }) + 8;
  } else {
    const d = DETECTOR[s.particle];
    const rows: string[][] = [
      [say(v, 'Impuls p', 'momentum p'), `${v.fmt.num(s.p, 1)} GeV/c`],
      [say(v, 'Feld B', 'field B'), `${v.fmt.num(s.B, 1)} T`],
      [say(v, 'Bahnradius r', 'radius r'), q ?? radiusText(v, s)],
      [say(v, `Versatz nach ${v.fmt.num(TRACKER_R, 1)} m`, `offset after ${v.fmt.num(TRACKER_R, 1)} m`), q ?? sagittaText(v, s)],
    ];
    ry += table(v, right.x, ry, right.w, [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')], rows, { widths: [1.3, 1], rowH: v.compact ? 20 : 23 }) + 8;
    if (pg.wide || ry + 46 < pg.limit) {
      ry += table(v, right.x, ry, right.w, LAYERS.map((l) => say(v, ...LAYER_NAMES[l])), [LAYERS.map((l) => say(v, ...SIGNAL_NAMES[d.hits[l]]))], { rowH: 22 }) + 8;
    }
  }
  if (pg.wide && s.view === 'bk') line(v, say(v, 'Energieverlust schematisch (Gas), Kern rückstoßfrei.', 'Energy loss schematic (gas), recoil neglected.'), col.x, ly + 4, col.w, { size: 12, color: v.th.muted });
  tail(v, pg, ry, detectorMessage(v, s), detectorShots(v, s.view));
}
