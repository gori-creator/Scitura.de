import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { at, frequency, goldman, peak, PHASES, phases, single, speed, T_AP, travel } from './model';
import { drawAp } from './scene-ap';
import { drawConduction, NODES } from './scene-leit';
import { drawTaskFigure } from './scene-quiz';
import { drawCode, drawRefractory, drawThreshold, GAP_MAX, I_MAX } from './scene-reiz';
import { drawRest } from './scene-ruhe';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type NerveTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ruhe' | 'ap' | 'schwelle' | 'refrak' | 'code' | 'leit' | 'ueben';
/** Ansichten, in denen sich etwas bewegt */
const MOVING: readonly string[] = ['ruhe', 'ap', 'leit'];
/** Millisekunden der Kurve je Sekunde im Bild */
const AP_SPEED = 0.7;
/** Dauer eines Wettlaufs für das langsame Axon, in s */
const RACE = 7;

/**
 * Nervenzelle: Ruhepotenzial (Goldman), Aktionspotenzial (Hodgkin und Huxley) mit
 * Kanalzuständen, Schwelle, Refraktärzeit, Reizstärke, Erregungsleitung und Aufgaben.
 */
export default defineSimulation({
  id: 'aktionspotenzial',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { scope: 'oszilloskop.webp', squid: 'kalmar.webp', electrode: 'mikroelektrode.webp' },
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as string),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ruhe', label: L('Ruhepotenzial', 'Resting potential') },
        { value: 'ap', label: L('Aktionspotenzial', 'Action potential') },
        { value: 'schwelle', label: L('Schwelle', 'Threshold') },
        { value: 'refrak', label: L('Refraktärzeit', 'Refractory period') },
        { value: 'code', label: L('Reizstärke', 'Stimulus strength') },
        { value: 'leit', label: L('Erregungsleitung', 'Conduction') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ap',
    },
    { key: 'kA', type: 'number', label: L('K⁺ außen', 'K⁺ outside'), min: 1, max: 60, step: 1, default: 5, unit: 'mmol/L', visibleIf: (v) => v.mode === 'ruhe' },
    { key: 'naA', type: 'number', label: L('Na⁺ außen', 'Na⁺ outside'), min: 10, max: 200, step: 5, default: 145, unit: 'mmol/L', visibleIf: (v) => v.mode === 'ruhe' },
    { key: 'pna', type: 'number', label: L('Durchlässigkeit für Na⁺', 'Permeability to Na⁺'), min: 0, max: 1, step: 0.01, default: 0.04, visibleIf: (v) => v.mode === 'ruhe' },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), min: 0, max: T_AP, step: 0.05, default: 0, unit: 'ms', visibleIf: (v) => v.mode === 'ap' },
    { key: 'reiz', type: 'number', label: L('Reiz in µA/cm²', 'Stimulus in µA/cm²'), min: 0, max: 60, step: 1, default: 30, visibleIf: (v) => v.mode === 'ap' || v.mode === 'schwelle' },
    { key: 'pumpe', type: 'boolean', label: L('Pumpe arbeitet', 'Pump is running'), default: true, visibleIf: (v) => v.mode === 'ap' },
    { key: 'ab', type: 'number', label: L('Abstand der Reize', 'Interval of the stimuli'), min: 1, max: GAP_MAX, step: 0.1, default: 4, unit: 'ms', visibleIf: (v) => v.mode === 'refrak' },
    { key: 'r2', type: 'number', label: L('Reiz 2 in µA/cm²', 'Stimulus 2 in µA/cm²'), min: 0, max: 120, step: 1, default: 25, visibleIf: (v) => v.mode === 'refrak' },
    { key: 'dr', type: 'number', label: L('Dauerreiz in µA/cm²', 'Constant stimulus in µA/cm²'), min: 0, max: I_MAX, step: 1, default: 15, visibleIf: (v) => v.mode === 'code' },
    { key: 'my', type: 'boolean', label: L('Axon mit Myelinscheide', 'Axon with myelin sheath'), default: true, visibleIf: (v) => v.mode === 'leit' },
    { key: 'd', type: 'number', label: L('Dicke des Axons', 'Thickness of the axon'), min: 1, max: 20, step: 1, default: 10, unit: 'µm', visibleIf: (v) => v.mode === 'leit' },
    {
      key: 'niv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'grund', label: L('Grundniveau', 'Basic') },
        { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
      ],
      default: 'grund',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'step', label: L('Nächste Phase', 'Next phase'), primary: true, visibleIf: (v) => v.mode === 'ap' },
    { id: 'rest', label: L('Zurück zur Ruhe', 'Back to rest'), visibleIf: (v) => v.mode === 'ruhe' },
    { id: 'race', label: L('Wettlauf starten', 'Start the race'), primary: true, visibleIf: (v) => v.mode === 'leit' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ruhe'
      ? L('Zieh die drei Regler im Bild.', 'Drag the three sliders in the picture.')
      : v.mode === 'ap'
        ? L('Zieh auf der Kurve oder tippe eine Phase an.', 'Drag along the curve or tap a phase.')
        : v.mode === 'schwelle' || v.mode === 'code'
          ? L('Zieh im zweiten Diagramm nach links und rechts.', 'Drag left and right in the second graph.')
          : v.mode === 'refrak'
            ? L('Zieh den Punkt im Feld: Abstand und Stärke des zweiten Reizes.', 'Drag the point in the field: interval and strength of the second stimulus.')
            : v.mode === 'leit'
              ? L('Starte den Wettlauf und ändere die Dicke des Axons.', 'Start the race and change the thickness of the axon.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'u', label: L('Spannung', 'Voltage'), spoiler: true },
    { key: 'spitze', label: L('Spitze', 'Peak'), spoiler: true },
    { key: 'hz', label: L('Häufigkeit', 'Frequency'), spoiler: true },
    { key: 'v', label: L('Geschwindigkeit', 'Speed'), spoiler: true },
    { key: 'dauer', label: L('Zeit für 1 m', 'Time for 1 m'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'auf', label: L('Na⁺ strömt ein', 'Na⁺ flows in'), values: { mode: 'ap', t: 1.8, reiz: 30 } },
    { id: 'abstieg', label: L('K⁺ strömt aus', 'K⁺ flows out'), values: { mode: 'ap', t: 2.35, reiz: 30 } },
    { id: 'pumpe', label: L('Ohne Pumpe', 'Without the pump'), values: { mode: 'ap', reiz: 30, pumpe: false } },
    { id: 'ruhe', label: L('Ruhepotenzial', 'Resting potential'), values: { mode: 'ruhe' } },
    { id: 'kalium', label: L('Viel K⁺ außen', 'A lot of K⁺ outside'), values: { mode: 'ruhe', kA: 40 } },
    { id: 'natrium', label: L('Membran lässt Na⁺ durch', 'Membrane lets Na⁺ through'), values: { mode: 'ruhe', pna: 1 } },
    { id: 'unter', label: L('Zu schwacher Reiz', 'Stimulus too weak'), values: { mode: 'schwelle', reiz: 14 } },
    { id: 'ueber', label: L('Doppelt so starker Reiz', 'Stimulus twice as strong'), values: { mode: 'schwelle', reiz: 60 } },
    { id: 'absolut', label: L('Zweiter Reiz zu früh', 'Second stimulus too early'), values: { mode: 'refrak', ab: 1.5, r2: 120 } },
    { id: 'relativ', label: L('Nur mit starkem Reiz', 'Only with a strong stimulus'), values: { mode: 'refrak', ab: 3, r2: 80 } },
    { id: 'code', label: L('Starker Dauerreiz', 'Strong constant stimulus'), values: { mode: 'code', dr: 45 } },
    { id: 'ohne', label: L('Axon ohne Myelin', 'Axon without myelin'), values: { mode: 'leit', my: false } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    interface Grab {
      id: string;
      r: Rect;
      move: (x: number, y: number) => void;
      end?: () => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let active: { id: string; moved: boolean } | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    const pointer: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        active = { id: g.id, moved: false };
        g.move(e.px, e.py);
        ctx.requestRender();
        return true;
      },
      pointerMove(e) {
        if (!active) return;
        active.moved = true;
        grabs.find((g) => g.id === active!.id)?.move(e.px, e.py);
        ctx.requestRender();
      },
      pointerUp() {
        const g = active && grabs.find((x) => x.id === active!.id);
        active = null;
        g?.end?.();
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(e ? (hitAt(e.px, e.py) ? 'pointer' : grabAt(e.px, e.py) ? 'grab' : '') : '');
      },
      wheel: () => false,
    };
    surface.addTarget(pointer);

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Augenblick im Aktionspotenzial, in ms */
    let now = 0;
    /** Ort der Erregung auf dem Axon */
    let front = 0.35;
    /** Wettlauf: Zeit in ms, null = steht */
    let race: number | null = null;
    /** Zeit seit dem letzten Nachführen des Reglers */
    let sync = 0;
    // Üben
    let task: NerveTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    function setNow(t: number): void {
      ctx.clock.pause();
      now = Math.max(0, Math.min(T_AP, t));
      ctx.set({ t: Math.round(now * 20) / 20 });
      updateReadouts();
    }
    function gotoPhase(i: number): void {
      const s = phases(single(p.reiz));
      if (!s) return;
      const next = PHASES[i + 1];
      const from = s[PHASES[i]!];
      setNow((from + (next ? s[next] : Math.min(T_AP, from + 2.4))) / 2);
      ctx.announce(ctx.t(`ph_${PHASES[i]!}`));
    }

    function tap(id: string): void {
      const [what, a] = id.split('_');
      if (what === 'ph') gotoPhase(Number(a));
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const mv = (x: number) => `${fmt.num(x, 0)} mV`;
      ctx.readout('u', m === 'ruhe' ? mv(goldman(p)) : m === 'ap' ? mv(at(single(p.reiz), now).V) : null);
      ctx.readout('spitze', m === 'schwelle' ? mv(peak(single(p.reiz))) : null);
      const hz = m === 'code' ? frequency(p.dr) : 0;
      ctx.readout('hz', m === 'code' ? `${fmt.num(hz, 0)} Hz` : null);
      const v = speed(p.d, p.my);
      ctx.readout('v', m === 'leit' ? `${fmt.num(v, 1)} m/s` : null);
      ctx.readout('dauer', m === 'leit' ? `${fmt.num(travel(1, v), 1)} ms` : null);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    function runCheck(): void {
      const res = checkTask(task, p.antwort);
      if (res === null) {
        badInput = true;
        ctx.announce(ctx.t('qBad'));
        return;
      }
      badInput = false;
      if (verdict === true) return;
      verdict = res;
      tries++;
      if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1 };
      ctx.announce(ctx.t(res ? 'qOk' : 'qNo'));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (source !== 'sim' && (fresh || changed.has('t'))) now = p.t;
        if (fresh || changed.has('mode')) {
          race = null;
          // Ein Link oder Beispiel mit festem Zeitpunkt bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && m === 'ap' && p.t > 0;
          if (MOVING.includes(m) && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && changed.has('t')) ctx.clock.pause();
        if (changed.has('d')) race = null;
        if (changed.has('my') && still()) front = 0.55;
        if (fresh || changed.has('nr') || changed.has('niv')) {
          task = makeTask(p.nr, (p.niv === 'erhoeht' ? 'erhoeht' : 'grund') as Level);
          verdict = null;
          badInput = false;
          tries = 0;
          if (source === 'input' && p.antwort !== '') ctx.set({ antwort: '' });
        }
        if (changed.has('antwort')) {
          badInput = false;
          if (verdict === false) verdict = null;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${m}`));
        updateReadouts();
      },
      action(id) {
        if (id === 'step') {
          const s = phases(single(p.reiz));
          let cur = 0;
          if (s) PHASES.forEach((k, i) => now >= s[k] && (cur = i));
          gotoPhase((cur + 1) % PHASES.length);
        } else if (id === 'rest') ctx.set({ kA: 5, naA: 145, pna: 0.04 });
        else if (id === 'race') {
          race = still() ? travel(1, speed(p.d, false)) : 0;
          if (!still()) ctx.clock.play();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        const m = mode();
        time += h;
        if (!MOVING.includes(m)) {
          ctx.clock.pause();
          return;
        }
        if (m === 'ap') {
          // im schnellen Teil langsamer laufen
          const slow = now > 0.9 && now < 3.2 ? 0.45 : 1.5;
          now += h * AP_SPEED * slow;
          if (now > T_AP) now = 0;
          sync += h;
          if (sync > 0.2) {
            sync = 0;
            ctx.set({ t: Math.round(now * 20) / 20 });
          }
        } else if (m === 'leit') {
          front += h * (p.my ? 0.26 : 0.12);
          if (front > 1 + 1.5 / NODES) front = 0;
          if (race !== null) {
            const end = travel(1, speed(p.d, false));
            race = Math.min(end, race + (h / RACE) * end);
          }
        }
      },
      resetTime() {
        time = 0;
        now = 0;
        front = 0.35;
        race = null;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v: PanelView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          grab: (id, r, move, end) => grabs.push({ id, r, move, end }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          hide: ctx.hidden,
        };
        const m = mode();
        if (m === 'ueben') {
          keySig = '';
          const lang = ctx.lang === 'en' ? 'en' : 'de';
          const f = task.figure;
          sheet.draw(W, H, {
            n: p.nr,
            advanced: task.level === 'erhoeht',
            question: task.question[lang],
            choices: task.choices?.map((c) => c[lang]) ?? null,
            unit: task.unit,
            answer: p.antwort,
            badInput,
            verdict,
            tries,
            solution: task.solution[lang],
            score,
            figure: f ? (r) => drawTaskFigure(v, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'ruhe') drawRest(v, r, { kA: p.kA, naA: p.naA, pna: p.pna, set: (k, x) => ctx.set({ [k]: k === 'pna' ? Math.round(x * 100) / 100 : k === 'naA' ? Math.round(x / 5) * 5 : Math.round(x) }) });
        else if (m === 'ap') drawAp(v, r, { t: now, reiz: p.reiz, pump: p.pumpe, setT: setNow });
        else if (m === 'schwelle') drawThreshold(v, r, { reiz: p.reiz, set: (I) => ctx.set({ reiz: Math.round(I) }) });
        else if (m === 'refrak') drawRefractory(v, r, { ab: p.ab, r2: p.r2, set: (ab, r2) => ctx.set({ ab: Math.round(ab * 10) / 10, r2: Math.round(r2) }) });
        else if (m === 'code') drawCode(v, r, { I: p.dr, set: (I) => ctx.set({ dr: Math.round(I) }) });
        else drawConduction(v, r, { myelin: p.my, d: p.d, front, race, set: (_k, x) => ctx.set({ d: Math.round(x) }) });
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sig = `${m}|${targets.length}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy() {
        surface.destroy();
      },
    };
  },
});
