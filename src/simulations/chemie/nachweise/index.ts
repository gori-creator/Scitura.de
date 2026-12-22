import { drawSplintPhoto } from './splint-photo';
import { defineSimulation, roundRect, Surface, withAlpha } from '../../../sim-core';
import { drawTestTube, type ChemTheme } from '../../../sim-core/chem';
import {
  checkTask,
  result,
  SAMPLE_INFO,
  SAMPLES,
  taskFor,
  TEST_INFO,
  TESTS,
  unknownSample,
  UNKNOWN,
  type ProofTask,
  type Result,
  type SampleId,
  type TestId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'labor' | 'raetsel' | 'ueben';

/**
 * Nachweisreaktionen: Glimmspan, Knallgas, Kalkwasser, Kupfersulfat,
 * Silbernitrat, Bariumchlorid und Flammenfärbung an bekannten und
 * unbekannten Proben; Aufgaben.
 */
export default defineSimulation({
  id: 'nachweise',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  images: {
    brenner: 'bunsenbrenner.webp',
    splint: 'holzspan.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'labor', label: L('Labor', 'Lab') },
        { value: 'raetsel', label: L('Unbekannte Probe', 'Unknown sample') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'labor',
    },
    { key: 'pr', type: 'choice', label: L('Probe', 'Sample'), options: SAMPLES.map((s) => ({ value: s, label: SAMPLE_INFO[s].name })), default: 'co2', visibleIf: (v) => v.mode === 'labor' },
    { key: 'u', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: UNKNOWN.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'raetsel' },
    { key: 't', type: 'choice', label: L('Test', 'Test'), options: TESTS.map((t) => ({ value: t, label: TEST_INFO[t].name })), default: 'kalk', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'zg', type: 'boolean', label: L('Lösung zeigen', 'Show answer'), default: false, visibleIf: (v) => v.mode === 'raetsel' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 4, placeholder: L('Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'labor'
      ? L('Wähle eine Probe und einen Test. Welcher Test fällt positiv aus?', 'Choose a sample and a test. Which test is positive?')
      : v.mode === 'raetsel'
        ? L('Finde mit den Tests heraus, welcher Stoff in der Probe ist. Dann schalte „Lösung zeigen“ ein.', 'Use the tests to find out which substance is in the sample. Then switch on “Show answer”.')
        : L('Gib die Nummer der richtigen Antwort ein.', 'Enter the number of the right answer.'),
  readouts: [{ key: 'erg', label: L('Ergebnis', 'Result') }],
  presets: [
    { id: 'co2', label: L('Kalkwasser und CO₂', 'Limewater and CO₂'), values: { mode: 'labor', pr: 'co2', t: 'kalk' } },
    { id: 'o2', label: L('Glimmspan und Sauerstoff', 'Splint and oxygen'), values: { mode: 'labor', pr: 'o2', t: 'glimm' } },
    { id: 'cl', label: L('Chlorid mit Silbernitrat', 'Chloride with silver nitrate'), values: { mode: 'labor', pr: 'nacl', t: 'silber' } },
    { id: 'flamme', label: L('Flammenfarbe Kupfer', 'Flame colour copper'), values: { mode: 'labor', pr: 'cucl2', t: 'flamme' } },
    { id: 'raetsel', label: L('Unbekannte Probe 1', 'Unknown sample 1'), values: { mode: 'raetsel', u: 1, t: 'glimm', zg: false } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Nachweisreaktionen',
      canvasLab: 'Versuchsaufbau des gewählten Nachweises mit Beobachtung und Reaktionsgleichung',
      canvasQuiz: 'Übungsaufgabe zu Nachweisreaktionen',
    },
    en: {
      canvas: 'Chemical tests',
      canvasLab: 'Setup of the chosen test with observation and reaction equation',
      canvasQuiz: 'Practice task on chemical tests',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 465);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;

    let task: ProofTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const sample = (): SampleId => (mode() === 'raetsel' ? unknownSample(p.u) : SAMPLES.includes(p.pr as SampleId) ? (p.pr as SampleId) : 'co2');
    const test = (): TestId => (TESTS.includes(p.t as TestId) ? (p.t as TestId) : 'kalk');

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const pa of t.split('\n')) {
        let line = '';
        for (const word of pa.split(' ')) {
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

    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const yy = wrapText(t, x, y, maxW, fs * 1.38);
      g.restore();
      return yy;
    }



    function flameShape(x: number, y: number, w: number, h: number, color: string): void {
      const g = surface.g;
      g.save();
      g.beginPath();
      g.moveTo(x, y - h);
      g.bezierCurveTo(x + w * 0.6, y - h * 0.45, x + w * 0.55, y, x, y);
      g.bezierCurveTo(x - w * 0.55, y, x - w * 0.6, y - h * 0.45, x, y - h);
      g.fillStyle = color;
      g.fill();
      g.restore();
    }

    /** Versuchsaufbau in der Box (x, y, w, h) */
    function drawSetup(r: Result, x: number, y: number, w: number, h: number): void {
      const g = surface.g;
      const t = th();
      const cx = x + w / 2;
      const base = y + h - 16;
      const widerPrecipitationSetup = w >= 350 && (test() === 'silber' || test() === 'barium');
      const tubeH = widerPrecipitationSetup ? Math.min(h * 0.64, 248) : Math.min(h * 0.62, 200);
      const s = sample();
      const info = SAMPLE_INFO[s];
      const solCol = info.color ? withAlpha(info.color, 0.55) : withAlpha(t.series[0]!, 0.12);
      switch (test()) {
        case 'glimm': {
          const geo = drawTestTube(g, { x: cx, y: base, h: tubeH, theme: t, level: 0 });
          // Span
          const splintImg = ctx.images.get('splint');
          if (splintImg) {
            const hx = cx + 8;
            const hy = geo.top - tubeH * 0.45;
            const ty = base - tubeH * 0.3;
            drawSplintPhoto(g, splintImg, cx, ty, hx - cx, hy - ty, Math.hypot(hx - cx, hy - ty));
          } else {
            g.save();
            g.strokeStyle = '#b5874d';
            g.lineWidth = 5;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(cx + 8, geo.top - tubeH * 0.45);
            g.lineTo(cx, base - tubeH * 0.3);
            g.stroke();
            g.restore();
          }
          const tipY = base - tubeH * 0.3;
          if (r.positive) flameShape(cx, tipY + 4, 22, 48, '#ff9a2e');
          else if (s !== 'co2') {
            g.save();
            g.fillStyle = '#e2462a';
            g.beginPath();
            g.arc(cx, tipY, 4, 0, Math.PI * 2);
            g.fill();
            g.restore();
          }
          break;
        }
        case 'knall': {
          // Reagenzglas waagerecht zur Flamme
          // Öffnung zeigt schräg nach unten zur Flamme
          const th0 = Math.min(tubeH * 0.9, w * 0.5);
          const bx0 = cx - w * 0.38;
          const by0 = base - h * 0.5;
          const ang = Math.PI / 2 + 0.25;
          g.save();
          g.translate(bx0, by0);
          g.rotate(ang);
          drawTestTube(g, { x: 0, y: 0, h: th0, theme: t, level: 0 });
          g.restore();
          const mx = bx0 + Math.sin(ang) * th0;
          const my = by0 - Math.cos(ang) * th0;
          const fx = mx + 18;
          const fy = my + 30;
          g.save();
          g.fillStyle = withAlpha(t.text, 0.75);
          g.fillRect(fx - 7, fy, 14, Math.max(20, base - fy));
          g.restore();
          flameShape(fx, fy, 16, 34, '#ffb347');
          if (r.positive) {
            g.save();
            g.strokeStyle = t.series[3]!;
            g.lineWidth = 2.5;
            for (let k = 0; k < 7; k++) {
              const a = -Math.PI * 0.9 + (k * Math.PI * 0.8) / 6;
              g.beginPath();
              g.moveTo(fx - 26 + Math.cos(a) * 30, fy - 34 + Math.sin(a) * 30);
              g.lineTo(fx - 26 + Math.cos(a) * 46, fy - 34 + Math.sin(a) * 46);
              g.stroke();
            }
            g.restore();
            text(tx('Plopp!', 'Pop!'), fx - 26, fy - 94, { size: 20, weight: 800, color: t.series[3], align: 'center' });
          }
          break;
        }
        case 'kalk': {
          const col = r.positive ? 'rgba(240,240,240,0.95)' : withAlpha(t.series[0]!, 0.1);
          const geo = drawTestTube(g, { x: cx, y: base, h: tubeH, theme: t, level: 0.55, liquid: col });
          // Einleitungsrohr
          g.save();
          g.strokeStyle = t.muted;
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(cx - w * 0.35, geo.top - 30);
          g.lineTo(cx - 4, geo.top - 30);
          g.lineTo(cx - 4, base - 18);
          g.stroke();
          g.fillStyle = withAlpha(t.text, 0.25);
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.arc(cx - 4 + (k % 2) * 6, base - 26 - k * (tubeH * 0.07), 3, 0, Math.PI * 2);
            g.fill();
          }
          g.restore();
          text(info.formula, cx - w * 0.35, geo.top - 40, { size: 12, weight: 700, color: t.muted });
          break;
        }
        case 'wasser': {
          // Uhrglas mit Pulver, darüber Tropfen
          const gy = base - 20;
          g.save();
          g.beginPath();
          g.ellipse(cx, gy, w * 0.28, 16, 0, 0, Math.PI);
          g.strokeStyle = t.text;
          g.lineWidth = 2;
          g.stroke();
          g.beginPath();
          g.ellipse(cx, gy - 2, w * 0.16, 14, 0, Math.PI, 0);
          g.fillStyle = r.positive ? r.color! : '#f3f3f3';
          g.fill();
          g.strokeStyle = withAlpha(t.text, 0.4);
          g.lineWidth = 1;
          g.stroke();
          g.restore();
          if (info.kind !== 'gas') {
            g.save();
            g.fillStyle = withAlpha(t.series[0]!, 0.5);
            for (const k of [0, 1]) {
              g.beginPath();
              g.arc(cx, gy - 50 - k * 24, 5, 0, Math.PI * 2);
              g.fill();
            }
            g.restore();
          }
          break;
        }
        case 'silber':
        case 'barium': {
          const geo = drawTestTube(g, { x: cx, y: base, h: tubeH, theme: t, level: 0.5, liquid: info.kind === 'gas' ? undefined : solCol });
          // Pipette
          g.save();
          g.fillStyle = withAlpha(t.text, 0.15);
          g.strokeStyle = t.text;
          g.lineWidth = 1.5;
          roundRect(g, cx - 5, geo.top - 70, 10, 50, 3);
          g.fill();
          g.stroke();
          g.fillStyle = t.series[3]!;
          roundRect(g, cx - 8, geo.top - 88, 16, 20, 5);
          g.fill();
          g.restore();
          if (r.positive) {
            g.save();
            let seed = 3;
            const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
            g.fillStyle = r.color!;
            g.strokeStyle = withAlpha(t.text, 0.25);
            for (let k = 0; k < 40; k++) {
              const px = cx + (rnd() - 0.5) * geo.halfWidth * 1.6;
              const py = base - 6 - rnd() * (base - geo.surface) * (k < 25 ? 0.35 : 0.9);
              g.beginPath();
              g.arc(px, py, 2.4, 0, Math.PI * 2);
              g.fill();
              g.stroke();
            }
            g.restore();
          }
          break;
        }
        case 'flamme': {
          // Brenner
          const bx = cx;
          const by = base;
          const img = ctx.images.get('brenner') as (CanvasImageSource & { width: number; height: number }) | null;
          if (img) {
            // Foto: Brennerrohr oben in der Bildmitte
            const iw = (70 * img.width) / img.height;
            g.drawImage(img, bx - iw / 2, by - 70, iw, 70);
          } else {
            g.save();
            g.fillStyle = withAlpha(t.text, 0.7);
            g.fillRect(bx - 30, by - 8, 60, 8);
            g.fillRect(bx - 8, by - 70, 16, 62);
            g.restore();
          }
          flameShape(bx, by - 70, 34, 110, withAlpha('#5b8cff', 0.35));
          if (r.positive) flameShape(bx, by - 74, 28, 96, withAlpha(r.color!, 0.85));
          // Magnesiastäbchen
          g.save();
          g.strokeStyle = '#cfcfcf';
          g.lineWidth = 4;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(bx + w * 0.35, by - 160);
          g.lineTo(bx + 6, by - 110);
          g.stroke();
          g.restore();
          break;
        }
      }
      if (r.show === 'none') text(tx('nicht sinnvoll', 'not useful'), cx, y + h * 0.4, { size: 16, weight: 700, color: t.muted, align: 'center' });
    }

    function drawLab(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const s = sample();
      const k = test();
      const r = result(k, s);
      const info = TEST_INFO[k];
      const sw = narrow ? W : W * 0.5;
      const sh = narrow ? H * 0.46 : H - 20;
      drawSetup(r, 10, 10, sw - 20, sh);
      const bx = narrow ? 16 : W * 0.52;
      const bw = narrow ? W - 32 : W * 0.46;
      let y = narrow ? sh + 26 : 34;
      const fs = narrow ? 12 : 13;
      const raetsel = mode() === 'raetsel';
      y = para(info.name[lang()], bx, y, bw, fs + 3, { weight: 700, color: t.series[0] });
      y = para(`${tx('Nachweis von', 'detects')}: ${info.detects[lang()]}`, bx, y, bw, fs, { weight: 600 });
      y = para(`${tx('Reagenz', 'reagent')}: ${info.reagent[lang()]}`, bx, y, bw, fs, { color: t.muted });
      y += 6;
      const sName = raetsel && !p.zg ? `${tx('Probe', 'Sample')} ${Math.round(p.u)} (${tx('unbekannt', 'unknown')})` : `${SAMPLE_INFO[s].name[lang()]} (${SAMPLE_INFO[s].formula})`;
      y = para(`${tx('Probe', 'Sample')}: ${sName}`, bx, y, bw, fs, { weight: 600 });
      y += 4;
      y = para(r.positive ? tx('positiv', 'positive') : tx('negativ', 'negative'), bx, y, bw, fs + 4, { weight: 800, color: r.positive ? t.series[2] : t.series[3] });
      y = para(r.text[lang()], bx, y, bw, fs);
      if (r.eq && (!raetsel || p.zg)) y = para(r.eq, bx, y + 4, bw, fs + 1, { weight: 700 });
      if (raetsel) {
        y += 6;
        para(
          p.zg ? tx(`Lösung: ${SAMPLE_INFO[s].name.de} – ${s === 'luft' ? '' : 'erkennbar an den positiven Tests.'}`, `Answer: ${SAMPLE_INFO[s].name.en} – ${s === 'luft' ? '' : 'recognisable from the positive tests.'}`) : tx('Probiere weitere Tests. Welche Kombination passt nur zu einem Stoff?', 'Try more tests. Which combination fits only one substance?'),
          bx,
          y,
          bw,
          fs,
          { color: p.zg ? t.series[2] : t.muted, weight: 600 },
        );
      }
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
      if (mode() === 'ueben') {
        ctx.readout('erg', null);
        return;
      }
      const r = result(test(), sample());
      ctx.readout('erg', r.positive ? tx('positiv', 'positive') : tx('negativ', 'negative'));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('u') && p.zg) ctx.set({ zg: false });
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
        surface.canvas.setAttribute('aria-label', ctx.t(mode() === 'ueben' ? 'canvasQuiz' : 'canvasLab'));
        updateReadouts();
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
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() === 'ueben') return drawQuiz(W, H);
        drawLab(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
