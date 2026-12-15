/**
 * Ansicht „Dotierung und p-n-Übergang“.
 * Teil „Dotieren“: zweidimensionales Siliciumgitter (6 × 5) mit Elektronenpaaren,
 * Phosphor (n-Typ, freies Elektron) oder Bor (p-Typ, Loch), Ladungsbilanz,
 * Schritt „Loch wandert“. Teil „p-n-Übergang“: zwei Blöcke, Zusammenfügen,
 * Rekombination, Sperrschicht mit festen Ionen und Feld.
 */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, T, type View } from './common';
import { drawElectron, drawHole, drawIon, drawTiles, legendRow } from './devices';
import { dope, junction, type Dopant } from './model';
import { drawSide, testLayout, type GuessOption, type SideSpec } from './scene-side';

export type JunctionGuess = 'links' | 'rechts' | 'bleiben';

export const JUNCTION_GUESS_NAME: Record<JunctionGuess, { de: string; en: string }> = {
  links: { de: 'nach links, zur p-Seite', en: 'to the left, to the p side' },
  rechts: { de: 'nach rechts, von der Grenze weg', en: 'to the right, away from the boundary' },
  bleiben: { de: 'Sie bleiben, wo sie sind', en: 'They stay where they are' },
};

export const LATTICE_COLS = 6;
export const LATTICE_ROWS = 5;
/** Plätze der Dotieratome (Spalte, Zeile); der erste liegt in der Mittelzeile, damit das Loch nach rechts wandern kann */
export const DOPE_SITES: readonly [number, number][] = [
  [1, 2],
  [4, 1],
  [3, 3],
];
/** größte Zahl der Lochschritte */
export const HOLE_STEPS = 3;
/** Dotieratome je Seite im p-n-Übergang */
export const PER_SIDE = 6;

export interface DopeViewState {
  part: 'dotieren' | 'uebergang';
  dopant: Dopant;
  count: number;
  /** eingebaut bzw. zusammengefügt */
  done: boolean;
  /** Ablauf läuft: Fortschritt 0…1, sonst null */
  anim: number | null;
  holeStep: number;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

const dopantName = (v: View, d: Dopant): string => (d === 'p' ? T(v, 'Phosphor', 'Phosphorus') : d === 'b' ? T(v, 'Bor', 'Boron') : T(v, 'reines Silicium', 'pure silicon'));

export function drawDopeView(v: View, r: Rect, s: DopeViewState): void {
  if (s.part === 'dotieren') {
    const lay = testLayout(r, 1, true, true);
    const tiles: { id: Dopant; de: string; en: string }[] = [
      { id: 'none', de: 'Ohne Dotierung', en: 'No doping' },
      { id: 'p', de: 'Phosphor (5)', en: 'Phosphorus (5)' },
      { id: 'b', de: 'Bor (3)', en: 'Boron (3)' },
    ];
    drawTiles(
      v,
      lay.tiles,
      tiles.map((t) => ({ id: `dp:${t.id}`, text: loc(v, t), sel: t.id === s.dopant, icon: (b: Rect) => atomIcon(v, b, t.id) })),
      v.th.series[4],
    );
    drawLattice(v, lay.exp, s);
    drawSide(v, lay.side, dopeSide(v, s));
  } else {
    const lay = testLayout(r, 1, false);
    drawJunction(v, lay.exp, s);
    drawSide(v, lay.side, junctionSide(v, s));
  }
}

/** Atom-Symbol auf der Kachel */
function atomIcon(v: View, b: Rect, d: Dopant): void {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rad = Math.max(8, Math.min(b.w, b.h) * 0.36);
  atom(v, cx, cy, rad, d === 'none' ? 'si' : d, 1);
}

type Kind = 'si' | 'p' | 'b';

function kindColor(v: View, k: Kind): string {
  return k === 'si' ? v.colors.metal : k === 'p' ? v.colors.p : v.colors.other;
}

/** Atom als Kreis mit Symbol */
function atom(v: View, x: number, y: number, rad: number, kind: Kind, mixToSi = 1): void {
  const g = v.g;
  const col = mixColor(kindColor(v, 'si'), kindColor(v, kind), mixToSi);
  g.save();
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fillStyle = col;
  g.fill();
  g.lineWidth = kind === 'si' ? 1.2 : 2.4;
  g.strokeStyle = kind === 'si' ? withAlpha(v.th.text, 0.4) : v.th.text;
  g.stroke();
  g.restore();
  const sym = kind === 'si' ? 'Si' : kind === 'p' ? 'P' : 'B';
  const lum = (c: string) => {
    const m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c);
    return m ? (0.299 * parseInt(m[1]!, 16) + 0.587 * parseInt(m[2]!, 16) + 0.114 * parseInt(m[3]!, 16)) / 255 : 0.5;
  };
  // Symbolfarbe: Text- oder Hintergrundfarbe des Themes, je nachdem, was sich stärker von der Füllung abhebt
  const fg = /^#[0-9a-f]{6}$/i.test(col) ? (Math.abs(lum(v.th.text) - lum(col)) > Math.abs(lum(v.th.bg) - lum(col)) ? v.th.text : v.th.bg) : v.th.text;
  label(v, sym, x, y + 0.5, { size: Math.max(11, Math.min(14, rad * 0.95)), weight: 700, align: 'center', color: fg });
}

/* ------------------------------------------------------------------ */
/* Siliciumgitter                                                      */
/* ------------------------------------------------------------------ */

function dopedSites(s: DopeViewState): { c: number; r: number }[] {
  if (s.dopant === 'none') return [];
  return DOPE_SITES.slice(0, Math.max(1, Math.min(3, Math.round(s.count)))).map(([c, r]) => ({ c, r }));
}

export function dopeText(v: View, s: DopeViewState): string {
  const d = dope(s.dopant, s.count);
  const n = Math.max(1, Math.round(s.count));
  if (d.type === 'intrinsic') return T(v, 'Reines Silicium: Alle Elektronen sitzen in Bindungen, kaum frei bewegliche Ladungen.', 'Pure silicon: all electrons sit in bonds, hardly any free charges.');
  if (d.type === 'n')
    return T(
      v,
      `Ladungsbilanz: ${n} Phosphor-Atom${n > 1 ? 'e' : ''} statt Silicium: je Atom ein Valenzelektron mehr, aber auch eine positive Ladung mehr im Atomrumpf (+5 statt +4): neutral.`,
      `Charge balance: ${n} phosphorus atom${n > 1 ? 's' : ''} instead of silicon: one more valence electron each, but also one more positive charge in the atomic core (+5 instead of +4): neutral.`,
    );
  return T(
    v,
    `Ladungsbilanz: ${n} Bor-Atom${n > 1 ? 'e' : ''} statt Silicium: je Atom ein Valenzelektron weniger, aber auch eine positive Ladung weniger im Atomrumpf (+3 statt +4): neutral.`,
    `Charge balance: ${n} boron atom${n > 1 ? 's' : ''} instead of silicon: one valence electron fewer each, but also one positive charge fewer in the atomic core (+3 instead of +4): neutral.`,
  );
}

function drawLattice(v: View, r: Rect, s: DopeViewState): void {
  const g = v.g;
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Siliciumgitter (Ausschnitt)', 'Silicon lattice (detail)'), accent);
  clipTo(v, r, () => {
    const pad = 12;
    const legendH = r.w < 460 ? 40 : 24;
    const area: Rect = { x: r.x + pad, y: y0 - 2, w: r.w - 2 * pad, h: r.y + r.h - y0 - legendH - 8 };
    const cols = LATTICE_COLS;
    const rows = LATTICE_ROWS;
    const sp = Math.max(22, Math.min(area.w / (cols + 0.2), area.h / (rows + 0.1)));
    const ox = area.x + (area.w - (cols - 1) * sp) / 2;
    const oy = area.y + (area.h - (rows - 1) * sp) / 2;
    const P = (c: number, rw: number) => ({ x: ox + c * sp, y: oy + rw * sp });
    const rad = Math.max(9, Math.min(14, sp * 0.27));
    const prog = s.anim ?? (s.done ? 1 : 0);
    const sites = dopedSites(s);
    const isSite = (c: number, rw: number) => sites.find((t) => t.c === c && t.r === rw);
    const holeBond = (site: { c: number; r: number }, idx: number): number => (idx === 0 ? site.c + Math.min(s.holeStep, HOLE_STEPS) : site.c);
    // Bindungen als Elektronenpaare
    const pair = (a: { x: number; y: number }, b: { x: number; y: number }, missing: boolean) => {
      for (const t of [0.4, 0.6]) {
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        if (missing && t === 0.6) continue;
        drawElectron(v, px, py, 2.8, 0.85);
      }
    };
    const holes: { x: number; y: number }[] = [];
    const walkBond = new Map<string, boolean>();
    sites.forEach((t, idx) => {
      if (s.dopant === 'b') walkBond.set(`${holeBond(t, idx)},${t.r}`, true);
    });
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.22);
    g.lineWidth = 1.2;
    for (let rw = 0; rw < rows; rw++)
      for (let c = 0; c < cols; c++) {
        const a = P(c, rw);
        if (c + 1 < cols) {
          const b = P(c + 1, rw);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
        if (rw + 1 < rows) {
          const b = P(c, rw + 1);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      }
    g.restore();
    for (let rw = 0; rw < rows; rw++)
      for (let c = 0; c < cols; c++) {
        const a = P(c, rw);
        if (c + 1 < cols) {
          const miss = prog > 0.6 && walkBond.has(`${c},${rw}`);
          if (miss) holes.push({ x: a.x + (P(c + 1, rw).x - a.x) * 0.6, y: a.y });
          pair(a, P(c + 1, rw), miss);
        }
        if (rw + 1 < rows) pair(a, P(c, rw + 1), false);
      }
    // Atome
    for (let rw = 0; rw < rows; rw++)
      for (let c = 0; c < cols; c++) {
        const p = P(c, rw);
        const site = isSite(c, rw);
        if (site && s.dopant !== 'none') {
          atom(v, p.x, p.y, rad, s.dopant, Math.max(0, Math.min(1, prog * 1.4)));
          // Nach dem ersten Schritt ist das Bor-Atom ein festes, negatives Ion
          if (s.dopant === 'b' && s.holeStep > 0 && sites[0] === site) label(v, '−', p.x + rad * 1.0, p.y - rad * 1.0, { size: 18, weight: 800, color: v.th.series[0], halo: true });
        }
        else atom(v, p.x, p.y, rad, 'si');
      }
    for (const h of holes) drawHole(v, h.x, h.y, 5.4);
    // Loch wandert: Pfeil vom Nachbarelektron
    if (s.dopant === 'b' && s.holeStep > 0 && prog >= 1 && sites[0]) {
      const k = Math.min(s.holeStep, HOLE_STEPS);
      const from = P(sites[0].c + k, sites[0].r);
      const to = P(sites[0].c + k - 1, sites[0].r);
      const ax = from.x + (P(sites[0].c + k + 1, sites[0].r).x - from.x) * 0.4;
      const bx = to.x + (from.x - to.x) * 0.6;
      g.save();
      g.strokeStyle = v.th.series[3]!;
      g.fillStyle = v.th.series[3]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ax, from.y - 9);
      g.quadraticCurveTo((ax + bx) / 2, from.y - 24, bx + 2, from.y - 9);
      g.stroke();
      drawArrowHead(g, bx + 2, from.y - 9, Math.PI * 0.72, 7, v.th.series[3]!);
      g.restore();
      if (sp >= 40) label(v, T(v, 'Elektron springt', 'electron jumps'), (ax + bx) / 2, from.y - 30, { size: 11.5, color: v.th.series[3], weight: 650, align: 'center', halo: true });
    }
    // freie Elektronen (Phosphor) wandern durch den Kristall
    if (s.dopant === 'p' && prog > 0.5) {
      const alpha = Math.min(1, (prog - 0.5) * 2);
      sites.forEach((t, k) => {
        const a = P(t.c, t.r);
        const tt = v.still ? 0 : v.time;
        const wx = Math.sin(tt * 0.55 + k * 2.3) * 1.5 * sp + 0.5 * sp;
        const wy = Math.cos(tt * 0.41 + k * 1.7) * 1.2 * sp;
        const x = Math.max(ox - 0.3 * sp, Math.min(ox + (cols - 1) * sp + 0.3 * sp, a.x + wx));
        const y = Math.max(oy - 0.3 * sp, Math.min(oy + (rows - 1) * sp + 0.3 * sp, a.y + wy - 0.5 * sp));
        drawElectron(v, x, y, 5.6, alpha);
        g.save();
        g.strokeStyle = withAlpha(v.th.series[0]!, 0.5 * alpha);
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(x, y, 8.5, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      });
    }
    // Legende
    legendRow(v, r.x + 14, r.y + r.h - legendH + 2, r.w - 28, [
      { draw: (x, y) => drawElectron(v, x, y, 2.8, 0.9), text: T(v, 'Elektronenpaar = Bindung', 'electron pair = bond') },
      { draw: (x, y) => drawElectron(v, x, y, 5), text: T(v, 'freies Elektron', 'free electron') },
      { draw: (x, y) => drawHole(v, x, y, 5), text: T(v, 'Loch', 'hole') },
    ]);
  });
}

function dopeSide(v: View, s: DopeViewState): SideSpec {
  const accent = v.th.series[4]!;
  const d = dope(s.dopant, s.count);
  const name = dopantName(v, s.dopant);
  let head: string;
  let text: string;
  if (d.type === 'n') {
    head = T(v, 'n-Typ: freie Elektronen', 'n type: free electrons');
    text = T(
      v,
      `Phosphor hat 5 Valenzelektronen, Silicium nur 4. Vier Elektronen gehen in Bindungen, das fünfte bleibt übrig und kann sich frei bewegen. Pro Phosphor-Atom entsteht ein freies Elektron. Der Kristall bleibt neutral: Der Atomrumpf des Phosphors ist auch um eine Ladung stärker positiv (+5 statt +4).`,
      `Phosphorus has 5 valence electrons, silicon only 4. Four electrons go into bonds, the fifth is left over and can move freely. Each phosphorus atom gives one free electron. The crystal stays neutral: the atomic core of phosphorus also carries one more positive charge (+5 instead of +4).`,
    );
  } else if (d.type === 'p') {
    head = T(v, 'p-Typ: Löcher', 'p type: holes');
    text = T(
      v,
      `Bor hat nur 3 Valenzelektronen. Bei einer Bindung fehlt ein Elektron: ein Loch. Ein Nachbarelektron kann hineinspringen, dann wandert das Loch weiter. Es wirkt wie eine bewegliche positive Ladung. Der Kristall bleibt neutral: Der Atomrumpf des Bors ist auch um eine Ladung schwächer positiv (+3 statt +4).`,
      `Boron has only 3 valence electrons. One bond lacks an electron: a hole. A neighbouring electron can jump in, then the hole moves on. It acts like a mobile positive charge. The crystal stays neutral: the atomic core of boron also carries one positive charge fewer (+3 instead of +4).`,
    );
    if (s.holeStep > 0) text = T(
        v,
        'Ein Nachbarelektron ist in das Loch gesprungen. Das Loch ist einen Schritt weitergerückt und wirkt wie eine wandernde positive Ladung. Das Bor-Atom hat jetzt vier volle Bindungen und ist ein festes, negativ geladenes Ion.',
        'A neighbouring electron has jumped into the hole. The hole has moved one step on and acts like a moving positive charge. The boron atom now has four complete bonds and is a fixed, negatively charged ion.',
      );
  } else {
    head = T(v, 'Reines Silicium', 'Pure silicon');
    text = T(v, 'Jedes Silicium-Atom hat 4 Valenzelektronen und bindet sich mit 4 Nachbarn. Es gibt kaum freie Ladungsträger: Reines Silicium leitet bei Zimmertemperatur schlecht.', 'Each silicon atom has 4 valence electrons and bonds with 4 neighbours. There are hardly any free charge carriers: pure silicon conducts poorly at room temperature.');
  }
  if (d.type !== 'intrinsic' && s.holeStep === 0) text = `${text} ${dopeText(v, s)}`;
  return {
    accent,
    question: T(v, `Silicium hat 4 Valenzelektronen. Was passiert, wenn man ${s.dopant === 'none' ? 'nichts' : `${s.count} ${s.dopant === 'p' ? 'Phosphor' : 'Bor'}-Atom${s.count > 1 ? 'e' : ''}`} einbaut?`, `Silicon has 4 valence electrons. What happens when you add ${s.dopant === 'none' ? 'nothing' : `${s.count} ${s.dopant === 'p' ? 'phosphorus' : 'boron'} atom${s.count > 1 ? 's' : ''}`}?`),
    options: [],
    guess: 'offen',
    ask: false,
    done: s.done && s.anim === null,
    started: s.anim !== null,
    hintIdle: s.dopant === 'none' ? T(v, 'Wähle oben Phosphor oder Bor, dann „Einbauen“.', 'Choose phosphorus or boron above, then “Build in”.') : T(v, `Jetzt „Einbauen“ antippen: ${name} ersetzt Silicium-Atome.`, `Now tap “Build in”: ${name} replaces silicon atoms.`),
    hintRun: T(v, 'Die Dotieratome werden eingebaut …', 'The dopant atoms are being built in …'),
    warn: s.warn,
    result: { head, right: '', text },
  };
}

/* ------------------------------------------------------------------ */
/* p-n-Übergang                                                        */
/* ------------------------------------------------------------------ */

function drawJunction(v: View, r: Rect, s: DopeViewState): void {
  const g = v.g;
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'p-n-Übergang', 'p-n junction'), accent);
  clipTo(v, r, () => {
    const pad = 12;
    const legendH = r.w < 460 ? 40 : 24;
    const area: Rect = { x: r.x + pad, y: y0 + 18, w: r.w - 2 * pad, h: r.y + r.h - y0 - 18 - legendH - 40 };
    const prog = s.anim ?? (s.done ? 1 : 0);
    const e = prog * prog * (3 - 2 * prog);
    const gap0 = Math.max(26, area.w * 0.14);
    const gap = gap0 * (1 - e);
    const bw = (area.w - gap0) / 2;
    const bh = Math.max(70, Math.min(area.h, 240));
    const by = area.y + (area.h - bh) / 2;
    const pBlock: Rect = { x: area.x + (gap0 - gap) / 2, y: by, w: bw, h: bh };
    const nBlock: Rect = { x: pBlock.x + bw + gap, y: by, w: bw, h: bh };
    const pCol = v.th.series[1]!;
    const nCol = v.th.series[0]!;
    // Blöcke
    for (const [b, col] of [
      [pBlock, pCol],
      [nBlock, nCol],
    ] as const) {
      g.save();
      roundRect(g, b.x, b.y, b.w, b.h, 8);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
      g.fill();
      g.strokeStyle = withAlpha(col, 0.8);
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }
    label(v, T(v, 'p-Seite (Bor)', 'p side (boron)'), pBlock.x + pBlock.w / 2, pBlock.y - 12, { size: 13, weight: 700, color: pCol, align: 'center' });
    label(v, T(v, 'n-Seite (Phosphor)', 'n side (phosphorus)'), nBlock.x + nBlock.w / 2, nBlock.y - 12, { size: 13, weight: 700, color: nCol, align: 'center' });
    // Sperrschicht
    const cols3 = 3;
    const zoneW = (pBlock.w / cols3 + nBlock.w / cols3) * e;
    const midX = pBlock.x + pBlock.w;
    if (prog > 0.05) {
      g.save();
      g.fillStyle = withAlpha(v.th.text, (v.th.dark ? 0.16 : 0.09) * Math.min(1, prog * 1.5));
      g.fillRect(midX - zoneW / 2, by + 2, zoneW, bh - 4);
      g.restore();
    }
    // feste Atome und Ladungsträger
    const atomPos = (blk: Rect, col: number, row: number) => ({ x: blk.x + ((col + 0.5) * blk.w) / cols3, y: blk.y + ((row + 1) * blk.h) / 3 });
    const atomR = Math.max(9, Math.min(13, bw / 9));
    const tt = v.still ? 0 : v.time;
    let k = 0;
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < cols3; col++) {
        for (const side of ['p', 'n'] as const) {
          const blk = side === 'p' ? pBlock : nBlock;
          // Spalte an der Grenze: p rechts (col 2), n links (col 0)
          const boundary = side === 'p' ? col === cols3 - 1 : col === 0;
          const a = atomPos(blk, col, row);
          const ion = boundary && prog >= 1;
          if (ion) drawIon(v, a.x, a.y, atomR + 2, side === 'n');
          else atom(v, a.x, a.y, atomR - 1, side === 'p' ? 'b' : 'p', 1);
          // Ladungsträger neben dem Atom
          const baseX = a.x + (side === 'p' ? 1 : -1) * atomR * 1.5 * (boundary ? 0.2 : 1);
          const baseY = a.y + atomR * 1.5;
          const wob = Math.sin(tt * 0.9 + k * 1.9) * 3;
          if (boundary) {
            // Paar läuft zur Grenze und verschwindet (Rekombination)
            const run = Math.min(1, prog / 0.7);
            const fromX = baseX;
            const toX = midX + (side === 'p' ? 1 : -1) * 0;
            const cx = fromX + (toX - fromX) * run;
            if (run < 1 && prog > 0) {
              if (side === 'n') drawElectron(v, cx, baseY + wob, 4.6);
              else drawHole(v, cx, baseY + wob, 4.8);
            } else if (prog < 1e-6) {
              if (side === 'n') drawElectron(v, baseX, baseY + wob, 4.6);
              else drawHole(v, baseX, baseY + wob, 4.8);
            } else if (prog >= 0.7 && prog < 0.85 && side === 'n') {
              // kurzer Blitz an der Grenze
              g.save();
              g.strokeStyle = v.th.series[3]!;
              g.lineWidth = 2;
              g.beginPath();
              g.arc(midX, baseY, 6 + (prog - 0.7) * 60, 0, Math.PI * 2);
              g.stroke();
              g.restore();
            }
          } else if (side === 'n') drawElectron(v, baseX + wob, baseY, 4.6);
          else drawHole(v, baseX + wob, baseY, 4.8);
          k++;
        }
      }
    if (s.done && s.anim === null) {
      // Beschriftung und Feldpfeil
      const zx = midX - zoneW / 2;
      label(v, T(v, 'Sperrschicht', 'depletion layer'), midX, by + bh + 14, { size: 13, weight: 700, align: 'center' });
      g.save();
      g.strokeStyle = v.th.series[3]!;
      g.fillStyle = v.th.series[3]!;
      g.lineWidth = 2.4;
      const ay = by + bh + 32;
      g.beginPath();
      g.moveTo(midX + zoneW / 2 - 4, ay);
      g.lineTo(zx + 10, ay);
      g.stroke();
      drawArrowHead(g, zx + 4, ay, Math.PI, 8, v.th.series[3]!);
      g.restore();
      const fl = T(v, r.w > 420 ? 'elektrisches Feld' : 'Feld', r.w > 420 ? 'electric field' : 'field');
      label(v, fl, midX + zoneW / 2 + 6, ay, { size: 12, weight: 650, color: v.th.series[3] });
    }
    // Legende
    legendRow(v, r.x + 14, r.y + r.h - legendH + 2, r.w - 28, [
      { draw: (x, y) => drawElectron(v, x, y, 5), text: T(v, 'Elektron', 'electron') },
      { draw: (x, y) => drawHole(v, x, y, 5), text: T(v, 'Loch', 'hole') },
      ...(s.done
        ? [
            { draw: (x: number, y: number) => drawIon(v, x, y, 6, true), text: T(v, 'Ion (n-Seite)', 'ion (n side)') },
            { draw: (x: number, y: number) => drawIon(v, x, y, 6, false), text: T(v, 'Ion (p-Seite)', 'ion (p side)') },
          ]
        : []),
    ]);
  });
}

export function junctionNumbers(v: View, s: DopeViewState): string {
  const j = junction(PER_SIDE, s.done);
  if (!s.done) return T(v, `${PER_SIDE} Elektronen und ${PER_SIDE} Löcher getrennt.`, `${PER_SIDE} electrons and ${PER_SIDE} holes, separate.`);
  return T(v, `${j.recombined} Paare verschwinden. Übrig: ${j.electrons} Elektronen (n-Seite), ${j.holes} Löcher (p-Seite).`, `${j.recombined} pairs vanish. Left: ${j.electrons} electrons (n side), ${j.holes} holes (p side).`);
}

function junctionSide(v: View, s: DopeViewState): SideSpec {
  const accent = v.th.series[4]!;
  const options: GuessOption[] = (['links', 'rechts', 'bleiben'] as JunctionGuess[]).map((id) => ({ id, text: loc(v, JUNCTION_GUESS_NAME[id]) }));
  return {
    accent,
    question: T(v, 'Links liegt ein p-Kristall (Löcher), rechts ein n-Kristall (Elektronen). Sie werden zusammengefügt. Wohin wandern die freien Elektronen?', 'On the left is a p crystal (holes), on the right an n crystal (electrons). They are joined. Where do the free electrons go?'),
    options,
    guess: s.guess,
    ask: s.ask,
    done: s.done && s.anim === null,
    started: s.anim !== null,
    hintIdle: T(v, 'Jetzt „Zusammenfügen“ antippen.', 'Now tap “Join”.'),
    hintRun: T(v, 'Elektronen und Löcher wandern zur Grenze …', 'Electrons and holes move to the boundary …'),
    warn: s.warn,
    result: {
      head: T(v, 'Elektronen wandern nach links, Löcher nach rechts.', 'Electrons move left, holes move right.'),
      right: 'links',
      text: T(
        v,
        `Elektronen wandern zur p-Seite, Löcher zur n-Seite. An der Grenze treffen sie sich und sind danach nicht mehr frei (Rekombination). Zurück bleiben feste Ionen: ⊕ auf der n-Seite, ⊖ auf der p-Seite. Ihr elektrisches Feld bremst die weitere Wanderung. Diese Zone ohne freie Ladungsträger heißt Sperrschicht.`,
        `Electrons move to the p side, holes to the n side. At the boundary they meet and are no longer free (recombination). Fixed ions stay behind: ⊕ on the n side, ⊖ on the p side. Their electric field slows further movement. This zone without free charge carriers is the depletion layer.`,
      ),
    },
  };
}
