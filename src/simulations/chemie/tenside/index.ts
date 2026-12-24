import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha } from '../../../sim-core';
import {
  drawChargeBadge,
  drawLabBench,
  drawModelStage,
  drawSmallCharge,
  drawSphere,
  drawSphereShadow,
  drawTestTube,
  drawTubeRack,
  fitTubeRack,
  labelColorOn,
  liquidColor,
  mixColor,
  SMALL_ION_RADIUS,
  substanceColor,
  type ChemTheme,
} from '../../../sim-core/chem';
import {
  checkTask,
  CLIP_LIMIT,
  CMC,
  contactAngle,
  coverage,
  hardnessMmol,
  hardnessRange,
  hardWater,
  KIND_NAME,
  micelleConc,
  RANGE_NAME,
  SIGMA_WATER,
  soapLimitDh,
  surfaceTension,
  surfById,
  SURFACTANTS,
  taskFor,
  WASH_STEPS,
  washStep,
  type Surfactant,
  type TenTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'aufbau' | 'oberflaeche' | 'waschen' | 'haerte' | 'ueben';

/**
 * Tenside: Aufbau (Kopf und Schwanz), Anordnung an der Wasseroberfläche mit
 * Oberflächenspannung und Mizellen, Waschvorgang in Schritten, Seife in hartem
 * und saurem Wasser; Aufgaben.
 */
export default defineSimulation({
  id: 'tenside',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  // Foto (Runde 19): Büroklammer; Lage (schwimmt/sinkt) bleibt berechnet
  images: {
    klammer: 'bueroklammer.webp',
    seife: 'kernseife.webp',
    sds: 'shampoo.webp',
    nio: 'spuelmittel.webp',
    kation: 'weichspueler.webp',
    // Labortisch und Reagenzglasständer für den Versuch mit hartem Wasser
    bench: 'labortisch.webp',
    rack: 'staender.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'waschen' && !!v.ab,
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau der Tenside', 'Structure of surfactants') },
        { value: 'oberflaeche', label: L('Oberfläche und Mizellen', 'Surface and micelles') },
        { value: 'waschen', label: L('Waschvorgang', 'How washing works') },
        { value: 'haerte', label: L('Seife und hartes Wasser', 'Soap and hard water') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'aufbau',
    },
    {
      key: 'ten',
      type: 'choice',
      label: L('Tensid', 'Surfactant'),
      options: SURFACTANTS.map((s) => ({ value: s.id, label: s.name })),
      default: 'seife',
      visibleIf: (v) => v.mode === 'aufbau',
    },
    { key: 'c', type: 'number', label: L('Konzentration SDS in mmol/L', 'SDS concentration in mmol/L'), min: 0, max: 20, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'oberflaeche' },
    { key: 'stp', type: 'number', label: L('Fortschritt in %', 'Progress in %'), min: 0, max: 100, step: 1, default: 0, visibleIf: (v) => v.mode === 'waschen' },
    { key: 'ab', type: 'boolean', label: L('Abspielen', 'Play'), default: false, visibleIf: (v) => v.mode === 'waschen' },
    { key: 'hd', type: 'number', label: L('Wasserhärte in °dH', 'Water hardness in °dH'), min: 0, max: 25, step: 0.5, default: 16, visibleIf: (v) => v.mode === 'haerte' },
    {
      key: 'wt',
      type: 'choice',
      label: L('Tensid', 'Surfactant'),
      options: [
        { value: 'seife', label: L('Seife', 'Soap') },
        { value: 'synth', label: L('Waschmittel-Tensid (LAS)', 'Detergent surfactant (LAS)') },
      ],
      default: 'seife',
      visibleIf: (v) => v.mode === 'haerte',
    },
    { key: 'zs', type: 'boolean', label: L('Essig zugeben', 'Add vinegar'), default: false, visibleIf: (v) => v.mode === 'haerte' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'nextTen', label: L('Nächstes Tensid', 'Next surfactant'), primary: true, visibleIf: (v) => v.mode === 'aufbau' },
    { id: 'cmc', label: L('Auf die CMC setzen', 'Set to the CMC'), visibleIf: (v) => v.mode === 'oberflaeche' },
    { id: 'restart', label: L('Von vorn abspielen', 'Play from the start'), primary: true, visibleIf: (v) => v.mode === 'waschen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'aufbau'
      ? L('Jedes Tensid hat einen wasserfreundlichen Kopf und einen langen, wasserabweisenden Schwanz.', 'Every surfactant has a water-loving head and a long, water-repelling tail.')
      : v.mode === 'oberflaeche'
        ? L('Erhöhe die Konzentration: Erst füllt sich die Oberfläche, dann entstehen Mizellen.', 'Increase the concentration: first the surface fills up, then micelles form.')
        : v.mode === 'waschen'
          ? L('Spiel den Waschvorgang ab oder zieh am Regler.', 'Play the washing process or drag the slider.')
          : v.mode === 'haerte'
            ? L('Je härter das Wasser, desto mehr Seife wird als Kalkseife gefällt.', 'The harder the water, the more soap is precipitated as lime soap.')
            : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'sigma', label: L('Oberflächenspannung', 'Surface tension') },
    { key: 'frei', label: L('waschaktive Seife', 'active soap') },
  ],
  presets: [
    { id: 'seife', label: L('Seife: Kopf und Schwanz', 'Soap: head and tail'), values: { mode: 'aufbau', ten: 'seife' } },
    { id: 'cmc', label: L('Oberfläche an der CMC', 'Surface at the CMC'), values: { mode: 'oberflaeche', c: 8.2 } },
    { id: 'mizellen', label: L('Viele Mizellen', 'Many micelles'), values: { mode: 'oberflaeche', c: 18 } },
    { id: 'waschen', label: L('Waschvorgang abspielen', 'Play washing process'), values: { mode: 'waschen', stp: 0, ab: true } },
    { id: 'hart', label: L('Seife in hartem Wasser', 'Soap in hard water'), values: { mode: 'haerte', hd: 18, wt: 'seife', zs: false } },
    { id: 'essig', label: L('Seife mit Essig', 'Soap with vinegar'), values: { mode: 'haerte', hd: 4, wt: 'seife', zs: true } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Tenside',
      canvasBuild: 'Strukturformel und Kopf-Schwanz-Modell eines Tensids mit hydrophilem Kopf und hydrophobem Rest',
      canvasSurface: 'Becherglas mit Tensid-Teilchen an der Oberfläche und in Mizellen, Büroklammer und Diagramm der Oberflächenspannung',
      canvasWash: 'Waschvorgang im Teilchenbild: Tenside lösen einen Fetttropfen von einer Faser',
      canvasHard: 'Zwei Reagenzgläser mit Seifenlösung: Schaum, Kalkseife und Härteskala',
      canvasQuiz: 'Übungsaufgabe zu Tensiden',
    },
    en: {
      canvas: 'Surfactants',
      canvasBuild: 'Structural formula and head-and-tail model of a surfactant with hydrophilic head and hydrophobic chain',
      canvasSurface: 'Beaker with surfactant particles at the surface and in micelles, paper clip and surface tension graph',
      canvasWash: 'Washing in the particle picture: surfactants lift a grease droplet off a fibre',
      canvasHard: 'Two test tubes with soap solution: foam, lime soap and hardness scale',
      canvasQuiz: 'Practice task on surfactants',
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
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);
    let prog = 0;

    let task: TenTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const headCol = () => th().series[0]!;
    const tailCol = () => th().series[3]!;
    const fatCol = () => substanceColor('sunflowerOil', th());
    const water = () => liquidColor(th());
    const ease = (x: number) => {
      const t = Math.min(1, Math.max(0, x));
      return t * t * (3 - 2 * t);
    };
    /** feste Pseudo-Zufallszahlen für ruhige Bilder */
    const rnd = (k: number) => {
      const s = Math.sin(k * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      // Zahl und Einheit („14 °dH“, „0,5 mmol“) nicht trennen
      const glued = t.replace(/(\d) (°dH|°C|mmol|mN\/m|%|g|mL)(?=[\s,.;:)]|$)/g, '$1\u00a0$2');
      for (const para of glued.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line.replace(/\u00a0/g, ' '), x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) g.fillText(line.replace(/\u00a0/g, ' '), x, y);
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
      return w > maxW ? Math.max(9, Math.floor((size * maxW) / w)) : size;
    }

    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    type Img = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Img => ctx.images.get(key) as Img;
    const frame = (W: number) => (W < 600 ? { narrow: true, pad: 8, gap: 8, inner: 14 } : { narrow: false, pad: 12, gap: 12, inner: 18 });
    const cap = (q: string): string => q.charAt(0).toUpperCase() + q.slice(1);

    /** Absatz mit Umbruch; gibt die nächste Grundlinie zurück */
    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const end = wrapText(t, x, y, maxW, fs * 1.42);
      g.restore();
      return end;
    }

    /** Wasserfläche: oben hell, nach unten dunkler */
    function fillWater(x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const base = th().dark ? '#0d1420' : '#ffffff';
      const grad = g.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, mixColor(water(), base, 0.62));
      grad.addColorStop(1, mixColor(water(), base, 0.22));
      g.fillStyle = grad;
      g.fillRect(x, y, w, h);
    }

    /** Fett als Kugel oder Kappe mit weichem Licht */
    function fatFill(cx: number, cy: number, R: number): CanvasGradient {
      const c = fatCol();
      const grad = surface.g.createRadialGradient(cx - R * 0.3, cy - R * 0.45, 0, cx, cy, R);
      grad.addColorStop(0, mixColor(c, '#ffffff', 0.6));
      grad.addColorStop(0.55, c);
      grad.addColorStop(1, mixColor(c, '#5a3a00', 0.3));
      return grad;
    }

    /** Kopf-Schwanz-Modell: Kopf bei (x, y), Schwanz in Richtung ang (Bogenmaß, Bildschirm) */
    function amph(x: number, y: number, ang: number, len: number, r: number, charge = '−', alpha = 1, tail = tailCol()): void {
      const g = surface.g;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const nx = -dy;
      const ny = dx;
      const amp = Math.max(1.2, r * 0.45);
      const n = Math.max(3, Math.round((len - r) / Math.max(3, r * 0.9)));
      g.save();
      g.globalAlpha = alpha;
      g.strokeStyle = tail;
      g.lineWidth = Math.max(1.4, r * 0.42);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + dx * r, y + dy * r);
      for (let i = 1; i <= n; i++) {
        const t = r + ((len - r) * i) / n;
        const s = i === n ? 0 : i % 2 ? amp : -amp;
        g.lineTo(x + dx * t + nx * s, y + dy * t + ny * s);
      }
      g.stroke();
      g.restore();
      // Kopf als Kugel (Kern-Baustein), Ladung als Zeichen bzw. Abzeichen
      if (r >= 3) drawSphereShadow(g, x, y, r, th().dark, alpha);
      drawSphere(g, x, y, r, headCol(), { dark: th().dark, alpha });
      const q = charge === '+' ? 1 : charge === '−' ? -1 : 0;
      if (q && r >= 5) {
        g.save();
        g.globalAlpha = alpha;
        if (r < SMALL_ION_RADIUS) drawSmallCharge(g, x, y, r, q, th());
        else drawChargeBadge(g, x + r * 0.72, y - r * 0.72, q, Math.max(7, Math.min(r * 0.42, 14)), th());
        g.restore();
      }
    }

    const chargeOf = (s: Surfactant) => (s.kind === 'anion' ? '−' : s.kind === 'kation' ? '+' : '');

    /** Büroklammer (Draufsicht schräg) */
    function clip(x: number, y: number, w: number): void {
      const g = surface.g;
      const img = ctx.images.get('klammer') as (CanvasImageSource & { width: number; height: number }) | null;
      if (img && img.width > 0) {
        // Foto: die Klammer liegt im Bild schräg (45°); um 45° gedreht liegt sie waagerecht (Länge 513 von 512 px, Mitte bei 256/262)
        const k = (w * 1.05) / 513;
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.drawImage(img, -256 * k, -262 * k, img.width * k, img.height * k);
        g.restore();
        return;
      }
      g.save();
      g.strokeStyle = th().muted;
      g.lineWidth = Math.max(1.6, w * 0.06);
      g.lineCap = 'round';
      const h = w * 0.32;
      g.beginPath();
      g.moveTo(x - w * 0.3, y + h * 0.25);
      g.lineTo(x + w * 0.42, y + h * 0.25);
      g.arc(x + w * 0.42, y, h * 0.25, Math.PI / 2, -Math.PI / 2, true);
      g.lineTo(x - w * 0.42, y - h * 0.25);
      g.arc(x - w * 0.42, y + h * 0.05, h * 0.3, -Math.PI / 2, Math.PI / 2, true);
      g.lineTo(x + w * 0.3, y + h * 0.35);
      g.stroke();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Aufbau                                                         */
    /* -------------------------------------------------------------- */

    /** Strukturformel: Zickzack-Kette links, Kopfgruppe rechts; gibt die Breite zurück */
    function drawFormula(s: Surfactant, x0: number, cy: number, maxW: number, o: { labels?: boolean } = {}): void {
      const g = surface.g;
      const t = th();
      const headTxt = s.head;
      const fs0 = Math.max(11, Math.min(17, maxW / 24));
      g.save();
      g.font = `800 ${fs0}px ${t.font}`;
      const headW = g.measureText(headTxt).width + fs0 * 1.2;
      g.restore();
      const ringW = s.ring ? fs0 * 3 : 0;
      const bonds = s.tailC;
      const seg = Math.min(22, (maxW - headW - ringW - fs0) / (bonds * 0.866));
      const amp = seg * 0.5;
      const pts: [number, number][] = [];
      for (let i = 0; i <= bonds; i++) pts.push([x0 + i * seg * 0.866, cy + (i % 2 ? -amp / 2 : amp / 2)]);
      g.save();
      g.strokeStyle = tailCol();
      g.lineWidth = Math.max(2, seg * 0.14);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      let ex = pts[bonds]![0];
      let ey = pts[bonds]![1];
      if (s.ring) {
        const rr = ringW * 0.36;
        const rcx = ex + rr + seg * 0.3;
        g.lineTo(rcx - rr, cy);
        g.stroke();
        g.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = Math.PI + (k * Math.PI) / 3;
          const px = rcx + rr * Math.cos(a);
          const py = cy + rr * Math.sin(a);
          k ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.stroke();
        g.beginPath();
        g.arc(rcx, cy, rr * 0.55, 0, Math.PI * 2);
        g.stroke();
        ex = rcx + rr;
        ey = cy;
      } else g.stroke();
      g.restore();
      // Kopfgruppe
      const hx = ex + fs0 * 0.4;
      const g2 = surface.g;
      g2.save();
      g2.strokeStyle = t.text;
      g2.lineWidth = 1.5;
      g2.beginPath();
      g2.moveTo(ex, ey);
      g2.lineTo(hx, cy);
      g2.stroke();
      g2.fillStyle = withAlpha(headCol(), 0.16);
      g2.strokeStyle = headCol();
      roundRect(g2, hx, cy - fs0 * 0.95, headW, fs0 * 1.9, fs0 * 0.5);
      g2.fill();
      g2.stroke();
      g2.restore();
      text(headTxt, hx + headW / 2, cy + 1, { size: fs0, weight: 800, align: 'center', base: 'middle', color: headCol() });
      if (s.counter) text(s.counter, hx + headW / 2, cy + fs0 * 2.1, { size: fs0 * 0.85, weight: 600, align: 'center', base: 'middle', color: t.muted });
      if (o.labels) {
        const ly = cy - amp - fs0 * 1.3;
        const g3 = surface.g;
        g3.save();
        g3.strokeStyle = tailCol();
        g3.lineWidth = 1.5;
        g3.beginPath();
        g3.moveTo(x0, ly + 6);
        g3.lineTo(x0, ly);
        g3.lineTo(ex, ly);
        g3.lineTo(ex, ly + 6);
        g3.stroke();
        g3.strokeStyle = headCol();
        g3.beginPath();
        g3.moveTo(hx, ly + 6);
        g3.lineTo(hx, ly);
        g3.lineTo(hx + headW, ly);
        g3.lineTo(hx + headW, ly + 6);
        g3.stroke();
        g3.restore();
        const fl = fs0 * 0.82;
        const tl = ex - x0 > 260 ? tx(`unpolarer Rest (${s.tailC} C): hydrophob, lipophil`, `non-polar chain (${s.tailC} C): hydrophobic, lipophilic`) : tx('hydrophob, lipophil', 'hydrophobic, lipophilic');
        text(tl, (x0 + ex) / 2, ly - 6, { size: fitSize(tl, fl, 700, ex - x0), weight: 700, align: 'center', color: tailCol() });
        const hl = tx('hydrophil', 'hydrophilic');
        text(hl, hx + headW / 2, ly - 6, { size: fitSize(hl, fl, 700, headW + 30), weight: 700, align: 'center', color: headCol() });
      }
    }

    function drawBuild(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const full = W - 2 * pad;
      const s = surfById(p.ten);
      const ch = chargeOf(s);
      const hero: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.42 : H * 0.52 };
      drawModelStage(g, hero, t, t.series[0]!);
      // Foto des Alltagsprodukts (nur wenn es eines gibt)
      const photo = image(s.id);
      const ph = photo ? (narrow ? 66 : 104) : 0;
      if (photo) drawImageFit(g, photo, { x: hero.x + hero.w - ph - 14, y: hero.y + 10, w: ph, h: ph });
      const titleW = hero.w - 2 * inner - (ph ? ph + 8 : 0);
      const size = narrow ? 18 : 23;
      const left = hero.x + inner;
      text(cap(s.name[lang()]), left, hero.y + size + 8, { size: fitSize(s.name[lang()], size, 800, titleW), weight: 800, color: t.series[0] });
      para(`${cap(KIND_NAME[s.kind][lang()])}  ·  ${s.formula}`, left, hero.y + size + (narrow ? 26 : 31), titleW, narrow ? 12.5 : 14, { weight: 600, color: t.muted });
      // Formel, darunter dasselbe Teilchen als Kopf-Schwanz-Modell
      const fy = hero.y + (narrow ? 140 : 142);
      drawFormula(s, left, fy, hero.w - 2 * inner, { labels: true });
      const mr = narrow ? 14 : 20;
      const my = hero.y + hero.h - (narrow ? 26 : 32);
      const mlen = Math.min(hero.w - 2 * inner - 2 * mr - 10, narrow ? 250 : 440);
      const lab = tx('Kopf-Schwanz-Modell', 'Head-and-tail model');
      const beside = !narrow && left + mlen + mr + 170 < hero.x + hero.w - inner;
      amph(left + mlen, my, Math.PI, mlen, mr, ch);
      if (beside) text(lab, hero.x + hero.w - inner, my, { size: 14, weight: 700, align: 'right', base: 'middle', color: t.muted });
      else text(lab, left, my - mr - 8, { size: 12.5, weight: 700, color: t.muted });

      // Verwendung und Eigenschaften
      const card: Box = { x: pad, y: hero.y + hero.h + gap, w: narrow ? full : full * 0.38, h: narrow ? H * 0.27 : H - 2 * pad - hero.h - gap };
      drawCard(g, card, t);
      const fs = narrow ? 13 : 13.5;
      const y = para(s.use[lang()], card.x + inner, card.y + 25, card.w - 2 * inner, fs);
      const marks: [string, boolean][] = [
        [s.hardSensitive ? tx('Hartes Wasser: fällt aus', 'Hard water: precipitates') : tx('Hartes Wasser: unempfindlich', 'Hard water: not affected'), !s.hardSensitive],
        [s.acidSensitive ? tx('Säure: fällt als Fettsäure aus', 'Acid: precipitates as fatty acid') : tx('Säure: unempfindlich', 'Acid: not affected'), !s.acidSensitive],
      ];
      marks.forEach(([m, ok], i) => {
        const my2 = Math.min(y + 8, card.y + card.h - 38) + i * 23;
        const col = ok ? t.series[2]! : t.series[3]!;
        g.save();
        g.fillStyle = withAlpha(col, 0.2);
        g.beginPath();
        g.arc(card.x + inner + 8, my2, 9, 0, Math.PI * 2);
        g.fill();
        g.restore();
        text(ok ? '✓' : '!', card.x + inner + 8, my2 + 0.5, { size: 12.5, weight: 800, align: 'center', base: 'middle', color: col });
        text(m, card.x + inner + 25, my2, { size: fitSize(m, 13, 700, card.w - 2 * inner - 25), weight: 700, base: 'middle', color: col });
      });

      // drei typische Anordnungen
      const row: Box = narrow ? { x: pad, y: card.y + card.h + gap, w: full, h: H - pad - card.y - card.h - gap } : { x: card.x + card.w + gap, y: card.y, w: full - card.w - gap, h: card.h };
      const boxTop = row.y;
      const boxH = row.h;
      const n3 = 3;
      const bw = (row.w - gap * (n3 - 1)) / n3;
      const r = narrow ? 5 : 6.5;
      const len = r * 4.6;
      const titles = [tx('Oberfläche', 'Surface'), tx('Mizelle', 'Micelle'), tx('um Fett', 'Round grease')];
      for (let k = 0; k < n3; k++) {
        const x = row.x + k * (bw + gap);
        drawCard(g, { x, y: boxTop, w: bw, h: boxH }, t);
        text(titles[k]!, x + bw / 2, boxTop + 19, { size: fitSize(titles[k]!, 13, 700, bw - 8), weight: 700, align: 'center' });
        g.save();
        roundRect(g, x + 6, boxTop + 28, bw - 12, boxH - 34, 8);
        g.clip();
        const cx = x + bw / 2;
        const cy = boxTop + 28 + (boxH - 34) / 2;
        const inner = Math.min(bw / 2 - 8, (boxH - 34) / 2 - 4);
        if (k === 0) {
          const ws = cy;
          fillWater(x, ws, bw, boxTop + boxH - ws);
          const m = Math.max(3, Math.floor((bw - 20) / (r * 2.7)));
          for (let i = 0; i < m; i++) amph(x + 8 + ((bw - 16) * (i + 0.5)) / m, ws + r * 0.6, -Math.PI / 2, Math.min(len, inner * 0.9), r, ch);
        } else {
          fillWater(x, boxTop + 28, bw, boxH - 34);
          if (k === 2) {
            const Rf = Math.max(4, inner - r - len * 0.75);
            g.fillStyle = fatFill(cx, cy, Rf);
            g.beginPath();
            g.arc(cx, cy, Rf, 0, Math.PI * 2);
            g.fill();
          }
          const Rm = inner - r;
          const cnt = Math.max(8, Math.round((2 * Math.PI * Rm) / (r * 2.5)));
          const tl = k === 1 ? Math.min(Rm * 0.93, len * 1.7) : Math.min(len, Rm * 0.6);
          for (let q = 0; q < cnt; q++) {
            const a = (q / cnt) * Math.PI * 2;
            amph(cx + Rm * Math.cos(a), cy + Rm * Math.sin(a), a + Math.PI, tl, r, ch);
          }
        }
        g.restore();
      }
    }

    /* -------------------------------------------------------------- */
    /* Oberfläche und Mizellen                                        */
    /* -------------------------------------------------------------- */

    function drawSurface(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const c = p.c;
      const sigma = surfaceTension(c);
      // Blick ins Wasser, bis zum Rand der Karte
      const tank: Box = { x: pad, y: pad, w: narrow ? W - 2 * pad : (W - 2 * pad) * 0.54, h: narrow ? H * 0.45 : H - 2 * pad };
      const bx = tank.x + 1;
      const bw = tank.w - 2;
      const by = tank.y + 1;
      const bh = tank.h - 2;
      const ws = by + bh * (narrow ? 0.28 : 0.24);
      drawModelStage(g, tank, t, t.series[0]!);
      g.save();
      roundRect(g, bx, by, bw, bh, 12);
      g.clip();
      fillWater(bx, ws, bw, by + bh - ws);
      g.strokeStyle = mixColor(water(), t.dark ? '#ffffff' : '#1b3fa0', 0.35);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx, ws);
      g.lineTo(bx + bw, ws);
      g.stroke();
      g.restore();
      text(tx('Luft', 'Air'), bx + 14, by + 22, { size: 13, weight: 700, color: t.muted });
      text(tx('Wasser', 'Water'), bx + 14, by + bh - 14, { size: 13, weight: 700, color: t.text });
      const r = narrow ? 6.5 : 7.6;
      const len = r * 4.6;
      // Oberfläche
      const slots = narrow ? 17 : 19;
      const k = Math.round(coverage(c) * slots);
      const order = Array.from({ length: slots }, (_, i) => i).sort((a, b) => rnd(a + 3) - rnd(b + 3));
      const used = new Set(order.slice(0, k));
      const sx0 = bx + bw * 0.06;
      const sdx = (bw * 0.88) / (slots - 1);
      const sigma0 = surfaceTension(c);
      const clipX = bx + bw * 0.78;
      for (let i = 0; i < slots; i++) {
        if (!used.has(i)) continue;
        if (sigma0 >= CLIP_LIMIT && Math.abs(sx0 + i * sdx - clipX) < (narrow ? 38 : 46)) continue;
        amph(sx0 + i * sdx, ws + r * 0.6, -Math.PI / 2 + (rnd(i + 11) - 0.5) * 0.35, len, r);
      }
      // gelöste Einzelteilchen
      const mono = c <= 0 ? 0 : Math.min(6, 1 + Math.round((Math.min(c, CMC) / CMC) * 5));
      const iy0 = ws + len * 1.3;
      const iy1 = by + bh - len;
      // Mizellen
      const nm = c > CMC ? Math.min(5, 1 + Math.floor(((c - CMC) / (20 - CMC)) * 4.99)) : 0;
      const mpos: [number, number][] = [
        [0.19, 0.4],
        [0.52, 0.34],
        [0.83, 0.42],
        [0.34, 0.75],
        [0.72, 0.73],
      ];
      for (let m = 0; m < nm; m++) {
        const mx = bx + bw * mpos[m]![0];
        const my = ws + (by + bh - ws) * mpos[m]![1];
        // am Handy etwas kleiner, damit fünf Mizellen nebeneinander passen
        const mr = narrow ? 5 : r;
        const ml = mr * 4.6;
        const Rm = ml + mr * 0.6;
        for (let q = 0; q < 10; q++) {
          const a = (q / 10) * Math.PI * 2 + m;
          amph(mx + Rm * Math.cos(a), my + Rm * Math.sin(a), a + Math.PI, ml * 0.92, mr);
        }
      }
      const placed: [number, number][] = [];
      for (let i = 0; i < mono; i++) {
        // den freiesten von einigen Plätzen neben den Mizellen nehmen
        let x = 0;
        let y = 0;
        let best = -1;
        for (let k = 0; k < (nm ? 30 : 1); k++) {
          const px = bx + bw * (0.08 + 0.84 * rnd(i + 40 + k * 17));
          const py = iy0 + (iy1 - iy0) * rnd(i + 60 + k * 17);
          const near = Math.min(...mpos.slice(0, nm).map(([u, v]) => Math.hypot(px - bx - bw * u, py - ws - (by + bh - ws) * v)), ...placed.map(([u, v]) => Math.hypot(px - u, py - v) + len));
          if (near <= best) continue;
          best = near;
          x = px;
          y = py;
        }
        placed.push([x, y]);
        amph(x, y, rnd(i + 80) * Math.PI * 2, len, r);
      }
      // Büroklammer
      const floats = sigma >= CLIP_LIMIT;
      const cw = narrow ? 52 : 68;
      if (floats) clip(clipX, ws - 3, cw);
      else clip(bx + bw * 0.62, by + bh - 14, cw);
      // Diagramm
      const plot: Box = narrow ? { x: pad, y: tank.y + tank.h + gap, w: tank.w, h: H * 0.28 } : { x: tank.x + tank.w + gap, y: pad, w: W - 2 * pad - tank.w - gap, h: H * 0.58 };
      drawCard(g, plot, t);
      const gx = plot.x + 42;
      const gy = plot.y + 40;
      const gw = plot.w - 42 - 20;
      const gh = plot.h - 40 - 40;
      const X = (v: number) => gx + (v / 20) * gw;
      const Y = (v: number) => gy + gh - (v / 80) * gh;
      text('σ in mN/m', plot.x + 14, gy - 14, { size: 12.5, weight: 700, color: t.muted });
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.15);
      g.lineWidth = 1;
      for (let v = 0; v <= 80; v += 20) {
        g.beginPath();
        g.moveTo(gx, Y(v));
        g.lineTo(gx + gw, Y(v));
        g.stroke();
      }
      g.restore();
      for (let v = 0; v <= 80; v += 20) text(String(v), gx - 6, Y(v), { size: 12, weight: 500, align: 'right', base: 'middle', color: t.muted });
      for (let v = 0; v <= 20; v += 5) text(String(v), X(v), gy + gh + 15, { size: 12, weight: 500, align: 'center', color: t.muted });
      text('c in mmol/L', gx + gw, gy + gh + 31, { size: 12.5, weight: 700, align: 'right', color: t.muted });
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(X(CMC), gy);
      g.lineTo(X(CMC), gy + gh);
      g.stroke();
      g.strokeStyle = t.series[3]!;
      g.beginPath();
      g.moveTo(gx, Y(CLIP_LIMIT));
      g.lineTo(gx + gw, Y(CLIP_LIMIT));
      g.stroke();
      g.restore();
      text(`CMC ${num(CMC, 1)}`, X(CMC) + 5, gy - 3, { size: 12.5, weight: 700, color: t.series[4] });
      // Unterlage, damit die CMC-Linie die Beschriftung nicht durchstreicht
      const clipLab = tx('Büroklammer sinkt (Modellwert)', 'paper clip sinks (model value)');
      g.save();
      g.font = `600 12px ${t.font}`;
      const clipW = g.measureText(clipLab).width;
      g.fillStyle = withAlpha(t.dark ? '#141b26' : '#ffffff', 0.92);
      g.fillRect(gx + gw - clipW - 3, Y(CLIP_LIMIT) - 17, clipW + 6, 14);
      g.restore();
      text(clipLab, gx + gw, Y(CLIP_LIMIT) - 5, { size: 12, weight: 600, align: 'right', color: t.series[3] });
      g.save();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2.4;
      g.beginPath();
      for (let i = 0; i <= 200; i++) {
        const v = (i / 200) * 20;
        const xx = X(v);
        const yy = Y(surfaceTension(v));
        i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.stroke();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(X(c), Y(sigma), 5.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // Text
      const info: Box = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: H - pad - plot.y - plot.h - gap };
      drawCard(g, info, t, t.series[0]!);
      const sigTxt = `σ = ${num(sigma, 1)} mN/m  (${tx('Wasser', 'water')} ${num(SIGMA_WATER, 1)})`;
      text(sigTxt, info.x + inner, info.y + 28, { size: fitSize(sigTxt, 16, 800, info.w - 2 * inner), weight: 800, color: t.series[0] });
      const mz = micelleConc(c);
      const msg =
        c <= 0
          ? tx('Reines Wasser: Die Wassermoleküle an der Oberfläche ziehen sich stark an – die Büroklammer liegt auf der „Haut“.', 'Pure water: the water molecules at the surface attract each other strongly – the paper clip rests on the "skin".')
          : c < CMC
            ? tx(`Die Tenside sammeln sich an der Oberfläche (${Math.round(coverage(c) * 100)} % besetzt): Köpfe ins Wasser, Schwänze in die Luft. Die Oberflächenspannung sinkt.`, `The surfactants collect at the surface (${Math.round(coverage(c) * 100)} % covered): heads in the water, tails in the air. The surface tension drops.`)
            : tx(`Über der CMC ist die Oberfläche voll. Weitere Tenside bilden Mizellen (etwa ${num(mz * 1000, 0)} µmol Mizellen je Liter, je ~60 Teilchen). σ bleibt gleich.`, `Above the CMC the surface is full. Further surfactant forms micelles (about ${num(mz * 1000, 0)} µmol micelles per litre, ~60 particles each). σ stays the same.`);
      para(msg, info.x + inner, info.y + 51, info.w - 2 * inner, 13);
    }

    /* -------------------------------------------------------------- */
    /* Waschvorgang                                                   */
    /* -------------------------------------------------------------- */

    function drawWash(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const { pad, gap, inner } = frame(W);
      const pr = prog;
      const step = washStep(pr);
      // Schritt-Leiste
      const chipH = narrow ? 28 : 30;
      // Passen die vier Schritte nicht in eine Zeile (Schrift < 11 px), zwei Zeilen zu je zwei Knöpfen
      const oneRowW = (W - 2 * pad - 3 * 6) / 4;
      const fits = WASH_STEPS.every((s) => fitSize(s.title[lang()], narrow ? 12.5 : 14, 700, oneRowW - 10) >= 12);
      const cols = fits ? 4 : 2;
      const chipW = (W - 2 * pad - (cols - 1) * 6) / cols;
      const chipRows = 4 / cols;
      WASH_STEPS.forEach((s, i) => {
        const x = pad + (i % cols) * (chipW + 6);
        const cy = pad + Math.floor(i / cols) * (chipH + 6);
        g.save();
        g.fillStyle = i === step ? t.series[0]! : withAlpha(t.text, 0.08);
        roundRect(g, x, cy, chipW, chipH, chipH / 2);
        g.fill();
        g.restore();
        const lab = s.title[lang()];
        text(lab, x + chipW / 2, cy + chipH / 2 + 0.5, { size: fitSize(lab, narrow ? 12.5 : 14, 700, chipW - 10), weight: 700, align: 'center', base: 'middle', color: i === step ? labelColorOn(t.series[0]!, t) : t.text });
      });
      // Szene
      const sx = pad;
      const sy = pad + chipRows * chipH + (chipRows - 1) * 6 + gap;
      const sw = W - 2 * pad;
      const sh = narrow ? H * 0.56 : H * 0.64;
      g.save();
      roundRect(g, sx, sy, sw, sh, 12);
      g.clip();
      fillWater(sx, sy, sw, sh);
      // Faser
      const fy = sy + sh * 0.8;
      // Gewebe im Schnitt: Kettfäden rund, der Schussfaden schlingt sich hindurch
      const yarn = t.dark ? '#7d8aa8' : '#cfd6e6';
      const depth = sy + sh - fy;
      const cell = narrow ? 26 : 34;
      g.fillStyle = mixColor(yarn, '#000000', 0.35);
      g.fillRect(sx, fy + 5, sw, depth);
      const thread = (y0: number, phase: number): void => {
        const yr = cell * 0.3;
        for (let k = -1; k * cell < sw + cell; k++) {
          const yx = sx + (k + 0.5) * cell;
          const grad = g.createRadialGradient(yx - yr * 0.4, y0 - yr * 0.5, 0, yx, y0, yr * 1.3);
          grad.addColorStop(0, mixColor(yarn, '#ffffff', 0.75));
          grad.addColorStop(1, mixColor(yarn, '#000000', 0.22));
          g.fillStyle = grad;
          g.beginPath();
          g.arc(yx, y0, yr * 1.15, 0, Math.PI * 2);
          g.fill();
        }
        for (const [lw, col] of [
          [cell * 0.36, mixColor(yarn, '#000000', 0.32)],
          [cell * 0.28, mixColor(yarn, '#ffffff', 0.28)],
          [cell * 0.09, mixColor(yarn, '#ffffff', 0.72)],
        ] as const) {
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.beginPath();
          for (let x = -4; x <= sw + 4; x += 4) {
            const yy = y0 + Math.sin((x / cell) * Math.PI + phase) * cell * 0.34;
            x < 0 ? g.moveTo(sx + x, yy) : g.lineTo(sx + x, yy);
          }
          g.stroke();
        }
      };
      for (let k = Math.ceil(depth / (cell * 0.95)); k >= 0; k--) thread(fy + cell * 0.52 + k * cell * 0.95, k % 2 ? Math.PI : 0);
      const r = narrow ? 6 : 7.6;
      const len = r * 4.4;
      // Fetttropfen
      const area = (narrow ? 2600 : 6400) * (sw / (narrow ? 360 : 680));
      const th0 = (contactAngle(pr) * Math.PI) / 180;
      const R = Math.sqrt(area / (th0 - Math.sin(th0) * Math.cos(th0)));
      const lift = ease((pr - 0.7) / 0.3);
      const cx = sx + sw * 0.45 + lift * sw * 0.18;
      const baseY = fy - lift * sh * 0.42;
      const cy = baseY + R * Math.cos(th0);
      g.save();
      if (lift <= 0) {
        g.beginPath();
        g.rect(sx, sy, sw, fy - sy);
        g.clip();
      }
      g.fillStyle = fatFill(cx, lift > 0 ? cy : baseY, lift > 0 ? R : Math.max(R * Math.sin(Math.min(th0, Math.PI / 2)), R * (1 - Math.cos(th0))) * 1.02);
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = mixColor(fatCol(), t.dark ? t.bg : t.axis, 0.25);
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
      const fatY = lift > 0 ? cy : baseY - R * (1 - Math.cos(th0)) * 0.45;
      // Tenside: 12 auf dem Fett, 6 auf der Faser, 2 bleiben frei
      const att = ease((pr - 0.08) / 0.3);
      const late = ease((pr - 0.5) / 0.2);
      const total = 20;
      for (let i = 0; i < total; i++) {
        const fx = sx + sw * (0.06 + 0.88 * rnd(i + 5));
        const fyy = sy + sh * (0.1 + 0.5 * rnd(i + 25));
        const fa = rnd(i + 45) * Math.PI * 2;
        let tx2 = fx;
        let ty2 = fyy;
        let ta = fa;
        let a = 0;
        if (i < 12) {
          const slot = [0, 2, 3, 5, 6, 8, 9, 11, 1, 4, 7, 10][i]!;
          const spread = th0 * 0.92;
          const ph = -spread + (2 * spread * (slot + 0.5)) / 12;
          tx2 = cx + (R + r) * Math.sin(ph);
          ty2 = cy - (R + r) * Math.cos(ph);
          ta = Math.atan2(cy - ty2, cx - tx2);
          a = i < 8 ? att : late;
        } else if (i < 18) {
          const left = i < 15;
          const j = left ? i - 12 : i - 15;
          const edge = cx + (left ? -1 : 1) * R * Math.sin(Math.min(th0, Math.PI / 2)) * (lift > 0 ? 0 : 1);
          tx2 = left ? sx + 14 + (edge - sx - 30) * ((j + 0.5) / 3) : edge + 16 + (sx + sw - edge - 30) * ((j + 0.5) / 3);
          if (lift > 0) tx2 = sx + sw * (0.08 + (i - 12) * 0.15);
          ty2 = fy - r - 1;
          ta = Math.PI / 2;
          a = ease((pr - 0.2) / 0.3);
        }
        const x = fx + (tx2 - fx) * a;
        const y = fyy + (ty2 - fyy) * a;
        const ang = fa + ((((ta - fa + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * a;
        amph(x, y, ang, len, r);
      }
      // Beschriftung zuletzt, mit hellem Rand über den Schwänzen
      g.font = `800 ${narrow ? 13 : 16}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 5;
      g.strokeStyle = mixColor(fatCol(), '#ffffff', 0.25);
      g.fillStyle = labelColorOn(fatCol(), t);
      g.strokeText(tx('Fett', 'Grease'), cx, fatY);
      g.fillText(tx('Fett', 'Grease'), cx, fatY);
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.25);
      g.lineWidth = 1;
      roundRect(g, sx, sy, sw, sh, 12);
      g.stroke();
      g.restore();
      const tag = (q: string, y0: number): void => {
        g.save();
        g.font = `700 13px ${t.font}`;
        const w = g.measureText(q).width + 16;
        g.fillStyle = withAlpha(t.dark ? '#141b26' : '#ffffff', 0.85);
        roundRect(g, sx + 10, y0, w, 22, 11);
        g.fill();
        g.restore();
        text(q, sx + 18, y0 + 11.5, { size: 13, weight: 700, base: 'middle' });
      };
      tag(tx('Faser', 'Fibre'), sy + sh - 30);
      tag(tx('Wasser', 'Water'), sy + 8);
      // Erklärung
      const card: Box = { x: pad, y: sy + sh + gap, w: sw, h: H - pad - sy - sh - gap };
      drawCard(g, card, t, t.series[0]!);
      const ws = WASH_STEPS[step]!;
      text(ws.title[lang()], card.x + inner, card.y + 27, { size: 17, weight: 800, color: t.series[0] });
      para(ws.text[lang()], card.x + inner, card.y + 51, card.w - 2 * inner, 14);
    }

    /* -------------------------------------------------------------- */
    /* Hartes Wasser                                                  */
    /* -------------------------------------------------------------- */

    function tubeScene(x: number, bottom: number, h: number, dh: number, surf: 'seife' | 'synth', acid: boolean, w: number): void {
      const g = surface.g;
      const t = th();
      const res = hardWater(dh, surf, acid);
      const level = 0.5;
      const geo = drawTestTube(g, { x, y: bottom, h, w, theme: t, level, liquid: res.precipitated > 0 ? mixColor(water(), t.dark ? '#8b93a3' : '#dfe3ea', 0.6) : mixColor(water(), '#ffffff', t.dark ? 0.2 : 0.45) });
      const hw = geo.halfWidth;
      // Schaum
      const foamH = h * 0.36 * res.freeShare;
      if (foamH > 1) {
        g.save();
        for (let i = 0; i < 70; i++) {
          const fx = x - hw + 3 + rnd(i + 3) * (2 * hw - 6);
          const fy = geo.surface - rnd(i + 9) * foamH;
          const fr = 2 + rnd(i + 17) * Math.min(6, hw * 0.3);
          if (fy - fr < geo.surface - foamH - 2) continue;
          g.fillStyle = withAlpha('#ffffff', t.dark ? 0.6 : 0.92);
          g.strokeStyle = 'rgba(60,80,120,0.35)';
          g.lineWidth = 0.8;
          g.beginPath();
          g.arc(fx, fy, fr, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        g.restore();
      }
      // Kalkseife-Flocken
      const nf = Math.round((res.precipitated / 0.5) * 26);
      g.save();
      g.fillStyle = t.dark ? '#d5dae3' : '#6f7785';
      for (let i = 0; i < nf; i++) {
        const fx = x - hw + 4 + rnd(i + 101) * (2 * hw - 8);
        const fy = geo.surface + 4 + rnd(i + 131) * (bottom - geo.surface - 10) * (i % 3 ? 0.35 : 1);
        g.beginPath();
        g.ellipse(fx, fy, 2.6, 1.6, rnd(i) * 3, 0, Math.PI * 2);
        g.fill();
      }
      // Fettsäure-Schicht
      if (res.acid > 0) {
        g.fillStyle = substanceColor('lard', t);
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.fillRect(x - hw, geo.surface - 6, 2 * hw, 8);
        g.strokeRect(x - hw, geo.surface - 6, 2 * hw, 8);
      }
      g.restore();
    }

    function drawHard(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const full = W - 2 * pad;
      const dh = p.hd;
      const surf = (p.wt === 'synth' ? 'synth' : 'seife') as 'seife' | 'synth';
      const acid = !!p.zs && surf === 'seife';
      const res = hardWater(dh, surf, !!p.zs);
      const sname = surf === 'seife' ? tx('Seife', 'soap') : 'LAS';
      // Labortisch: links destilliertes, rechts hartes Wasser
      const scene: Box = { x: pad, y: pad, w: narrow ? full : full * 0.48, h: narrow ? H * 0.4 : H - 2 * pad };
      drawCard(g, scene, t);
      const capH = 34;
      const pic: Box = { x: scene.x + 1, y: scene.y + 1, w: scene.w - 2, h: scene.h - capH };
      g.save();
      roundRect(g, scene.x + 1, scene.y + 1, scene.w - 2, scene.h - 2, 12);
      g.clip();
      g.beginPath();
      g.rect(pic.x, pic.y, pic.w, pic.h);
      g.clip();
      drawLabBench(g, { ...pic, top: pic.y + pic.h * 0.72, theme: t, image: image('bench') });
      const bottom = pic.y + pic.h * 0.95;
      const rackW = fitTubeRack(3, pic.w * 0.92, bottom - pic.y - 10);
      const spots = drawTubeRack(g, {
        x: pic.x + (pic.w - rackW) / 2,
        bottom,
        w: rackW,
        theme: t,
        image: image('rack'),
        tube: (i, s) => {
          if (i === 1) return;
          tubeScene(s.x, s.bottom, Math.min(s.h, s.bottom - pic.y - 6), i ? dh : 0, surf, i ? !!p.zs : false, s.w);
        },
      });
      g.restore();
      text(tx('dest. Wasser', 'distilled water'), spots[0]!.x, scene.y + scene.h - 12, { size: 13.5, weight: 700, align: 'center' });
      text(acid ? tx('mit Essig', 'with vinegar') : `${num(dh, 1)} °dH`, spots[2]!.x, scene.y + scene.h - 12, { size: 13.5, weight: 700, align: 'center' });
      // rechte Spalte: Härte und Mengen, darunter die Erklärung
      const c1: Box = narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: 158 } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: 196 };
      const c2: Box = { x: c1.x, y: c1.y + c1.h + gap, w: c1.w, h: H - pad - c1.y - c1.h - gap };
      drawCard(g, c1, t);
      drawCard(g, c2, t, t.series[0]!);
      const x0 = c1.x + inner;
      const cw = c1.w - 2 * inner;
      let y = c1.y + 27;
      const fs = narrow ? 13 : 14;
      const head = `${num(0.5, 1)} mmol ${sname} · ${tx('Härte', 'hardness')} ${num(dh, 1)} °dH = ${num(hardnessMmol(dh), 2)} mmol/L`;
      text(head, x0, y, { size: fitSize(head, fs + 1, 800, cw), weight: 800, color: t.text });
      y += narrow ? 20 : 26;
      // Härteskala
      const sw = cw;
      const sh = 12;
      const sc = (v: number) => x0 + (v / 25) * sw;
      const ranges: [number, number, string][] = [
        [0, 8.41, t.series[2]!],
        [8.41, 14.02, t.series[3]!],
        [14.02, 25, t.series[1]!],
      ];
      for (const [a, b, col] of ranges) {
        g.save();
        g.fillStyle = withAlpha(col, 0.35);
        roundRect(g, sc(a) + 1, y, sc(b) - sc(a) - 2, sh, 5);
        g.fill();
        g.restore();
      }
      text(RANGE_NAME.weich[lang()], (sc(0) + sc(8.41)) / 2, y + sh + 15, { size: 12.5, weight: 700, align: 'center', color: t.series[2] });
      text(RANGE_NAME.mittel[lang()], (sc(8.41) + sc(14.02)) / 2, y + sh + 15, { size: 12.5, weight: 700, align: 'center', color: t.series[3] });
      text(RANGE_NAME.hart[lang()], (sc(14.02) + sc(25)) / 2, y + sh + 15, { size: 12.5, weight: 700, align: 'center', color: t.series[1] });
      g.save();
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(sc(dh), y - 1);
      g.lineTo(sc(dh) - 6, y - 9);
      g.lineTo(sc(dh) + 6, y - 9);
      g.closePath();
      g.fill();
      g.restore();
      y += sh + (narrow ? 36 : 42);
      const rows: [string, string][] = [
        [tx('Ca²⁺ und Mg²⁺ im Glas', 'Ca²⁺ and Mg²⁺ in the tube'), `${num(res.ions, 3)} mmol`],
        [acid ? tx('als Fettsäure ausgefallen', 'precipitated as fatty acid') : tx('als Kalkseife gefällt', 'precipitated as lime soap'), `${num(acid ? res.acid : res.precipitated, 3)} mmol`],
        [tx('waschaktiv', 'active'), `${num(res.free, 3)} mmol (${num(res.freeShare * 100, 0)} %)`],
      ];
      for (const [k, v] of rows) {
        text(k, x0, y, { size: fitSize(k, fs - 1, 500, cw * 0.58), weight: 500, color: t.muted });
        text(v, x0 + cw * 0.6, y, { size: fitSize(v, fs, 800, cw * 0.4), weight: 800, color: t.text });
        y += fs * 1.6;
      }
      y = c2.y + 28;
      const eq =
        surf === 'synth'
          ? tx('LAS bildet mit Ca²⁺ und Mg²⁺ keine schwer löslichen Salze.', 'LAS does not form poorly soluble salts with Ca²⁺ and Mg²⁺.')
          : acid
            ? 'C₁₇H₃₅COO⁻ + H₃O⁺ → C₁₇H₃₅COOH↓ + H₂O'
            : '2 C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓';
      if (surf === 'synth') y = para(eq, x0, y, cw, 13.5, { weight: 700, color: t.series[0] }) + 3;
      else {
        text(eq, x0, y, { size: fitSize(eq, 15, 700, cw), weight: 700, color: t.series[0] });
        y += 24;
      }
      const note =
        surf === 'synth'
          ? tx('Darum wäscht Waschmittel auch in hartem Wasser. Enthärter im Waschmittel (z. B. Zeolithe) schützen vor allem die Heizstäbe der Maschine vor Kalk.', 'That is why detergent also washes in hard water. Softeners in detergent (e.g. zeolites) mainly protect the heating elements of the machine from limescale.')
          : acid
            ? tx('Die Seifen-Anionen werden zu Fettsäure protoniert. Ohne geladenen Kopf ist sie kaum wasserlöslich und schwimmt als Schicht oben: kein Schaum, keine Waschwirkung.', 'The soap anions are protonated to fatty acid. Without a charged head it hardly dissolves in water and floats on top as a layer: no foam, no washing action.')
            : tx(`Erst wenn alle Erdalkali-Ionen gefällt sind, bleibt Seife zum Waschen übrig. Bei 0,5 mmol Seife ist das ab ${num(soapLimitDh(), 0)} °dH nicht mehr der Fall: kein Schaum, graue Flocken.`, `Only when all alkaline earth ions have been precipitated is soap left over for washing. With 0.5 mmol soap this is no longer the case from ${num(soapLimitDh(), 0)} °dH: no foam, grey flakes.`);
      para(note, x0, y, cw, 13);
      void hardnessRange;
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
        figure: task.show
          ? (r) => {
              drawFormula(surfById(task.show!.surf), r.x, r.y + r.h / 2, r.w);
            }
          : null,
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
      ctx.readout('sigma', m === 'oberflaeche' ? `${num(surfaceTension(p.c), 1)} mN/m` : null);
      ctx.readout('frei', m === 'haerte' ? `${num(hardWater(p.hd, p.wt === 'synth' ? 'synth' : 'seife', !!p.zs).freeShare * 100, 0)} %` : null);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = taskFor(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (fresh || changed.has('stp')) prog = p.stp / 100;
        if (changed.has('ab') && p.ab && prog >= 0.999) prog = 0;
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'aufbau' ? 'canvasBuild' : m === 'oberflaeche' ? 'canvasSurface' : m === 'waschen' ? 'canvasWash' : m === 'haerte' ? 'canvasHard' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'waschen' && p.ab && !prefersReducedMotion()) ctx.clock.play();
        else ctx.clock.pause();
      },
      action(id) {
        if (id === 'nextTen') {
          const k = SURFACTANTS.findIndex((x) => x.id === surfById(p.ten).id);
          ctx.set({ ten: SURFACTANTS[(k + 1) % SURFACTANTS.length]!.id });
          return;
        }
        if (id === 'cmc') {
          ctx.set({ c: CMC });
          return;
        }
        if (id === 'restart') {
          prog = 0;
          if (p.stp !== 0 || !p.ab) ctx.set({ stp: 0, ab: true });
          ctx.requestRender();
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'waschen' || !p.ab) {
          ctx.clock.pause();
          return;
        }
        prog = Math.min(1, prog + Math.min(dt, 0.1) * 0.075);
        if (prog >= 1) ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'oberflaeche') return drawSurface(W, H);
        if (m === 'waschen') return drawWash(W, H);
        if (m === 'haerte') return drawHard(W, H);
        drawBuild(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
