/**
 * Arbeit und Leistung: Treppe, Kran, Diagramme, Energie im Haushalt, Wasserkraft, Fahrrad,
 * Wirkungsgrad und Übungen. Rechenlogik in physics.ts und tasks.ts, je Ansicht eine scene-Datei.
 */
import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { nf, type Chart, type Lang, type Params, type View } from './common';
import {
  bikeForces,
  bikePower,
  bikeSpeedFor,
  chain,
  chainEta,
  checkTask,
  DEVICES,
  EFFICIENCY,
  efficiencySplit,
  energyKWh,
  floorsFor,
  energyJ,
  FLOOR_H,
  hydroPower,
  liftSpeed,
  liftTime,
  makeTask,
  power,
  PRICE_KWH,
  PS,
  work,
  type ChainEnd,
  type DeviceId,
  type EffId,
  type PowerTask,
} from './model';
import { PARAMS } from './params';
import { PRESETS } from './presets';
import { drawRad } from './scene-bike';
import { drawWirkung } from './scene-eff';
import { drawEnergie, kwh } from './scene-energy';
import { compareText, drawZwei, runners } from './scene-graph';
import { drawWasser } from './scene-hydro';
import { drawHeben } from './scene-lift';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawTreppe } from './scene-stairs';
import { STRINGS } from './strings';
import { IMAGES, type ImageKey } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export default defineSimulation({
  id: 'leistung',
  images: IMAGES,
  animated: true,
  animatedIf: (v) => v.mode !== 'energie' && v.mode !== 'ueben',
  layout: { aspect: 1.2, aspectNarrow: 0.6, aspectPhone: 0.43 },
  params: PARAMS,
  hint: (v) => L(STRINGS.de[`hint_${v.mode}` as keyof typeof STRINGS.de], STRINGS.en[`hint_${v.mode}` as keyof typeof STRINGS.en]),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'W', label: L('Arbeit und Energie', 'Work and energy'), spoiler: true },
    { key: 'P', label: L('Leistung', 'Power'), spoiler: true },
    { key: 'cmp', label: L('Vergleich', 'Comparison'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_treppe'));
    surface.autoZoom(760, 600);
    const p = ctx.params as unknown as Params;
    const lang = ctx.lang as Lang;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
    const veiled = () => ctx.isHidden('P') || ctx.isHidden('W');

    let chartRect: Rect = { x: 0, y: 0, w: 100, h: 100 };
    const plot = new Plot(surface, { x: [0, 20], y: [0, 100], equalAspect: false, pan: false, zoom: false, controls: false, region: () => chartRect });
    const chart: Chart = (r, spec, draw) => {
      if (r.w < 80 || r.h < 60) return;
      chartRect = r;
      plot.resize();
      plot.setRangePadded(spec.x, spec.y, { left: 46, right: 16, top: 22, bottom: 26 });
      plot.setAxes({ x: { label: spec.xLabel, numbers: spec.xNumbers ?? true }, y: { label: spec.yLabel } });
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      draw(plot);
      plot.end();
    };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Bewegung in Treppe, Kran und Diagramm. */
    const run = { t: 0, done: true };
    let ride = 0;
    let phase = 0;
    let task: PowerTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Dauer der Bewegung je Ansicht in s. */
    const duration = () => (p.mode === 'heben' ? liftTime(p.lm, p.lh, p.lp) : p.mode === 'diagramm' ? Math.max(p.ta, p.tb) * 1.15 : p.t);

    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        compact: surface.width < 560,
        image: (k: ImageKey) => ctx.images.get(k) ?? null,
        dpr: surface.dpr,
        t: ride,
        veiled: veiled(),
      };
    }

    /* ---------------- Ergebnisliste ---------------- */
    const num = (x: number, d = 0) => fmt.num(x, d);
    const jt = (W: number) => (W >= 1e6 ? `${num(W / 1e6, 2)}\u00a0MJ` : W >= 1e4 ? `${num(W / 1e3)}\u00a0kJ` : `${num(W)}\u00a0J`);
    const wt = (P: number) => (P >= 1e6 ? `${num(P / 1e6, 1)}\u00a0MW` : P >= 1e3 ? `${num(P / 1e3, P >= 1e4 ? 0 : 1)}\u00a0kW` : `${num(P)}\u00a0W`);

    function updateReadouts(): void {
      for (const k of ['W', 'P', 'cmp', 'info']) ctx.readout(k, null);
      const put = (W: string | null, P: string | null, cmp: string | null, info: string | null) => {
        ctx.readout('W', W);
        ctx.readout('P', P);
        ctx.readout('cmp', cmp);
        ctx.readout('info', info);
      };
      switch (p.mode) {
        case 'heben':
          return put(
            tr('hW', { W: jt(work(p.lm, p.lh)) }),
            tr('hT', { t: num(liftTime(p.lm, p.lh, p.lp), 1) }),
            tr('hV', { v: num(liftSpeed(p.lm, p.lp), 2) }),
            ctx.t('hInfo'),
          );
        case 'diagramm': {
          const [a, b] = runners(view(), p);
          return put(
            `${a.name}: ${jt(a.W)}, ${b.name}: ${jt(b.W)}`,
            `${a.name}: ${wt(a.P)}, ${b.name}: ${wt(b.P)}`,
            compareText(view(), a, b),
            ctx.t(p.gd === 'pt' ? 'msg_area' : 'msg_slope'),
          );
        }
        case 'energie': {
          const d = DEVICES[p.dv as DeviceId];
          const E = energyKWh(d.P, p.dur);
          return put(
            tr('eE', { kWh: kwh({ ...view(), veiled: false }, E), kJ: num(E * 3600) }),
            tr('eCost', { c: fmt.fixed(E * PRICE_KWH, 2) }),
            tr('eFloors', { fh: FLOOR_H, n: num(floorsFor(energyJ(d.P, p.dur), p.m)), m: p.m }),
            ctx.t('eInfo'),
          );
        }
        case 'wasser': {
          const P = hydroPower(p.q, p.wh);
          return put(null, tr('wP', { P: wt(P) }), tr('wHH', { n: num(P / 400) }), ctx.t('wInfo'));
        }
        case 'fahrrad': {
          const v = p.bv / 3.6;
          const f = bikeForces(p.bm, p.bs, v);
          return put(
            tr('fForce', { F: num(f.total), h: num(f.hang), r: num(f.roll), a: num(f.air) }),
            tr('fPowerLong', { P: num(bikePower(p.bm, p.bs, v)) }),
            tr('fCompare', { v: num(bikeSpeedFor(150, p.bm, p.bs) * 3.6) }),
            ctx.t('fInfo'),
          );
        }
        case 'wirkung': {
          if (p.wk === 'kette') {
            const stages = chain(p.ke as ChainEnd, p.pin);
            const out = stages[stages.length - 1]!.output;
            return put(
              tr('chainVal', { e: num(chainEta(stages) * 100, 1) }),
              tr('wUse', { kind: lang === 'de' ? EFFICIENCY[p.ke as EffId].useDe : EFFICIENCY[p.ke as EffId].useEn, u: num(out, 1) }),
              tr('wLoss', { l: num(p.pin - Math.round(out * 10) / 10, 1) }),
              ctx.t('effInfo'),
            );
          }
          const e = EFFICIENCY[p.eff as EffId];
          const sp = efficiencySplit(p.eff as EffId, p.pin);
          return put(
            tr('wEta', { e: num(e.eta * 100) }),
            tr('wUse', { kind: lang === 'de' ? e.useDe : e.useEn, u: num(sp.use, 1) }),
            tr('wLoss', { l: num(sp.loss, 1) }),
            ctx.t('effInfo'),
          );
        }
        case 'ueben':
          return put(null, null, null, tr('quizScore', { k: score.right, n: score.total, s: score.streak }));
        default: {
          const P = power(p.m, p.h, p.t);
          return put(tr('WVal', { W: num(work(p.m, p.h)) }), tr('PVal', { P: num(P), ps: num(P / PS, 2) }), tr('cmpVal', { n: nf({ fmt }, P / 10) }), ctx.t('msg_stairs'));
        }
      }
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${p.mode}`));
      updateReadouts();
      ctx.requestRender();
    }

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) {
        score.total++;
        if (res) {
          score.right++;
          score.streak++;
        } else score.streak = 0;
      }
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });
    function tap(id: string): void {
      const [kind, a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (changed.has('mode')) run.done = true;
        refresh();
      },

      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },

      tick(dt) {
        const step = Math.min(dt, 0.05);
        if (p.mode === 'energie' || p.mode === 'ueben') {
          ctx.clock.pause();
          return;
        }
        if (p.mode === 'fahrrad' || p.mode === 'wirkung') ride += step * (p.mode === 'fahrrad' ? Math.max(0.3, p.bv / 15) : 1);
        else if (p.mode === 'wasser') phase += step * (0.4 + Math.log10(1 + hydroPower(p.q, p.wh) / 1000) * 0.5);
        else {
          if (run.done) {
            run.done = false;
            run.t = 0;
          }
          // lange Vorgänge (Kran mit schwachem Motor) zeitgerafft auf höchstens 12 s
          const T = duration();
          run.t += p.mode === 'heben' ? step * Math.max(1, T / 12) : step;
          if (prefersReducedMotion()) run.t = T;
          if (run.t >= T) {
            run.done = true;
            ctx.clock.pause();
          }
        }
        ctx.requestRender();
      },

      resetTime() {
        run.t = 0;
        run.done = false;
        phase = 0;
        ride = 0;
        refresh();
      },

      hiddenChange: refresh,

      render() {
        surface.begin();
        hits = [];
        const v = view();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        if (p.mode === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        else if (p.mode === 'heben') drawHeben(v, r, p, run, chart);
        else if (p.mode === 'diagramm') drawZwei(v, r, p, run, chart);
        else if (p.mode === 'energie') drawEnergie(v, r, p, chart);
        else if (p.mode === 'wasser') drawWasser(v, r, p, phase, chart);
        else if (p.mode === 'fahrrad') drawRad(v, r, p, ride, chart);
        else if (p.mode === 'wirkung') drawWirkung(v, r, p, ride);
        else drawTreppe(v, r, p, run);
        // Antworten im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
