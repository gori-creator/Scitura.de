import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { diauxie, lacState, MUTATIONS, PARTS, removal, T_MAX, timeCourse, trpState, type Mutation, type Part } from './model';
import { drawBuild } from './scene-bau';
import { drawDiaux } from './scene-diaux';
import { drawLac, drawMutant, drawTrp, type Motion } from './scene-lac';
import { drawTaskFigure } from './scene-quiz';
import { drawCompare } from './scene-vergl';
import { drawTime } from './scene-zeit';
import { STRINGS } from './strings';
import { checkTask, makeTask, type GeneTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: keyof typeof STRINGS.de) => ({ value, label: L(STRINGS.de[key]!, STRINGS.en[key]!) });

type Mode = 'bau' | 'lac' | 'trp' | 'zeit' | 'diaux' | 'mut' | 'vergl' | 'ueben';
/** Ansichten mit Zeitachse `t` (in min) */
const CLOCKED: readonly Mode[] = ['zeit', 'diaux'];
/** Simulierte Minuten je Sekunde beim Abspielen */
const SPEED = 16;
/** Ruhezeit am Ende der Zeitachse in s */
const HOLD = 3;

/**
 * Genregulation bei Bakterien: Aufbau des Operons, Lac- und Trp-Operon, Zeitverlauf,
 * Diauxie mit zwei Zuckern, Mutanten, Vergleich und Aufgaben.
 */
export default defineSimulation({
  id: 'genregulation',
  layout: { aspect: 1.45, aspectNarrow: 0.43 },
  images: { milk: 'milch.webp', shaker: 'schuettler.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'bau',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bau', label: L('Aufbau des Operons', 'Structure of the operon') },
        { value: 'lac', label: L('Lac-Operon', 'Lac operon') },
        { value: 'trp', label: L('Trp-Operon', 'Trp operon') },
        { value: 'zeit', label: L('Im Zeitverlauf', 'Over time') },
        { value: 'diaux', label: L('Zwei Zucker', 'Two sugars') },
        { value: 'mut', label: L('Mutanten', 'Mutants') },
        { value: 'vergl', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lac',
    },
    { key: 'teil', type: 'choice', label: L('Teil des Operons', 'Part of the operon'), options: PARTS.map((n) => option(n, `pn_${n}`)), default: 'regulator', visibleIf: (v) => v.mode === 'bau' },
    { key: 'fall', type: 'choice', label: L('Mutation', 'Mutation'), options: MUTATIONS.map((n) => option(n, `mf_${n}`)), default: 'keine', visibleIf: (v) => v.mode === 'mut' },
    { key: 'lac', type: 'boolean', label: L('Lactose vorhanden', 'Lactose present'), default: false, visibleIf: (v) => v.mode === 'lac' || v.mode === 'mut' },
    { key: 'glu', type: 'boolean', label: L('Glucose vorhanden', 'Glucose present'), default: false, visibleIf: (v) => v.mode === 'lac' },
    { key: 'trp', type: 'boolean', label: L('Tryptophan vorhanden', 'Tryptophan present'), default: false, visibleIf: (v) => v.mode === 'trp' },
    { key: 'klein', type: 'boolean', label: L('Kleines Molekül vorhanden', 'Small molecule present'), default: false, visibleIf: (v) => v.mode === 'vergl' },
    { key: 'tipp', type: 'choice', label: L('Deine Vorhersage', 'Your prediction'), options: [{ value: 'offen', label: L('noch offen', 'not yet') }, { value: 'ja', label: L('Enzym entsteht', 'enzyme is made') }, { value: 'nein', label: L('kein wirksames Enzym', 'no working enzyme') }], default: 'offen', visibleIf: (v) => v.mode === 'mut' },
    { key: 'zu', type: 'number', label: L('Lactose zugeben nach', 'Add lactose after'), min: 0, max: 150, step: 5, default: 30, unit: 'min', visibleIf: (v) => v.mode === 'zeit' },
    { key: 'weg', type: 'number', label: L('Lactose entfernen nach', 'Remove lactose after'), min: 5, max: 300, step: 5, default: 150, unit: 'min', visibleIf: (v) => v.mode === 'zeit' },
    { key: 't', type: 'number', label: L('Zeitpunkt', 'Time'), min: 0, max: T_MAX, step: 1, default: 0, unit: 'min', visibleIf: (v) => CLOCKED.includes(v.mode as Mode) },
    { key: 'log', type: 'boolean', label: L('Halblogarithmisch', 'Semi-log scale'), default: false, visibleIf: (v) => v.mode === 'diaux' },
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
    { id: 'part', label: L('Nächster Teil', 'Next part'), primary: true, visibleIf: (v) => v.mode === 'bau' },
    { id: 'flip', label: L('Lactose umschalten', 'Toggle lactose'), primary: true, visibleIf: (v) => v.mode === 'lac' },
    { id: 'fliptrp', label: L('Tryptophan umschalten', 'Toggle tryptophan'), primary: true, visibleIf: (v) => v.mode === 'trp' },
    { id: 'flipsmall', label: L('Molekül umschalten', 'Toggle molecule'), primary: true, visibleIf: (v) => v.mode === 'vergl' },
    { id: 'fall', label: L('Nächste Mutante', 'Next mutant'), primary: true, visibleIf: (v) => v.mode === 'mut' },
    { id: 'again', label: L('Von vorn', 'From the start'), visibleIf: (v) => CLOCKED.includes(v.mode as Mode) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bau'
      ? L('Tippe einen Teil an.', 'Tap a part.')
      : v.mode === 'lac' || v.mode === 'trp' || v.mode === 'vergl'
        ? L('Tippe einen Schalter an.', 'Tap a switch.')
        : v.mode === 'mut'
          ? L('Wähle eine Mutation und sag voraus, ob das Enzym entsteht.', 'Choose a mutation and predict whether the enzyme is made.')
          : v.mode === 'zeit'
            ? L('Ziehe im Diagramm den Zeitpunkt. Die Regler ändern Zugabe und Entnahme.', 'Drag the time in the chart. The sliders change adding and removing.')
            : v.mode === 'diaux'
              ? L('Ziehe im Diagramm den Zeitpunkt.', 'Drag the time in the chart.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'mrna', label: L('mRNA', 'mRNA'), spoiler: true },
    { key: 'rep', label: L('Repressor', 'Repressor'), spoiler: true },
    { key: 'camp', label: L('cAMP', 'cAMP'), spoiler: true },
    { key: 'enzyme', label: L('Enzymmenge', 'Enzyme amount'), spoiler: true },
    { key: 'zellen', label: L('Zellzahl', 'Cell number'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'aufbau', label: L('Aufbau: der Operator', 'Structure: the operator'), values: { mode: 'bau', teil: 'operator' } },
    { id: 'gene', label: L('Aufbau: die Strukturgene', 'Structure: the structural genes'), values: { mode: 'bau', teil: 'gene' } },
    { id: 'aus', label: L('Ohne Lactose: aus', 'No lactose: off'), values: { mode: 'lac', lac: false, glu: false } },
    { id: 'an', label: L('Lactose ohne Glucose: viel', 'Lactose, no glucose: much'), values: { mode: 'lac', lac: true, glu: false } },
    { id: 'wenig', label: L('Lactose und Glucose: wenig', 'Lactose and glucose: little'), values: { mode: 'lac', lac: true, glu: true } },
    { id: 'nurglu', label: L('Nur Glucose', 'Glucose only'), values: { mode: 'lac', lac: false, glu: true } },
    { id: 'trpaus', label: L('Trp: ohne Tryptophan', 'Trp: no tryptophan'), values: { mode: 'trp', trp: false } },
    { id: 'trpan', label: L('Trp: mit Tryptophan', 'Trp: with tryptophan'), values: { mode: 'trp', trp: true } },
    { id: 'zugabe', label: L('Kurz nach der Zugabe', 'Shortly after adding'), values: { mode: 'zeit', t: 40 } },
    { id: 'entnahme', label: L('Nach der Entnahme', 'After removing'), values: { mode: 'zeit', t: 175 } },
    { id: 'pause', label: L('Die Wachstumspause', 'The pause in growth'), values: { mode: 'diaux', t: 135 } },
    { id: 'halblog', label: L('Halblogarithmisch', 'Semi-log'), values: { mode: 'diaux', t: 300, log: true } },
    { id: 'lacI', label: L('Mutante lacI⁻', 'Mutant lacI⁻'), values: { mode: 'mut', fall: 'i', lac: false, tipp: 'ja' } },
    { id: 'lacIs', label: L('Mutante lacIˢ', 'Mutant lacIˢ'), values: { mode: 'mut', fall: 'is', lac: true, tipp: 'nein' } },
    { id: 'lacZ', label: L('Mutante lacZ⁻', 'Mutant lacZ⁻'), values: { mode: 'mut', fall: 'z', lac: true, tipp: 'nein' } },
    { id: 'vergleich', label: L('Vergleich mit Molekül', 'Comparison with molecule'), values: { mode: 'vergl', klein: true } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 510);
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
      r: Rect;
      move: (x: number, y: number) => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let dragging: Grab | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        dragging = grabAt(e.px, e.py) ?? null;
        dragging?.move(e.px, e.py);
        return !!dragging;
      },
      pointerMove(e) {
        dragging?.move(e.px, e.py);
      },
      pointerUp() {
        dragging = null;
      },
      hover(e) {
        surface.setCursor(e && hitAt(e.px, e.py) ? 'pointer' : e && grabAt(e.px, e.py) ? 'ew-resize' : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Zeitpunkt in min (fein) und Wartezeit am Ende */
    let clockT = 0;
    let hold = 0;
    let sync = 0;
    const lacMotion: Motion = { dock: 1, ligand: 0 };
    const trpMotion: Motion = { dock: 0, ligand: 0 };
    // Üben
    let task: GeneTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /** Lactose und Tryptophan, wie sie die aktuelle Ansicht gerade benutzt */
    const lacHere = (): boolean => (mode() === 'vergl' ? p.klein : mode() === 'zeit' ? timeCourse(shownT(), p.zu, p.weg).lactose : p.lac);
    const trpHere = (): boolean => (mode() === 'vergl' ? p.klein : p.trp);
    const lacTarget = (): Motion => {
      const lac = lacHere();
      const mut = mode() === 'mut' ? (p.fall as Mutation) : 'keine';
      const s = lacState({ lac, glu: mode() === 'lac' && p.glu, mut });
      return { dock: s.bound ? 1 : 0, ligand: s.inducer ? 1 : 0 };
    };
    const trpTarget = (): Motion => ({ dock: trpHere() ? 1 : 0, ligand: trpHere() ? 1 : 0 });
    function snap(): void {
      Object.assign(lacMotion, lacTarget());
      Object.assign(trpMotion, trpTarget());
    }
    /** erst bindet das Molekül, dann bewegt sich der Repressor */
    function approach(m: Motion, goal: Motion, h: number): void {
      const step = (from: number, to: number, rate: number): number => (from < to ? Math.min(to, from + rate * h) : Math.max(to, from - rate * h));
      m.ligand = step(m.ligand, goal.ligand, 0.9);
      if (Math.abs(m.ligand - goal.ligand) < 0.35) m.dock = step(m.dock, goal.dock, 0.8);
    }

    /** angezeigter Zeitpunkt; ohne Bewegung das Ende, außer ein Link nennt eine Stelle */
    const shownT = (): number => (still() && p.t === 0 ? T_MAX : clockT);

    function setT(t: number): void {
      ctx.clock.pause();
      clockT = t;
      ctx.set({ t });
      snap();
      updateReadouts();
      ctx.requestRender();
    }
    function toggle(key: 'lac' | 'glu' | 'trp' | 'klein'): void {
      ctx.set({ [key]: !p[key] });
      if (key === 'lac' && mode() === 'mut') ctx.set({ tipp: 'offen' });
      afterSwitch();
    }
    function afterSwitch(): void {
      if (still()) snap();
      else ctx.clock.play();
      updateReadouts();
      ctx.requestRender();
    }
    function setFall(f: Mutation): void {
      ctx.set({ fall: f, tipp: 'offen' });
      snap();
      updateReadouts();
      ctx.requestRender();
    }

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'sw') {
        toggle(a as 'lac' | 'glu' | 'trp' | 'klein');
        ctx.announce(`${tr(a === 'klein' ? 't_small' : `t_${a}`)}: ${tr(p[a as 'lac'] ? 'there' : 'absent')}`);
        return;
      }
      if (what === 'teil') {
        ctx.set({ teil: a });
        ctx.announce(tr(ctx.hidden ? 'bauHidden' : `pn_${a}`));
      } else if (what === 'fall') setFall(a as Mutation);
      else if (what === 'tipp') {
        ctx.set({ tipp: a as 'ja' | 'nein' });
        const st = lacState({ lac: p.lac, glu: false, mut: p.fall as Mutation });
        if (!ctx.hidden) ctx.announce(`${tr((a === 'ja') === st.betaGal ? 'mutRight' : 'mutWrong')} ${tr(st.betaGal ? 'isYes' : 'isNo')}`);
        if (!still()) ctx.clock.play();
      } else if (what === 'log') ctx.set({ log: a === '1' });
      updateReadouts();
      ctx.requestRender();
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: ctx.lang,
      fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: (_id, r, move) => grabs.push({ r, move }),
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    const pct = (x: number): string => `${fmt.num(x, x < 10 && x % 1 ? 1 : 0)} %`;

    function updateReadouts(): void {
      const m = mode();
      let mrna: string | null = null;
      let rep: string | null = null;
      let camp: string | null = null;
      let enzyme: string | null = null;
      let zellen: string | null = null;
      if (m === 'lac') {
        const s = lacState({ lac: p.lac, glu: p.glu });
        mrna = pct(s.mrna);
        rep = tr(s.bound ? 'repOn' : 'repOff');
        camp = tr(s.camp ? 'much' : 'little');
      } else if (m === 'trp') {
        const s = trpState(p.trp);
        mrna = pct(s.mrna);
        rep = tr(s.bound ? 'repOn' : 'repOff');
      } else if (m === 'zeit') {
        const s = timeCourse(shownT(), p.zu, p.weg);
        mrna = pct(Number(s.m.toFixed(s.m < 10 ? 1 : 0)));
        enzyme = pct(Number(s.e.toFixed(s.e < 10 ? 1 : 0)));
      } else if (m === 'diaux') {
        const s = diauxie(shownT());
        zellen = tr('cells', { n: fmt.num(s.n, s.n < 10 ? 1 : 0) });
        enzyme = pct(Number(s.enzyme.toFixed(s.enzyme < 10 ? 1 : 0)));
      }
      ctx.readout('mrna', mrna);
      ctx.readout('rep', rep);
      ctx.readout('camp', camp);
      ctx.readout('enzyme', enzyme);
      ctx.readout('zellen', zellen);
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

    function restart(): void {
      clockT = 0;
      hold = 0;
      ctx.set({ t: 0 });
      snap();
      if (!still()) ctx.clock.play();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (source !== 'sim' && (fresh || changed.has('t'))) clockT = p.t;
        if (source === 'input') {
          // Entnahme nie vor der Zugabe
          if ((changed.has('zu') || changed.has('weg')) && p.weg < removal(p.zu, p.weg)) ctx.set({ weg: removal(p.zu, p.weg) });
          if ((changed.has('fall') || changed.has('lac')) && !changed.has('tipp') && p.tipp !== 'offen') ctx.set({ tipp: 'offen' });
          if (changed.has('t')) ctx.clock.pause();
        }
        if (fresh || changed.has('mode')) {
          snap();
          hold = 0;
          // Ein Link oder Beispiel mit festem Zeitpunkt bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && CLOCKED.includes(m) && p.t > 0;
          if (m !== 'ueben' && m !== 'bau' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && ['lac', 'glu', 'trp', 'klein'].some((k) => changed.has(k))) {
          if (still()) snap();
          else ctx.clock.play();
        } else if (source === 'input' && (changed.has('fall') || changed.has('t') || changed.has('zu') || changed.has('weg'))) snap();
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
        if (id === 'part') tap(`teil_${PARTS[(PARTS.indexOf(p.teil as Part) + 1) % PARTS.length]!}`);
        else if (id === 'flip') toggle('lac');
        else if (id === 'fliptrp') toggle('trp');
        else if (id === 'flipsmall') toggle('klein');
        else if (id === 'fall') setFall(MUTATIONS[(MUTATIONS.indexOf(p.fall as Mutation) + 1) % MUTATIONS.length]!);
        else if (id === 'again') restart();
        else if (id === 'check') runCheck();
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
        if (m === 'ueben' || m === 'bau') {
          ctx.clock.pause();
          return;
        }
        if (CLOCKED.includes(m)) {
          if (clockT < T_MAX) clockT = Math.min(T_MAX, clockT + h * SPEED);
          else if ((hold += h) > HOLD) {
            clockT = 0;
            hold = 0;
          }
        }
        approach(lacMotion, lacTarget(), h);
        approach(trpMotion, trpTarget(), h);
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (CLOCKED.includes(m)) {
            ctx.set({ t: Math.round(clockT) });
            updateReadouts();
          }
        }
      },
      resetTime() {
        time = 0;
        clockT = 0;
        hold = 0;
        snap();
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v = view(g);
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: false, hit: () => {}, grab: () => {} }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'bau') drawBuild(v, r, p.teil as Part);
        else if (m === 'lac') drawLac(v, r, { lac: p.lac, glu: p.glu }, lacMotion);
        else if (m === 'trp') drawTrp(v, r, p.trp, trpMotion);
        else if (m === 'zeit') drawTime(v, r, { zu: p.zu, weg: p.weg, t: shownT() }, lacMotion, setT);
        else if (m === 'diaux') drawDiaux(v, r, { t: shownT(), log: p.log }, setT);
        else if (m === 'mut') drawMutant(v, r, { fall: p.fall as Mutation, lac: p.lac, tip: p.tipp as 'offen' | 'ja' | 'nein' }, lacMotion);
        else drawCompare(v, r, p.klein, lacMotion, trpMotion);
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${m}|${targets.length}|${Math.round(W)}|${targets.map((t) => t.label).join()}`;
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
