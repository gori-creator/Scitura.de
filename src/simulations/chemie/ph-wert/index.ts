import { drawPhElectrodePhoto } from './ph-electrode-photo';
import { defineSimulation, drawCard, drawPhotoRow, Plot, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import {
  drawBeaker,
  drawCable,
  drawChargeBadge,
  drawIon,
  drawPhProbe,
  drawSmallCharge,
  drawSphere,
  drawSphereShadow,
  drawTestTube,
  indicatorFormColor,
  mixColor,
  pKw,
  readAtomColors,
  readIndicatorColors,
  type AtomColors,
  type ChemTheme,
  type IndicatorPalette,
} from '../../../sim-core/chem';
import {
  approxFormula,
  approxPH,
  C_WATER,
  checkTask,
  dilutionPH,
  EVERYDAY,
  isAcid,
  isWeak,
  kw,
  makeTask,
  neutralPH,
  rng,
  solution,
  SUBSTANCE_IDS,
  SUBSTANCES,
  universalMix,
  waterPerIon,
  type PhTask,
  type SubstanceId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'loesung' | 'verduennen' | 'wasser' | 'ueben';

/** Höchstzahl der Verdünnungsschritte 1 : 10. */
const MAX_STEPS = 8;

/**
 * pH-Wert: Lösungen mit Universalindikator, pH-Meter, Skala und Teilchenbild;
 * Verdünnungsreihe; Autoprotolyse des Wassers bei verschiedenen Temperaturen; Aufgaben.
 */
/** Alltagsstoffe als Foto (nach pH sortiert), unter der pH-Skala. */
const PH_PHOTOS: { key: string; de: string; en: string }[] = [
  { key: 'zitrone', de: 'Zitrone', en: 'Lemon' },
  { key: 'cola', de: 'Cola', en: 'Cola' },
  { key: 'kaffee', de: 'Kaffee', en: 'Coffee' },
  { key: 'milch', de: 'Milch', en: 'Milk' },
  { key: 'seife', de: 'Seife', en: 'Soap' },
  { key: 'reiniger', de: 'Reiniger', en: 'Cleaner' },
];

export default defineSimulation({
  id: 'ph-wert',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: {
    meter: 'ph-meter.webp',
    electrode: 'ph-elektrode.webp',
    zitrone: 'zitronensaft.webp',
    cola: 'cola.webp',
    kaffee: 'kaffee.webp',
    milch: 'milch.webp',
    seife: 'fluessigseife.webp',
    reiniger: 'salmiakreiniger.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'loesung', label: L('Lösung messen', 'Measure a solution') },
        { value: 'verduennen', label: L('Verdünnungsreihe', 'Dilution series') },
        { value: 'wasser', label: L('Wasser und Temperatur', 'Water and temperature') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'loesung',
    },
    {
      key: 'sub',
      type: 'choice',
      label: L('Gelöster Stoff', 'Dissolved substance'),
      options: SUBSTANCE_IDS.map((id) => ({ value: id, label: L(`${SUBSTANCES[id].name.de} (${SUBSTANCES[id].formula})`, `${SUBSTANCES[id].name.en} (${SUBSTANCES[id].formula})`) })),
      default: 'hcl',
      visibleIf: (v) => v.mode === 'loesung' || v.mode === 'verduennen',
    },
    { key: 'lc', type: 'number', label: L('Konzentration: lg(c₀ in mol/L)', 'Concentration: lg(c₀ in mol/L)'), min: -7, max: 0, step: 0.5, default: -1, visibleIf: (v) => v.mode === 'loesung' || v.mode === 'verduennen' },
    { key: 'n', type: 'number', label: L('Verdünnungsschritte 1 : 10', 'Dilution steps 1 : 10'), min: 0, max: MAX_STEPS, step: 1, default: 0, visibleIf: (v) => v.mode === 'verduennen' },
    { key: 'tc', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 100, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'wasser' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'loesung'
      ? L('Wähle einen Stoff und ändere die Konzentration. Ein Schritt um 1 auf dem Regler ist ein Faktor 10.', 'Choose a substance and change the concentration. One step of 1 on the slider is a factor of 10.')
      : v.mode === 'verduennen'
        ? L('Jedes Glas enthält die Lösung des vorigen, 1 : 10 mit Wasser verdünnt. Wird eine Säure durch Verdünnen jemals basisch?', 'Each tube contains the solution of the previous one diluted 1 : 10 with water. Does an acid ever become basic by dilution?')
        : v.mode === 'wasser'
          ? L('Auch reines Wasser enthält H₃O⁺- und OH⁻-Ionen. Beobachte den pH-Wert beim Erwärmen.', 'Even pure water contains H₃O⁺ and OH⁻ ions. Watch the pH as it warms up.')
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 'ph', label: L('pH', 'pH') },
    { key: 'h', label: L('c(H₃O⁺)', 'c(H₃O⁺)') },
    { key: 'oh', label: L('c(OH⁻)', 'c(OH⁻)') },
  ],
  presets: [
    { id: 'start', label: L('Salzsäure 0,1 mol/L', 'Hydrochloric acid 0.1 mol/L'), values: { mode: 'loesung', sub: 'hcl', lc: -1 } },
    { id: 'acetic', label: L('Essigsäure 0,1 mol/L', 'Acetic acid 0.1 mol/L'), values: { mode: 'loesung', sub: 'acetic', lc: -1 } },
    { id: 'nh3', label: L('Ammoniaklösung 0,1 mol/L', 'Ammonia solution 0.1 mol/L'), values: { mode: 'loesung', sub: 'nh3', lc: -1 } },
    { id: 'salt', label: L('Salzlösung: Ammoniumchlorid', 'Salt solution: ammonium chloride'), values: { mode: 'loesung', sub: 'nh4cl', lc: -1 } },
    { id: 'naoh', label: L('Natronlauge 0,01 mol/L', 'Sodium hydroxide 0.01 mol/L'), values: { mode: 'loesung', sub: 'naoh', lc: -2 } },
    { id: 'dilute', label: L('Salzsäure verdünnen', 'Diluting hydrochloric acid'), values: { mode: 'verduennen', sub: 'hcl', lc: -1, n: 0 } },
    { id: 'diluteWeak', label: L('Essigsäure verdünnen', 'Diluting acetic acid'), values: { mode: 'verduennen', sub: 'acetic', lc: -1, n: 3 } },
    { id: 'hot', label: L('Heißes Wasser', 'Hot water'), values: { mode: 'wasser', tc: 100 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'pH-Wert',
      canvasSol: 'Becherglas mit Universalindikator und pH-Meter, pH-Skala mit Alltagsstoffen und Teilchenbild der Lösung',
      canvasDil: 'Reihe von Reagenzgläsern mit verdünnter Lösung und Diagramm des pH-Werts über der Zahl der Verdünnungsschritte',
      canvasWater: 'pH-Wert von reinem Wasser über der Temperatur',
      canvasQuiz: 'Übungsaufgabe zum pH-Wert',
    },
    en: {
      canvas: 'pH value',
      canvasSol: 'Beaker with universal indicator and pH meter, pH scale with everyday substances and particle view of the solution',
      canvasDil: 'Row of test tubes with diluted solution and graph of pH against the number of dilution steps',
      canvasWater: 'pH of pure water against temperature',
      canvasQuiz: 'Practice task on the pH value',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const num = (x: number, d = 2) => ctx.fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const sub = () => SUBSTANCES[p.sub as SubstanceId];
    const c0 = () => 10 ** p.lc;
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    let palette: IndicatorPalette = readIndicatorColors(surface.canvas);
    let colors: AtomColors = readAtomColors(surface.canvas);

    /** Zahl als Zehnerpotenz (2,5 · 10⁻³) oder Dezimalzahl. */
    function sci(x: number, digits = 2): string {
      if (!Number.isFinite(x)) return '∞';
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a >= 1e-2 && a < 1e4) {
        const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
        return num(x, Math.min(d, 4));
      }
      let e = Math.floor(Math.log10(a));
      let m = x / 10 ** e;
      if (Math.abs(Number(m.toFixed(digits - 1))) >= 10) {
        m /= 10;
        e += 1;
      }
      const sup = String(e)
        .split('')
        .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
        .join('');
      return Math.abs(m - 1) < 0.005 ? `10${sup}` : `${num(m, digits - 1)} · 10${sup}`;
    }

    /** Farbe des Universalindikators bei pH. */
    function uniColor(pH: number): string {
      const m = universalMix(pH);
      const a = indicatorFormColor(palette, m.a, th(), 0.8);
      const b = indicatorFormColor(palette, m.b, th(), 0.8);
      return mixColor(a, b, m.t);
    }

    /* -------------------------------------------------------------- */
    /* Zustand und Aufteilung                                         */
    /* -------------------------------------------------------------- */

    let task: PhTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      if (m === 'loesung') {
        if (wide) {
          const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
          const lw = w - cw;
          const h1 = Math.round(h * 0.6);
          return { a: { x: 0, y: 0, w: lw, h: h1 }, b: { x: 0, y: h1, w: lw, h: h - h1 }, c: { x: lw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.32);
        const h2 = Math.round(h * 0.2);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'verduennen') {
        if (wide) {
          const cw = Math.max(240, Math.min(280, Math.round(w * 0.36)));
          const lw = w - cw;
          const h1 = Math.round(h * 0.36);
          return { a: { x: 0, y: 0, w: lw, h: h1 }, b: { x: 0, y: h1, w: lw, h: h - h1 }, c: { x: lw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.2);
        const h2 = Math.round(h * 0.36);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'wasser') {
        if (wide) {
          const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
          return { a: { x: 0, y: 0, w: 1, h: 1 }, b: { x: 0, y: 0, w: w - cw, h }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.45);
        return { a: { x: 0, y: 0, w: 1, h: 1 }, b: { x: 0, y: 0, w, h: h1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      const r = { x: 0, y: 0, w: 1, h: 1 };
      return { a: r, b: r, c: r };
    }

    const PAD = { left: 50, right: 14, top: 30, bottom: 30 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [0, MAX_STEPS],
      y: [0, 14],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'verduennen' || mode() === 'wasser' ? layout(w, h).b : hidden),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const raw of t.split('\n')) {
        // Verhältnisse („1 : 10“) und „pH 7“ nicht auseinanderreißen
        const para = raw.replace(/(\d) : (\d)/g, '$1\u00a0:\u00a0$2').replace(/pH (\d)/g, 'pH\u00a0$1');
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

    function card(r: Rect, accent: string) {
      const g = surface.g;
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, th(), accent);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 12;
      const bottom = box.y + box.h - 6;
      return {
        x,
        maxW,
        bottom,
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        room: (px: number) => y + px <= bottom,
        line(t: string, color = th().text, weight = 500, size = 12) {
          if (y + size > bottom) return;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35);
        },
        done() {
          g.restore();
        },
      };
    }

    function legendRight(lines: { text: string; color: string }[], top = 4): void {
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 11px ${th().font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      lines.forEach((l, k) => {
        g.fillStyle = l.color;
        g.fillText(l.text, r.x + r.w - 4, r.y + top + k * 14);
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Lösung: Becherglas, pH-Meter, Skala, Teilchen                  */
    /* -------------------------------------------------------------- */

    function drawScene(r: Rect, pH: number): void {
      const g = surface.g;
      const t = th();
      const bh = Math.min(r.h * 0.72, 190);
      const bx = r.x + r.w * 0.36;
      const by = r.y + r.h - 14;
      drawBeaker(g, { x: bx, y: by, h: bh, theme: t, level: 0.75, liquid: uniColor(pH), marks: false });
      // pH-Elektrode
      const probeTop = Math.max(r.y + 30, by - bh - 24);
      const electrode = ctx.images.get('electrode');
      const probeBox = { x: bx + bh * 0.16, top: probeTop, bottom: by - 14, w: Math.max(10, bh * 0.09), theme: t };
      const probe = electrode ? drawPhElectrodePhoto(g, electrode, probeBox.x, probeBox.top, probeBox.bottom) : drawPhProbe(g, probeBox);
      // Messgerät
      const img = ctx.images.get('meter') as (CanvasImageSource & { width: number; height: number }) | null;
      const mw = Math.min(img ? 170 : 150, r.w * (img ? 0.4 : 0.36));
      const mh = img ? (mw * img.height) / img.width : Math.min(84, r.h * 0.42);
      const mx = Math.min(r.x + r.w - mw - 12, bx + bh * 0.62);
      const my = r.y + r.h * 0.22;
      const fixed = pH.toFixed(2).replace('-', '−');
      const value = ctx.lang === 'de' ? fixed.replace('.', ',') : fixed;
      g.save();
      if (img) {
        // Foto; Zahl im Anzeigefeld (Bildanteile 0,17–0,78 × 0,16–0,57)
        g.drawImage(img, mx, my, mw, mh);
        const sx = mx + mw * 0.17;
        const sw = mw * 0.61;
        const sy = my + mh * 0.16;
        const sh = mh * 0.41;
        g.fillStyle = '#1d2a22';
        g.font = `700 ${Math.round(sh * 0.62)}px ${t.font}`;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(value, sx + sw - 8, sy + sh * 0.54);
        g.font = `600 ${Math.max(9, Math.round(sh * 0.26))}px ${t.font}`;
        g.textAlign = 'left';
        g.fillText('pH', sx + 6, sy + sh * 0.54);
      } else {
        g.fillStyle = withAlpha(t.text, t.dark ? 0.16 : 0.1);
        roundRect(g, mx, my, mw, mh, 10);
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.45);
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = t.dark ? '#0d1a14' : '#dfeee2';
        roundRect(g, mx + 10, my + 10, mw - 20, mh * 0.55, 6);
        g.fill();
        g.fillStyle = t.dark ? '#7cf0a8' : '#123a22';
        g.font = `700 ${Math.round(mh * 0.34)}px ${t.font}`;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(value, mx + mw - 18, my + 10 + mh * 0.275);
        g.font = `600 11px ${t.font}`;
        g.textAlign = 'left';
        g.fillText('pH', mx + 16, my + 10 + mh * 0.275);
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.fillText(tx('pH-Meter', 'pH meter'), mx + mw / 2, my + mh * 0.82);
      }
      g.restore();
      drawCable(g, probe.cable.x, probe.cable.y, mx, my + mh * 0.7, t.text, -30);
      // Beschriftung
      g.save();
      g.fillStyle = t.muted;
      g.font = `600 11px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      const label = tx('Lösung mit Universalindikator', 'solution with universal indicator');
      const fits = mx + g.measureText(label).width <= r.x + r.w - 4;
      g.textAlign = fits ? 'left' : 'right';
      g.fillText(fits ? label : tx('mit Universalindikator', 'with universal indicator'), fits ? mx : r.x + r.w - 4, my + mh + 8);
      g.restore();
    }

    function drawScale(r: Rect, pH: number): void {
      const g = surface.g;
      const t = th();
      const pad = 18;
      const x0 = r.x + pad;
      const x1 = r.x + r.w - pad;
      const y = r.y + 30;
      const bh = 16;
      const X = (v: number) => x0 + ((x1 - x0) * v) / 14;
      g.save();
      for (let k = 0; k < 140; k++) {
        const v = k / 10;
        g.fillStyle = uniColor(v + 0.05);
        g.fillRect(X(v), y, (x1 - x0) / 140 + 0.6, bh);
      }
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.lineWidth = 1;
      g.strokeRect(x0, y, x1 - x0, bh);
      g.fillStyle = t.muted;
      g.font = `600 10px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      for (let v = 0; v <= 14; v += r.w < 420 ? 2 : 1) g.fillText(String(v), X(v), y - 2);
      g.font = `700 10px ${t.font}`;
      g.fillStyle = t.text;
      g.fillText(tx('← sauer', '← acidic'), X(2.5), y - 15);
      g.fillText(tx('neutral', 'neutral'), X(7), y - 15);
      g.fillText(tx('basisch →', 'basic →'), X(11.5), y - 15);
      g.textBaseline = 'top';
      // Alltagsstoffe (Richtwerte)
      const room = r.y + r.h - (y + bh + 14);
      if (room > 26) {
        const show = r.w < 420 ? EVERYDAY.filter((_, i) => i % 2 === 0) : EVERYDAY;
        g.font = `500 ${r.w < 420 ? 9 : 10}px ${t.font}`;
        const rows = Math.max(1, Math.min(3, Math.floor((room - 6) / 13)));
        show.forEach((e, i) => {
          const yy = y + bh + 14 + (i % rows) * 13;
          g.strokeStyle = withAlpha(t.muted, 0.6);
          g.beginPath();
          g.moveTo(X(e.pH), y + bh);
          g.lineTo(X(e.pH), yy);
          g.stroke();
          g.fillStyle = t.muted;
          g.textAlign = e.pH < 1.5 ? 'left' : e.pH > 12.5 ? 'right' : 'center';
          g.fillText(e.name[ctx.lang], X(e.pH), yy);
        });
      }
      // Fotoreihe der Alltagsstoffe unter den Beschriftungen (nur wenn Platz bleibt; sortiert nach pH)
      {
        const rowsN = Math.max(1, Math.min(3, Math.floor((room - 6) / 13)));
        const labelsBottom = y + bh + 14 + rowsN * 13 + 8;
        const avail = r.y + r.h - labelsBottom - 6;
        const nShow = r.w < 420 ? 3 : 6;
        if (room > 26 && avail >= 56 && r.w >= 300) {
          const list = PH_PHOTOS.filter((_, i) => nShow === 6 || i % 2 === 0).map((q) => ({ img: ctx.images.get(q.key), caption: ctx.lang === 'de' ? q.de : q.en }));
          const ph = Math.min(avail, 86);
          drawPhotoRow(g, list, { x: x0, y: labelsBottom, w: x1 - x0, h: ph }, { theme: t, gap: 6, maxTile: ph * 1.4 });
        }
      }
      // Zeiger
      const xp = X(Math.max(0, Math.min(14, pH)));
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(xp, y + bh + 1);
      g.lineTo(xp - 7, y + bh + 11);
      g.lineTo(xp + 7, y + bh + 11);
      g.closePath();
      g.fill();
      g.strokeStyle = t.text;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(xp, y - 3);
      g.lineTo(xp, y + bh + 2);
      g.stroke();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Teilchen mit Formel: Kugel (Kern-Bausteine) + Beschriftung       */
    /* -------------------------------------------------------------- */

    /** Ion aus der Beschriftung erkennen: Schlüssel für `drawIon` und Ladung (null: kein bekanntes Ion). */
    function parseIon(label: string): { ion: string | null; charge: number; base: string } {
      const m = /^(.*?)([²³]?)([⁺⁻])$/.exec(label);
      if (!m) return { ion: null, charge: 0, base: label };
      const base = m[1]!;
      const charge = (m[2] === '²' ? 2 : m[2] === '³' ? 3 : 1) * (m[3] === '⁺' ? 1 : -1);
      const known: Record<string, string> = { 'Cl': 'Cl', 'Na': 'Na', 'H₃O': 'H3O', 'OH': 'OH', 'NH₄': 'NH4' };
      return { ion: known[base] ?? null, charge, base };
    }

    /** Breite eines Teilchens (Kugel + Abstand + Text) bei Kugelradius `br` und Schriftgröße `size`. */
    function chipWidth(label: string, br: number, size: number): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(label).width;
      g.restore();
      return 2 * br + 7 + w;
    }

    /** Teilchen mittig in (cx, cy): Kugel links, Formel rechts; `color` für Teilchen ohne eigenes Kern-Bild. */
    function drawChip(label: string, cx: number, cy: number, br: number, size: number, color: string): void {
      const g = surface.g;
      const t = th();
      const w = chipWidth(label, br, size);
      const x0 = cx - w / 2;
      const bx = x0 + br;
      const p = parseIon(label);
      if (p.ion) {
        const poly = p.ion === 'H3O' || p.ion === 'OH' || p.ion === 'NH4';
        drawIon(g, { ion: p.ion, charge: p.charge, x: bx, y: cy, radius: poly ? Math.max(8, br * 1.1) : br * (p.ion === 'Cl' ? 1 : 0.9), colors, theme: t, label: false });
      } else {
        drawSphereShadow(g, bx, cy, br, t.dark);
        drawSphere(g, bx, cy, br, color, { dark: t.dark });
        if (p.charge !== 0) {
          if (br < 11) drawSmallCharge(g, bx, cy, br, p.charge, t);
          else drawChargeBadge(g, bx + br * 0.72, cy - br * 0.72, p.charge, Math.max(7, Math.min(br * 0.42, 14)), t);
        }
      }
      g.save();
      g.font = `700 ${size}px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 2.4;
      g.strokeStyle = withAlpha(t.bg, 0.55);
      g.strokeText(label, x0 + 2 * br + 7, cy + 0.5);
      g.fillStyle = t.text;
      g.fillText(label, x0 + 2 * br + 7, cy + 0.5);
      g.restore();
    }

    /** Teilchenbild: 24 Teilchen des gelösten Stoffs, protolysierter Anteil nach α. */
    function drawParticles(box: Rect, alpha: number): void {
      const g = surface.g;
      const t = th();
      const s = sub();
      g.save();
      g.fillStyle = withAlpha(uniColor(solution(s.id, c0()).pH), 0.35);
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fill();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1.2;
      g.stroke();
      const N = 12;
      const ion = Math.round(alpha * N);
      const items: number[] = [];
      for (let k = 0; k < N - ion; k++) items.push(0);
      for (let k = 0; k < ion; k++) items.push(1, 2);
      const size = 9.5;
      const br = 9;
      const maxChip = Math.max(...[...new Set(items)].map((k) => chipWidth(s.particles[k]!, br, size))) + 3;
      const cols = Math.max(1, Math.min(items.length, Math.floor(box.w / maxChip)));
      const rows = Math.ceil(items.length / cols);
      const cw = box.w / cols;
      const ch = box.h / Math.max(rows, 1);
      const r = rng(11);
      const order = items.map((_, i) => i).sort(() => r() - 0.5);
      const roleCol = [t.series[isAcid(s) ? 0 : 1]!, t.series[isAcid(s) ? 1 : 0]!, t.series[isAcid(s) ? 3 : 2]!];
      const brr = Math.max(7, Math.min(br, ch / 2 - 1));
      order.forEach((idx, slot) => {
        const kind = items[idx]!;
        const cx = box.x + ((slot % cols) + 0.5) * cw;
        const cy = box.y + (Math.floor(slot / cols) + 0.5) * ch;
        drawChip(s.particles[kind]!, cx, cy, brr, size, roleCol[kind]!);
      });
      g.restore();
    }

    function drawSolutionCard(r: Rect): void {
      const t = th();
      const s = sub();
      const c = c0();
      const st = solution(s.id, c);
      const w = card(r, isAcid(s) ? t.series[3]! : t.series[2]!);
      w.line(`${s.name[ctx.lang]}, c₀ = ${sci(c)} mol/L`, t.text, 700, 12.5);
      w.line(s.equation, t.muted, 600, 11.5);
      w.y += 2;
      w.line(`c(H₃O⁺) = ${sci(st.h3o)} mol/L`, t.series[3]!, 700, 12);
      w.line(`c(OH⁻) = ${sci(st.oh)} mol/L`, t.series[2]!, 700, 12);
      w.line(`pH = −lg c(H₃O⁺) = ${num(st.pH, 2)} · pOH = ${num(st.pOH, 2)}`, t.text, 700, 12);
      w.line(tx(`Schulformel: ${approxFormula(s.id, ctx.lang)} → pH ≈ ${num(st.approx, 2)}`, `School formula: ${approxFormula(s.id, ctx.lang)} → pH ≈ ${num(st.approx, 2)}`), t.series[0]!, 600, 11.5);
      const dev = Math.abs(st.approx - st.pH);
      if (dev > 0.05)
        w.line(
          tx(`Abweichung ${num(dev, 2)}: Bei so kleiner Konzentration zählen die Ionen aus dem Wasser mit${isWeak(s) && st.alpha > 0.1 ? ' (und der Stoff reagiert nicht mehr nur zu einem kleinen Teil)' : ''}.`, `Deviation ${num(dev, 2)}: at such a low concentration the ions from water count too${isWeak(s) && st.alpha > 0.1 ? ' (and the substance no longer reacts only to a small extent)' : ''}.`),
          t.series[4]!,
          500,
          11,
        );
      w.y += 2;
      w.line(
        isWeak(s)
          ? tx(`Protolysegrad α = ${num(st.alpha * 100, st.alpha < 0.01 ? 2 : 1)} %: Nur ein Teil reagiert mit Wasser.`, `Degree of protolysis α = ${num(st.alpha * 100, st.alpha < 0.01 ? 2 : 1)} %: only part reacts with water.`)
          : tx('Reagiert vollständig (α = 100 %).', 'Reacts completely (α = 100 %).'),
        t.muted,
        600,
        11,
      );
      const space = w.bottom - w.y - 18;
      if (space > 60) {
        const bh = Math.min(space, 120);
        drawParticles({ x: w.x, y: w.y + 2, w: w.maxW, h: bh }, st.alpha);
        w.y += bh + 6;
        w.line(tx('Teilchenbild (12 Teilchen des gelösten Stoffs, ohne Wasser)', 'Particle view (12 particles of the dissolved substance, water not shown)'), t.muted, 500, 10);
        if (isWeak(sub()) && Math.round(st.alpha * 12) === 0)
          w.line(
            tx(`Von 12 Teilchen hat im Mittel nur ${num(st.alpha * 12, 2)} reagiert – zu wenig für ein ganzes Teilchen im Bild.`, `On average only ${num(st.alpha * 12, 2)} of 12 particles have reacted – too few to show a whole particle.`),
            t.series[4]!,
            600,
            10,
          );
      }
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Verdünnungsreihe                                               */
    /* -------------------------------------------------------------- */

    function drawTubes(r: Rect): void {
      const g = surface.g;
      const t = th();
      const n = MAX_STEPS + 1;
      const step = r.w / n;
      const h = Math.min(r.h - 38, step * 3.2);
      for (let k = 0; k < n; k++) {
        const x = r.x + step * (k + 0.5);
        const pH = dilutionPH(sub().id, c0(), k);
        const on = k === p.n;
        drawTestTube(g, { x, y: r.y + r.h - 18, h: on ? h : h * 0.9, theme: t, level: 0.65, liquid: k <= p.n ? uniColor(pH) : undefined });
        g.save();
        g.fillStyle = on ? t.text : t.muted;
        g.font = `${on ? 700 : 500} 10px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(k <= p.n ? num(pH, 1) : '·', x, r.y + r.h - 14);
        g.restore();
      }
    }

    function setupDilPlot(): void {
      plot.setAxes({ x: { label: tx('Schritte', 'steps'), minStep: 1 }, y: { label: 'pH', minStep: 2, format: (v) => num(v, 0) } });
      plot.setRangePadded([0, MAX_STEPS + 0.4], [0, 14], PAD);
    }

    function drawDilPlot(): void {
      const t = th();
      const s = sub();
      const exact: [number, number][] = [];
      const approx: [number, number][] = [];
      for (let k = 0; k <= MAX_STEPS; k += 0.05) {
        exact.push([k, dilutionPH(s.id, c0(), k)]);
        const a = approxPH(s.id, c0() / 10 ** k, pKw(25));
        if (a >= -0.5 && a <= 14.5) approx.push([k, a]);
      }
      plot.begin();
      plot.grid();
      plot.hline(7, { color: withAlpha(t.muted, 0.7), width: 1.2, dash: [5, 4] });
      plot.polyline(approx, { color: t.series[0], width: 2, dash: [7, 5] });
      plot.polyline(exact, { color: t.series[isAcid(s) ? 3 : 2], width: 3 });
      for (let k = 0; k <= p.n; k++) plot.point(k, dilutionPH(s.id, c0(), k), { color: t.series[isAcid(s) ? 3 : 2], radius: k === p.n ? 6 : 3.5 });
      plot.axes();
      plot.end();
      legendRight([
        { text: tx('genau (mit Wasser-Ionen)', 'exact (with water ions)'), color: t.series[isAcid(s) ? 3 : 2]! },
        { text: tx(`gestrichelt: ${approxFormula(s.id, ctx.lang)}`, `dashed: ${approxFormula(s.id, ctx.lang)}`), color: t.series[0]! },
      ]);
    }

    function drawDilCard(r: Rect): void {
      const t = th();
      const s = sub();
      const c = c0() / 10 ** p.n;
      const st = solution(s.id, c);
      const w = card(r, t.series[0]!);
      w.line(tx(`${s.name.de}: ${p.n}-mal 1 : 10 verdünnt`, `${s.name.en}: diluted 1 : 10 ${p.n} times`), t.text, 700, 12.5);
      w.line(`c₀ = ${sci(c0())} mol/L → c = ${sci(c)} mol/L`, t.muted, 600, 11.5);
      w.line(`pH = ${num(st.pH, 2)}`, t.series[isAcid(s) ? 3 : 2]!, 700, 13);
      if (p.n > 0) {
        const d = st.pH - dilutionPH(s.id, c0(), p.n - 1);
        w.line(tx(`Letzter Schritt: ΔpH = ${num(d, 2)}`, `Last step: ΔpH = ${num(d, 2)}`), t.text, 600, 11.5);
      }
      w.y += 4;
      const kind = s.kind;
      w.line(
        kind === 'strongAcid' || kind === 'strongBase'
          ? tx('Starke Säure oder Base: Jeder Schritt 1 : 10 ändert den pH-Wert um 1 – bis man in die Nähe von 7 kommt.', 'Strong acid or base: each 1 : 10 step changes the pH by 1 – until it gets close to 7.')
          : tx('Schwache Säure oder Base: Ein Schritt 1 : 10 ändert den pH-Wert nur um etwa ½, weil beim Verdünnen ein größerer Anteil reagiert.', 'Weak acid or base: a 1 : 10 step changes the pH by only about ½, because a larger fraction reacts on dilution.'),
        t.text,
        500,
        11.5,
      );
      w.line(
        tx('Nahe pH 7 liefert das Wasser selbst die meisten H₃O⁺- und OH⁻-Ionen. Die Kurve läuft auf 7 zu und überschreitet es nie: Eine Säure wird durch Verdünnen nicht basisch.', 'Near pH 7 the water itself supplies most H₃O⁺ and OH⁻ ions. The curve approaches 7 and never crosses it: an acid does not become basic by dilution.'),
        t.muted,
        500,
        11,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Wasser und Temperatur                                          */
    /* -------------------------------------------------------------- */

    function setupWaterPlot(): void {
      plot.setAxes({ x: { label: 'ϑ in °C', minStep: 20 }, y: { label: tx('pH von reinem Wasser', 'pH of pure water'), minStep: 0.5, format: (v) => num(v, 1) } });
      plot.setRangePadded([0, 100], [5.5, 8], PAD);
    }

    function drawWaterPlot(): void {
      const t = th();
      const pts: [number, number][] = [];
      for (let c = 0; c <= 100; c += 1) pts.push([c, neutralPH(c)]);
      plot.begin();
      plot.grid();
      plot.hline(7, { color: withAlpha(t.muted, 0.7), width: 1.2, dash: [5, 4] });
      plot.polyline(pts, { color: t.series[1], width: 3 });
      plot.vline(p.tc, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      plot.point(p.tc, neutralPH(p.tc), { color: t.series[4], radius: 6 });
      plot.axes();
      plot.end();
      legendRight([{ text: tx('gestrichelt: pH 7', 'dashed: pH 7'), color: t.muted }], 4);
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `600 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.textBaseline = 'bottom';
      g.fillText('ϑ in °C', r.x + r.w - 4, r.y + r.h - 22);
      g.restore();
    }

    function drawWaterCard(r: Rect): void {
      const t = th();
      const w = card(r, t.series[1]!);
      const T = p.tc;
      const pH = neutralPH(T);
      w.line('2 H₂O ⇌ H₃O⁺ + OH⁻', t.text, 700, 13);
      w.line(tx('Autoprotolyse: Wassermoleküle geben untereinander Protonen weiter.', 'Autoprotolysis: water molecules pass protons among themselves.'), t.muted, 500, 11);
      w.y += 2;
      w.line(`ϑ = ${num(T, 0)} °C · K_W = c(H₃O⁺) · c(OH⁻) = ${sci(kw(T))} mol²/L²`, t.series[1]!, 700, 11.5);
      w.line(`c(H₃O⁺) = c(OH⁻) = ${sci(10 ** -pH)} mol/L`, t.text, 600, 11.5);
      w.line(`pH = ${num(pH, 2)} · pK_W = ${num(pKw(T), 2)}`, t.series[4]!, 700, 13);
      w.y += 2;
      w.line(
        tx(
          `Auf ein H₃O⁺-Ion kommen etwa ${sci(waterPerIon(T), 2)} Wassermoleküle (c(H₂O) ≈ ${num(C_WATER, 1)} mol/L).`,
          `There are about ${sci(waterPerIon(T), 2)} water molecules per H₃O⁺ ion (c(H₂O) ≈ ${num(C_WATER, 1)} mol/L).`,
        ),
        t.text,
        500,
        11.5,
      );
      w.line(
        T > 27 || T < 23
          ? tx(
              `Reines Wasser hat hier pH ${num(pH, 2)} und ist trotzdem neutral: c(H₃O⁺) = c(OH⁻). „Neutral“ heißt gleich viele H₃O⁺ und OH⁻, nicht pH 7.`,
              `Pure water here has pH ${num(pH, 2)} and is still neutral: c(H₃O⁺) = c(OH⁻). "Neutral" means equal amounts of H₃O⁺ and OH⁻, not pH 7.`,
            )
          : tx('Bei 25 °C ist K_W ≈ 10⁻¹⁴ mol²/L², reines Wasser hat pH 7.', 'At 25 °C K_W ≈ 10⁻¹⁴ mol²/L², pure water has pH 7.'),
        t.series[4]!,
        600,
        11,
      );
      w.line(
        tx('Die Autoprotolyse ist endotherm: Beim Erwärmen wird K_W größer, der pH-Wert von reinem Wasser sinkt.', 'Autoprotolysis is endothermic: on warming K_W becomes larger and the pH of pure water falls.'),
        t.muted,
        500,
        11,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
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
      y = wrapText(task.text[ctx.lang], pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[ctx.lang]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y = wrapText(ans ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}` : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'), pad, y, maxW, (narrow ? 13 : 15) * 1.35) + 6;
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
          wrapText(task.solution[ctx.lang], pad, y, maxW, (narrow ? 13 : 14) * 1.4);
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
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function currentPH(): number | null {
      const m = mode();
      if (m === 'loesung') return solution(sub().id, c0()).pH;
      if (m === 'verduennen') return dilutionPH(sub().id, c0(), p.n);
      if (m === 'wasser') return neutralPH(p.tc);
      return null;
    }

    function updateReadouts(): void {
      const pH = currentPH();
      if (pH === null) {
        for (const k of ['ph', 'h', 'oh']) ctx.readout(k, null);
        return;
      }
      const pkw = mode() === 'wasser' ? pKw(p.tc) : pKw(25);
      ctx.readout('ph', num(pH, 2));
      ctx.readout('h', `${sci(10 ** -pH)} mol/L`);
      ctx.readout('oh', `${sci(10 ** (pH - pkw))} mol/L`);
    }

    function setupPlot(): void {
      if (mode() === 'verduennen') setupDilPlot();
      else if (mode() === 'wasser') setupWaterPlot();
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
        setupPlot();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'loesung' ? 'canvasSol' : m === 'verduennen' ? 'canvasDil' : m === 'wasser' ? 'canvasWater' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        ctx.requestRender();
      },
      render() {
        palette = readIndicatorColors(surface.canvas);
        colors = readAtomColors(surface.canvas);
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plot.resize();
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'loesung') {
          const pH = solution(sub().id, c0()).pH;
          drawScene(lo.a, pH);
          drawScale(lo.b, pH);
          drawSolutionCard(lo.c);
        } else if (m === 'verduennen') {
          drawTubes(lo.a);
          drawDilPlot();
          drawDilCard(lo.c);
        } else {
          drawWaterPlot();
          drawWaterCard(lo.c);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
