import { defineSimulation, drawImageFit, prefersReducedMotion, roundRect, Surface, withAlpha } from '../../../sim-core';
import { drawChargeBadge, drawSmallCharge, drawSphere, drawSphereShadow, drawTestTube, mixColor, SMALL_ION_RADIUS, type ChemTheme } from '../../../sim-core/chem';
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
    const fatCol = () => (th().dark ? '#d9b43c' : '#e6c24a');
    const water = () => mixColor(th().bg, th().dark ? '#5d86b0' : '#a9c4dc', th().dark ? 0.3 : 0.4);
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
      g.strokeStyle = th().dark ? '#b9c0ca' : '#7d848e';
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
      const narrow = W < 600;
      const pad = narrow ? 14 : 24;
      const s = surfById(p.ten);
      let y = pad + 8;
      // Foto des Alltagsprodukts rechts neben dem Titel (nur wenn es eines gibt)
      const photo = ctx.images.get(s.id) as (CanvasImageSource & { width: number; height: number }) | null;
      const ph = narrow ? 56 : 72;
      const hasPhoto = !!photo && photo.width > 0;
      if (hasPhoto) drawImageFit(g, photo, { x: W - pad - ph, y: pad, w: ph, h: ph });
      const titleW = W - 2 * pad - (hasPhoto ? ph + 10 : 0);
      text(s.name[lang()], pad, y + 10, { size: fitSize(s.name[lang()], narrow ? 17 : 21, 800, titleW), weight: 800, color: t.series[0] });
      y += narrow ? 32 : 38;
      if (narrow) {
        text(KIND_NAME[s.kind][lang()], pad, y, { size: fitSize(KIND_NAME[s.kind][lang()], 12.5, 600, titleW), weight: 600, color: t.muted });
        y += 18;
        text(s.formula, pad, y, { size: 12.5, weight: 600, color: t.muted });
        y += 62;
      } else {
        text(`${KIND_NAME[s.kind][lang()]}  ·  ${s.formula}`, pad, y, { size: fitSize(`${KIND_NAME[s.kind][lang()]}  ·  ${s.formula}`, 14, 600, titleW), weight: 600, color: t.muted });
        y += 80;
      }
      drawFormula(s, pad + 4, y, W - 2 * pad - 8, { labels: true });
      y += narrow ? 58 : 66;
      // Kopf-Schwanz-Modell
      const lab = tx('Kopf-Schwanz-Modell:', 'Head-and-tail model:');
      text(lab, pad, y, { size: narrow ? 12.5 : 14, weight: 700, color: t.text });
      const lw = (() => {
        g.save();
        g.font = `700 ${narrow ? 12.5 : 14}px ${t.font}`;
        const w = g.measureText(lab).width;
        g.restore();
        return w;
      })();
      const mr = narrow ? 8 : 11;
      const mlen = Math.min(narrow ? 120 : 200, W - 2 * pad - lw - 40);
      amph(pad + lw + 24 + mlen, y - 5, Math.PI, mlen, mr, chargeOf(s));
      y += narrow ? 30 : 38;
      // Eigenschaften
      const fs = narrow ? 12.5 : 14;
      const badge = (label: string, ok: boolean, x: number): number => {
        const w = (() => {
          g.save();
          g.font = `700 ${fs - 1}px ${t.font}`;
          const m = g.measureText(label).width;
          g.restore();
          return m + 20;
        })();
        g.save();
        g.fillStyle = withAlpha(ok ? t.series[2]! : t.series[3]!, 0.15);
        roundRect(g, x, y - fs, w, fs * 1.7, fs * 0.8);
        g.fill();
        g.restore();
        text(label, x + 10, y - fs * 0.15, { size: fs - 1, weight: 700, base: 'middle', color: ok ? t.series[2] : t.series[3] });
        return x + w + 8;
      };
      let bx = pad;
      bx = badge(s.hardSensitive ? tx('hartes Wasser: fällt aus', 'hard water: precipitates') : tx('hartes Wasser: unempfindlich', 'hard water: not affected'), !s.hardSensitive, bx);
      if (narrow) {
        y += fs * 2.1;
        bx = pad;
      }
      badge(s.acidSensitive ? tx('Säure: fällt als Fettsäure aus', 'acid: precipitates as fatty acid') : tx('Säure: unempfindlich', 'acid: not affected'), !s.acidSensitive, bx);
      y += fs * 2.4;
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(s.use[lang()], pad, y, Math.min(W - 2 * pad, 680), fs * 1.42);
      // drei typische Anordnungen
      const boxTop = y + 6;
      const boxH = H - pad - boxTop;
      if (boxH < 80) return;
      const n3 = 3;
      const gap = 10;
      const bw = (W - 2 * pad - gap * (n3 - 1)) / n3;
      const r = narrow ? 3.6 : 5;
      const len = r * 5;
      const ch = chargeOf(s);
      const titles = narrow ? [tx('Oberfläche', 'surface'), tx('Mizelle', 'micelle'), tx('um Fett', 'round grease')] : [tx('an der Wasseroberfläche', 'at the water surface'), tx('Mizelle im Wasser', 'micelle in water'), tx('um ein Fetttröpfchen', 'around a grease droplet')];
      for (let k = 0; k < n3; k++) {
        const x = pad + k * (bw + gap);
        g.save();
        g.fillStyle = withAlpha(t.text, 0.04);
        roundRect(g, x, boxTop, bw, boxH, 8);
        g.fill();
        g.restore();
        text(titles[k]!, x + bw / 2, boxTop + 16, { size: fitSize(titles[k]!, narrow ? 10.5 : 12, 700, bw - 8), weight: 700, align: 'center', color: t.muted });
        const cx = x + bw / 2;
        const cy = boxTop + 22 + (boxH - 22) / 2;
        const inner = Math.min(bw * 0.42, (boxH - 30) * 0.42);
        if (k === 0) {
          const ws = cy - inner * 0.1;
          g.save();
          g.fillStyle = water();
          g.fillRect(x + 6, ws, bw - 12, boxTop + boxH - 6 - ws);
          g.restore();
          const m = Math.max(3, Math.floor((bw - 20) / (r * 3.2)));
          for (let i = 0; i < m; i++) amph(x + 12 + ((bw - 24) * (i + 0.5)) / m, ws + r * 0.6, -Math.PI / 2, Math.min(len, inner * 0.9), r, ch);
        } else {
          if (k === 1) {
            g.save();
            g.fillStyle = water();
            roundRect(g, x + 6, boxTop + 26, bw - 12, boxH - 32, 6);
            g.fill();
            g.restore();
          } else {
            g.save();
            g.fillStyle = water();
            roundRect(g, x + 6, boxTop + 26, bw - 12, boxH - 32, 6);
            g.fill();
            g.fillStyle = fatCol();
            g.beginPath();
            g.arc(cx, cy, Math.max(4, inner - len * 0.9), 0, Math.PI * 2);
            g.fill();
            g.restore();
          }
          const Rm = Math.min(bw / 2 - r - 8, Math.max(len * 0.8, inner * 0.85 - r));
          const cnt = Math.max(8, Math.round((2 * Math.PI * Rm) / (r * 3)));
          const tl = k === 1 ? Math.min(len, Rm * 0.95) : Math.min(len, Rm * 0.6);
          for (let q = 0; q < cnt; q++) {
            const a = (q / cnt) * Math.PI * 2;
            amph(cx + Rm * Math.cos(a), cy + Rm * Math.sin(a), a + Math.PI, tl, r, ch);
          }
        }
      }
    }

    /* -------------------------------------------------------------- */
    /* Oberfläche und Mizellen                                        */
    /* -------------------------------------------------------------- */

    function drawSurface(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const c = p.c;
      const sigma = surfaceTension(c);
      // Becken (Querschnitt)
      const bx = pad;
      const bw = narrow ? W - 2 * pad : W * 0.48;
      const by = pad + 26;
      const bh = narrow ? H * 0.4 : H - by - pad - 54;
      const ws = by + bh * 0.2;
      text(tx('Teilchenbild', 'Particle picture'), bx, pad + 12, { size: 13, weight: 700, color: t.muted });
      g.save();
      g.fillStyle = water();
      g.fillRect(bx, ws, bw, by + bh - ws);
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx, by + bh);
      g.lineTo(bx + bw, by + bh);
      g.lineTo(bx + bw, by);
      g.stroke();
      g.strokeStyle = withAlpha(t.series[0]!, 0.6);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(bx, ws);
      g.lineTo(bx + bw, ws);
      g.stroke();
      g.restore();
      text(tx('Luft', 'Air'), bx + 8, by + 14, { size: 11.5, weight: 600, color: t.muted });
      text(tx('Wasser', 'Water'), bx + 8, by + bh - 8, { size: 11.5, weight: 600, color: t.muted });
      const r = narrow ? 4.5 : 5.5;
      const len = r * 5.2;
      // Oberfläche
      const slots = narrow ? 13 : 16;
      const k = Math.round(coverage(c) * slots);
      const order = Array.from({ length: slots }, (_, i) => i).sort((a, b) => rnd(a + 3) - rnd(b + 3));
      const used = new Set(order.slice(0, k));
      const sx0 = bx + bw * 0.06;
      const sdx = (bw * 0.88) / (slots - 1);
      const sigma0 = surfaceTension(c);
      const clipX = bx + bw * 0.78;
      for (let i = 0; i < slots; i++) {
        if (!used.has(i)) continue;
        if (sigma0 >= CLIP_LIMIT && Math.abs(sx0 + i * sdx - clipX) < (narrow ? 26 : 32)) continue;
        amph(sx0 + i * sdx, ws + r * 0.6, -Math.PI / 2 + (rnd(i + 11) - 0.5) * 0.35, len, r);
      }
      // gelöste Einzelteilchen
      const mono = c <= 0 ? 0 : Math.min(6, 1 + Math.round((Math.min(c, CMC) / CMC) * 5));
      const iy0 = ws + len * 1.3;
      const iy1 = by + bh - len;
      for (let i = 0; i < mono; i++) {
        amph(bx + bw * (0.1 + 0.8 * rnd(i + 40)), iy0 + (iy1 - iy0) * rnd(i + 60), rnd(i + 80) * Math.PI * 2, len, r);
      }
      // Mizellen
      const nm = c > CMC ? Math.min(5, 1 + Math.floor(((c - CMC) / (20 - CMC)) * 4.99)) : 0;
      const mpos: [number, number][] = [
        [0.3, 0.62],
        [0.7, 0.5],
        [0.5, 0.82],
        [0.18, 0.9],
        [0.84, 0.86],
      ];
      for (let m = 0; m < nm; m++) {
        const mx = bx + bw * mpos[m]![0];
        const my = ws + (by + bh - ws) * mpos[m]![1];
        const Rm = len + r * 0.6;
        for (let q = 0; q < 10; q++) {
          const a = (q / 10) * Math.PI * 2 + m;
          amph(mx + Rm * Math.cos(a), my + Rm * Math.sin(a), a + Math.PI, len * 0.92, r);
        }
      }
      // Büroklammer
      const floats = sigma >= CLIP_LIMIT;
      const cw = narrow ? 34 : 44;
      if (floats) clip(clipX, ws - 3, cw);
      else clip(bx + bw * 0.62, by + bh - 6, cw);
      // Diagramm
      const gx = narrow ? pad + 34 : W * 0.56 + 36;
      const gy = narrow ? by + bh + 34 : pad + 34;
      const gw = narrow ? W - gx - pad - 6 : W - gx - pad - 6;
      const gh = narrow ? H * 0.22 : H * 0.5;
      const X = (v: number) => gx + (v / 20) * gw;
      const Y = (v: number) => gy + gh - (v / 80) * gh;
      text(tx('σ in mN/m', 'σ in mN/m'), gx - 30, gy - 12, { size: 11.5, weight: 700, color: t.muted });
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
      for (let v = 0; v <= 80; v += 20) text(String(v), gx - 6, Y(v), { size: 10.5, weight: 500, align: 'right', base: 'middle', color: t.muted });
      for (let v = 0; v <= 20; v += 5) text(String(v), X(v), gy + gh + 13, { size: 10.5, weight: 500, align: 'center', color: t.muted });
      text(tx('c in mmol/L', 'c in mmol/L'), gx + gw, gy + gh + 28, { size: 11.5, weight: 700, align: 'right', color: t.muted });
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
      text(`CMC ${num(CMC, 1)}`, X(CMC) + 5, gy + 12, { size: 11, weight: 700, color: t.series[4] });
      // Unterlage, damit die CMC-Linie die Beschriftung nicht durchstreicht
      const clipLab = tx('Büroklammer sinkt (Modellwert)', 'paper clip sinks (model value)');
      g.save();
      g.font = `600 11px ${t.font}`;
      const clipW = g.measureText(clipLab).width;
      g.fillStyle = withAlpha(t.bg, 0.9);
      g.fillRect(gx + gw - clipW - 3, Y(CLIP_LIMIT) - 17, clipW + 6, 14);
      g.restore();
      text(clipLab, gx + gw, Y(CLIP_LIMIT) - 5, { size: 10.5, weight: 600, align: 'right', color: t.series[3] });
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
      const fs = narrow ? 12.5 : 14;
      let ty = narrow ? gy + gh + 50 : gy + gh + 56;
      const tx0 = narrow ? pad : W * 0.56;
      const tw = narrow ? W - 2 * pad : W * 0.44 - pad;
      text(`σ = ${num(sigma, 1)} mN/m  (${tx('Wasser', 'water')} ${num(SIGMA_WATER, 1)})`, tx0, ty, { size: fitSize(`σ = ${num(sigma, 1)} mN/m  (water ${num(SIGMA_WATER, 1)})`, fs + 2, 800, tw), weight: 800, color: t.series[0] });
      ty += fs * 1.7;
      const mz = micelleConc(c);
      const msg =
        c <= 0
          ? tx('Reines Wasser: Die Wassermoleküle an der Oberfläche ziehen sich stark an – die Büroklammer liegt auf der „Haut“.', 'Pure water: the water molecules at the surface attract each other strongly – the paper clip rests on the "skin".')
          : c < CMC
            ? tx(`Die Tenside sammeln sich an der Oberfläche (${Math.round(coverage(c) * 100)} % besetzt): Köpfe ins Wasser, Schwänze in die Luft. Die Oberflächenspannung sinkt.`, `The surfactants collect at the surface (${Math.round(coverage(c) * 100)} % covered): heads in the water, tails in the air. The surface tension drops.`)
            : tx(`Über der CMC ist die Oberfläche voll. Weitere Tenside bilden Mizellen (etwa ${num(mz * 1000, 0)} µmol Mizellen je Liter, je ~60 Teilchen). σ bleibt gleich.`, `Above the CMC the surface is full. Further surfactant forms micelles (about ${num(mz * 1000, 0)} µmol micelles per litre, ~60 particles each). σ stays the same.`);
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(msg, tx0, ty, tw, fs * 1.4);
    }

    /* -------------------------------------------------------------- */
    /* Waschvorgang                                                   */
    /* -------------------------------------------------------------- */

    function drawWash(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const pr = prog;
      const step = washStep(pr);
      // Schritt-Leiste
      const chipH = narrow ? 24 : 28;
      // Passen die vier Schritte nicht in eine Zeile (Schrift < 11 px), zwei Zeilen zu je zwei Knöpfen
      const oneRowW = (W - 2 * pad - 3 * 6) / 4;
      const fits = WASH_STEPS.every((s) => fitSize(s.title[lang()], narrow ? 11 : 13, 700, oneRowW - 10) >= 11);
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
        text(lab, x + chipW / 2, cy + chipH / 2 + 0.5, { size: fitSize(lab, narrow ? 11 : 13, 700, chipW - 10), weight: 700, align: 'center', base: 'middle', color: i === step ? '#ffffff' : t.text });
      });
      // Szene
      const sx = pad;
      const sy = pad + chipRows * chipH + (chipRows - 1) * 6 + 10;
      const sw = W - 2 * pad;
      const sh = narrow ? H * 0.5 : H * 0.6;
      g.save();
      roundRect(g, sx, sy, sw, sh, 10);
      g.clip();
      g.fillStyle = water();
      g.fillRect(sx, sy, sw, sh);
      // Faser
      const fy = sy + sh * 0.8;
      const fiber = mixColor(t.bg, '#b79a73', t.dark ? 0.55 : 0.6);
      g.fillStyle = fiber;
      g.fillRect(sx, fy, sw, sy + sh - fy);
      g.strokeStyle = withAlpha(t.text, 0.18);
      g.lineWidth = 1;
      for (let x = sx - 20; x < sx + sw; x += 18) {
        g.beginPath();
        g.moveTo(x, fy + 4);
        g.quadraticCurveTo(x + 9, fy + (sy + sh - fy) / 2, x + 2, sy + sh);
        g.stroke();
      }
      const r = narrow ? 4.5 : 6;
      const len = r * 5;
      // Fetttropfen
      const area = (narrow ? 1700 : 4200) * (sw / (narrow ? 360 : 680));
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
      g.fillStyle = fatCol();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = mixColor(fatCol(), '#000000', 0.25);
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
      const fatY = lift > 0 ? cy : baseY - R * (1 - Math.cos(th0)) * 0.45;
      text(tx('Fett', 'Grease'), cx, fatY, { size: narrow ? 11 : 13, weight: 800, align: 'center', base: 'middle', color: '#4a3b0a' });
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
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.25);
      g.lineWidth = 1;
      roundRect(g, sx, sy, sw, sh, 10);
      g.stroke();
      g.restore();
      text(tx('Faser', 'Fibre'), sx + 10, sy + sh - 8, { size: 11.5, weight: 700, color: t.text });
      text(tx('Wasser', 'Water'), sx + 10, sy + 16, { size: 11.5, weight: 700, color: t.muted });
      // Erklärung
      const fs = narrow ? 12.5 : 14.5;
      let y = sy + sh + (narrow ? 22 : 28);
      const ws = WASH_STEPS[step]!;
      text(ws.title[lang()], pad, y, { size: narrow ? 15 : 17, weight: 800, color: t.series[0] });
      y += narrow ? 20 : 24;
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(ws.text[lang()], pad, y, Math.min(W - 2 * pad, 700), fs * 1.42);
    }

    /* -------------------------------------------------------------- */
    /* Hartes Wasser                                                  */
    /* -------------------------------------------------------------- */

    function tubeScene(x: number, bottom: number, h: number, dh: number, surf: 'seife' | 'synth', acid: boolean, label: string): void {
      const g = surface.g;
      const t = th();
      const res = hardWater(dh, surf, acid);
      const level = 0.5;
      const geo = drawTestTube(g, { x, y: bottom, h, theme: t, level, liquid: mixColor(water(), '#ffffff', res.precipitated > 0 ? 0.25 : 0.05) });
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
          g.fillStyle = withAlpha('#ffffff', t.dark ? 0.55 : 0.9);
          g.strokeStyle = withAlpha(t.text, 0.25);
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
      g.fillStyle = t.dark ? '#a4a7ab' : '#8d9096';
      for (let i = 0; i < nf; i++) {
        const fx = x - hw + 4 + rnd(i + 101) * (2 * hw - 8);
        const fy = geo.surface + 4 + rnd(i + 131) * (bottom - geo.surface - 10) * (i % 3 ? 0.35 : 1);
        g.beginPath();
        g.ellipse(fx, fy, 2.6, 1.6, rnd(i) * 3, 0, Math.PI * 2);
        g.fill();
      }
      // Fettsäure-Schicht
      if (res.acid > 0) {
        g.fillStyle = t.dark ? '#e9e4d2' : '#f4efdc';
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.fillRect(x - hw, geo.surface - 6, 2 * hw, 8);
        g.strokeRect(x - hw, geo.surface - 6, 2 * hw, 8);
      }
      g.restore();
      text(label, x, bottom + 18, { size: 12, weight: 700, align: 'center', color: t.text });
    }

    function drawHard(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const dh = p.hd;
      const surf = (p.wt === 'synth' ? 'synth' : 'seife') as 'seife' | 'synth';
      const acid = !!p.zs && surf === 'seife';
      const res = hardWater(dh, surf, !!p.zs);
      const tubeH = narrow ? H * 0.38 : H * 0.62;
      const bottom = pad + 30 + tubeH;
      const x1 = narrow ? W * 0.27 : W * 0.13;
      const x2 = narrow ? W * 0.73 : W * 0.33;
      const sname = surf === 'seife' ? tx('Seife', 'soap') : 'LAS';
      text(tx('geschüttelt, je 100 mL', 'shaken, 100 mL each'), (x1 + x2) / 2, pad + 12, { size: 12, weight: 700, align: 'center', color: t.muted });
      tubeScene(x1, bottom, tubeH, 0, surf, false, tx('dest. Wasser', 'distilled water'));
      tubeScene(x2, bottom, tubeH, dh, surf, !!p.zs, acid ? tx('mit Essig', 'with vinegar') : `${num(dh, 1)} °dH`);
      // rechte Spalte
      const x0 = narrow ? pad : W * 0.46;
      const cw = narrow ? W - 2 * pad : W - x0 - pad;
      let y = narrow ? bottom + 44 : pad + 24;
      const fs = narrow ? 12.5 : 14;
      const head = `0,5 mmol ${sname} · ${tx('Härte', 'hardness')} ${num(dh, 1)} °dH = ${num(hardnessMmol(dh), 2)} mmol/L`;
      text(head, x0, y, { size: fitSize(head, fs + 1, 800, cw), weight: 800, color: t.text });
      y += fs * 1.6;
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
        g.fillRect(sc(a), y, sc(b) - sc(a), sh);
        g.restore();
      }
      text(RANGE_NAME.weich[lang()], (sc(0) + sc(8.41)) / 2, y + sh + 13, { size: 11, weight: 700, align: 'center', color: t.series[2] });
      text(RANGE_NAME.mittel[lang()], (sc(8.41) + sc(14.02)) / 2, y + sh + 13, { size: 11, weight: 700, align: 'center', color: t.series[3] });
      text(RANGE_NAME.hart[lang()], (sc(14.02) + sc(25)) / 2, y + sh + 13, { size: 11, weight: 700, align: 'center', color: t.series[1] });
      g.save();
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(sc(dh), y - 1);
      g.lineTo(sc(dh) - 6, y - 9);
      g.lineTo(sc(dh) + 6, y - 9);
      g.closePath();
      g.fill();
      g.restore();
      y += sh + 34;
      const rows: [string, string][] = [
        [tx('Ca²⁺ und Mg²⁺ im Glas', 'Ca²⁺ and Mg²⁺ in the tube'), `${num(res.ions, 3)} mmol`],
        [acid ? tx('als Fettsäure ausgefallen', 'precipitated as fatty acid') : tx('als Kalkseife gefällt', 'precipitated as lime soap'), `${num(acid ? res.acid : res.precipitated, 3)} mmol`],
        [tx('waschaktiv', 'active'), `${num(res.free, 3)} mmol (${num(res.freeShare * 100, 0)} %)`],
      ];
      for (const [k, v] of rows) {
        text(k, x0, y, { size: fitSize(k, fs - 1, 500, cw * 0.58), weight: 500, color: t.muted });
        text(v, x0 + cw * 0.6, y, { size: fitSize(v, fs, 800, cw * 0.4), weight: 800, color: t.text });
        y += fs * 1.5;
      }
      y += 4;
      const eq =
        surf === 'synth'
          ? tx('LAS bildet mit Ca²⁺ und Mg²⁺ keine schwer löslichen Salze.', 'LAS does not form poorly soluble salts with Ca²⁺ and Mg²⁺.')
          : acid
            ? 'C₁₇H₃₅COO⁻ + H₃O⁺ → C₁₇H₃₅COOH↓ + H₂O'
            : '2 C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓';
      text(eq, x0, y, { size: fitSize(eq, fs, 700, cw), weight: 700, color: t.series[0] });
      y += fs * 1.8;
      const note =
        surf === 'synth'
          ? tx('Darum wäscht Waschmittel auch in hartem Wasser. Enthärter im Waschmittel (z. B. Zeolithe) schützen vor allem die Heizstäbe der Maschine vor Kalk.', 'That is why detergent also washes in hard water. Softeners in detergent (e.g. zeolites) mainly protect the heating elements of the machine from limescale.')
          : acid
            ? tx('Die Seifen-Anionen werden zu Fettsäure protoniert. Ohne geladenen Kopf ist sie kaum wasserlöslich und schwimmt als Schicht oben: kein Schaum, keine Waschwirkung.', 'The soap anions are protonated to fatty acid. Without a charged head it hardly dissolves in water and floats on top as a layer: no foam, no washing action.')
            : tx(`Erst wenn alle Erdalkali-Ionen gefällt sind, bleibt Seife zum Waschen übrig. Bei 0,5 mmol Seife ist das ab ${num(soapLimitDh(), 0)} °dH nicht mehr der Fall: kein Schaum, graue Flocken.`, `Only when all alkaline earth ions have been precipitated is soap left over for washing. With 0.5 mmol soap this is no longer the case from ${num(soapLimitDh(), 0)} °dH: no foam, grey flakes.`);
      g.font = `500 ${fs - 0.5}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      wrapText(note, x0, y, cw, (fs - 0.5) * 1.42);
      void hardnessRange;
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const showW = task.show && !narrow ? W * 0.36 : 0;
      const maxW = Math.min(W - 2 * pad - showW, 760);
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
      if (task.show) {
        const ss = surfById(task.show.surf);
        if (narrow) {
          drawFormula(ss, pad, y + 46, W - 2 * pad);
          y += 92;
        } else drawFormula(ss, W - pad - showW, pad + 90, showW);
        g.textAlign = 'left';
        g.textBaseline = 'top';
      }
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
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'),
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
