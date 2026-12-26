import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { baseSize, exact, num, sym, term, type Lang, type Mode, type Params, type View } from './common';
import { applyOp, checkTask, countIntegers, holds, inHalfPlane, inSolution, order, reverses, scenarioAnswer, SCENARIOS, solve, type Op, type Rel, type ScenarioId } from './model';
import { PARAMS } from './params';
import { PRESETS } from './presets';
import { alltagLayout, answerText, drawAlltag, money, SC_KEY, scY } from './scene-alltag';
import { combinedOf, drawDoppelt, setText } from './scene-doppelt';
import { drawHalb, H_RANGE, halbRegion } from './scene-halb';
import { drawLoesenBelow, drawLoesenPlot, plotRegionLoesen, X_RANGE } from './scene-loesen';
import { drawQuiz } from './scene-quiz';
import { drawSpiegeln } from './scene-spiegeln';
import { drawWaage, type Photos } from './scene-waage';
import { STRINGS } from './strings';
import { makeQuiz, MAX_TASK, type QuizTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Lineare Ungleichungen: beide Seiten als Geraden mit Lösungsmenge und Probe an
 * der Grenze, Zahlenstrahl spiegeln (warum sich das Zeichen umdreht), Waage,
 * „und“/„oder“, Alltag mit sinnvoller Lösungsmenge, Halbebenen und Üben mit
 * 12 Aufgabenarten.
 */
export default defineSimulation({
  id: 'ungleichungen',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  // Waage, Schale und Gewicht aus dem Waagemodell; alle Fotos haben eine gezeichnete Ersatzgrafik
  images: { stand: 'waage.webp', pan: 'schale.webp', weight: 'gewicht.webp', ...IMAGES },
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.56 },
  params: PARAMS,
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      loesen: L('Die Probe rechts zeigt: An der Grenze entscheidet das Zeichen, ob sie dazugehört. Unterhalb oder oberhalb liegen unendlich viele Lösungen.', 'The check shows: at the boundary the sign decides whether it is included. Below or above lie infinitely many solutions.'),
      spiegeln: L('Ändere Rechnung und Zahl: Nur beim Multiplizieren und Dividieren mit einer negativen Zahl wird an der Null gespiegelt.', 'Change step and number: only multiplying and dividing by a negative number mirrors at zero.'),
      waage: L('Die Waage vergleicht beide Seiten für eine Zahl x. Drücke „Alle Zahlen durchprobieren“: Grün markiert, wo die Ungleichung stimmt.', 'The balance compares both sides for one number x. Press “Try all numbers”: green marks where the inequality holds.'),
      doppelt: L('Verschiebe die Grenzen und die Probezahl x. „und“: beide Bedingungen müssen gelten. „oder“: eine reicht.', 'Move the bounds and the test number x. “and”: both conditions must hold. “or”: one is enough.'),
      alltag: L('Ziehe den Punkt oder bewege den Regler. Unten stehen die Werte, die in der Situation überhaupt sinnvoll sind.', 'Drag the point or move the slider. Below are the values that make sense in the situation.'),
      halbebene: L('Alle Punkte auf einer Seite der Geraden erfüllen die Ungleichung. Ziehe den Punkt.', 'All points on one side of the line satisfy the inequality. Drag the point.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.loesen;
  },
  actions: [
    {
      id: 'scan',
      label: L('Alle Zahlen durchprobieren', 'Try all numbers'),
      primary: true,
      visibleIf: (v) => v.mode === 'waage',
    },
    {
      id: 'clear',
      label: L('Markierungen löschen', 'Clear marks'),
      visibleIf: (v) => v.mode === 'waage',
    },
    {
      id: 'check',
      label: L('Prüfen', 'Check'),
      primary: true,
      visibleIf: (v) => v.mode === 'ueben',
    },
    {
      id: 'next',
      label: L('Nächste Aufgabe', 'Next task'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  readouts: [
    { key: 'ineq', label: L('Ungleichung', 'Inequality') },
    { key: 'sol', label: L('Lösungsmenge', 'Solution set'), spoiler: true },
    { key: 'chk', label: L('Probe', 'Check') },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params as unknown as Params;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';

    const view = (): View => ({
      g: surface.g,
      th: ctx.theme,
      p,
      lang,
      fmt: ctx.fmt,
      say,
      tr,
      veiled: ctx.isHidden('sol'),
      image: (k) => ctx.images.get(k) ?? null,
      hit: (id, r, label) => hits.push({ id, r, label }),
      W: surface.width,
      H: surface.height,
      narrow: surface.width < 560,
      fs: baseSize(surface.width, surface.height),
    });

    /* ---------- Koordinatensystem und Griffe ---------- */
    const plot = new Plot(surface, {
      x: X_RANGE,
      y: [-10, 10],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'alltag' ? alltagLayout(w, h).plot : mode() === 'halbebene' ? halbRegion(w, h) : plotRegionLoesen(w, h)),
    });
    const f = (x: number) => p.a * x + p.b;
    const g = (x: number) => p.c * x + p.d;
    plot.addHandle({
      get: () => [p.t, f(p.t)],
      set: (x) => ctx.set({ t: Math.max(-10, Math.min(10, Math.round(x * 2) / 2)) }),
      axis: 'x',
      enabled: () => !ctx.locked && mode() === 'loesen' && !ctx.isHidden('sol'),
      color: () => ctx.theme.series[0]!,
    });
    const sc = () => SCENARIOS[p.sc as ScenarioId] ?? SCENARIOS.handy;
    const scX = () => p[SC_KEY[sc().id]];
    plot.addHandle({
      get: () => [scX(), sc().a * scX() + sc().b],
      set: (x) => {
        const s = sc();
        const step = s.integer ? 1 : 0.5;
        ctx.set({ [SC_KEY[s.id]]: Math.max(0, Math.min(s.xMax, Math.round(x / step) * step)) } as Record<string, number>);
      },
      axis: 'x',
      enabled: () => !ctx.locked && mode() === 'alltag' && !ctx.isHidden('sol'),
      color: () => ctx.theme.series[0]!,
    });
    const clampH = (value: number) => Math.max(-6, Math.min(6, Math.round(value * 2) / 2));
    plot.addHandle({
      get: () => [p.px, p.py],
      set: (x, y) => ctx.set({ px: clampH(x), py: clampH(y) }),
      axis: 'both',
      enabled: () => !ctx.locked && mode() === 'halbebene',
      color: () => ctx.theme.series[3]!,
    });

    function setRange(): void {
      if (mode() === 'alltag') {
        const s = sc();
        plot.setRangePadded([0, s.xMax], scY(s), { left: 48, right: 16, top: 18, bottom: 24 });
        plot.setAxes({ x: { label: s.xLabel[lang], minStep: s.integer ? 1 : 0.5 }, y: { label: s.yLabel[lang] } });
        return;
      }
      if (mode() === 'halbebene') {
        plot.setRangePadded(H_RANGE, H_RANGE, { left: 14, right: 14, top: 14, bottom: 14 });
        plot.setAxes({ x: { label: 'x', minStep: 1 }, y: { label: 'y', minStep: 1 } });
        return;
      }
      const vals = [f(X_RANGE[0]), f(X_RANGE[1]), g(X_RANGE[0]), g(X_RANGE[1])];
      let lo = Math.max(-40, Math.min(-2, ...vals));
      let hi = Math.min(40, Math.max(2, ...vals));
      if (hi - lo < 6) {
        lo -= 3;
        hi += 3;
      }
      plot.setRangePadded(X_RANGE, [lo, hi], { left: 40, right: 14, top: 14, bottom: 22 });
      plot.setAxes({ x: { label: 'x', minStep: 1 }, y: { label: 'y' } });
    }

    /* ---------- Animation ----------
       Waage, Lösen und und/oder: x läuft über den Zahlenstrahl, jede Zahl wird
       geprüft. Spiegeln, Alltag, Halbebene: Fortschritt 0 … 1. Bei reduzierter
       Bewegung steht sofort das Endbild. */
    const stamps = new Set<number>();
    let frac = 1;
    let playing = false;
    const DUR: Record<Mode, number> = { loesen: 5, spiegeln: 3.6, waage: 6.5, doppelt: 5, alltag: 4, halbebene: 5, ueben: 0.4 };
    const scans = () => mode() === 'loesen' || mode() === 'waage' || mode() === 'doppelt';
    const scanX = () => X_RANGE[0] + (X_RANGE[1] - X_RANGE[0]) * frac;
    const curX = () => (playing && scans() ? Math.round(scanX() * 2) / 2 : p.t);

    function startAnim(): void {
      stamps.clear();
      if (prefersReducedMotion()) {
        if (mode() === 'waage') for (let k = X_RANGE[0] * 2; k <= X_RANGE[1] * 2; k++) stamps.add(k);
        frac = 1;
        playing = false;
        return;
      }
      frac = 0;
      playing = true;
      if (scans()) stamps.add(X_RANGE[0] * 2);
      if (!ctx.clock.playing) ctx.clock.play();
    }
    function stopAnim(): void {
      stamps.clear();
      playing = false;
      frac = 1;
      if (mode() === 'waage') stamps.add(Math.round(p.t * 2));
    }
    // Knopf „Abspielen“ in der Leiste startet die Animation der aktuellen Ansicht
    const offClock = ctx.clock.onChange((on) => {
      if (on && !playing && mode() !== 'ueben') {
        startAnim();
        refresh();
      }
    });

    /* ---------- Übung ---------- */
    let task: QuizTask = makeQuiz(1);
    let verdict: boolean | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    function check(): void {
      const res = checkTask(task, p.qa);
      const done = verdict === true;
      verdict = res === null ? 'invalid' : res;
      if (res === null || done) return;
      tries++;
      if (tries === 1) {
        score.total++;
        if (res) {
          score.right++;
          score.streak++;
        } else score.streak = 0;
      }
      ctx.announce(res ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    /* ---------- Ergebniszeilen ---------- */
    function readouts(): [string | null, string | null, string | null, string | null] {
      const v = view();
      const m = mode();
      const r = p.rel as Rel;
      const veil = v.veiled;
      if (m === 'ueben') return [null, null, null, tr('qScore', { k: score.right, n: score.total, s: score.streak })];
      if (m === 'spiegeln') {
        const op = p.so as Op;
        const a2 = applyOp(p.sa, op, p.sk);
        const b2 = applyOp(p.sb, op, p.sk);
        return [
          `${num(v, p.sa)} ${order(p.sa, p.sb)} ${num(v, p.sb)}`,
          a2 === null || b2 === null ? ctx.t('divZero') : `${num(v, a2)} ${order(a2, b2)} ${num(v, b2)}`,
          null,
          ctx.t(reverses(op, p.sk) ? 'flipYes' : 'flipNo'),
        ];
      }
      if (m === 'doppelt') {
        const c = combinedOf(v);
        const low = c.loClosed ? '≥' : '>';
        const high = c.hiClosed ? '≤' : '<';
        const count = countIntegers(c);
        return [
          `x ${low} ${num(v, c.lo)} ${ctx.t(c.op === 'und' ? 'dUnd' : 'dOder')} x ${high} ${num(v, c.hi)}`,
          setText(v, c),
          count < 0 ? ctx.t('dCountInf') : tr('dCount', { n: count }),
          ctx.t(c.op === 'und' ? 'dInfoUnd' : 'dInfoOder'),
        ];
      }
      if (m === 'alltag') {
        const s = sc();
        const x = scX();
        const l = s.a * x + s.b;
        const rr = s.c * x + s.d;
        return [
          `${term(v, s.a, s.b)} ${sym(s.rel)} ${term(v, s.c, s.d)}`,
          scenarioAnswer(s).best >= 0 ? answerText(v, s) : null,
          `${tr('aAt', { x: ctx.fmt.num(x, s.integer ? 0 : 1), u: s.xLabel[lang], l: money(v, s, l), r: money(v, s, rr) })} – ${ctx.t(holds(l, rr, s.rel) ? 'aYes' : 'aNo')}`,
          ctx.t(s.id === 'groesse' ? 'aInfoGrow' : 'aInfo'),
        ];
      }
      if (m === 'halbebene') {
        const ok = inHalfPlane(p.m, p.n, r, p.px, p.py);
        return [
          `y ${sym(r)} ${term(v, p.m, p.n)}`,
          null,
          veil ? null : `${tr('hPoint', { x: num(v, p.px), y: num(v, p.py), l: num(v, p.py), r: sym(r), rr: num(v, p.m * p.px + p.n) })} ${ok ? '✓' : '✗'}`,
          ctx.t(r === 'lt' || r === 'gt' ? 'hBoundStrict' : 'hBoundClosed'),
        ];
      }
      const sol = solve(p.a, p.b, p.c, p.d, r);
      const set = sol.kind === 'all' ? ctx.t('setAll') : sol.kind === 'none' ? ctx.t('setNone') : tr('setBound', { r: sym(sol.rel), v: exact(v, sol.x) });
      const l = f(p.t);
      const rr = g(p.t);
      let info: string | null = null;
      if (m === 'waage') {
        const good = [...stamps].filter((k) => inSolution(sol, k / 2)).length;
        info = veil ? null : `${tr('wScan', { k: stamps.size, g: good })}. ${ctx.t('wInfo')}`;
      }
      return [`${term(v, p.a, p.b)} ${sym(r)} ${term(v, p.c, p.d)}`, set, veil ? null : tr(holds(l, rr, r) ? 'chkYes' : 'chkNo', { l: num(v, l), r: sym(r), rr: num(v, rr) }), info];
    }

    const CANVAS_KEY: Record<Mode, string> = { loesen: 'canvas', spiegeln: 'canvasS', waage: 'canvasW', doppelt: 'canvasD', alltag: 'canvasA', halbebene: 'canvasH', ueben: 'canvasQ' };

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(CANVAS_KEY[mode()] ?? 'canvas'));
      const [ineq, sol, chk, info] = readouts();
      ctx.readout('ineq', ineq);
      ctx.readout('sol', sol);
      ctx.readout('chk', chk);
      ctx.readout('info', info);
      ctx.requestRender();
    }

    function tap(id: string): void {
      const [key, x, y] = id.split(':') as [string, string, string?];
      if (key === 'qa') ctx.set({ qa: x });
      else if (key === 'op') ctx.set({ so: x, sk: Number(y) });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
      onTap: tap,
    });

    const photos: Photos = { dpr: 1, veiled: new Map() };

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (first || changed.has('qn')) {
          task = makeQuiz(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== true) verdict = null;
        if (first || ['mode', 'a', 'b', 'c', 'd', 'rel', 'lo', 'hi', 'lr', 'hr', 'op', 'm', 'n', 'sc'].some((k) => changed.has(k))) stopAnim();
        else if (changed.has('t') && mode() === 'waage') stamps.add(Math.round(p.t * 2));
        // Neue Ansicht oder Beispiel im Zahlenstrahl-Spiegel: einmal abspielen
        if (source !== 'init' && mode() === 'spiegeln') {
          if (changed.has('mode') || changed.has('so') || changed.has('sk') || source === 'replace') startAnim();
          else if (changed.size) stopAnim();
        }
        setRange();
        refresh();
      },
      action(id) {
        if (id === 'scan') startAnim();
        else if (id === 'clear') {
          stamps.clear();
          playing = false;
          frac = 1;
        } else if (id === 'check') check();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!playing) {
          ctx.clock.pause();
          return;
        }
        const before = Math.floor(scanX() * 2);
        frac = Math.min(1, frac + Math.min(dt, 0.05) / DUR[mode()]);
        if (scans()) for (let k = before; k <= Math.floor(scanX() * 2); k++) stamps.add(k);
        if (frac >= 1) {
          playing = false;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        playing = false;
        frac = 1;
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        plot.resize();
        hits = [];
        photos.dpr = surface.dpr;
        const v = view();
        const m = mode();
        const u = playing ? frac : 1;
        if (m === 'ueben') drawQuiz(v, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        else if (m === 'spiegeln') drawSpiegeln(v, u);
        else if (m === 'waage') drawWaage(v, photos, curX(), stamps);
        else if (m === 'doppelt') drawDoppelt(v, curX(), stamps);
        else if (m === 'alltag') drawAlltag(v, plot, playing ? frac * sc().xMax : scX(), playing);
        else if (m === 'halbebene') drawHalb(v, plot, playing, frac);
        else {
          drawLoesenPlot(v, plot, curX(), playing);
          drawLoesenBelow(v, curX(), stamps);
        }
        const keys: KeyTarget[] = hits.map((t) => ({ id: t.id, label: t.label, rect: t.r, activate: () => tap(t.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
