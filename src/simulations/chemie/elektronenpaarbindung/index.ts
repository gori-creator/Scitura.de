import {
  defineSimulation,
  drawCard,
  drawImageFit,
  roundRect,
  Surface, TaskSheet,
  withAlpha,
} from "../../../sim-core";
import {
  ballRadius,
  bondLength,
  drawAtom,
  drawModelStage,
  drawSphere,
  drawWaterMolecule,
  MEAN_BOND_ENTHALPY,
  readAtomColors,
  type ChemTheme,
} from "../../../sim-core/chem";
import {
  bondingPairs,
  checkTask,
  COMPARE,
  FORMATION_IDS,
  formulaState,
  FORMULA_IDS,
  lonePairs,
  molecule,
  phaseAt,
  SERIES,
  shellCount,
  substance,
  SUBSTANCES,
  target,
  taskFor,
  VALENCE,
  valenceSum,
  type BondTask,
  type Mol,
  type Phase,
} from "./model";

const L = (de: string, en: string) => ({ de, en });

type Mode = "bildung" | "formel" | "mehrfach" | "stoffe" | "ueben";
type Bond = [number, number, 1 | 2 | 3];

const NOBLE: Readonly<Record<string, string>> = {
  H: "He",
  C: "Ne",
  N: "Ne",
  O: "Ne",
  F: "Ne",
  Cl: "Ar",
  Br: "Kr",
  I: "Xe",
};

const STEP_TEXT = [
  L("Valenzelektronen zählen", "Count valence electrons"),
  L("Gerüst aus Einfachbindungen", "Skeleton of single bonds"),
  L("Freie Paare verteilen", "Place lone pairs"),
  L("Mehrfachbindungen bilden", "Form multiple bonds"),
  L("Prüfen", "Check"),
];

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/**
 * Elektronenpaarbindung: Bildung gemeinsamer Elektronenpaare mit Edelgasregel,
 * Valenzstrichformeln in fünf Schritten, Einfach-, Doppel- und
 * Dreifachbindungen im Vergleich, Molekülsubstanzen beim Erwärmen; Aufgaben.
 */
export default defineSimulation({
  id: "elektronenpaarbindung",
  animated: true,
  layout: { aspect: 1.42, aspectNarrow: 0.58 },
  images: { eis: "eiswuerfel.webp", salz: "kochsalz.webp", kupfer: "kupfer.webp" },
  params: [
    {
      key: "mode",
      type: "choice",
      label: L("Ansicht", "View"),
      options: [
        { value: "bildung", label: L("Bildung", "Formation") },
        { value: "formel", label: L("Formel", "Formula") },
        { value: "mehrfach", label: L("Mehrfachbindungen", "Multiple bonds") },
        { value: "stoffe", label: L("Stoffe", "Substances") },
        { value: "ueben", label: L("Üben", "Practice") },
      ],
      default: "bildung",
    },
    {
      key: "m",
      type: "choice",
      label: L("Molekül", "Molecule"),
      options: FORMATION_IDS.map((id) => ({
        value: id,
        label: L(
          `${molecule(id).formula} ${molecule(id).name.de}`,
          `${molecule(id).formula} ${molecule(id).name.en}`,
        ),
      })),
      default: "h2",
      display: "menu",
      visibleIf: (v) => v.mode === "bildung",
    },
    {
      key: "an",
      type: "number",
      label: L("Annäherung", "Approach"),
      min: 0,
      max: 1,
      step: 0.01,
      default: 0,
      visibleIf: (v) => v.mode === "bildung",
    },
    {
      key: "en",
      type: "boolean",
      label: L("Energiekurve", "Energy curve"),
      default: false,
      visibleIf: (v) => v.mode === "bildung",
    },
    {
      key: "f",
      type: "choice",
      label: L("Molekül", "Molecule"),
      options: FORMULA_IDS.map((id) => ({
        value: id,
        label: L(
          `${molecule(id).formula} ${molecule(id).name.de}`,
          `${molecule(id).formula} ${molecule(id).name.en}`,
        ),
      })),
      default: "h2o",
      display: "menu",
      visibleIf: (v) => v.mode === "formel",
    },
    {
      key: "sc",
      type: "number",
      label: L("Schritt", "Step"),
      min: 1,
      max: 5,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === "formel",
    },
    {
      key: "st",
      type: "boolean",
      label: L("Striche statt Punkte", "Lines instead of dots"),
      default: false,
      visibleIf: (v) => v.mode === "formel" || v.mode === "bildung",
    },
    {
      key: "r",
      type: "choice",
      label: L("Reihe", "Series"),
      options: [
        {
          value: "kohlenstoff",
          label: L("Kohlenstoff: C–C, C=C, C≡C", "Carbon: C–C, C=C, C≡C"),
        },
        {
          value: "elemente",
          label: L("Elemente: F₂, O₂, N₂", "Elements: F₂, O₂, N₂"),
        },
        {
          value: "halogene",
          label: L("Halogene: F₂ bis I₂", "Halogens: F₂ to I₂"),
        },
      ],
      default: "kohlenstoff",
      visibleIf: (v) => v.mode === "mehrfach",
    },
    {
      key: "sb",
      type: "choice",
      label: L("Stoff", "Substance"),
      options: SUBSTANCES.map((s) => ({
        value: s.id,
        label: L(
          `${molecule(s.mol).formula} ${molecule(s.mol).name.de}`,
          `${molecule(s.mol).formula} ${molecule(s.mol).name.en}`,
        ),
      })),
      default: "h2o",
      display: "menu",
      visibleIf: (v) => v.mode === "stoffe",
    },
    {
      key: "T",
      type: "number",
      label: L("Temperatur", "Temperature"),
      min: -260,
      max: 200,
      step: 1,
      default: 20,
      unit: "°C",
      visibleIf: (v) => v.mode === "stoffe",
    },
    {
      key: "qn",
      type: "number",
      label: L("Aufgabe Nr.", "Task no."),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === "ueben",
    },
    {
      key: "qa",
      type: "text",
      label: L("Deine Antwort", "Your answer"),
      default: "",
      maxLength: 4,
      placeholder: L("Zahl", "number"),
      visibleIf: (v) => v.mode === "ueben",
    },
  ],
  actions: [
    {
      id: "join",
      label: L("Annähern", "Bring together"),
      primary: true,
      visibleIf: (v) => v.mode === "bildung",
    },
    {
      id: "apart",
      label: L("Von vorn", "Start again"),
      visibleIf: (v) => v.mode === "bildung",
    },
    {
      id: "step",
      label: L("Nächster Schritt", "Next step"),
      primary: true,
      visibleIf: (v) => v.mode === "formel",
    },
    {
      id: "first",
      label: L("Von vorn", "Start again"),
      visibleIf: (v) => v.mode === "formel",
    },
    {
      id: "series",
      label: L("Nächste Reihe", "Next series"),
      primary: true,
      visibleIf: (v) => v.mode === "mehrfach",
    },
    {
      id: "warm",
      label: L("Erwärmen", "Heat"),
      primary: true,
      visibleIf: (v) => v.mode === "stoffe",
    },
    {
      id: "cool",
      label: L("Abkühlen", "Cool"),
      visibleIf: (v) => v.mode === "stoffe",
    },
    {
      id: "check",
      label: L("Prüfen", "Check"),
      primary: true,
      visibleIf: (v) => v.mode === "ueben",
    },
    {
      id: "next",
      label: L("Nächste Aufgabe", "Next task"),
      visibleIf: (v) => v.mode === "ueben",
    },
  ],
  hint: (v) =>
    v.mode === "bildung"
      ? L(
          "„Annähern“ oder Regler: Die ungepaarten Elektronen bilden gemeinsame Paare. Zähle die Elektronen um jedes Atom.",
          "“Bring together” or the slider: the unpaired electrons form shared pairs. Count the electrons around each atom.",
        )
      : v.mode === "formel"
        ? L(
            "Schritt für Schritt zur Valenzstrichformel: zählen, verbinden, verteilen, Mehrfachbindungen, prüfen.",
            "Step by step to the Lewis formula: count, connect, distribute, multiple bonds, check.",
          )
        : v.mode === "mehrfach"
          ? L(
              "Vergleiche Länge und Stärke der Bindungen. Ist die Doppelbindung doppelt so stark?",
              "Compare length and strength of the bonds. Is the double bond twice as strong?",
            )
          : v.mode === "stoffe"
            ? L(
                "Erwärme den Stoff: Die Moleküle trennen sich voneinander – aber bleiben sie ganz?",
                "Heat the substance: the molecules separate – but do they stay whole?",
              )
            : L(
                "Gib die Zahl oder die Nummer der richtigen Antwort ein.",
                "Enter the number or the number of the right answer.",
              ),
  readouts: [
    { key: "ve", label: L("Valenzelektronen", "Valence electrons") },
    { key: "bp", label: L("Bindende Paare", "Bonding pairs") },
    { key: "lp", label: L("Freie Paare", "Lone pairs") },
    { key: "ph", label: L("Zustand", "State") },
  ],
  presets: [
    {
      id: "h2",
      label: L(
        "Wasserstoff: ein gemeinsames Elektronenpaar",
        "Hydrogen: one shared electron pair",
      ),
      values: { mode: "bildung", m: "h2", an: 0, en: false },
    },
    {
      id: "cl2",
      label: L(
        "Chlor: Edelgasregel mit acht Elektronen",
        "Chlorine: noble-gas rule with eight electrons",
      ),
      values: { mode: "bildung", m: "cl2", an: 0, en: false },
    },
    {
      id: "hcl",
      label: L(
        "Chlorwasserstoff: H mit 2, Cl mit 8",
        "Hydrogen chloride: H with 2, Cl with 8",
      ),
      values: { mode: "bildung", m: "hcl", an: 1, en: false },
    },
    {
      id: "h2o",
      label: L(
        "Wasser: zwei Bindungen, zwei freie Paare",
        "Water: two bonds, two lone pairs",
      ),
      values: { mode: "bildung", m: "h2o", an: 1, en: false },
    },
    {
      id: "energy",
      label: L("Energie beim Annähern", "Energy on approach"),
      values: { mode: "bildung", m: "h2", an: 0.6, en: true },
    },
    {
      id: "nh3",
      label: L("Valenzstrichformel von Ammoniak", "Lewis formula of ammonia"),
      values: { mode: "formel", f: "nh3", sc: 1, st: true },
    },
    {
      id: "co2",
      label: L(
        "Kohlenstoffdioxid: zwei Doppelbindungen",
        "Carbon dioxide: two double bonds",
      ),
      values: { mode: "formel", f: "co2", sc: 3, st: true },
    },
    {
      id: "n2",
      label: L("Stickstoff: Dreifachbindung", "Nitrogen: triple bond"),
      values: { mode: "formel", f: "n2", sc: 4, st: false },
    },
    {
      id: "carbon",
      label: L(
        "Einfach, doppelt, dreifach: Kohlenstoff",
        "Single, double, triple: carbon",
      ),
      values: { mode: "mehrfach", r: "kohlenstoff" },
    },
    {
      id: "halogens",
      label: L("Halogene: Länge und Stärke", "Halogens: length and strength"),
      values: { mode: "mehrfach", r: "halogene" },
    },
    {
      id: "boil",
      label: L(
        "Wasser sieden: Moleküle bleiben ganz",
        "Boiling water: molecules stay whole",
      ),
      values: { mode: "stoffe", sb: "h2o", T: 110 },
    },
    {
      id: "quiz",
      label: L("Üben", "Practice"),
      values: { mode: "ueben", qn: 1, qa: "" },
    },
  ],
  strings: {
    de: {
      canvas: "Elektronenpaarbindung",
      canvasForm:
        "Zwei oder mehr Nichtmetallatome mit ihren Valenzelektronen nähern sich und bilden gemeinsame Elektronenpaare; Zählung der Elektronen je Atom",
      canvasFormula:
        "Valenzstrichformel Schritt für Schritt mit Elektronenzählung",
      canvasMulti:
        "Einfach-, Doppel- und Dreifachbindungen maßstäblich mit Balken für Bindungslänge und Bindungsenthalpie",
      canvasMatter:
        "Teilchenbild eines Molekülstoffs bei der gewählten Temperatur mit Thermometer und Vergleich mit Salz und Metall",
      canvasQuiz: "Übungsaufgabe zur Elektronenpaarbindung",
    },
    en: {
      canvas: "Covalent bonding",
      canvasForm:
        "Two or more non-metal atoms with their valence electrons approach and form shared electron pairs; electron count for each atom",
      canvasFormula: "Lewis formula step by step with electron count",
      canvasMulti:
        "Single, double and triple bonds to scale with bars for bond length and bond enthalpy",
      canvasMatter:
        "Particle picture of a molecular substance at the chosen temperature with thermometer and comparison with salt and metal",
      canvasQuiz: "Practice task on covalent bonding",
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t("canvas"));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 465);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === "de" ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;

    let task: BondTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let time = 0;
    /* Atomfarben aus dem Theme (hell/dunkel), nur bei Wechsel neu lesen */
    let atomCols = readAtomColors();
    let colsDark = ctx.theme.dark;

    /* Teilchen der Ansicht „Stoffe“ */
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      a: number;
      w: number;
    }
    const N_PART = 16;
    const parts: Particle[] = [];
    let seed = 12345;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < N_PART; i++)
      parts.push({
        x: rnd(),
        y: rnd(),
        vx: rnd() - 0.5,
        vy: rnd() - 0.5,
        a: rnd() * 6.28,
        w: rnd() - 0.5,
      });

    type Box = { x: number; y: number; w: number; h: number };

    /** Überschrift einer Karte; liefert die Grundlinie der nächsten Zeile */
    function heading(t: string, b: Box, color: string): number {
      text(t, b.x + 14, b.y + 24, { size: 15, weight: 800, color });
      return b.y + 45;
    }

    /** Leuchtender Fleck (gemeinsames Elektronenpaar) */
    function glow(x: number, y: number, rx: number, ry: number, ang: number, alpha: number): void {
      const g = surface.g;
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      g.scale(1, ry / rx);
      const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      const c = th().dark ? "#ffd86b" : "#ffc531";
      f.addColorStop(0, withAlpha(c, 0.85 * alpha));
      f.addColorStop(0.55, withAlpha(c, 0.4 * alpha));
      f.addColorStop(1, withAlpha(c, 0));
      g.fillStyle = f;
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    function wrapText(
      t: string,
      x: number,
      y: number,
      maxW: number,
      lh: number,
    ): number {
      const g = surface.g;
      for (const pa of t.split("\n")) {
        let line = "";
        for (const word of pa.split(" ")) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line, x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) g.fillText(line, x, y);
        y += lh;
      }
      return y;
    }

    function text(
      t: string,
      x: number,
      y: number,
      o: {
        color?: string;
        size?: number;
        weight?: number;
        align?: CanvasTextAlign;
        base?: CanvasTextBaseline;
      } = {},
    ): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = o.align ?? "left";
      g.textBaseline = o.base ?? "alphabetic";
      g.fillText(t, x, y);
      g.restore();
    }

    function para(
      t: string,
      x: number,
      y: number,
      maxW: number,
      fs: number,
      o: { color?: string; weight?: number } = {},
    ): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      const yy = wrapText(t, x, y, maxW, fs * 1.38);
      g.restore();
      return yy;
    }

    /* -------------------------------------------------------------- */
    /* Lewis-Zeichnung                                                */
    /* -------------------------------------------------------------- */

    /** Richtungen der freien Paare: frei gebliebene Himmelsrichtungen. */
    function lonePairAngles(m: Mol, i: number, n: number): number[] {
      if (n <= 0) return [];
      const at = m.atoms[i]!;
      const dirs: number[] = [];
      for (const b of m.bonds) {
        const j = b[0] === i ? b[1] : b[1] === i ? b[0] : -1;
        if (j < 0) continue;
        dirs.push(Math.atan2(m.atoms[j]!.y - at.y, m.atoms[j]!.x - at.x));
      }
      const cand = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const gap = (c: number) =>
        Math.min(
          Math.PI,
          ...dirs.map((d) =>
            Math.abs(Math.atan2(Math.sin(c - d), Math.cos(c - d))),
          ),
        );
      const free = cand.filter((c) => gap(c) > 0.9);
      if (free.length > n && n === 2 && dirs.length === 1) {
        // zwei Paare an einem Endatom: oben und unten (senkrecht zur Bindung)
        free.sort(
          (x, y) =>
            Math.abs(Math.cos(x - dirs[0]!)) - Math.abs(Math.cos(y - dirs[0]!)),
        );
      } else free.sort((x, y) => gap(y) - gap(x));
      return free.slice(0, n);
    }

    interface LewisOpts {
      bonds: Bond[];
      lp: number[];
      cx: number;
      cy: number;
      unit: number;
      lines: boolean;
      counts?: boolean;
      size?: number;
    }

    /** Lewis- bzw. Valenzstrichformel eines Moleküls zeichnen. */
    function drawLewis(m: Mol, o: LewisOpts): void {
      const g = surface.g;
      const t = th();
      const fs = o.size ?? Math.max(15, Math.min(30, o.unit * 0.36));
      const pos = m.atoms.map((a) => ({
        x: o.cx + a.x * o.unit,
        y: o.cy + a.y * o.unit,
      }));
      const rs = fs * 0.62;
      pos.forEach((q, i) => disc(q.x, q.y, fs * 1.15, originColor(i)));
      g.save();
      g.lineCap = "round";
      for (const [i, j, k] of o.bonds) {
        const A = pos[i]!;
        const B = pos[j]!;
        const d = Math.hypot(B.x - A.x, B.y - A.y);
        const ux = (B.x - A.x) / d;
        const uy = (B.y - A.y) / d;
        const nx = -uy;
        const ny = ux;
        const sp = fs * 0.24;
        for (let q = 0; q < k; q++) {
          const off = (q - (k - 1) / 2) * sp;
          if (o.lines) {
            g.strokeStyle = t.text;
            g.lineWidth = Math.max(1.6, fs * 0.08);
            g.beginPath();
            g.moveTo(A.x + ux * rs + nx * off, A.y + uy * rs + ny * off);
            g.lineTo(B.x - ux * rs + nx * off, B.y - uy * rs + ny * off);
            g.stroke();
          } else {
            const mx = (A.x + B.x) / 2 + nx * off;
            const my = (A.y + B.y) / 2 + ny * off;
            for (const s of [-1, 1]) {
              g.fillStyle = t.text;
              g.beginPath();
              g.arc(
                mx + ux * s * fs * 0.13,
                my + uy * s * fs * 0.13,
                Math.max(1.8, fs * 0.08),
                0,
                Math.PI * 2,
              );
              g.fill();
            }
          }
        }
      }
      m.atoms.forEach((a, i) => {
        const P = pos[i]!;
        for (const ang of lonePairAngles(m, i, o.lp[i] ?? 0)) {
          const cx = P.x + Math.cos(ang) * rs * 1.05;
          const cy = P.y + Math.sin(ang) * rs * 1.05;
          const px = -Math.sin(ang);
          const py = Math.cos(ang);
          g.fillStyle = t.series[0]!;
          g.strokeStyle = t.series[0]!;
          if (o.lines) {
            g.lineWidth = Math.max(1.6, fs * 0.08);
            g.beginPath();
            g.moveTo(cx - px * fs * 0.22, cy - py * fs * 0.22);
            g.lineTo(cx + px * fs * 0.22, cy + py * fs * 0.22);
            g.stroke();
          } else
            for (const s of [-1, 1]) {
              g.beginPath();
              g.arc(
                cx + px * s * fs * 0.14,
                cy + py * s * fs * 0.14,
                Math.max(1.8, fs * 0.08),
                0,
                Math.PI * 2,
              );
              g.fill();
            }
        }
        text(a.el, P.x, P.y, {
          size: fs,
          weight: 700,
          align: "center",
          base: "middle",
        });
        if (o.counts) {
          const n = shellCount(m, i, o.bonds, o.lp);
          const ok = n === target(a.el);
          const bx = P.x + rs * 1.15;
          const by = P.y + rs * 1.25;
          const label = `${n}`;
          const bs = Math.max(12, Math.min(17, Math.round(fs * 0.45)));
          g.font = `700 ${bs}px ${t.font}`;
          const bh = bs + 7;
          const w = Math.max(bh, g.measureText(label).width + 12);
          roundRect(g, bx - w / 2, by - bh / 2, w, bh, bh / 2);
          g.fillStyle = ok ? t.series[2]! : t.series[3]!;
          g.fill();
          text(label, bx, by + 0.5, {
            size: bs,
            weight: 700,
            align: "center",
            base: "middle",
            color: "#fff",
          });
        }
      });
      g.restore();
    }

    /** Ausdehnung eines Moleküls in Bindungseinheiten (für die Größe). */
    function extent(m: Mol): { w: number; h: number; cx: number; cy: number } {
      const xs = m.atoms.map((a) => a.x);
      const ys = m.atoms.map((a) => a.y);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...xs);
      const y0 = Math.min(...ys);
      const y1 = Math.max(...ys);
      return { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
    }

    /** Herkunftsfarbe der Elektronen je Atom. */
    const originColor = (i: number) => th().series[[0, 3, 2, 4, 1, 5][i % 6]!]!;

    function bondKey(a: string, b: string, k: number): string | null {
      const s = k === 1 ? "-" : k === 2 ? "=" : "#";
      for (const key of [`${a}${s}${b}`, `${b}${s}${a}`])
        if (MEAN_BOND_ENTHALPY[key] !== undefined) return key;
      return null;
    }

    function badge(
      label: string,
      x: number,
      y: number,
      color: string,
      fs = 12,
    ): void {
      const g = surface.g;
      g.save();
      g.font = `700 ${fs}px ${th().font}`;
      const w = g.measureText(label).width + 12;
      roundRect(g, x - w / 2, y - fs * 0.8, w, fs * 1.6, fs * 0.8);
      g.fillStyle = color;
      g.fill();
      g.restore();
      text(label, x, y + 0.5, {
        size: fs,
        weight: 700,
        align: "center",
        base: "middle",
        color: "#fff",
      });
    }

    /* -------------------------------------------------------------- */
    /* Bildung                                                        */
    /* -------------------------------------------------------------- */

    function drawFormation(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const m = molecule(p.m);
      const an = Math.max(0, Math.min(1, p.an));
      const a = ease(an);
      const done = an >= 0.98;
      const pad = narrow ? 8 : 12;
      const stage: Box = narrow
        ? { x: pad, y: pad, w: W - 2 * pad, h: H * (m.atoms.length > 2 ? 0.52 : 0.46) }
        : { x: pad, y: pad, w: W * 0.6 - pad, h: H - 2 * pad };
      drawModelStage(g, stage, t, t.series[0]!);
      const ext = extent(m);
      const head = 44;
      const Rs = Math.max(
        18,
        Math.min(
          narrow ? 84 : 128,
          (stage.w - 28) / (ext.w * 2.55 + 2.1),
          (stage.h - head - 52) / (ext.h * 2.55 + 2.1),
        ),
      );
      const d = Rs * 2.55 + (Rs * 1.3 - Rs * 2.55) * a;
      const cx = stage.x + stage.w / 2;
      const cy = stage.y + head + (stage.h - head) / 2;
      const P = m.atoms.map((at) => ({
        x: cx + (at.x - ext.cx) * d,
        y: cy + (at.y - ext.cy) * d,
      }));
      text(`${m.formula} · ${m.name[lang()]}`, stage.x + 14, stage.y + 27, {
        size: narrow ? 17 : 20,
        weight: 800,
      });

      // Schalen
      m.atoms.forEach((at, i) => {
        const c = originColor(i);
        g.save();
        g.beginPath();
        g.arc(P[i]!.x, P[i]!.y, Rs, 0, Math.PI * 2);
        const hull = g.createRadialGradient(P[i]!.x, P[i]!.y, Rs * 0.15, P[i]!.x, P[i]!.y, Rs);
        hull.addColorStop(0, withAlpha(c, 0.42));
        hull.addColorStop(0.6, withAlpha(c, 0.2));
        hull.addColorStop(1, withAlpha(c, 0.1));
        g.fillStyle = hull;
        g.fill();
        g.strokeStyle = withAlpha(c, 0.75);
        g.lineWidth = 2;
        g.setLineDash(done ? [] : [6, 5]);
        g.stroke();
        g.restore();
      });
      // Gemeinsame Paare leuchten; vorher blass angedeutet, wo sie entstehen
      for (const [i, j, k] of m.bonds) {
        const A = P[i]!;
        const B = P[j]!;
        const ang = Math.atan2(B.y - A.y, B.x - A.x);
        const mx = (A.x + B.x) / 2;
        const my = (A.y + B.y) / 2;
        const ry = Rs * (0.3 + 0.17 * (k - 1));
        glow(mx, my, Rs * 0.42, ry * 1.25, ang, 0.18 + 0.82 * Math.max(0, (a - 0.5) * 2));
        if (a < 0.3) {
          g.save();
          g.globalAlpha = 0.55 * (1 - a / 0.3);
          g.setLineDash([3, 4]);
          g.strokeStyle = t.muted;
          g.lineWidth = 1.4;
          g.beginPath();
          g.ellipse(mx, my, Rs * 0.2, ry * 0.8, ang, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
      }
      // Kerne
      m.atoms.forEach((at, i) => {
        drawSphere(g, P[i]!.x, P[i]!.y, Rs * 0.32, originColor(i), { dark: t.dark, outline: false });
        text(at.el, P[i]!.x, P[i]!.y + 1, {
          size: Math.max(13, Rs * 0.34),
          weight: 800,
          align: "center",
          base: "middle",
          color: "#fff",
        });
      });
      // Elektronen
      const s = Math.max(0, Math.min(1, (a - 0.35) / 0.65));
      const er = Math.max(4, Math.min(9, Rs * 0.085));
      const dot = (x: number, y: number, c: string) => {
        drawSphere(g, x, y, er, c, { dark: t.dark });
      };
      g.save();
      m.atoms.forEach((_, i) => {
        const c = originColor(i);
        const A = P[i]!;
        for (const [b0, b1, k] of m.bonds) {
          if (b0 !== i && b1 !== i) continue;
          const j = b0 === i ? b1 : b0;
          const B = P[j]!;
          const dd = Math.hypot(B.x - A.x, B.y - A.y) || 1;
          const ux = (B.x - A.x) / dd;
          const uy = (B.y - A.y) / dd;
          const th0 = Math.atan2(uy, ux);
          for (let q = 0; q < k; q++) {
            const ang = th0 + (q - (k - 1) / 2) * 0.42;
            const x0 = A.x + Math.cos(ang) * Rs;
            const y0 = A.y + Math.sin(ang) * Rs;
            const off = (q - (k - 1) / 2) * Rs * 0.3;
            const x1 = (A.x + B.x) / 2 - uy * off - ux * er * 1.15;
            const y1 = (A.y + B.y) / 2 + ux * off - uy * er * 1.15;
            dot(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, c);
          }
        }
        for (const ang of lonePairAngles(m, i, m.atoms[i]!.lp)) {
          for (const sg of [-1, 1])
            dot(
              A.x + Math.cos(ang + sg * 0.17) * Rs,
              A.y + Math.sin(ang + sg * 0.17) * Rs,
              c,
            );
        }
      });
      g.restore();
      // Zählung (Schilder dürfen sich nicht berühren)
      const placed: { x: number; y: number; w: number }[] = [];
      const bfs = narrow ? 12 : 14;
      m.atoms.forEach((at, i) => {
        const n = done ? shellCount(m, i) : VALENCE[at.el]!;
        const ok = done && n === target(at.el);
        const label = done
          ? `${n} e⁻${ok ? ` = ${NOBLE[at.el]}` : ""}`
          : `${n} e⁻`;
        const ox = at.x - ext.cx;
        const oy = at.y - ext.cy;
        const len = Math.hypot(ox, oy);
        let bx = P[i]!.x;
        let by = P[i]!.y - Rs - er - 14;
        if (len > 0.01 && m.atoms.length > 2) {
          // außen liegende Atome: Schild nach außen
          if (Math.abs(oy) >= Math.abs(ox))
            by = P[i]!.y + Math.sign(oy) * (Rs + er + 14);
          else {
            bx = P[i]!.x + Math.sign(ox) * Rs * 0.55;
            by = P[i]!.y + Rs + 12;
          }
        } else if (m.atoms.length > 2) {
          // Zentralatom: schräg nach oben links
          bx = P[i]!.x - Rs * 0.95;
          by = P[i]!.y - Rs * 0.95;
        }
        g.font = `700 ${bfs}px ${t.font}`;
        const bw = g.measureText(label).width + 12;
        for (const q of placed) {
          const over = (bw + q.w) / 2 + 5 - Math.abs(bx - q.x);
          if (Math.abs(by - q.y) < bfs * 1.7 && over > 0) bx += bx >= q.x ? over : -over;
        }
        placed.push({ x: bx, y: by, w: bw });
        badge(
          label,
          bx,
          by,
          ok ? t.series[2]! : withAlpha(t.muted, 0.9),
          bfs,
        );
      });

      // Erklärung
      const side: Box = narrow
        ? { x: pad, y: stage.y + stage.h + pad, w: W - 2 * pad, h: H - stage.h - 3 * pad }
        : { x: stage.x + stage.w + pad, y: pad, w: W - stage.w - 3 * pad, h: H - 2 * pad };
      const infoH = Math.round(side.h * (narrow ? 0.46 : 0.47));
      const info: Box = { ...side, h: infoH };
      const low: Box = { ...side, y: side.y + infoH + pad, h: side.h - infoH - pad };
      drawCard(g, info, t, t.series[done ? 2 : 0]!);
      drawCard(g, low, t, t.series[4]!);
      const px = info.x + 14;
      const pw = info.w - 28;
      const fs = narrow ? 13 : 14;
      let y = heading(
        done ? tx("Gemeinsame Elektronenpaare", "Shared electron pairs") : tx("Einzelne Atome", "Separate atoms"),
        info,
        t.series[done ? 2 : 0]!,
      );
      // geschütztes Leerzeichen: „H 1“ nicht umbrechen
      const own = m.atoms.map((at) => `${at.el}\u00a0${VALENCE[at.el]}`).join(", ");
      if (!done) {
        y = para(
          tx(
            `Jedes Atom bringt seine Valenzelektronen mit (${own}). Die Farbe zeigt, woher ein Elektron stammt. Ungepaarte Elektronen zeigen zum Partner.`,
            `Each atom brings its valence electrons (${own}). The colour shows where an electron comes from. Unpaired electrons point to the partner.`,
          ),
          px,
          y,
          pw,
          fs,
        );
      } else {
        const bp = bondingPairs(m);
        const lp = lonePairs(m);
        const noble = [
          ...new Set(
            m.atoms.map((at) => `${at.el} ${target(at.el)} (${NOBLE[at.el]})`),
          ),
        ].join(", ");
        y = para(
          tx(
            `${bp} gemeinsame${bp === 1 ? "s" : ""} Elektronenpaar${bp === 1 ? "" : "e"} zwischen den Kernen, ${lp} freie${lp === 1 ? "s" : ""} Paar${lp === 1 ? "" : "e"}. Gemeinsame Paare zählen für beide Atome: ${noble} – Edelgaskonfiguration.`,
            `${bp} shared electron pair${bp === 1 ? "" : "s"} between the nuclei, ${lp} lone pair${lp === 1 ? "" : "s"}. Shared pairs count for both atoms: ${noble} – noble-gas configuration.`,
          ),
          px,
          y,
          pw,
          fs,
        );
        if (m.id === "o2")
          y = para(
            tx(
              "Vereinfachung: Messungen zeigen, dass O₂ zwei ungepaarte Elektronen hat (magnetisch). In der Schule schreibt man O=O.",
              "Simplification: measurements show that O₂ has two unpaired electrons (magnetic). At school we write O=O.",
            ),
            px,
            y + 2,
            pw,
            fs - 1,
            { color: t.muted },
          );
      }
      if (p.en) {
        const b = m.bonds[0]!;
        const key = bondKey(m.atoms[b[0]]!.el, m.atoms[b[1]]!.el, b[2]);
        if (key)
          drawEnergy(key, low.x + 14, low.y + 12, low.w - 28, low.h - 18, d / (Rs * 1.3));
        return;
      }
      heading(
        done
          ? p.st
            ? tx("Valenzstrichformel", "Lewis formula (lines)")
            : tx("Lewis-Formel", "Lewis formula (dots)")
          : tx("Lewis-Symbole der Atome", "Lewis symbols of the atoms"),
        low,
        t.series[4]!,
      );
      const ly = low.y + 34;
      const lh = low.h - 44;
      if (!done) {
        drawValenceAtoms(m, low.x + low.w / 2, ly + lh / 2 - 8, low.w - 20, 36);
        return;
      }
      const unit = Math.min(120, (low.w - 40) / (ext.w + 1.2), lh / (ext.h + 0.95));
      drawLewis(m, {
        bonds: m.bonds,
        lp: m.atoms.map((x) => x.lp),
        cx: low.x + low.w / 2 - ext.cx * unit,
        cy: ly + lh / 2 - ext.cy * unit,
        unit,
        lines: p.st,
        size: Math.max(18, Math.min(38, unit * 0.38)),
      });
    }

    /** Energiekurve E(r) (Modellkurve, Morse-Form) mit Punkt beim Abstand ratio · r_e. */
    function drawEnergy(
      key: string,
      x: number,
      y: number,
      w: number,
      h: number,
      ratio: number,
    ): void {
      const g = surface.g;
      const t = th();
      const De = MEAN_BOND_ENTHALPY[key]!;
      const re = bondLength(key);
      const beta = 2 / re;
      const E = (r: number) => De * ((1 - Math.exp(-beta * (r - re))) ** 2 - 1);
      const r0 = re * 0.55;
      const r1 = re * 2.6;
      const eMax = De * 0.7;
      const pad = 34;
      const X = (r: number) => x + pad + ((r - r0) / (r1 - r0)) * (w - pad - 6);
      const Y = (e: number) =>
        y + 18 + ((eMax - e) / (eMax + De * 1.08)) * (h - 36);
      text(
        tx(
          `Energie beim Annähern (${key.replace("-", "–").replace("#", "≡")})`,
          `Energy on approach (${key.replace("-", "–").replace("#", "≡")})`,
        ),
        x,
        y + 10,
        { size: 13, weight: 800, color: t.series[4]! },
      );
      g.save();
      g.strokeStyle = t.axis;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(r0), y + 18);
      g.lineTo(X(r0), y + h - 18);
      g.moveTo(X(r0), Y(0));
      g.lineTo(X(r1), Y(0));
      g.stroke();
      g.beginPath();
      g.rect(X(r0), y + 18, w, h - 36);
      g.clip();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.2;
      g.beginPath();
      for (let i = 0; i <= 80; i++) {
        const r = r0 + ((r1 - r0) * i) / 80;
        if (i === 0) g.moveTo(X(r), Y(E(r)));
        else g.lineTo(X(r), Y(E(r)));
      }
      g.stroke();
      g.restore();
      text("E", X(r0) - 6, y + 22, {
        size: 12,
        weight: 700,
        align: "right",
        color: t.muted,
      });
      text("r", X(r1), Y(0) + 14, {
        size: 12,
        weight: 700,
        align: "right",
        color: t.muted,
      });
      // Minimum
      g.save();
      g.setLineDash([3, 3]);
      g.strokeStyle = t.muted;
      g.beginPath();
      g.moveTo(X(re), Y(0));
      g.lineTo(X(re), Y(-De));
      g.stroke();
      g.restore();
      text(`${re} pm`, X(re), Y(0) - 5, {
        size: 12,
        align: "center",
        color: t.muted,
      });
      text(`−${De} kJ/mol`, X(re) + 6, Y(-De) + 15, {
        size: 12,
        color: t.muted,
      });
      const r = Math.min(r1, re * ratio);
      g.beginPath();
      g.arc(X(r), Y(E(r)), 5.5, 0, Math.PI * 2);
      g.fillStyle = t.series[3]!;
      g.fill();
    }

    /* -------------------------------------------------------------- */
    /* Formel                                                         */
    /* -------------------------------------------------------------- */

    /** Weiche farbige Scheibe hinter einem Elementsymbol */
    function disc(x: number, y: number, rad: number, c: string): void {
      const g = surface.g;
      const f = g.createRadialGradient(x, y, 0, x, y, rad);
      f.addColorStop(0, withAlpha(c, 0.26));
      f.addColorStop(0.75, withAlpha(c, 0.13));
      f.addColorStop(1, withAlpha(c, 0));
      g.fillStyle = f;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }

    function drawValenceAtoms(m: Mol, cx: number, cy: number, w: number, big = 48): void {
      const g = surface.g;
      const t = th();
      const n = m.atoms.length;
      const gap = Math.min(170, w / n);
      const fs = Math.max(16, Math.min(big, gap * 0.32));
      const rs = fs * 0.72;
      m.atoms.forEach((at, i) => {
        const x = cx + (i - (n - 1) / 2) * gap;
        const ve = VALENCE[at.el]!;
        disc(x, cy, rs * 1.32, originColor(i));
        const dirs = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
        for (let d = 0; d < 4; d++) {
          const cnt = (ve > d ? 1 : 0) + (ve > d + 4 ? 1 : 0);
          if (!cnt) continue;
          const ang = dirs[d]!;
          const ex = x + Math.cos(ang) * rs;
          const ey = cy + Math.sin(ang) * rs;
          for (let q = 0; q < cnt; q++) {
            const o = cnt === 2 ? (q ? 1 : -1) * fs * 0.15 : 0;
            drawSphere(g, ex - Math.sin(ang) * o, ey + Math.cos(ang) * o, Math.max(2.4, fs * 0.1), originColor(i), { dark: t.dark });
          }
        }
        text(at.el, x, cy + 1, {
          size: fs,
          weight: 700,
          align: "center",
          base: "middle",
        });
        text(`${ve} e⁻`, x, cy + rs * 1.32 + 17, {
          size: 14,
          weight: 700,
          align: "center",
          color: t.muted,
        });
      });
    }

    function stepText(m: Mol, step: number): string {
      const total = valenceSum(m);
      const counts = new Map<string, number>();
      for (const at of m.atoms) counts.set(at.el, (counts.get(at.el) ?? 0) + 1);
      const sum = [...counts]
        .map(([el, c]) =>
          c > 1 ? `${c} · ${VALENCE[el]} (${el})` : `${VALENCE[el]} (${el})`,
        )
        .join(" + ");
      if (step === 1)
        return tx(
          `${sum} = ${total} Valenzelektronen = ${total / 2} Elektronenpaare.`,
          `${sum} = ${total} valence electrons = ${total / 2} electron pairs.`,
        );
      const s = formulaState(m, step);
      const nb = s.bonds.length;
      if (step === 2)
        return tx(
          `Jede Verbindung ist ein gemeinsames Paar: ${nb} Bindungen = ${2 * nb} Elektronen. Übrig: ${total - 2 * nb} Elektronen.`,
          `Each connection is a shared pair: ${nb} bonds = ${2 * nb} electrons. Left: ${total - 2 * nb} electrons.`,
        );
      if (step === 3) {
        const short = m.atoms
          .map((at, i) => ({ at, n: shellCount(m, i, s.bonds, s.lp) }))
          .filter((x) => x.n < target(x.at.el));
        const base = tx(
          `Die übrigen ${total - 2 * nb} Elektronen kommen als freie Paare zuerst an die äußeren Atome, der Rest an das innere Atom.`,
          `The remaining ${total - 2 * nb} electrons go as lone pairs to the outer atoms first, the rest to the inner atom.`,
        );
        return short.length
          ? `${base} ${tx(`${short[0]!.at.el} hat erst ${short[0]!.n} Elektronen – es fehlen ${target(short[0]!.at.el) - short[0]!.n}.`, `${short[0]!.at.el} has only ${short[0]!.n} electrons – ${target(short[0]!.at.el) - short[0]!.n} are missing.`)}`
          : `${base} ${tx("Alle Atome haben schon die Edelgaskonfiguration.", "All atoms already have the noble-gas configuration.")}`;
      }
      if (step === 4) {
        const multi = m.bonds.filter((b) => b[2] > 1);
        if (!multi.length)
          return tx(
            "Keine Mehrfachbindung nötig: Jedes Atom hat schon 8 (H: 2) Elektronen.",
            "No multiple bond needed: every atom already has 8 (H: 2) electrons.",
          );
        const k = multi[0]![2];
        return tx(
          `Ein freies Paar des Nachbarn wird zum gemeinsamen Paar: ${k === 2 ? "Doppelbindung" : "Dreifachbindung"}${multi.length > 1 ? "en" : ""}. Jetzt zählt jedes Atom 8 (H: 2).`,
          `A lone pair of the neighbour becomes a shared pair: ${k === 2 ? "double" : "triple"} bond${multi.length > 1 ? "s" : ""}. Now each atom counts 8 (H: 2).`,
        );
      }
      return tx(
        `Elektronen: 2 · ${bondingPairs(m)} + 2 · ${lonePairs(m)} = ${total} ✓  Edelgasregel: jedes Atom 8, Wasserstoff 2 ✓`,
        `Electrons: 2 · ${bondingPairs(m)} + 2 · ${lonePairs(m)} = ${total} ✓  Noble-gas rule: each atom 8, hydrogen 2 ✓`,
      );
    }

    function drawFormula(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const m = molecule(p.f);
      const step = Math.max(1, Math.min(5, Math.round(p.sc)));
      const pad = narrow ? 8 : 12;
      const stepsW = narrow ? W - 2 * pad : Math.max(270, W * 0.36);
      const infoH = narrow ? 122 : Math.max(150, H * 0.34);
      const steps: Box = narrow
        ? { x: pad, y: pad, w: stepsW, h: 104 }
        : { x: pad, y: pad, w: stepsW, h: H - infoH - 3 * pad };
      const info: Box = { x: pad, y: H - pad - infoH, w: stepsW, h: infoH };
      const stage: Box = narrow
        ? { x: pad, y: steps.y + steps.h + pad, w: stepsW, h: info.y - steps.y - steps.h - 2 * pad }
        : { x: 2 * pad + stepsW, y: pad, w: W - stepsW - 3 * pad, h: H - 2 * pad };
      drawModelStage(g, stage, t, t.series[0]!);
      drawCard(g, steps, t, t.series[0]!);
      drawCard(g, info, t, t.series[step === 5 ? 2 : 0]!);
      text(`${m.formula} · ${m.name[lang()]}`, stage.x + 14, stage.y + 27, {
        size: narrow ? 17 : 20,
        weight: 800,
      });
      // Schrittliste
      const ring = (x: number, y: number, rad: number, i: number) => {
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fillStyle = i + 1 === step ? t.series[0]! : i + 1 < step ? withAlpha(t.series[2]!, 0.9) : withAlpha(t.muted, 0.2);
        g.fill();
        text(i + 1 < step ? "✓" : `${i + 1}`, x, y + 1, {
          size: rad + 1,
          weight: 700,
          align: "center",
          base: "middle",
          color: i + 1 <= step ? "#fff" : t.muted,
        });
      };
      if (narrow) {
        const gap = (steps.w - 60) / 4;
        g.strokeStyle = withAlpha(t.muted, 0.35);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(steps.x + 30, steps.y + 32);
        g.lineTo(steps.x + 30 + 4 * gap, steps.y + 32);
        g.stroke();
        for (let i = 0; i < 5; i++) ring(steps.x + 30 + gap * i, steps.y + 32, 15, i);
        text(STEP_TEXT[step - 1]![lang()], steps.x + steps.w / 2, steps.y + 78, {
          size: 16,
          weight: 800,
          align: "center",
        });
      } else {
        text(tx("In fünf Schritten", "In five steps"), steps.x + 14, steps.y + 26, { size: 15, weight: 800, color: t.series[0]! });
        const rowH = Math.min(52, (steps.h - 44) / 5);
        for (let i = 0; i < 5; i++) {
          const y = steps.y + 38 + rowH * (i + 0.5);
          if (i + 1 === step) {
            roundRect(g, steps.x + 8, y - rowH / 2 + 2, steps.w - 16, rowH - 4, 9);
            g.fillStyle = withAlpha(t.series[0]!, 0.13);
            g.fill();
          }
          ring(steps.x + 30, y, Math.min(14, rowH * 0.36), i);
          text(STEP_TEXT[i]![lang()], steps.x + 54, y + 1, {
            size: 14.5,
            weight: i + 1 === step ? 700 : 500,
            color: i + 1 <= step ? t.text : t.muted,
            base: "middle",
          });
        }
      }
      // Erklärung
      para(stepText(m, step), info.x + 14, info.y + 26, info.w - 28, narrow ? 13.5 : 14.5);
      // Zeichnung
      const ax = stage.x;
      const aw = stage.w;
      const ay = stage.y + 36;
      const ah = stage.h - 72;
      if (step === 1) {
        drawValenceAtoms(m, ax + aw / 2, ay + ah / 2, aw - 30);
        return;
      }
      const s = formulaState(m, step);
      const ext = extent(m);
      const unit = Math.min(
        175,
        (aw - 30) / (ext.w + 1.3),
        ah / (ext.h + 1.1),
      );
      drawLewis(m, {
        bonds: s.bonds,
        lp: s.lp,
        cx: ax + aw / 2 - ext.cx * unit,
        cy: ay + ah / 2 - ext.cy * unit,
        unit,
        lines: p.st,
        size: Math.max(18, Math.min(52, unit * 0.38)),
        counts: step >= 3,
      });
      if (step === 2 || s.left > 0)
        text(
          tx(
            `noch zu verteilen: ${s.left} Elektronen`,
            `still to place: ${s.left} electrons`,
          ),
          ax + aw / 2,
          stage.y + stage.h - 14,
          { size: 14, weight: 700, align: "center", color: t.series[4]! },
        );
      if (step === 5)
        badge(
          tx("Formel stimmt", "Formula correct"),
          ax + aw / 2,
          stage.y + stage.h - 20,
          t.series[2]!,
          14,
        );
    }

    /* -------------------------------------------------------------- */
    /* Mehrfachbindungen                                              */
    /* -------------------------------------------------------------- */

    function drawMulti(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const key =
        p.r === "elemente" || p.r === "halogene" ? p.r : "kohlenstoff";
      const rows = SERIES[key];
      text(
        key === "kohlenstoff"
          ? tx(
              "Bindungen zwischen Kohlenstoffatomen",
              "Bonds between carbon atoms",
            )
          : key === "elemente"
            ? tx("Elementmoleküle", "Element molecules")
            : tx("Halogene", "Halogens"),
        16,
        26,
        { size: narrow ? 16 : 20, weight: 800 },
      );
      const note =
        key === "kohlenstoff"
          ? tx(
              "Mehr gemeinsame Paare: kürzer und stärker – aber nicht doppelt so stark. C=C: 612 < 2 · 348 = 696 kJ/mol; C≡C: 837 < 3 · 348 = 1044 kJ/mol.",
              "More shared pairs: shorter and stronger – but not twice as strong. C=C: 612 < 2 · 348 = 696 kJ/mol; C≡C: 837 < 3 · 348 = 1044 kJ/mol.",
            )
          : key === "elemente"
            ? tx(
                "Von F–F über O=O zu N≡N: mehr gemeinsame Paare, kürzer und viel stärker. Deshalb reagiert Stickstoff so träge.",
                "From F–F via O=O to N≡N: more shared pairs, shorter and much stronger. That is why nitrogen is so unreactive.",
              )
            : tx(
                "Größere Atome: längere und meist schwächere Bindung. Ausnahme: F–F ist schwächer als Cl–Cl, weil sich die freien Paare der kleinen F-Atome abstoßen.",
                "Larger atoms: longer and mostly weaker bond. Exception: F–F is weaker than Cl–Cl because the lone pairs of the small F atoms repel each other.",
              );
      const noteH = narrow ? 84 : 58;
      const top = narrow ? 60 : 44;
      const rh = (H - top - noteH - (narrow ? 14 : 22)) / rows.length;
      const maxL = 300;
      const maxE = 1000;
      const molW = narrow ? W * 0.5 : W * 0.3;
      const labW = narrow ? 0 : W * 0.13;
      const scale = (molW - (narrow ? 62 : 44)) / Math.max(...rows.map((r) => r.length));
      const barX = narrow ? 20 : labW + molW + 36;
      const barW = narrow ? W - 40 - 100 : W - barX - 120;
      rows.forEach((r, i) => {
        const y0 = top + i * rh;
        const cy = y0 + (narrow ? rh * 0.29 : (rh - 8) / 2);
        const mm = molecule(r.mol);
        const [e1, e2] = r.key.split(/[-=#]/) as [string, string];
        const order = r.key.includes("#") ? 3 : r.key.includes("=") ? 2 : 1;
        drawCard(g, { x: 8, y: y0, w: W - 16, h: rh - 8 }, t, t.series[0]!);
        // Beschriftung
        const lab = `${mm.formula} ${mm.name[lang()]}`;
        if (narrow) text(lab, 20, cy + 5, { size: 14, weight: 700 });
        else {
          text(r.label, 22, cy - 1, { size: 21, weight: 800 });
          text(lab, 22, cy + 19, { size: 12.5, color: t.muted });
        }
        // Atome maßstäblich
        const mx = narrow ? W - 12 - molW / 2 : labW + 20 + molW / 2;
        const dpx = r.length * scale;
        const rad = Math.max(9, Math.min(rh * 0.3, narrow ? 24 : 32, dpx * 0.33));
        const A = { x: mx - dpx / 2, y: cy };
        const B = { x: mx + dpx / 2, y: cy };
        g.save();
        glow(mx, cy, Math.max(12, dpx / 2 - rad * 0.6), 9 + order * 5, 0, 0.9);
        g.strokeStyle = t.text;
        g.lineWidth = 3;
        for (let q = 0; q < order; q++) {
          const off = (q - (order - 1) / 2) * 8;
          g.beginPath();
          g.moveTo(A.x, A.y + off);
          g.lineTo(B.x, B.y + off);
          g.stroke();
        }
        for (const [P, el] of [
          [A, e1],
          [B, e2],
        ] as const) {
          drawAtom(g, {
            symbol: el,
            x: P.x,
            y: P.y,
            radius: rad,
            scale: 1,
            colors: atomCols,
            theme: t,
            label: true,
            shadow: false,
          });
        }
        // Abstandsmaß
        if (!narrow) {
          g.strokeStyle = t.muted;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(A.x, cy + rad + 6);
          g.lineTo(A.x, cy + rad + 12);
          g.lineTo(B.x, cy + rad + 12);
          g.lineTo(B.x, cy + rad + 6);
          g.stroke();
        }
        g.restore();
        // Balken
        const bh = narrow ? Math.min(15, rh * 0.16) : Math.min(22, rh * 0.22);
        const by = narrow ? y0 + rh * 0.53 : cy - bh - 3;
        const bar = (
          yy: number,
          v: number,
          max: number,
          c: string,
          lbl: string,
        ) => {
          roundRect(g, barX, yy, Math.max(2, (barW * v) / max), bh, 3);
          g.fillStyle = c;
          g.fill();
          text(lbl, barX + (barW * v) / max + 6, yy + bh / 2 + 1, {
            size: 13,
            weight: 700,
            base: "middle",
          });
        };
        bar(by, r.length, maxL, t.series[0]!, `${r.length} pm`);
        bar(
          by + bh + 6,
          r.enthalpy,
          maxE,
          t.series[1]!,
          `${r.enthalpy} kJ/mol`,
        );
      });
      // Legende (oben)
      const legend = [
        [t.series[0]!, tx("Bindungslänge", "Bond length")],
        [t.series[1]!, tx("Bindungsenthalpie", "Bond enthalpy")],
      ] as const;
      g.font = `600 13px ${t.font}`;
      let lx = narrow ? 16 : W - 16 - legend.reduce((sum, e) => sum + 37 + g.measureText(e[1]).width, -18);
      const lyy = narrow ? 48 : 26;
      for (const [c, lab] of legend) {
        roundRect(g, lx, lyy - 11, 13, 13, 3);
        g.fillStyle = c;
        g.fill();
        text(lab, lx + 19, lyy, { size: 13, color: t.muted });
        g.font = `600 13px ${t.font}`;
        lx += 19 + g.measureText(lab).width + 18;
      }
      const nb: Box = { x: 8, y: H - noteH - 8, w: W - 16, h: noteH };
      drawCard(g, nb, t, t.series[2]!);
      para(note, 20, nb.y + 23, W - 40, narrow ? 12.5 : 13.5);
    }

    /* -------------------------------------------------------------- */
    /* Stoffe                                                         */
    /* -------------------------------------------------------------- */

    function moveParticles(dt: number): void {
      const ph = phaseAt(substance(p.sb), p.T);
      const speed = ph === "gas" ? 0.55 : ph === "fluessig" ? 0.12 : 0;
      parts.forEach((q, i) => {
        if (ph === "fest") {
          const tx0 = 0.2 + (i % 4) * 0.2;
          const ty0 = 0.5 + Math.floor(i / 4) * 0.13;
          const k = Math.min(1, dt * 5);
          q.x += (tx0 - q.x) * k;
          q.y += (ty0 - q.y) * k;
          q.a += (0 - Math.atan2(Math.sin(q.a), Math.cos(q.a))) * k;
          return;
        }
        const v = Math.hypot(q.vx, q.vy) || 1;
        q.vx = (q.vx / v) * speed;
        q.vy = (q.vy / v) * speed;
        if (ph === "fluessig" && q.y < 0.45) q.vy = Math.abs(q.vy) + 0.4;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const ymin = ph === "fluessig" ? 0.45 : 0.08;
        if (q.x < 0.08 || q.x > 0.92) q.vx *= -1;
        if ((q.y < ymin && q.vy < 0) || q.y > 0.92) q.vy *= -1;
        q.x = Math.max(0.08, Math.min(0.92, q.x));
        q.y = Math.min(0.92, q.y);
        q.a += q.w * dt * (ph === "gas" ? 5 : 1.5);
      });
      // Flüssigkeit: Moleküle liegen nicht übereinander (Mindestabstand)
      if (ph === "fluessig") {
        const dmin = 0.12;
        for (let i = 0; i < parts.length; i++)
          for (let j = i + 1; j < parts.length; j++) {
            const a = parts[i]!;
            const b = parts[j]!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            if (d >= dmin || d === 0) continue;
            const k = (dmin - d) / (2 * d);
            a.x -= dx * k;
            a.y -= dy * k;
            b.x += dx * k;
            b.y += dy * k;
          }
        for (const q of parts) {
          q.x = Math.max(0.08, Math.min(0.92, q.x));
          q.y = Math.max(0.45, Math.min(0.92, q.y));
        }
      }
    }

    function settle(): void {
      for (let i = 0; i < 150; i++) moveParticles(0.03);
    }

    function drawMini(
      m: Mol,
      x: number,
      y: number,
      unit: number,
      ang: number,
    ): void {
      const g = surface.g;
      const t = th();
      const ext = extent(m);
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const P = m.atoms.map((at) => {
        const dx = (at.x - ext.cx) * unit;
        const dy = (at.y - ext.cy) * unit;
        return { x: x + dx * c - dy * s, y: y + dx * s + dy * c };
      });
      const ball = (el: string) =>
        unit * (el === "H" ? 0.3 : 0.42) * (ballRadius(el) / ballRadius("C"));
      const water =
        m.atoms.length === 3 &&
        m.atoms.filter((at) => at.el === "H").length === 2 &&
        m.atoms.some((at) => at.el === "O");
      if (water) {
        const o = m.atoms.findIndex((at) => at.el === "O");
        const hs = P.filter((_, n) => n !== o);
        const angle = Math.atan2(
          (hs[0]!.y + hs[1]!.y) / 2 - P[o]!.y,
          (hs[0]!.x + hs[1]!.x) / 2 - P[o]!.x,
        );
        drawWaterMolecule(g, {
          x: P[o]!.x,
          y: P[o]!.y,
          radius: ball("O") * 1.15,
          angle,
          colors: atomCols,
          theme: t,
        });
        return;
      }
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.7);
      g.lineWidth = 1.6;
      for (const [i, j, k] of m.bonds) {
        const A = P[i]!;
        const B = P[j]!;
        const d = Math.hypot(B.x - A.x, B.y - A.y) || 1;
        const nx = -(B.y - A.y) / d;
        const ny = (B.x - A.x) / d;
        for (let q = 0; q < k; q++) {
          const o = (q - (k - 1) / 2) * 3;
          g.beginPath();
          g.moveTo(A.x + nx * o, A.y + ny * o);
          g.lineTo(B.x + nx * o, B.y + ny * o);
          g.stroke();
        }
      }
      g.restore();
      m.atoms.forEach((at, i) => {
        drawAtom(g, {
          symbol: at.el,
          x: P[i]!.x,
          y: P[i]!.y,
          radius: ball(at.el),
          scale: 1,
          colors: atomCols,
          theme: t,
          label: false,
          shadow: false,
        });
      });
    }

    function drawMatter(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const s = substance(p.sb);
      const m = molecule(s.mol);
      const ph: Phase = phaseAt(s, p.T);
      const phName =
        ph === "fest"
          ? tx("fest", "solid")
          : ph === "fluessig"
            ? tx("flüssig", "liquid")
            : tx("gasförmig", "gaseous");
      // Gefäß
      const pad = narrow ? 8 : 12;
      const stage: Box = narrow
        ? { x: pad, y: pad, w: W - 2 * pad, h: H * 0.4 }
        : { x: pad, y: pad, w: W * 0.6 - pad, h: H - 2 * pad };
      drawModelStage(g, stage, t, t.series[0]!);
      text(`${m.formula} · ${m.name[lang()]}`, stage.x + 14, stage.y + 27, { size: narrow ? 17 : 20, weight: 800 });
      const bx = stage.x + 14;
      const by = stage.y + 40;
      const bw = stage.w - (narrow ? 88 : 146);
      const bh = stage.h - 54;
      roundRect(g, bx, by, bw, bh, 12);
      g.fillStyle = withAlpha(t.dark ? "#000000" : "#ffffff", t.dark ? 0.25 : 0.6);
      g.fill();
      g.strokeStyle = withAlpha(t.series[0]!, 0.45);
      g.lineWidth = 2;
      g.stroke();
      const unit = Math.min(bw, bh) * (narrow ? 0.085 : 0.08);
      parts.forEach((q, i) => {
        const jx = ph === "fest" ? Math.sin(time * 18 + i) * 1.2 : 0;
        drawMini(
          m,
          bx + q.x * bw + jx,
          by + q.y * bh,
          unit,
          ph === "fest" ? 0 : q.a,
        );
      });
      text(phName, bx + 12, by + 22, {
        size: 16,
        weight: 800,
        color: t.series[0]!,
      });
      // Thermometer
      const tx0 = narrow ? bx + bw + 36 : bx + bw + 34;
      const ty0 = by + 14;
      const th0 = bh - 36;
      const Ty = (T: number) => ty0 + th0 - ((T + 260) / 460) * th0;
      g.save();
      roundRect(g, tx0 - 7, ty0, 14, th0, 7);
      g.fillStyle = withAlpha(t.muted, 0.18);
      g.fill();
      roundRect(g, tx0 - 7, Ty(p.T), 14, ty0 + th0 - Ty(p.T), 7);
      g.fillStyle = t.series[3]!;
      g.fill();
      g.restore();
      // Liegen Smp. und Sdp. dicht beieinander (z. B. H₂), Beschriftungen auseinanderschieben
      const gap = Math.max(0, 15 - (Ty(s.mp) - Ty(s.bp))) / 2;
      for (const [T, lbl, dy] of [
        [s.mp, tx("Smp.", "m.p."), gap],
        [s.bp, tx("Sdp.", "b.p."), -gap],
      ] as const) {
        g.strokeStyle = t.text;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(tx0 - 12, Ty(T));
        g.lineTo(tx0 + 12, Ty(T));
        g.stroke();
        if (!narrow)
          text(
            `${lbl} ${T.toString().replace("-", "−")} °C`,
            tx0 + 16,
            Ty(T) + 4 + dy,
            { size: 12, color: t.text },
          );
      }
      text(`${p.T.toString().replace("-", "−")} °C`, tx0, ty0 + th0 + 18, {
        size: 14,
        weight: 800,
        align: "center",
      });
      // Erklärung und Vergleich
      const side: Box = narrow
        ? { x: pad, y: stage.y + stage.h + pad, w: W - 2 * pad, h: H - stage.h - 3 * pad }
        : { x: stage.x + stage.w + pad, y: pad, w: W - stage.w - 3 * pad, h: H - 2 * pad };
      const infoH = Math.round(side.h * (narrow ? 0.48 : 0.42));
      const info: Box = { ...side, h: infoH };
      drawCard(g, info, t, t.series[0]!);
      const px = info.x + 14;
      const pw = info.w - 28;
      let y = heading(tx("Die Moleküle bleiben ganz", "The molecules stay whole"), info, t.series[0]!);
      if (narrow)
        y = para(
          tx(
            `Schmelzen bei ${s.mp.toString().replace("-", "−")} °C, Sieden bei ${s.bp.toString().replace("-", "−")} °C.`,
            `Melts at ${s.mp.toString().replace("-", "−")} °C, boils at ${s.bp.toString().replace("-", "−")} °C.`,
          ),
          px,
          y,
          pw,
          13,
          { color: t.muted },
        );
      y = para(
        tx(
          "Beim Erwärmen bewegen sie sich schneller und lösen sich voneinander. Die Elektronenpaarbindungen im Molekül sind stark, die Kräfte zwischen den Molekülen schwach.",
          "When heated they move faster and separate from each other. The covalent bonds inside the molecule are strong, the forces between molecules weak.",
        ),
        px,
        narrow ? y + 1 : y,
        pw,
        narrow ? 13 : 14,
      );
      // Vergleich dreier Stoffklassen, je mit Foto
      const top = info.y + info.h + pad;
      const left = side.y + side.h - top;
      const cw = narrow ? (side.w - 12) / 3 : side.w;
      const ch = narrow ? left : (left - 16) / 3;
      COMPARE.forEach((c, i) => {
        const card: Box = narrow
          ? { x: side.x + i * (cw + 6), y: top, w: cw, h: ch }
          : { x: side.x, y: top + i * (ch + 8), w: cw, h: ch };
        const accent = t.series[[0, 1, 4][i]!]!;
        drawCard(g, card, t, accent);
        const img = ctx.images.get((["eis", "salz", "kupfer"] as const)[i]!) as
          | (CanvasImageSource & { width: number; height: number })
          | null;
        const pic: Box = narrow
          ? { x: card.x + 8, y: card.y + 6, w: cw - 16, h: Math.min(44, ch * 0.3) }
          : { x: card.x + 8, y: card.y + 6, w: 68, h: ch - 12 };
        if (img && img.width > 0) drawImageFit(g, img, pic, "contain");
        const x = narrow ? card.x + 7 : card.x + 84;
        const w = narrow ? cw - 12 : cw - 92;
        let yy = narrow ? pic.y + pic.h + 15 : card.y + Math.max(17, ch / 2 - 17);
        const kind = c.kind[lang()];
        if (narrow) {
          yy = para(kind, x, yy, w + 4, lang() === "de" ? 11 : 12, { weight: 700, color: accent });
          text(c.ex, x, yy, { size: 12, weight: 700 });
          yy += 16;
        } else {
          text(`${kind} (${c.ex})`, x, yy, { size: kind.length > 16 ? 12 : 13.5, weight: 800, color: accent });
          yy += 18;
        }
        para(
          narrow
            ? `${tx("Smp.", "m.p.")} ${c.mp} °C\n${c.cond ? tx("leitet", "conducts") : tx("leitet nicht", "no current")}`
            : `${tx("Smp.", "m.p.")} ${c.mp} °C · ${c.particles[lang()]}\n${c.cond ? tx("leitet als Feststoff", "conducts as a solid") : tx("leitet als Feststoff nicht", "does not conduct as a solid")}`,
          x,
          yy,
          w,
          12,
          { color: t.muted },
        );
      });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: false,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
      });
    }

    function runCheck(): void {
      const r = checkTask(task, p.qa);
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = r;
      tries += 1;
      if (tries === 1)
        score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
    }

    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      for (const k of ["ve", "bp", "lp", "ph"]) ctx.readout(k, null);
      if (mode() === "bildung" || mode() === "formel") {
        const m = molecule(mode() === "bildung" ? p.m : p.f);
        ctx.readout("ve", `${valenceSum(m)}`);
        ctx.readout("bp", `${bondingPairs(m)}`);
        ctx.readout("lp", `${lonePairs(m)}`);
      }
      if (mode() === "stoffe") {
        const ph = phaseAt(substance(p.sb), p.T);
        ctx.readout(
          "ph",
          ph === "fest"
            ? tx("fest", "solid")
            : ph === "fluessig"
              ? tx("flüssig", "liquid")
              : tx("gasförmig", "gaseous"),
        );
      }
    }

    function label(): string {
      const k = mode();
      return ctx.t(
        k === "bildung"
          ? "canvasForm"
          : k === "formel"
            ? "canvasFormula"
            : k === "mehrfach"
              ? "canvasMulti"
              : k === "stoffe"
                ? "canvasMatter"
                : "canvasQuiz",
      );
    }

    return {
      update(changed, source) {
        const fresh = source === "init" || source === "replace";
        if (source === "input" && changed.has("m")) ctx.set({ an: 0 });
        if (source === "input" && changed.has("f")) ctx.set({ sc: 1 });
        if (fresh || changed.has("qn")) {
          task = taskFor(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has("qa")) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (
          mode() === "stoffe" &&
          (fresh ||
            changed.has("T") ||
            changed.has("sb") ||
            changed.has("mode"))
        )
          settle();
        surface.canvas.setAttribute("aria-label", label());
        updateReadouts();
      },
      tick(dt) {
        time += dt;
        if (mode() === "bildung") {
          if (p.an < 1)
            ctx.set({
              an: Math.min(1, Math.round((p.an + dt * 0.35) * 100) / 100),
            });
          else {
            ctx.clock.pause();
          }
        } else if (mode() === "stoffe") moveParticles(Math.min(dt, 0.05));
        else if (mode() !== "formel") ctx.clock.pause();
      },
      resetTime() {
        time = 0;
      },
      action(id) {
        if (id === "check") runCheck();
        else if (id === "next") {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: "" });
          return;
        } else if (id === "join") {
          if (p.an >= 1) ctx.set({ an: 0 });
          ctx.clock.play();
        } else if (id === "apart") {
          ctx.clock.pause();
          ctx.set({ an: 0 });
        } else if (id === "step") ctx.set({ sc: p.sc >= 5 ? 1 : p.sc + 1 });
        else if (id === "first") ctx.set({ sc: 1 });
        else if (id === "series")
          ctx.set({
            r:
              p.r === "kohlenstoff"
                ? "elemente"
                : p.r === "elemente"
                  ? "halogene"
                  : "kohlenstoff",
          });
        else if (id === "warm" || id === "cool") {
          const s = substance(p.sb);
          const marks = [s.mp, s.bp];
          let T = p.T;
          if (id === "warm") {
            const nx = marks.find((x) => x > T + 2);
            T = nx !== undefined ? nx + 10 : T + 40;
          } else {
            const nx = [...marks].reverse().find((x) => x < T - 2);
            T = nx !== undefined ? nx - 10 : T - 40;
          }
          ctx.set({ T: Math.max(-260, Math.min(200, Math.round(T))) });
          ctx.clock.play();
        }
        updateReadouts();
        ctx.requestRender();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== "ueben") sheet.leave();
        if (colsDark !== th().dark) {
          atomCols = readAtomColors();
          colsDark = th().dark;
        }
        switch (mode()) {
          case "formel":
            return drawFormula(W, H);
          case "mehrfach":
            return drawMulti(W, H);
          case "stoffe":
            return drawMatter(W, H);
          case "ueben":
            return drawQuiz(W, H);
          default:
            return drawFormation(W, H);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
