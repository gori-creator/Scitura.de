import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import { CARDS, CASE, CASES, EMPTY_SORT, isCase, isProc, massAt, massTrend, parseSort, PROC, PROCS, progressAt, RUN_T, SIGNS, sortScore, sortText, stageAt, type Localized, type ProcId } from './model';
import { drawExpView } from './scene-exp';
import { drawParticleView } from './scene-particles';
import { drawQuiz } from './scene-quiz';
import { drawScaleView } from './scene-scale';
import { drawSignView, signRevealed } from './scene-signs';
import { drawSortView } from './scene-sort';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'versuch' | 'sortieren' | 'zeichen' | 'teilchen' | 'waage' | 'ueben';
type TimeKey = 'tv' | 'tt' | 'tw';

const procOptions = PROCS.map((id) => ({ value: id, label: PROC[id].name }));
const caseOptions = CASES.map((id) => ({ value: id, label: CASE[id].name }));
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const runModes: Mode[] = ['versuch', 'teilchen', 'waage'];
const kindGuess = [
  { value: 'offen', label: L('noch offen', 'not yet') },
  { value: 'neu', label: L('neuer Stoff', 'new substance') },
  { value: 'gleich', label: L('gleicher Stoff', 'same substance') },
];

/**
 * Stoffe verändern sich (Klasse 5/6): Alltagsvorgänge beobachten und
 * entscheiden, ob ein neuer Stoff entsteht (chemische Reaktion) oder der
 * Stoff derselbe bleibt (Schmelzen, Lösen, Mischen). Karten sortieren,
 * Kennzeichen prüfen, Teilchenbild und Waage; immer erst vermuten.
 */
export default defineSimulation({
  id: 'stoffumwandlung',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'sortieren',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch: neuer Stoff?', 'Experiment: new substance?') },
        { value: 'sortieren', label: L('Alltag sortieren', 'Sort everyday changes') },
        { value: 'zeichen', label: L('Kennzeichen', 'Signs') },
        { value: 'teilchen', label: L('Teilchenbild', 'Particle picture') },
        { value: 'waage', label: L('Waage', 'Balance') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'versuch',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => isMode(v.mode, 'versuch', 'zeichen', 'teilchen', 'waage') },
    { key: 'vg', type: 'choice', label: L('Vorgang', 'Process'), options: procOptions, default: 'kerze', visibleIf: (v) => isMode(v.mode, ...runModes) },
    // Versuch
    { key: 'vv', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: kindGuess, default: 'offen', visibleIf: (v) => v.mode === 'versuch' && !!v.ask },
    { key: 'tv', type: 'number', label: L('Zeit (Zeitraffer)', 'Time (fast motion)'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'versuch' },
    // Sortieren
    { key: 'so', type: 'text', label: L('Sortierung', 'Sorting'), default: EMPTY_SORT, visibleIf: () => false },
    { key: 'sc', type: 'number', label: L('Gewählte Karte', 'Selected card'), min: 0, max: CARDS.length, step: 1, default: 0, visibleIf: () => false },
    { key: 'sp', type: 'boolean', label: L('Geprüft', 'Checked'), default: false, visibleIf: (v) => v.mode === 'sortieren' },
    // Kennzeichen
    { key: 'zc', type: 'choice', label: L('Fall', 'Case'), options: caseOptions, default: 'kerze', visibleIf: (v) => v.mode === 'zeichen' },
    { key: 'zv', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: kindGuess, default: 'offen', visibleIf: (v) => v.mode === 'zeichen' && !!v.ask },
    // Teilchen
    {
      key: 'vt',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'gleich', label: L('gleiche Teilchen', 'same particles') },
        { value: 'neu', label: L('neue Teilchen', 'new particles') },
        { value: 'weg', label: L('verschwinden', 'vanish') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'teilchen' && !!v.ask,
    },
    { key: 'tt', type: 'number', label: L('Zeit (Zeitraffer)', 'Time (fast motion)'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'teilchen' },
    // Waage
    { key: 'zu', type: 'boolean', label: L('Glasglocke (geschlossen)', 'Glass bell (closed)'), default: false, visibleIf: (v) => v.mode === 'waage' },
    { key: 'wm', type: 'number', label: L('Menge des Stoffs', 'Amount of substance'), min: 1, max: 50, step: 1, default: 10, unit: 'g', visibleIf: (v) => v.mode === 'waage' && v.lvl === 'vertieft' },
    {
      key: 'vw',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'mehr', label: L('schwerer', 'heavier') },
        { value: 'weniger', label: L('leichter', 'lighter') },
        { value: 'gleich', label: L('gleich', 'same') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'waage' && !!v.ask,
    },
    { key: 'tw', type: 'number', label: L('Zeit (Zeitraffer)', 'Time (fast motion)'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'waage' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Vorgang antippen, vermuten, dann „Starten“.', 'Tap a process, predict, then “Start”.')
      : v.mode === 'sortieren'
        ? L('Karte antippen, dann den passenden Korb. Zum Schluss „Prüfen“.', 'Tap a card, then the right basket. Finally “Check”.')
        : v.mode === 'zeichen'
          ? L('Fall antippen, Zeichen ansehen, dann vermuten.', 'Tap a case, look at the signs, then predict.')
          : v.mode === 'teilchen'
            ? L('Vorgang antippen, vermuten, dann „Starten“.', 'Tap a process, predict, then “Start”.')
            : v.mode === 'waage'
              ? L('Offen oder mit Glasglocke? Vermuten, dann „Starten“.', 'Open or with a glass bell? Predict, then “Start”.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'start', label: L('Starten', 'Start'), primary: true, visibleIf: (v) => isMode(v.mode, ...runModes) },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => isMode(v.mode, ...runModes, 'zeichen') },
    { id: 'nextcase', label: L('Nächster Fall', 'Next case'), primary: true, visibleIf: (v) => v.mode === 'zeichen' },
    { id: 'sortcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'sortieren' },
    { id: 'sortreset', label: L('Alle Karten zurück', 'All cards back'), visibleIf: (v) => v.mode === 'sortieren' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'kerze', label: L('Kerze brennt: neue Stoffe', 'A candle burns: new substances'), values: { mode: 'versuch', vg: 'kerze', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'eis', label: L('Eis schmilzt: gleicher Stoff', 'Ice melts: same substance'), values: { mode: 'versuch', vg: 'eis', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'zucker', label: L('Zucker erhitzen: Karamell und Kohle', 'Heating sugar: caramel and charcoal'), values: { mode: 'versuch', vg: 'zucker', lvl: 'vertieft', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'brause', label: L('Brausetablette: Gas entsteht', 'Fizzy tablet: a gas forms'), values: { mode: 'versuch', vg: 'brause', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'rosten', label: L('Eisenwolle rostet', 'Steel wool rusts'), values: { mode: 'versuch', vg: 'rosten', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'salz', label: L('Salz löst sich – und kommt zurück', 'Salt dissolves – and comes back'), values: { mode: 'versuch', vg: 'salz', lvl: 'vertieft', ask: false, vv: 'offen', tv: RUN_T } },
    { id: 'sortieren', label: L('Zwölf Alltagskarten sortieren', 'Sort twelve everyday cards'), values: { mode: 'sortieren', so: EMPTY_SORT, sc: 0, sp: false } },
    { id: 'blasen', label: L('Blasen sind kein Beweis', 'Bubbles are no proof'), values: { mode: 'zeichen', zc: 'kochen', ask: false, zv: 'offen' } },
    { id: 'teilchensalz', label: L('Teilchenbild: Salz löst sich', 'Particle picture: salt dissolves'), values: { mode: 'teilchen', vg: 'salz', ask: false, vt: 'offen', tt: RUN_T } },
    { id: 'teilchenkerze', label: L('Teilchenbild: Kerze brennt', 'Particle picture: a candle burns'), values: { mode: 'teilchen', vg: 'kerze', ask: false, vt: 'offen', tt: RUN_T } },
    { id: 'waage', label: L('Waage: Brausetablette offen', 'Balance: fizzy tablet open'), values: { mode: 'waage', vg: 'brause', lvl: 'vertieft', wm: 4, zu: false, ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    kerze: 'kerze.webp',
    eisenwolle: 'eisenwolle.webp',
    brausetablette: 'brausetablette.webp',
    eiswuerfel: 'eiswuerfel.webp',
    salz: 'salz.webp',
    balance: 'digitalwaage.webp',
    gluehlampe: 'gluehlampe.webp',
    toast: 'toaster.webp',
    butter: 'butter-pfanne.webp',
    milch: 'milch.webp',
    tee: 'teebecher.webp',
    nagel: 'eisennagel.webp',
    kochen: 'kochtopf.webp',
    apfel: 'apfel.webp',
    papier: 'papier.webp',
    ei: 'ei-gekocht.webp',
    saft: 'apfelsaft.webp',
    holz: 'holzspan.webp',
    fenster: 'fenster-beschlagen.webp',
    zucker: 'probe-zucker.webp',
    wachs: 'probe-wachs.webp',
    sandsalz: 'sand-salz.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasV'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surfaceEl, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    let running = false;
    let runT = 0;
    let warnUntil = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl !== 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const proc = (): ProcId => (isProc(p.vg) ? p.vg : 'kerze');
    const mass = () => (simple() ? PROC[proc()].mass0 : p.wm);
    const timeKey = (): TimeKey | null => (p.mode === 'versuch' ? 'tv' : p.mode === 'teilchen' ? 'tt' : p.mode === 'waage' ? 'tw' : null);
    const now = (key: TimeKey) => (running && timeKey() === key ? runT : (p[key] as number));
    const guessKey = (): 'vv' | 'vt' | 'vw' | 'zv' | null => (p.mode === 'versuch' ? 'vv' : p.mode === 'teilchen' ? 'vt' : p.mode === 'waage' ? 'vw' : p.mode === 'zeichen' ? 'zv' : null);
    const guess = (): string => {
      const k = guessKey();
      return k ? String(p[k]) : 'offen';
    };
    const caseId = () => (isCase(p.zc) ? p.zc : 'kerze');
    const sortSel = () => Math.max(-1, Math.min(CARDS.length - 1, Math.round(p.sc) - 1));
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };

    function tap(id: string): void {
      const [kind, val] = id.split(':');
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'vg' && val && isProc(val)) {
        running = false;
        const k = guessKey();
        const tk = timeKey();
        ctx.set({ vg: val, ...(k ? { [k]: 'offen' } : {}), ...(tk ? { [tk]: 0 } : {}) });
        return;
      }
      if (kind === 'case' && val && isCase(val)) {
        ctx.set({ zc: val, zv: 'offen' });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k) return;
        const key = timeKey();
        if (key && now(key) > 0) return; // während und nach dem Versuch nicht mehr ändern
        if (k === 'zv' && p.zv !== 'offen') return; // aufgedeckt
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'card' && val !== undefined) {
        const i = Number(val);
        if (!Number.isInteger(i) || i < 0 || i >= CARDS.length) return;
        ctx.set({ sc: sortSel() === i ? 0 : i + 1 });
        return;
      }
      if (kind === 'basket' && (val === 'n' || val === 'g')) {
        const sel = sortSel();
        if (sel < 0) {
          ctx.announce(ctx.lang === 'de' ? 'Erst eine Karte antippen.' : 'Tap a card first.');
          warn();
          return;
        }
        const arr = parseSort(p.so);
        arr[sel] = val;
        ctx.set({ so: sortText(arr), sc: 0, sp: false });
        return;
      }
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const capf = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const grams = (m: number) => `${fmt.num(m, 2)} g`;

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const id = proc();
      let key = '–';
      if (mode === 'versuch' || mode === 'teilchen') {
        const t = now(mode === 'versuch' ? 'tv' : 'tt');
        ctx.readout('info', tr(mode === 'versuch' ? 'rdExp' : 'rdPart', { p: PROC[id].name[ctx.lang], s: stageAt(id, progressAt(id, t))[ctx.lang] }));
        key = tr('keyKind', { k: ctx.t(PROC[id].kind === 'neu' ? 'keyNew' : 'keySame') });
      } else if (mode === 'sortieren') {
        const sc = sortScore(parseSort(p.so));
        ctx.readout('info', p.sp ? tr('rdSortChecked', { k: sc.placed, r: sc.right }) : tr('rdSort', { k: sc.placed }));
        key = CARDS.map((c) => `${c.name[ctx.lang]}: ${ctx.t(c.kind === 'neu' ? 'keyNew' : 'keySame')}`).join(' · ');
      } else if (mode === 'zeichen') {
        const c = CASE[caseId()];
        ctx.readout('info', tr('rdSign', { c: capf(c.name[ctx.lang]), n: SIGNS.filter((k) => c.signs[k]).length }));
        key = tr('keyKind', { k: ctx.t(c.kind === 'neu' ? 'keyNew' : 'keySame') });
      } else if (mode === 'waage') {
        const t = now('tw');
        const m = massAt(id, mass(), progressAt(id, t), p.zu);
        ctx.readout('info', tr('rdScale', { p: PROC[id].name[ctx.lang], m: grams(m.shown), t: fmt.num(t, t % 1 ? 1 : 0) }));
        key = tr('keyScale', { m: grams(massAt(id, mass(), 1, p.zu).shown) }) + ` (${massTrend(id, p.zu)})`;
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { versuch: 'canvasV', sortieren: 'canvasS', zeichen: 'canvasZ', teilchen: 'canvasT', waage: 'canvasW', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasV';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Versuch im Zeitraffer starten; ohne Bewegung gleich ans Ende */
    const start = () => {
      const key = timeKey();
      if (!key) return;
      if (p.ask && guess() === 'offen') {
        ctx.announce(ctx.t('guessFirst'));
        warn();
        return;
      }
      if (still()) {
        running = false;
        ctx.set({ [key]: RUN_T });
        return;
      }
      running = true;
      runT = 0;
      if (p[key] !== 0) ctx.set({ [key]: 0 });
      play();
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['tv', 'tt', 'tw', 'mode', 'vg', 'zu', 'wm'].some((k) => changed.has(k))) running = false;
        // Anderer Vorgang, anderes Gefäß: neue Vermutung, Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('vg')) {
            const k = guessKey();
            const tk = timeKey();
            if (k && !changed.has(k)) ctx.set({ [k]: 'offen' });
            if (tk && !changed.has(tk)) ctx.set({ [tk]: 0 });
          }
          if ((changed.has('zu') || changed.has('wm')) && !changed.has('tw')) ctx.set({ tw: 0, ...(changed.has('vw') ? {} : { vw: 'offen' }) });
          if (changed.has('zc') && !changed.has('zv')) ctx.set({ zv: 'offen' });
        }
        if (p.mode !== 'ueben' && p.mode !== 'sortieren') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'start') return start();
        if (id === 'again') {
          running = false;
          const k = guessKey();
          ctx.set({ ...(k ? { [k]: 'offen' } : {}), tv: 0, tt: 0, tw: 0 });
          return;
        }
        if (id === 'nextcase') {
          const i = CASES.indexOf(caseId());
          ctx.set({ zc: CASES[(i + 1) % CASES.length]!, zv: 'offen' });
          return;
        }
        if (id === 'sortcheck') {
          const sc = sortScore(parseSort(p.so));
          if (sc.placed === 0) {
            ctx.announce(ctx.lang === 'de' ? 'Lege erst Karten in die Körbe.' : 'Put cards into the baskets first.');
            warn();
            return;
          }
          ctx.set({ sp: true });
          ctx.announce(ctx.lang === 'de' ? `${sc.right} von ${sc.placed} richtig` : `${sc.right} of ${sc.placed} right`);
          return;
        }
        if (id === 'sortreset') {
          ctx.set({ so: EMPTY_SORT, sc: 0, sp: false });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        const key = timeKey();
        if (running && key) {
          // Zeitraffer: 10 s Modellzeit in etwa 6 s
          runT = Math.min(RUN_T, runT + h * 1.7);
          if (runT >= RUN_T) {
            running = false;
            if (p[key] !== RUN_T) ctx.set({ [key]: RUN_T });
          }
        }
        if ((still() || p.mode === 'sortieren') && !running && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surfaceEl.begin();
        colors = readAtomColors(surfaceEl.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const mode = p.mode as Mode;
        const w = time < warnUntil;
        const id = proc();
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'versuch') {
          drawExpView(v, r, { id, t: now('tv'), running, ask: p.ask, guess: p.vv, simple: simple(), warn: w });
        } else if (mode === 'sortieren') {
          drawSortView(v, r, { placed: parseSort(p.so), sel: sortSel(), checked: p.sp, warn: w });
        } else if (mode === 'zeichen') {
          drawSignView(v, r, { id: caseId(), ask: p.ask, guess: p.zv, simple: simple(), warn: w, revealed: signRevealed({ ask: p.ask, guess: p.zv }) });
        } else if (mode === 'teilchen') {
          drawParticleView(v, r, { id, t: now('tt'), running, ask: p.ask, guess: p.vt, simple: simple(), warn: w });
        } else if (mode === 'waage') {
          drawScaleView(v, r, { id, m: mass(), closed: p.zu, t: now('tw'), running, ask: p.ask, guess: p.vw, simple: simple(), warn: w });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
