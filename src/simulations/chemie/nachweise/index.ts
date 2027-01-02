import { defineSimulation, drawCard, ease, roundRect, Surface, TaskSheet, Tween, withAlpha, wrapLines } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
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
  type SampleId,
  type TestId,
} from './model';
import { drawScene, type Box } from './scene';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'labor' | 'raetsel' | 'ueben';

/**
 * Nachweisreaktionen: Glimmspan, Knallgas, Kalkwasser, Kupfersulfat,
 * Silbernitrat, Bariumchlorid und Flammenfärbung an bekannten und
 * unbekannten Proben; Aufgaben.
 */
export default defineSimulation({
  id: 'nachweise',
  layout: { aspect: 1.42, aspectNarrow: 0.58 },
  images: {
    brenner: 'bunsenbrenner.webp',
    splint: 'holzspan.webp',
    bench: 'labortisch.webp',
    rack: 'staender.webp',
    pipette: 'pipette.webp',
    flasche: 'tropfflasche.webp',
    salz: 'kupfersulfat.webp',
    gas: 'gasflasche-klein.webp',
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
  readouts: [
    { key: 'erg', label: L('Ergebnis', 'Result') },
    { key: 'eq', label: L('Reaktionsgleichung', 'Equation'), spoiler: true },
  ],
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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
    // Ablauf nach einem neuen Test: Reagenz zugeben, dann zeigt sich das Ergebnis
    const run = new Tween(2400, ease.linear);
    // Tests, die an dieser Probe schon gemacht wurden (Merkliste in der Ergebniskarte)
    let triedFor = '';
    const tried = new Set<TestId>();

    const sample = (): SampleId => (mode() === 'raetsel' ? unknownSample(p.u) : SAMPLES.includes(p.pr as SampleId) ? (p.pr as SampleId) : 'co2');
    const test = (): TestId => (TESTS.includes(p.t as TestId) ? (p.t as TestId) : 'kalk');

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
      const lines = wrapLines(t, maxW, (v) => g.measureText(v).width);
      g.restore();
      for (const l of lines) {
        text(l, x, y, { size: fs, weight: o.weight ?? 500, color: o.color });
        y += fs * 1.4;
      }
      return y;
    }

    function drawLab(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = pad;
      const inner = narrow ? 14 : 18;
      const s = sample();
      const k = test();
      const r = result(k, s);
      const info = TEST_INFO[k];
      const raetsel = mode() === 'raetsel';
      const secret = raetsel && !p.zg;
      const number = `${tx('Probe', 'Sample')} ${Math.round(p.u)}`;
      const hero: Box = { x: pad, y: pad, w: narrow ? W - 2 * pad : (W - 2 * pad - gap) * 0.58, h: narrow ? H * 0.47 : H - 2 * pad };
      drawScene(g, { box: hero, theme: t, test: k, sample: s, secret: secret ? number : null, result: r, q: run.running ? run.t : 1, image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null, tx });

      const fs = narrow ? 13 : 14;
      const cw = narrow ? hero.w : W - 2 * pad - gap - hero.w;
      const cx = narrow ? pad : hero.x + hero.w + gap;
      const bw = cw - 2 * inner;
      const x = cx + inner;
      const infoCard = (y0: number, h: number): void => {
        drawCard(g, { x: cx, y: y0, w: cw, h }, t);
        let y = y0 + (narrow ? 26 : 33);
        y = para(info.name[lang()], x, y, bw, narrow ? 17 : 21, { weight: 800, color: t.series[0] }) + (narrow ? 0 : 3);
        const sName = secret ? `${number} (${tx('unbekannt', 'unknown')})` : `${SAMPLE_INFO[s].name[lang()]} (${SAMPLE_INFO[s].formula})`;
        for (const [a, b] of [
          [tx('Nachweis von', 'detects'), info.detects[lang()]],
          [tx('Reagenz', 'reagent'), info.reagent[lang()]],
          [tx('Probe', 'sample'), sName],
        ] as const) {
          if (narrow) y = para(`${a}: ${b}`, x, y, bw, fs, { weight: a === tx('Probe', 'sample') ? 700 : 500 });
          else {
            text(a, x, y, { size: 12, weight: 600, color: t.muted });
            y = para(b, x, y + 18, bw, fs, { weight: 700 }) + 6;
          }
        }
      };
      const resultCard = (y0: number, h: number): void => {
        const col = r.positive ? t.series[2]! : t.series[3]!;
        const shown = !run.running || run.t > 0.75;
        drawCard(g, { x: cx, y: y0, w: cw, h }, t, shown ? col : undefined);
        const word = r.positive ? tx('positiv', 'positive') : tx('negativ', 'negative');
        const size = narrow ? 15 : 17;
        if (!shown) {
          text(tx('Beobachte …', 'Watch …'), x, y0 + (narrow ? 27 : 36), { size, weight: 700, color: t.muted });
          return;
        }
        g.save();
        g.font = `800 ${size}px ${t.font}`;
        const pw = g.measureText(word).width + 26;
        roundRect(g, x, y0 + (narrow ? 10 : 15), pw, size * 1.75, size * 0.9);
        g.fillStyle = col;
        g.fill();
        g.restore();
        text(word, x + pw / 2, y0 + (narrow ? 10 : 15) + size * 0.9, { size, weight: 800, align: 'center', base: 'middle', color: t.bg });
        let y = y0 + (narrow ? 10 : 15) + size * 1.75 + fs * 1.55;
        y = para(r.text[lang()], x, y, bw, fs + (narrow ? 0 : 1), { weight: 600 });
        if (r.eq && !secret && !(r.eq.includes('→') && ctx.isHidden('eq'))) y = para(r.eq, x, y + 4, bw, fs + 2, { weight: 800, color: t.series[0] });
        const list = TESTS.filter((k2) => tried.has(k2) && k2 !== k);
        if (raetsel && (p.zg || !list.length))
          y = para(
            p.zg ? tx(`Lösung: ${SAMPLE_INFO[s].name.de}, erkennbar an den positiven Tests.`, `Answer: ${SAMPLE_INFO[s].name.en}, recognisable from the positive tests.`) : tx('Probiere weitere Tests. Welche Kombination passt nur zu einem Stoff?', 'Try more tests. Which combination fits only one substance?'),
            x,
            y + 5,
            bw,
            fs,
            { color: p.zg ? t.series[2] : t.muted, weight: 600 },
          );
        // Merkliste: schon gemachte Tests mit Ergebnis
        if (!list.length) return;
        const ch = narrow ? 21 : 24;
        const bottom = y0 + h - (narrow ? 8 : 12);
        if (y + 14 + ch > bottom) return;
        y += narrow ? 4 : 10;
        text(tx('Schon getestet', 'Already tested'), x, y, { size: 12, weight: 600, color: t.muted });
        y += 8;
        let px = x;
        for (const k2 of list) {
          const pos = result(k2, s).positive;
          const label = `${pos ? '+' : '−'} ${TEST_INFO[k2].name[lang()]}`;
          g.save();
          g.font = `700 12px ${t.font}`;
          const pw2 = Math.min(bw, g.measureText(label).width + 18);
          if (px + pw2 > x + bw && px > x) {
            px = x;
            y += ch + 4;
          }
          if (y + ch > bottom) {
            g.restore();
            break;
          }
          const c2 = pos ? t.series[2]! : t.muted;
          roundRect(g, px, y, pw2, ch, ch / 2);
          g.fillStyle = withAlpha(c2, 0.15);
          g.fill();
          g.restore();
          text(label, px + 9, y + ch / 2 + 0.5, { size: 12, weight: 700, base: 'middle', color: pos ? c2 : t.text });
          px += pw2 + 6;
        }
      };
      if (narrow) {
        const y0 = hero.y + hero.h + gap;
        const rest = H - pad - y0;
        const h1 = rest * 0.56;
        resultCard(y0, h1);
        infoCard(y0 + h1 + gap, rest - h1 - gap);
      } else {
        const h1 = hero.h * 0.5;
        infoCard(pad, h1);
        resultCard(pad + h1 + gap, hero.h - h1 - gap);
      }
      if (run.running) ctx.requestRender();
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
      if (mode() === 'ueben') {
        ctx.readout('erg', null);
        ctx.readout('eq', null);
        return;
      }
      const r = result(test(), sample());
      ctx.readout('erg', r.positive ? tx('positiv', 'positive') : tx('negativ', 'negative'));
      ctx.readout('eq', r.eq?.includes('→') && (mode() === 'labor' || p.zg) ? r.eq : null);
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
        const probe = `${mode()}-${sample()}`;
        if (triedFor !== probe) {
          triedFor = probe;
          tried.clear();
        }
        tried.add(test());
        if (source === 'input' && mode() !== 'ueben' && (changed.has('t') || changed.has('pr') || changed.has('u'))) run.play();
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
        if (mode() !== 'ueben') sheet.leave();
        if (mode() === 'ueben') return drawQuiz(W, H);
        drawLab(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
