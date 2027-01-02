import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, subText, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { drawSyringePhoto } from './syringe-photo';
import { atomColor, drawDigitalBalance, drawLabBench, drawSphere, formulaText, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  images: { balance: 'digitalwaage.webp', syringe: 'kolbenprober.webp', bench: 'labortisch.webp', sky: 'himmel-huegel.webp' },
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
    { key: 'Vm', label: L('Molares Volumen Vₘ', 'Molar volume Vₘ'), spoiler: true },
    { key: 'n', label: L('Stoffmenge n', 'Amount n'), spoiler: true },
    { key: 'm', label: L('Masse m', 'Mass m'), spoiler: true },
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): void {
      const g = surface.g;
      const size = o.maxW ? Math.max(11, fitSize(s, o.size ?? 13, 700, o.maxW)) : (o.size ?? 13);
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.1;
      const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
      roundRect(g, x0, y - size * 0.85, w, size * 1.7, size * 0.85);
      g.fillStyle = withAlpha(th().dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(s, x0 + size * 0.55, y + 0.5);
      g.restore();
    }

    /** Labortisch in abgerundeter Bühne; schneidet auf die Bühne zu (Aufrufer: save/restore) */
    function bench(r: Rect, edge: number): void {
      const g = surface.g;
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.clip();
      drawLabBench(g, { ...r, top: edge, theme: th(), image: image('bench') });
    }

    /** Bühne links (schmal: oben) und Rechenkarte daneben */
    function split(W: number, H: number, wide: number, tall: number): { lab: Rect; card: Rect } {
      const pad = 8;
      if (W < 600) {
        const h = Math.round(H * tall) - pad;
        return { lab: { x: pad, y: pad, w: W - 2 * pad, h }, card: { x: pad, y: pad + h + 10, w: W - 2 * pad, h: H - h - 10 - 2 * pad } };
      }
      const w = Math.round(W * wide) - pad;
      return { lab: { x: pad, y: pad, w, h: H - 2 * pad }, card: { x: pad + w + 12, y: pad, w: W - w - 12 - 2 * pad, h: H - 2 * pad } };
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
        g.strokeStyle = t.dark ? '#e6ebf2' : '#5b6675';
        g.lineWidth = 1.4;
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
      // Himmel über einer Wiese (Foto oder Verlauf)
      const scene: Rect = { x: 8, y: 8, w: W - 16, h: H - 16 };
      g.save();
      roundRect(g, scene.x, scene.y, scene.w, scene.h, 12);
      g.clip();
      const sky = image('sky');
      if (sky) drawImageFit(g, sky, scene, 'cover');
      else {
        const air = g.createLinearGradient(0, scene.y, 0, scene.y + scene.h);
        air.addColorStop(0, '#5aa4e0');
        air.addColorStop(0.8, '#d6ecfb');
        air.addColorStop(0.81, '#8fbf6b');
        air.addColorStop(1, '#6a9e4a');
        g.fillStyle = air;
        g.fillRect(scene.x, scene.y, scene.w, scene.h);
      }
      if (t.dark) {
        g.fillStyle = 'rgba(12,18,30,0.5)';
        g.fillRect(scene.x, scene.y, scene.w, scene.h);
      }
      g.restore();
      const title = tx(`Je 1 mol Gas: V = ${num('de', Vm, 1)} L`, `1 mol of gas each: V = ${num('en', Vm, 1)} L`);
      pill(title, W / 2, narrow ? 30 : 34, { size: narrow ? 17 : 21, maxW: W - 60 });
      const cond = tx(`${num('de', p.t, 0)} °C, ${num('de', p.p, 0)} hPa: gleich groß, verschieden schwer`, `${num('en', p.t, 0)} °C, ${num('en', p.p, 0)} hPa: same size, different weight`);
      pill(cond, W / 2, narrow ? 57 : 66, { size: 13, maxW: W - 46, color: t.muted });

      const cols = narrow ? 4 : 8;
      const rows = Math.ceil(GASES.length / cols);
      const top = narrow ? 74 : 84;
      const floor = H - 14;
      const cw = (W - 24) / cols;
      // Ballongröße ∝ V_m^(1/3), bei 20 °C und Normaldruck Referenz
      const scale = Math.cbrt(Vm / vm(20, P_NORM));
      const rx = Math.min(cw * 0.4, (cw / 2 - 3) / scale, 52) * scale;
      const bandH = (floor - top) / rows;
      // Heller Streifen je Reihe, damit die Angaben auf dem Foto lesbar sind
      const stripH = 66;
      g.save();
      roundRect(g, scene.x, scene.y, scene.w, scene.h, 12);
      g.clip();
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.88);
      for (let k = 1; k <= rows; k++) g.fillRect(scene.x, top + k * bandH - stripH + 2, scene.w, stripH + (k === rows ? 14 : 0));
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
        const nameSize = narrow ? 12 : 13;
        // zu langer Name („Kohlenstoffdioxid“): in zwei Zeilen statt überlappend
        const nameLines = fitSize(nm, nameSize, 700, cw - 4) < 11 && nm.includes('stoff') ? [nm.slice(0, nm.indexOf('stoff') + 5) + '-', nm.slice(nm.indexOf('stoff') + 5)] : [nm];
        const extra = (nameLines.length - 1) * 13;
        const labelH = stripH - 2;
        const cy = b === 1 ? y0 + rx * 1.3 + 6 : b === 0 ? y0 + (bandH - labelH) * 0.5 : yb - labelH - rx * 1.18 - 8;
        // Gewicht (Faden nach unten zum Gewichtchen) für schwebende Ballons
        const stringTo = b === 1 ? Math.min(yb - labelH - 4, cy + rx * 1.18 + 60) : b === 0 ? Math.min(yb - labelH - 4, cy + rx * 1.18 + 30) : null;
        drawBalloon(x, cy, rx, balloonColor(gas, i), stringTo);
        // Pfeil
        if (b !== 0) text(b === 1 ? '↑' : '↓', x, b === 1 ? cy + 1 : cy + 1, { align: 'center', base: 'middle', size: Math.round(rx * 0.75), weight: 800, color: 'rgba(255,255,255,0.92)' });
        nameLines.forEach((l, k) => text(l, x, yb - labelH + 16 + k * 13 - extra * 0.15, { align: 'center', size: fitSize(l, nameSize, 700, cw - 4), weight: 700 }));
        const l2 = `${fText(gas)} · ${num(lang(), M, 1)} g`;
        text(l2, x, yb - labelH + 32 + extra, { align: 'center', size: fitSize(l2, 12.5, 600, cw - 4), weight: 600 });
        // Dichte: ohne „ρ =“, wenn die Spalte zu schmal ist
        let l3 = `ρ = ${smart(lang(), M / Vm)} g/L`;
        if (fitSize(l3, 11, 500, cw - 6) < 11) l3 = `${smart(lang(), M / Vm)} g/L`;
        text(l3, x, yb - labelH + 47 + extra, { align: 'center', size: fitSize(l3, 12, 500, cw - 2), weight: 500, color: t.muted });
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
      pill('0', x, y - h / 2 - 12, { size: 11 });
      pill('50', x + w / 2, y - h / 2 - 12, { size: 11 });
      pill('100 mL', x + w, y - h / 2 - 12, { size: 11 });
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
      const { lab, card } = split(W, H, 0.5, 0.46);
      g.save();
      const floor = lab.y + lab.h - 14;
      bench(lab, floor - lab.h * 0.16);
      pill(`${gas.name[lang()]} (${fText(gas)})`, lab.x + 10, lab.y + 22, { align: 'left', size: narrow ? 14 : 16, maxW: lab.w - 40 });
      // Kolbenprober oben
      const sw = Math.min(lab.w * 0.62, 280);
      const sx = lab.x + (narrow ? 40 : 46);
      const sy = lab.y + (narrow ? 74 : 92);
      drawSyringe(sx, sy, sw, p.V / 100, gas);
      // Schlauch zur Kugel
      const bw = Math.min(lab.w * (narrow ? 0.46 : 0.74), 300);
      const bh = bw * 0.5;
      const bx = narrow ? lab.x + lab.w * 0.66 : lab.x + lab.w * 0.56;
      const bal = drawDigitalBalance(g, {
        x: bx - bw / 2,
        y: floor - bh,
        w: bw,
        h: bh,
        theme: t,
        image: ctx.images.get('balance'),
        value: ctx.isHidden('m') ? '? g' : `${num(lang(), a.m, a.m < 1 ? 3 : 2)} g`,
      });
      const R = Math.min(bal.panWidth * 0.36, (floor - bh - sy - sw * 0.1 - (narrow ? 14 : 40)) / 2, 62);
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

      pill(`V = ${num(lang(), p.V, 0)} mL`, sx + sw * 0.5, sy + sw * 0.19 / 2 + 15, { size: 13 });
      pill(tx('tariert', 'tared'), lab.x + 10, floor - 8, { size: 12, align: 'left', color: t.muted });
      g.restore();

      // Rechenkarte
      drawCard(g, card, t, t.series[0]);
      const pad = narrow ? 13 : 16;
      const fs = narrow ? 13 : 14;
      const lh = Math.min(36, Math.max(17, (card.h - 2 * pad - 50) / 11));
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
      // Aufgabenmodus: Zeilen mit verdeckten Ergebnissen enden nach dem ersten „=“
      const hide = [ctx.isHidden('Vm'), ctx.isHidden('n'), ctx.isHidden('n'), ctx.isHidden('m'), ctx.isHidden('Vm')];
      rows.forEach((r, i) => {
        if (hide[i]) r.body = `${r.body.slice(0, r.body.indexOf(' = ', r.body.indexOf(' = ') + 3))} = ?`;
      });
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
      if (gas.id !== 'luft' && !ctx.hidden)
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
      const title = ctx.hidden ? tx('Gleiches Volumen: Vergleiche Teilchenzahl und Masse', 'Same volume: compare number of particles and mass') : tx('Gleiches Volumen → gleich viele Teilchen', 'Same volume → same number of particles');
      drawCard(g, { x: 8, y: 8, w: W - 16, h: H - 16 }, t, t.series[0]);
      text(title, W / 2, narrow ? 32 : 36, { align: 'center', size: fitSize(title, narrow ? 17 : 20, 700, W - 40), weight: 700 });
      const sub = tx(`gleiche Temperatur (${num('de', p.t, 0)} °C) und gleicher Druck`, `same temperature (${num('en', p.t, 0)} °C) and same pressure`);
      text(sub, W / 2, narrow ? 51 : 57, { align: 'center', size: fitSize(sub, 13, 500, W - 40), weight: 500, color: t.muted });
      const top = narrow ? 64 : 74;
      const labelH = 48;
      const gap = narrow ? 8 : 16;
      const inner: Rect = { x: 20, y: top, w: W - 40, h: H - 20 - top };
      const bw = narrow ? inner.w : (inner.w - gap) / 2;
      const bh = narrow ? (inner.h - gap) / 2 - labelH : inner.h - labelH;
      gases.forEach((gas, i) => {
        const bx = narrow ? inner.x : inner.x + i * (bw + gap);
        const by = narrow ? top + i * (bh + labelH + gap) : top;
        // Glaskasten: Rückwand mit Verlauf, Rahmen, Lichtkante
        g.save();
        roundRect(g, bx, by, bw, bh, 12);
        const back = g.createLinearGradient(bx, by, bx + bw, by + bh);
        const tone = gas.tint ?? t.series[i]!;
        back.addColorStop(0, withAlpha(tone, t.dark ? 0.1 : 0.04));
        back.addColorStop(1, withAlpha(tone, gas.tint ? 0.36 : t.dark ? 0.26 : 0.17));
        g.fillStyle = back;
        g.fill();
        g.strokeStyle = t.dark ? '#7d8da3' : '#8794a6';
        g.lineWidth = 4;
        g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.55)';
        g.lineWidth = 1.5;
        roundRect(g, bx + 4, by + 4, bw - 8, bh - 8, 9);
        g.stroke();
        g.restore();
        const r = Math.min(bw, bh) * 0.052;
        boxes[i]!.forEach((b, k) => drawMolecule(gas, bx + r * 2 + b.x * (bw - r * 4), by + r * 2 + b.y * (bh - r * 4), r, b.a, k));
        const M = molarMassOf(gas);
        const l1 = `${gas.name[lang()]} (${fText(gas)})`;
        text(l1, bx + bw / 2, by + bh + 22, { align: 'center', size: fitSize(l1, 15, 700, bw), weight: 700 });
        const l2 = ctx.hidden ? tx(`je Teilchen ${num('de', M, 1)} u`, `${num('en', M, 1)} u per particle`) : tx(`${COUNT} Teilchen · je ${num('de', M, 1)} u · zusammen ${num('de', COUNT * M, 0)} u`, `${COUNT} particles · ${num('en', M, 1)} u each · ${num('en', COUNT * M, 0)} u in total`);
        text(l2, bx + bw / 2, by + bh + 40, { align: 'center', size: fitSize(l2, 13, 500, bw), weight: 500, color: t.muted });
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
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        unit: task.unit,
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
        if (mode() !== 'ueben') sheet.leave();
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
