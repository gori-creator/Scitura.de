import { defineSimulation, drawCard, prefersReducedMotion, roundRect, subText, Surface, withAlpha, type Rect } from '../../../sim-core';
import { drawSyringePhoto } from './syringe-photo';
import { atomColor, drawDigitalBalance, drawSphere, formulaText, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { buoyancy, checkTask, gasAmount, gasById, GASES, makeTask, molarMassOf, num, P_NORM, smart, vm, type Gas, type GasTask } from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ballons' | 'wiegen' | 'avogadro' | 'ueben';

/** Teilchen in einem Kasten der Avogadro-Ansicht */
interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
}

/**
 * Molares Volumen: 1 mol verschiedener Gase als Ballons, Gas wiegen mit
 * V_m = R · T / p, Satz von Avogadro mit bewegten Teilchen, Aufgaben.
 */
export default defineSimulation({
  id: 'molares-volumen',
  animated: true,
  animatedIf: (v) => v.mode === 'avogadro',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  images: { balance: 'digitalwaage.webp', syringe: 'kolbenprober.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ballons', label: L('1 mol Gas im Ballon', '1 mol of gas in a balloon') },
        { value: 'wiegen', label: L('Gas wiegen', 'Weigh a gas') },
        { value: 'avogadro', label: L('Satz von Avogadro', 'Avogadro’s law') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ballons',
    },
    {
      key: 'gas',
      type: 'choice',
      label: L('Gas', 'Gas'),
      options: GASES.map((g) => ({ value: g.id, label: g.name })),
      default: 'co2',
      visibleIf: (v) => v.mode === 'wiegen' || v.mode === 'avogadro',
    },
    {
      key: 'gas2',
      type: 'choice',
      label: L('Zweites Gas', 'Second gas'),
      options: GASES.map((g) => ({ value: g.id, label: g.name })),
      default: 'h2',
      visibleIf: (v) => v.mode === 'avogadro',
    },
    { key: 'V', type: 'number', label: L('Volumen V', 'Volume V'), min: 10, max: 100, step: 1, default: 100, unit: 'mL', visibleIf: (v) => v.mode === 'wiegen' },
    { key: 't', type: 'number', label: L('Temperatur', 'Temperature'), min: -50, max: 200, step: 1, default: 20, unit: '°C', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'p', type: 'number', label: L('Druck', 'Pressure'), min: 500, max: 2000, step: 1, default: 1013, unit: 'hPa', visibleIf: (v) => v.mode === 'wiegen' || v.mode === 'ballons' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ballons'
      ? L('Jeder Ballon enthält genau 1 mol Gas. Bei gleicher Temperatur und gleichem Druck sind alle gleich groß – aber verschieden schwer.', 'Each balloon holds exactly 1 mol of gas. At the same temperature and pressure they are all the same size – but not the same weight.')
      : v.mode === 'wiegen'
        ? L('Im Kolbenprober wird ein Gasvolumen abgemessen und in die luftleere Glaskugel auf der Waage gefüllt.', 'A gas syringe measures a volume of gas that is filled into the evacuated glass bulb on the balance.')
        : v.mode === 'avogadro'
          ? L('Beide Kästen haben gleiches Volumen, gleiche Temperatur und gleichen Druck. Zähle die Teilchen!', 'Both boxes have the same volume, temperature and pressure. Count the particles!')
          : L('Rechne mit Vₘ = 24 L/mol, wenn nichts anderes steht. Bei Auswahlaufgaben gibst du die Nummer ein.', 'Use Vₘ = 24 L/mol unless stated otherwise. For choice tasks, enter the number.'),
  readouts: [
    { key: 'Vm', label: L('Molares Volumen Vₘ', 'Molar volume Vₘ') },
    { key: 'n', label: L('Stoffmenge n', 'Amount n') },
    { key: 'm', label: L('Masse m', 'Mass m') },
  ],
  presets: [
    { id: 'b20', label: L('Ballons bei 20 °C', 'Balloons at 20 °C'), values: { mode: 'ballons', t: 20, p: 1013 } },
    { id: 'b0', label: L('Normbedingungen (0 °C, 1013 hPa)', 'Standard conditions (0 °C, 1013 hPa)'), values: { mode: 'ballons', t: 0, p: 1013 } },
    { id: 'co2', label: L('100 mL Kohlenstoffdioxid wiegen', 'Weigh 100 mL of carbon dioxide'), values: { mode: 'wiegen', gas: 'co2', V: 100, t: 20, p: 1013 } },
    { id: 'h2', label: L('100 mL Wasserstoff wiegen', 'Weigh 100 mL of hydrogen'), values: { mode: 'wiegen', gas: 'h2', V: 100, t: 20, p: 1013 } },
    { id: 'avo', label: L('Avogadro: CO₂ und H₂', 'Avogadro: CO₂ and H₂'), values: { mode: 'avogadro', gas: 'co2', gas2: 'h2', t: 20 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Molares Volumen',
      canvasBalloons: 'Acht Ballons mit je 1 mol verschiedener Gase; leichte steigen, schwere sinken',
      canvasWeigh: 'Kolbenprober, Gaswägekugel auf der Waage und die Rechnung vom Volumen zur Masse',
      canvasAvogadro: 'Zwei gleich große Kästen mit gleich vielen bewegten Gasteilchen verschiedener Gase',
      canvasQuiz: 'Übungsaufgabe zum molaren Volumen',
    },
    en: {
      canvas: 'Molar volume',
      canvasBalloons: 'Eight balloons with 1 mol each of different gases; light ones rise, heavy ones sink',
      canvasWeigh: 'Gas syringe, gas bulb on the balance and the calculation from volume to mass',
      canvasAvogadro: 'Two boxes of the same size with the same number of moving particles of different gases',
      canvasQuiz: 'Practice task on molar volume',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    let colors: AtomColors = readAtomColors();

    let task: GasTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    /** Teilchen der beiden Kästen */
    const COUNT = 16;
    let boxes: Body[][] = [[], []];

    function seedBoxes(): void {
      let s = 12345;
      const R = () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
      boxes = [0, 1].map(() =>
        Array.from({ length: COUNT }, () => {
          const a = R() * Math.PI * 2;
          return { x: 0.08 + R() * 0.84, y: 0.08 + R() * 0.84, vx: Math.cos(a), vy: Math.sin(a), a: R() * Math.PI * 2 };
        }),
      );
    }
    seedBoxes();

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    function fitSize(t: string, size: number, weight: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      g.restore();
      return w > maxW ? Math.max(8, Math.floor((size * maxW) / w)) : size;
    }

    const fText = (g: Gas) => (g.id === 'luft' ? tx('N₂ + O₂', 'N₂ + O₂') : formulaText(g.formula));

    /** Ein Gasteilchen als kleines Kugelmodell */
    function drawMolecule(gas: Gas, x: number, y: number, r: number, angle: number, k = 0): void {
      const g = surface.g;
      const t = th();
      // Luft: abwechselnd N₂ und O₂
      const atoms = gas.id === 'luft' ? (k % 5 === 4 ? ['O', 'O'] : ['N', 'N']) : gas.atoms;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      if (atoms.length === 1) {
        drawSphere(g, x, y, r, atomColor(colors, atoms[0]!), { dark: t.dark });
        return;
      }
      if (atoms[0] === 'C' && atoms.length === 5) {
        // Methan: C in der Mitte, vier H außen
        for (let i = 0; i < 4; i++) {
          const a = angle + (i * Math.PI) / 2;
          drawSphere(g, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.5, atomColor(colors, 'H'), { dark: t.dark });
        }
        drawSphere(g, x, y, r * 0.8, atomColor(colors, 'C'), { dark: t.dark });
        return;
      }
      const n = atoms.length;
      const step = r * 0.9;
      atoms.forEach((el, i) => {
        const off = (i - (n - 1) / 2) * step;
        const rr = el === 'H' ? r * 0.6 : r * 0.72;
        drawSphere(g, x + c * off, y + s * off, rr, atomColor(colors, el), { dark: t.dark });
      });
    }

    /** Farbe eines Ballons */
    function balloonColor(gas: Gas, i: number): string {
      if (gas.tint) return gas.tint;
      return th().series[i % 5]!;
    }

    function drawBalloon(x: number, y: number, rx: number, color: string, stringTo: number | null): void {
      const g = surface.g;
      const t = th();
      const ry = rx * 1.18;
      if (stringTo !== null) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y + ry + 4);
        g.bezierCurveTo(x + 8, y + ry + (stringTo - y - ry) * 0.35, x - 8, y + ry + (stringTo - y - ry) * 0.7, x, stringTo);
        g.stroke();
        g.restore();
      }
      g.save();
      const grad = g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, rx * 0.1, x, y, ry);
      grad.addColorStop(0, mixColor(color, '#ffffff', 0.55));
      grad.addColorStop(0.6, color);
      grad.addColorStop(1, mixColor(color, '#000000', 0.25));
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      // Knoten
      g.fillStyle = mixColor(color, '#000000', 0.3);
      g.beginPath();
      g.moveTo(x - 4, y + ry + 5);
      g.lineTo(x + 4, y + ry + 5);
      g.lineTo(x, y + ry - 1);
      g.closePath();
      g.fill();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Ballons                                                */
    /* -------------------------------------------------------------- */

    function drawBalloons(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const Vm = vm(p.t, p.p);
      const title = tx(`Je 1 mol Gas: V = ${num('de', Vm, 1)} L`, `1 mol of gas each: V = ${num('en', Vm, 1)} L`);
      text(title, W / 2, narrow ? 24 : 28, { align: 'center', size: fitSize(title, narrow ? 16 : 19, 700, W - 24), weight: 700 });
      const cond = tx(`bei ${num('de', p.t, 0)} °C und ${num('de', p.p, 0)} hPa – gleich groß, aber verschieden schwer`, `at ${num('en', p.t, 0)} °C and ${num('en', p.p, 0)} hPa – same size, but different weight`);
      text(cond, W / 2, narrow ? 43 : 50, { align: 'center', size: fitSize(cond, narrow ? 11 : 12.5, 500, W - 24), weight: 500, color: t.muted });

      const cols = narrow ? 4 : 8;
      const rows = Math.ceil(GASES.length / cols);
      const top = narrow ? 56 : 66;
      const floor = H - 14;
      const cw = (W - 24) / cols;
      // Ballongröße ∝ V_m^(1/3), bei 20 °C und Normaldruck Referenz
      const scale = Math.cbrt(Vm / vm(20, P_NORM));
      const rx = Math.min(cw * 0.3, narrow ? 24 : 32) * scale;
      const bandH = (floor - top) / rows;
      // Tisch
      g.save();
      g.fillStyle = mixColor(t.muted, t.bg, 0.75);
      g.fillRect(0, floor, W, 14);
      g.restore();
      GASES.forEach((gas, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 12 + col * cw + cw / 2;
        const y0 = top + row * bandH;
        const yb = y0 + bandH;
        const b = buoyancy(gas);
        const M = molarMassOf(gas);
        const nm = gas.name[lang()];
        const nameSize = narrow ? 11.5 : 12.5;
        // zu langer Name („Kohlenstoffdioxid“): in zwei Zeilen statt überlappend
        const nameLines = fitSize(nm, nameSize, 700, cw - 4) < 11 && nm.includes('stoff') ? [nm.slice(0, nm.indexOf('stoff') + 5) + '-', nm.slice(nm.indexOf('stoff') + 5)] : [nm];
        const extra = (nameLines.length - 1) * 13;
        const labelH = 46 + extra;
        const cy = b === 1 ? y0 + rx * 1.3 + 6 : b === 0 ? y0 + (bandH - labelH) * 0.5 : yb - labelH - rx * 1.18 - 8;
        // Gewicht (Faden nach unten zum Gewichtchen) für schwebende Ballons
        const stringTo = b === 1 ? Math.min(yb - labelH - 4, cy + rx * 1.18 + 60) : b === 0 ? Math.min(yb - labelH - 4, cy + rx * 1.18 + 30) : null;
        drawBalloon(x, cy, rx, balloonColor(gas, i), stringTo);
        // Pfeil
        const ay = cy - rx * 1.18 - 6;
        if (b !== 0) text(b === 1 ? '↑' : '↓', x + rx + 8, b === 1 ? ay + 16 : cy, { align: 'center', size: 16, weight: 800, color: b === 1 ? t.series[2]! : t.series[3]! });
        nameLines.forEach((l, k) => text(l, x, yb - labelH + 14 + k * 13, { align: 'center', size: fitSize(l, nameSize, 700, cw - 4), weight: 700 }));
        const l2 = `${fText(gas)} · ${num(lang(), M, 1)} g`;
        text(l2, x, yb - labelH + 28 + extra, { align: 'center', size: fitSize(l2, narrow ? 10.5 : 11.5, 600, cw - 4), weight: 600 });
        // Dichte: ohne „ρ =“, wenn die Spalte zu schmal ist
        let l3 = `ρ = ${smart(lang(), M / Vm)} g/L`;
        if (fitSize(l3, 11, 500, cw - 6) < 11) l3 = `${smart(lang(), M / Vm)} g/L`;
        text(l3, x, yb - labelH + 41 + extra, { align: 'center', size: fitSize(l3, narrow ? 10.5 : 11, 500, cw - 4), weight: 500, color: t.muted });
      });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Gas wiegen                                             */
    /* -------------------------------------------------------------- */

    function drawSyringe(x: number, y: number, w: number, fill: number, gas: Gas): void {
      const g = surface.g;
      const t = th();
      const photo = ctx.images.get('syringe');
      // Mit Foto bestimmt dessen Seitenverhältnis die Höhe des Glaskörpers
      const h = photo ? drawSyringePhoto(g, photo, x, y, w) : w * 0.16;
      const glass = withAlpha(t.text, 0.55);
      // Zylinder (gezeichnete Ersatzgrafik, wenn das Foto fehlt)
      g.save();
      if (!photo) {
        g.fillStyle = withAlpha(t.dark ? '#9fc4e8' : '#dcecf8', t.dark ? 0.18 : 0.6);
        roundRect(g, x, y - h / 2, w, h, 4);
        g.fill();
      }
      // Gas
      const gw = w * fill;
      g.fillStyle = gas.tint ? withAlpha(gas.tint, 0.45) : withAlpha(t.series[0]!, 0.12);
      g.fillRect(x + 2, y - h / 2 + 2, gw - 2, h - 4);
      if (!photo) {
        g.strokeStyle = glass;
        g.lineWidth = 1.5;
        roundRect(g, x, y - h / 2, w, h, 4);
        g.stroke();
      }
      // Skala
      g.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        const sx = x + (w * i) / 10;
        g.beginPath();
        g.moveTo(sx, y - h / 2);
        g.lineTo(sx, y - h / 2 + (i % 5 === 0 ? 8 : 5));
        g.stroke();
      }
      g.restore();
      text('0', x, y - h / 2 - 4, { align: 'center', size: 10, color: t.muted });
      text('50', x + w / 2, y - h / 2 - 4, { align: 'center', size: 10, color: t.muted });
      text('100 mL', x + w, y - h / 2 - 4, { align: 'center', size: 10, color: t.muted });
      // Kolben und Stange
      g.save();
      g.fillStyle = mixColor(t.muted, t.bg, 0.3);
      g.fillRect(x + gw - 3, y - h / 2 + 2, 6, h - 4);
      g.fillStyle = mixColor(t.muted, t.bg, 0.45);
      g.fillRect(x + gw + 3, y - 3, w * 0.22, 6);
      g.fillRect(x + gw + w * 0.22, y - h * 0.4, 6, h * 0.8);
      g.restore();
      // Gasteilchen
      const n = Math.max(2, Math.round(fill * 14));
      for (let i = 0; i < n; i++) {
        const px = x + 8 + ((i * 0.618) % 1) * (gw - 16);
        const py = y - h / 2 + 7 + ((i * 0.37) % 1) * (h - 14);
        drawMolecule(gas, px, py, Math.min(4.5, h * 0.12), i * 1.3, i);
      }
      // Ausgang (Hahn) links
      g.save();
      g.strokeStyle = glass;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 18, y);
      g.stroke();
      g.restore();
    }

    function drawWeigh(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const gas = gasById(p.gas);
      const a = gasAmount(gas, p.V, p.t, p.p);
      const narrow = W < 600;
      const lab: Rect = narrow ? { x: 0, y: 0, w: W, h: H * 0.44 } : { x: 0, y: 0, w: W * 0.47, h: H };
      const card: Rect = narrow ? { x: 12, y: H * 0.44 + 4, w: W - 24, h: H * 0.56 - 14 } : { x: W * 0.47 + 6, y: 16, w: W * 0.53 - 22, h: H - 32 };
      const floor = lab.y + lab.h - 26;

      text(`${gas.name[lang()]} (${fText(gas)})`, narrow ? lab.x + 14 : lab.x + lab.w / 2, lab.y + (narrow ? 20 : 26), { align: narrow ? 'left' : 'center', size: narrow ? 14 : 16, weight: 700 });
      // Kolbenprober oben
      const sw = Math.min(lab.w * 0.58, 230);
      const sx = lab.x + (narrow ? 34 : 40);
      const sy = lab.y + (narrow ? 58 : 84);
      drawSyringe(sx, sy, sw, p.V / 100, gas);
      text(`V = ${num(lang(), p.V, 0)} mL`, sx + sw * 0.5, sy + sw * 0.19 / 2 + 14, { align: 'center', size: 12, weight: 700 });
      // Schlauch zur Kugel
      const bw = Math.min(lab.w * 0.6, narrow ? 180 : 240);
      const bh = bw * 0.5;
      const bx = narrow ? lab.x + lab.w * 0.62 : lab.x + lab.w * 0.5;
      const bal = drawDigitalBalance(g, {
        x: bx - bw / 2,
        y: floor - bh,
        w: bw,
        h: bh,
        theme: t,
        image: ctx.images.get('balance'),
        value: `${num(lang(), a.m, a.m < 1 ? 3 : 2)} g`,
        label: tx('tariert', 'tared'),
      });
      const R = Math.min(bal.panWidth * 0.36, narrow ? 30 : 40);
      const kx = bal.pan.x;
      const ky = bal.pan.y - R - 4;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.45);
      g.lineWidth = 2;
      g.beginPath();
      const nozzle = ctx.images.get('syringe') ? sw * 0.13 : 18;
      g.moveTo(sx - nozzle, sy);
      g.bezierCurveTo(sx - nozzle - 22, sy + 60, kx - 10, ky - R - 60, kx, ky - R - 12);
      g.stroke();
      g.restore();
      // Gaswägekugel
      g.save();
      g.fillStyle = gas.tint ? withAlpha(gas.tint, 0.35) : withAlpha(t.dark ? '#9fc4e8' : '#dcecf8', t.dark ? 0.2 : 0.6);
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(kx, ky, R, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillRect(kx - 3, ky - R - 12, 6, 12);
      g.strokeRect(kx - 3, ky - R - 12, 6, 12);
      g.restore();
      const n = Math.max(3, Math.round((p.V / 100) * 12));
      for (let i = 0; i < n; i++) {
        const ang = i * 2.39996;
        const d = Math.sqrt((i + 0.5) / n) * R * 0.75;
        drawMolecule(gas, kx + Math.cos(ang) * d, ky + Math.sin(ang) * d, Math.min(5, R * 0.13), ang, i);
      }

      // Rechenkarte
      drawCard(g, card, t, t.series[0]);
      const pad = narrow ? 12 : 18;
      const fs = narrow ? 12.5 : 14;
      const lh = narrow ? 18 : 21;
      const maxW = card.w - 2 * pad;
      let y = card.y + pad + fs;
      const T = p.t + 273.15;
      const rows = [
        {
          head: tx('1  Molares Volumen', '1  Molar volume'),
          body: narrow || fitSize(`V_m = R · T / p = ${num(lang(), 8.314, 3)} · ${num(lang(), T, 2)} K : ${num(lang(), p.p * 100, 0)} Pa = ${num(lang(), a.Vm, 2)} L/mol`, fs + 1, 600, maxW) < 11 ? `V_m = R · T / p = ${num(lang(), a.Vm, 2)} L/mol (${num(lang(), T, 0)} K)` : `V_m = R · T / p = ${num(lang(), 8.314, 3)} · ${num(lang(), T, 2)} K : ${num(lang(), p.p * 100, 0)} Pa = ${num(lang(), a.Vm, 2)} L/mol`,
          color: t.series[0]!,
        },
        { head: tx('2  Stoffmenge', '2  Amount of substance'), body: `n = V / V_m = ${num(lang(), p.V / 1000, 3)} L : ${num(lang(), a.Vm, 2)} L/mol = ${smart(lang(), a.n)} mol`, color: t.series[1]! },
        { head: tx('3  Teilchenzahl', '3  Number of particles'), body: `N = n · N_A = ${smart(lang(), a.N)}`, color: t.series[4]! },
        { head: tx('4  Masse', '4  Mass'), body: `m = n · M = ${smart(lang(), a.n)} mol · ${num(lang(), a.M, 2)} g/mol = ${smart(lang(), a.m * 1000)} mg`, color: t.series[2]! },
        { head: tx('5  Dichte', '5  Density'), body: `ρ = M / V_m = ${num(lang(), a.M, 2)} g/mol : ${num(lang(), a.Vm, 2)} L/mol = ${smart(lang(), a.rho)} g/L`, color: t.series[3]! },
      ];
      for (const r of rows) {
        text(r.head, card.x + pad, y, { size: fs - 1, weight: 700, color: r.color });
        y += lh * 0.95;
        // Formelzeile mit echten Indizes (V_m, N_A)
        subText(surface.g, r.body, card.x + pad, y, { size: fitSize(r.body, fs + 1, 600, maxW), family: th().font, weight: 600, color: th().text, align: 'left' });
        y += lh * 1.25;
      }
      const air = gasAmount(gasById('luft'), p.V, p.t, p.p);
      g.font = `500 ${fs - 1}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      if (gas.id !== 'luft')
        wrapText(
          tx(
            `Zum Vergleich: ${num('de', p.V, 0)} mL Luft wiegen ${smart('de', air.m * 1000)} mg. ${gas.name.de} ist ${smart('de', a.M / air.M)}-mal so schwer wie Luft.`,
            `For comparison: ${num('en', p.V, 0)} mL of air weigh ${smart('en', air.m * 1000)} mg. ${gas.name.en} is ${smart('en', a.M / air.M)} times as heavy as air.`,
          ),
          card.x + pad,
          y,
          maxW,
          (fs - 1) * 1.4,
        );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Satz von Avogadro                                      */
    /* -------------------------------------------------------------- */

    function drawAvogadro(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const gases = [gasById(p.gas), gasById(p.gas2)];
      const title = tx('Gleiches Volumen → gleich viele Teilchen', 'Same volume → same number of particles');
      text(title, W / 2, narrow ? 24 : 28, { align: 'center', size: fitSize(title, narrow ? 16 : 19, 700, W - 24), weight: 700 });
      const sub = tx(`gleiche Temperatur (${num('de', p.t, 0)} °C) und gleicher Druck`, `same temperature (${num('en', p.t, 0)} °C) and same pressure`);
      text(sub, W / 2, narrow ? 43 : 50, { align: 'center', size: fitSize(sub, narrow ? 11 : 12.5, 500, W - 24), weight: 500, color: t.muted });
      const top = narrow ? 60 : 70;
      const labelH = narrow ? 54 : 60;
      const gap = narrow ? 14 : 40;
      const side = narrow ? Math.min((H - top - 2 * labelH - gap) / 2, W - 40) : Math.min((W - 3 * gap) / 2, H - top - labelH - 10);
      gases.forEach((gas, i) => {
        const bx = narrow ? (W - side) / 2 : gap + i * (side + gap) + (W - 2 * side - 3 * gap) / 2;
        const by = narrow ? top + i * (side + labelH + gap / 2) : top;
        g.save();
        g.fillStyle = gas.tint ? withAlpha(gas.tint, 0.18) : withAlpha(t.series[i]!, 0.05);
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.lineWidth = 2;
        roundRect(g, bx, by, side, side, 8);
        g.fill();
        g.stroke();
        g.restore();
        const r = side * 0.03;
        boxes[i]!.forEach((b, k) => drawMolecule(gas, bx + r * 2 + b.x * (side - r * 4), by + r * 2 + b.y * (side - r * 4), r, b.a, k));
        const M = molarMassOf(gas);
        const l1 = `${gas.name[lang()]} (${fText(gas)})`;
        text(l1, bx + side / 2, by + side + 20, { align: 'center', size: fitSize(l1, narrow ? 13 : 14, 700, side), weight: 700 });
        const l2 = tx(`${COUNT} Teilchen · je ${num('de', M, 1)} u · zusammen ${num('de', COUNT * M, 0)} u`, `${COUNT} particles · ${num('en', M, 1)} u each · ${num('en', COUNT * M, 0)} u in total`);
        text(l2, bx + side / 2, by + side + 38, { align: 'center', size: fitSize(l2, narrow ? 11 : 12, 500, side + gap), weight: 500, color: t.muted });
      });
    }

    function stepBoxes(dt: number): void {
      const k = Math.sqrt((p.t + 273.15) / 293.15);
      [p.gas, p.gas2].forEach((id, i) => {
        // Schwerere Teilchen sind langsamer: v ∝ √(T / M)
        const v = (0.55 * k) / Math.sqrt(molarMassOf(gasById(id)) / 4);
        for (const b of boxes[i]!) {
          b.x += b.vx * v * dt;
          b.y += b.vy * v * dt;
          b.a += dt * 1.5;
          if (b.x < 0) {
            b.x = -b.x;
            b.vx = Math.abs(b.vx);
          } else if (b.x > 1) {
            b.x = 2 - b.x;
            b.vx = -Math.abs(b.vx);
          }
          if (b.y < 0) {
            b.y = -b.y;
            b.vy = Math.abs(b.vy);
          } else if (b.y > 1) {
            b.y = 2 - b.y;
            b.vy = -Math.abs(b.vy);
          }
        }
      });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level')}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[lang()]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y =
        wrapText(
          ans
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx(`Gib deine Antwort${task.unit ? ` in ${task.unit}` : ''} unten ein und tippe auf „Prüfen“.`, `Enter your answer${task.unit ? ` in ${task.unit}` : ''} below and tap “Check”.`),
          pad,
          y,
          maxW,
          (narrow ? 13 : 15) * 1.35,
        ) + 6;
      if (badInput) {
        g.fillStyle = t.series[3]!;
        g.fillText(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), pad, y);
        y += 24;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 19 : 23}px ${t.font}`;
        g.fillStyle = verdict ? t.series[2]! : t.series[3]!;
        y = wrapText(verdict ? tx('Richtig!', 'Correct!') : tx('Noch nicht. Versuch es noch einmal.', 'Not yet. Try again.'), pad, y, maxW, narrow ? 24 : 30) + 4;
        if (verdict || tries >= 2) {
          g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
          g.fillStyle = t.text;
          g.fillText(`${tx('Lösung', 'Solution')}:`, pad, y);
          y += 20;
          g.font = `500 ${narrow ? 13 : 14}px ${t.font}`;
          wrapText(task.solution[lang()], pad, y, maxW, (narrow ? 13 : 14) * 1.4);
        }
      }
      const n = Math.min(10, score.all);
      const sx = W / 2 - 90;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * 20, H - 20, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[3]!) : withAlpha(t.muted, 0.25);
        g.fill();
      }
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
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
    }

    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      if (m === 'wiegen') {
        const a = gasAmount(gasById(p.gas), p.V, p.t, p.p);
        ctx.readout('Vm', `${num(lang(), a.Vm, 2)} L/mol`);
        ctx.readout('n', `${smart(lang(), a.n)} mol`);
        ctx.readout('m', `${smart(lang(), a.m * 1000)} mg`);
      } else if (m === 'ballons') {
        ctx.readout('Vm', `${num(lang(), vm(p.t, p.p), 2)} L/mol`);
        ctx.readout('n', '1 mol');
        ctx.readout('m', null);
      } else {
        ctx.readout('Vm', null);
        ctx.readout('n', null);
        ctx.readout('m', null);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'ballons' ? 'canvasBalloons' : m === 'wiegen' ? 'canvasWeigh' : m === 'avogadro' ? 'canvasAvogadro' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'avogadro' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'avogadro') {
          ctx.clock.pause();
          return;
        }
        stepBoxes(Math.min(dt, 0.05));
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        colors = readAtomColors(surface.canvas);
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'avogadro') return drawAvogadro(W, H);
        if (m === 'wiegen') return drawWeigh(W, H);
        drawBalloons(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
