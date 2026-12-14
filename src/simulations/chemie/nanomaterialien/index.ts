import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  CARBON,
  CARBONS,
  contactAngle,
  CUBE_RIGHT,
  CUBE_STEPS,
  cubeArea,
  cubeCountExp,
  dropRight,
  GOLD_MAX,
  GOLD_MIN,
  GOLD_RIGHT,
  goldColorName,
  isCarbon,
  isCubeStep,
  isProduct,
  isSurface,
  PRODUCT,
  PRODUCTS,
  riskRight,
  rolls,
  SURFACE,
  SURFACES,
  TILT_MAX,
  type CarbonId,
  type CubeStep,
  type Localized,
  type ProductId,
  type SurfaceId,
} from './model';
import { CONDUCT_NAME, drawCarbonView } from './scene-kohlenstoff';
import { drawGoldView, GOLD_GUESS_NAME } from './scene-gold';
import { DROP_GUESS_NAME, drawLotusView } from './scene-lotus';
import { drawQuiz } from './scene-quiz';
import { drawRiskView, RISK_NAME } from './scene-bewertung';
import { areaText, CUBE_GUESS_NAME, drawCubeView, edgeLabel, powText } from './scene-wuerfel';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'wuerfel' | 'lotus' | 'kohlenstoff' | 'gold' | 'bewertung' | 'ueben';
type AnimKind = 'split' | 'fall' | 'roll' | 'current' | 'make' | 'salt' | 'rate';

/** Dauer der Abläufe (s) */
const DUR: Record<AnimKind, number> = { split: 1.4, fall: 0.9, roll: 1.2, current: 0.8, make: 1.8, salt: 1.6, rate: 0.6 };

const guessOpts = (names: Record<string, Localized>) => [{ value: 'offen', label: L('noch offen', 'not yet') }, ...Object.entries(names).map(([value, label]) => ({ value, label }))];

/**
 * Nanomaterialien (Klasse 10–13): Würfel teilen (Oberfläche zu Volumen),
 * Lotus-Effekt, Kohlenstoff-Modifikationen, Farbe von Gold-Nanoteilchen,
 * Chancen und Risiken; immer erst vermuten.
 */
export default defineSimulation({
  id: 'nanomaterialien',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'wuerfel', label: L('Würfel teilen', 'Dividing a cube') },
        { value: 'lotus', label: L('Lotus-Effekt', 'Lotus effect') },
        { value: 'kohlenstoff', label: L('Kohlenstoff', 'Carbon') },
        { value: 'gold', label: L('Gold-Farbe', 'Gold colour') },
        { value: 'bewertung', label: L('Chancen und Risiken', 'Opportunities and risks') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'wuerfel',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode !== 'ueben' },
    // Würfel
    { key: 'ws', type: 'number', label: L('Teilungsschritte', 'Division steps'), min: 0, max: CUBE_STEPS, step: 1, default: 0, visibleIf: (v) => v.mode === 'wuerfel' },
    { key: 'vw', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(CUBE_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'wuerfel' && !!v.ask },
    // Lotus
    { key: 'sf', type: 'choice', label: L('Fläche', 'Surface'), options: SURFACES.map((id) => ({ value: id, label: SURFACE[id].name })), default: 'lotus', visibleIf: (v) => v.mode === 'lotus' },
    { key: 'ti', type: 'number', label: L('Neigung', 'Tilt'), min: 0, max: TILT_MAX, step: 1, default: 0, unit: '°', visibleIf: (v) => v.mode === 'lotus' },
    {
      key: 'dp',
      type: 'choice',
      label: L('Tropfen', 'Drop'),
      options: [
        { value: '0', label: L('noch keiner', 'none yet') },
        { value: '1', label: L('liegt', 'resting') },
        { value: '2', label: L('abgerollt', 'rolled off') },
      ],
      default: '0',
      visibleIf: (v) => v.mode === 'lotus',
    },
    { key: 'vl', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(DROP_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'lotus' && !!v.ask },
    // Kohlenstoff
    { key: 'cm', type: 'choice', label: L('Modifikation', 'Allotrope'), options: CARBONS.map((id) => ({ value: id, label: CARBON[id].name })), default: 'graphit', visibleIf: (v) => v.mode === 'kohlenstoff' },
    { key: 'cr', type: 'number', label: L('Drehen', 'Rotate'), min: 0, max: 355, step: 5, default: 25, unit: '°', visibleIf: (v) => v.mode === 'kohlenstoff' },
    { key: 'co', type: 'boolean', label: L('Strom an', 'Current on'), default: false, visibleIf: (v) => v.mode === 'kohlenstoff' },
    { key: 'vc', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(CONDUCT_NAME), default: 'offen', visibleIf: (v) => v.mode === 'kohlenstoff' && !!v.ask },
    // Gold
    { key: 'gd', type: 'number', label: L('Teilchengröße', 'Particle size'), min: GOLD_MIN, max: GOLD_MAX, step: 1, default: 20, unit: 'nm', visibleIf: (v) => v.mode === 'gold' },
    { key: 'gm', type: 'boolean', label: L('Lösung hergestellt', 'Solution made'), default: false, visibleIf: (v) => v.mode === 'gold' },
    { key: 'gz', type: 'boolean', label: L('Salz zugegeben', 'Salt added'), default: false, visibleIf: (v) => v.mode === 'gold' },
    { key: 'vg', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(GOLD_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'gold' && !!v.ask },
    // Bewertung
    { key: 'bp', type: 'choice', label: L('Produkt', 'Product'), options: PRODUCTS.map((id) => ({ value: id, label: PRODUCT[id].short })), default: 'sonnencreme', visibleIf: (v) => v.mode === 'bewertung' },
    { key: 'bv', type: 'boolean', label: L('Bewertet', 'Assessed'), default: false, visibleIf: (v) => v.mode === 'bewertung' },
    { key: 'vr', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(RISK_NAME), default: 'offen', visibleIf: (v) => v.mode === 'bewertung' && !!v.ask },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'wuerfel'
      ? L('Vermuten, dann „Teilen“ – bis in den Nanobereich.', 'Predict, then “Divide” – down to the nanoscale.')
      : v.mode === 'lotus'
        ? L('Fläche wählen, vermuten, „Tropfen setzen“, dann kippen.', 'Choose a surface, predict, “Place drop”, then tilt.')
        : v.mode === 'kohlenstoff'
          ? L('Modifikation wählen, vermuten, dann „Strom an“.', 'Choose an allotrope, predict, then “Switch on”.')
          : v.mode === 'gold'
            ? L('Größe wählen, vermuten, dann „Lösung herstellen“.', 'Choose a size, predict, then “Make solution”.')
            : v.mode === 'bewertung'
              ? L('Produkt wählen, Risiko schätzen, dann „Bewerten“.', 'Choose a product, estimate the risk, then “Assess”.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'split', label: L('Teilen', 'Divide'), primary: true, visibleIf: (v) => v.mode === 'wuerfel' },
    { id: 'drop', label: L('Tropfen setzen', 'Place drop'), primary: true, visibleIf: (v) => v.mode === 'lotus' },
    { id: 'current', label: L('Strom an', 'Switch on'), primary: true, visibleIf: (v) => v.mode === 'kohlenstoff' },
    { id: 'make', label: L('Lösung herstellen', 'Make solution'), primary: true, visibleIf: (v) => v.mode === 'gold' },
    { id: 'salt', label: L('Salz dazu', 'Add salt'), visibleIf: (v) => v.mode === 'gold' },
    { id: 'rate', label: L('Bewerten', 'Assess'), primary: true, visibleIf: (v) => v.mode === 'bewertung' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'nano', label: L('Würfel teilen bis in den Nanobereich', 'Dividing a cube down to the nanoscale'), values: { mode: 'wuerfel', ws: 6, ask: false, vw: 'offen' } },
    { id: 'atome', label: L('Goldwürfel aus Atomen (vertieft)', 'Gold cube made of atoms (advanced)'), values: { mode: 'wuerfel', ws: 7, lvl: 'vertieft', ask: false, vw: 'offen' } },
    { id: 'lotusblatt', label: L('Lotusblatt: Tropfen rollt ab', 'Lotus leaf: drop rolls off'), values: { mode: 'lotus', sf: 'lotus', ti: 10, dp: '2', ask: false, vl: 'offen' } },
    { id: 'glas', label: L('Glas: Tropfen haftet', 'Glass: drop sticks'), values: { mode: 'lotus', sf: 'glas', ti: 30, dp: '1', ask: false, vl: 'offen' } },
    { id: 'cassie', label: L('Kontaktwinkel nach Cassie-Baxter (vertieft)', 'Contact angle by Cassie-Baxter (advanced)'), values: { mode: 'lotus', sf: 'textil', ti: 0, dp: '1', lvl: 'vertieft', ask: false, vl: 'offen' } },
    { id: 'graphit', label: L('Graphit leitet, Diamant nicht', 'Graphite conducts, diamond does not'), values: { mode: 'kohlenstoff', cm: 'graphit', co: true, ask: false, vc: 'offen' } },
    { id: 'fulleren', label: L('Fulleren C₆₀ (vertieft)', 'Fullerene C₆₀ (advanced)'), values: { mode: 'kohlenstoff', cm: 'fulleren', co: true, lvl: 'vertieft', ask: false, vc: 'offen' } },
    { id: 'rotgold', label: L('Rotes Gold: 20 nm', 'Red gold: 20 nm'), values: { mode: 'gold', gd: 20, gm: true, gz: false, ask: false, vg: 'offen' } },
    { id: 'salz', label: L('Salz macht Gold blau', 'Salt turns gold blue'), values: { mode: 'gold', gd: 20, gm: true, gz: true, ask: false, vg: 'offen' } },
    { id: 'spray', label: L('Sonnenspray: genauer prüfen', 'Sun spray: check more closely'), values: { mode: 'bewertung', bp: 'spray', bv: true, ask: false, vr: 'offen' } },
    { id: 'pulver', label: L('Nanoröhren-Pulver in der Fabrik (vertieft)', 'Nanotube powder in the factory (advanced)'), values: { mode: 'bewertung', bp: 'pulver', bv: true, lvl: 'vertieft', ask: false, vr: 'offen' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    lotusblatt: 'lotusblatt.webp',
    diamant: 'diamant.webp',
    graphit: 'graphit.webp',
    sonnencreme: 'sonnencreme.webp',
    schnelltest: 'schnelltest.webp',
    sonnenspray: 'sonnenspray.webp',
    sportsocken: 'sportsocken.webp',
    tennis: 'tennis.webp',
    nanoroehrenpulver: 'nanoroehren-pulver.webp',
    goldbarren: 'goldbarren.webp',
    wachs: 'probe-wachs.webp',
    nanotextil: 'nano-textil.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasW'));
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

    let anim: { kind: AnimKind; t: number } | null = null;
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
    const step = (): CubeStep => {
      const n = Math.round(p.ws);
      return isCubeStep(n) ? n : 0;
    };
    const surf = (): SurfaceId => (isSurface(p.sf) ? p.sf : 'lotus');
    const tilt = () => Math.max(0, Math.min(TILT_MAX, Math.round(p.ti)));
    const dropState = (): 0 | 1 | 2 => (p.dp === '2' ? 2 : p.dp === '1' ? 1 : 0);
    const carbon = (): CarbonId => (isCarbon(p.cm) ? p.cm : 'graphit');
    const goldD = () => Math.max(GOLD_MIN, Math.min(GOLD_MAX, Math.round(p.gd)));
    const product = (): ProductId => (isProduct(p.bp) ? p.bp : 'sonnencreme');
    const prog = (...ks: AnimKind[]): number | null => (anim && ks.includes(anim.kind) ? Math.min(1, anim.t / DUR[anim.kind]) : null);

    /** Vermutungs-Schlüssel der Ansicht, solange der Versuch noch nicht gelaufen ist */
    const guessKey = (): 'vw' | 'vl' | 'vc' | 'vg' | 'vr' | null =>
      p.mode === 'wuerfel' ? 'vw' : p.mode === 'lotus' ? 'vl' : p.mode === 'kohlenstoff' ? 'vc' : p.mode === 'gold' ? 'vg' : p.mode === 'bewertung' ? 'vr' : null;
    /** Versuch schon gelaufen (Vermutung dann fest) */
    const ran = (): boolean =>
      p.mode === 'wuerfel' ? step() > 0 : p.mode === 'lotus' ? dropState() > 0 : p.mode === 'kohlenstoff' ? !!p.co : p.mode === 'gold' ? !!p.gm : p.mode === 'bewertung' ? !!p.bv : false;
    const needGuess = () => {
      const k = guessKey();
      return !!p.ask && !!k && String(p[k]) === 'offen' && !ran();
    };
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const busy = () => anim !== null;

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k || busy() || ran()) return;
        ctx.set({ [k]: val });
        return;
      }
      if (busy()) return;
      if (kind === 'sf' && val && isSurface(val)) ctx.set({ sf: val, dp: '0', ti: 0, vl: 'offen' });
      else if (kind === 'cm' && val && isCarbon(val)) ctx.set({ cm: val, co: false, vc: 'offen' });
      else if (kind === 'gd' && val) ctx.set({ gd: Number(val), gz: false });
      else if (kind === 'bp' && val && isProduct(val)) ctx.set({ bp: val, bv: false, vr: 'offen' });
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

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const lang = ctx.lang;
      let key = '–';
      // nur Zahlformat und Sprache werden für die Texte gebraucht
      const v = { fmt, lang } as unknown as View;
      if (mode === 'wuerfel') {
        const s = step();
        ctx.readout('info', tr('rdCube', { e: edgeLabel(v, s), n: powText(v, cubeCountExp(s)), a: areaText(v, cubeArea(s)) }));
        key = tr('keyAny', { a: CUBE_GUESS_NAME[CUBE_RIGHT][lang] });
      } else if (mode === 'lotus') {
        const id = surf();
        ctx.readout('info', tr('rdLotus', { s: SURFACE[id].name[lang], a: `${fmt.num(contactAngle(id), 0)}°`, t: `${tilt()}°` }));
        key = tr('keyAny', { a: DROP_GUESS_NAME[dropRight(id)][lang] });
      } else if (mode === 'kohlenstoff') {
        const id = carbon();
        ctx.readout('info', tr('rdCarbon', { c: CARBON[id].name[lang], k: p.co ? CONDUCT_NAME[CARBON[id].conducts][lang] : lang === 'de' ? 'Strom aus' : 'current off' }));
        key = tr('keyAny', { a: CONDUCT_NAME[CARBON[id].conducts][lang] });
      } else if (mode === 'gold') {
        ctx.readout('info', tr('rdGold', { d: `${goldD()} nm`, c: p.gm ? goldColorName(goldD(), !!p.gz)[lang] : lang === 'de' ? 'noch nicht hergestellt' : 'not made yet' }));
        key = tr('keyAny', { a: GOLD_GUESS_NAME[GOLD_RIGHT][lang] });
      } else if (mode === 'bewertung') {
        const id = product();
        ctx.readout('info', tr('rdRisk', { p: PRODUCT[id].short[lang], r: p.bv ? RISK_NAME[riskRight(id)][lang] : lang === 'de' ? 'noch nicht bewertet' : 'not assessed yet' }));
        key = tr('keyAny', { a: RISK_NAME[riskRight(id)][lang] });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { wuerfel: 'canvasW', lotus: 'canvasL', kohlenstoff: 'canvasC', gold: 'canvasG', bewertung: 'canvasB', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasW';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Ablauf zu Ende: Zustand in die Parameter schreiben */
    function finish(kind: AnimKind): void {
      anim = null;
      if (kind === 'split') ctx.set({ ws: Math.min(CUBE_STEPS, step() + 1) });
      else if (kind === 'fall') {
        ctx.set({ dp: '1' });
        if (rolls(surf(), tilt())) begin('roll');
      } else if (kind === 'roll') ctx.set({ dp: '2' });
      else if (kind === 'current') ctx.set({ co: true });
      else if (kind === 'make') ctx.set({ gm: true });
      else if (kind === 'salt') ctx.set({ gz: true });
      else ctx.set({ bv: true });
    }

    function begin(kind: AnimKind): void {
      if (still()) {
        finish(kind);
        return;
      }
      anim = { kind, t: 0 };
      play();
      ctx.requestRender();
    }

    /** Versuchsknopf: erst vermuten, dann Ablauf starten */
    function trigger(kind: AnimKind, allowed: boolean, full: string): void {
      if (busy()) return;
      if (needGuess()) {
        ctx.announce(ctx.t('guessFirst'));
        warn();
        return;
      }
      if (!allowed) {
        ctx.announce(full);
        warn();
        return;
      }
      begin(kind);
    }

    let lastTilt = tilt();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['mode', 'ws', 'sf', 'dp', 'cm', 'co', 'gd', 'gm', 'gz', 'bp', 'bv'].some((k) => changed.has(k))) anim = null;
        // Andere Auswahl über die Regler: Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('sf') && !changed.has('dp')) ctx.set({ dp: '0', vl: 'offen' });
          if (changed.has('cm') && !changed.has('co')) ctx.set({ co: false, vc: 'offen' });
          if (changed.has('gd') && !changed.has('gz')) ctx.set({ gz: false });
          if (changed.has('bp') && !changed.has('bv')) ctx.set({ bv: false, vr: 'offen' });
          // Kippen: liegt der Tropfen und wird der Abrollwinkel erreicht, rollt er ab
          if (changed.has('ti') && !changed.has('dp') && dropState() === 1 && !busy() && rolls(surf(), tilt()) && !rolls(surf(), lastTilt)) begin('roll');
        }
        lastTilt = tilt();
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        const de = ctx.lang === 'de';
        if (id === 'split') {
          if (step() >= CUBE_STEPS) {
            ctx.announce(de ? 'Kante 1 nm: nur noch wenige Atome. Kleiner geht es nicht. „Neu anfangen“ beginnt wieder mit 1 cm.' : 'Edge 1 nm: only a few atoms left. It cannot get smaller. “Start again” begins with 1 cm.');
            warn();
            return;
          }
          return trigger('split', true, '');
        }
        if (id === 'drop') return trigger('fall', true, '');
        if (id === 'current') return trigger('current', !p.co, de ? 'Der Strom ist schon an. Wähle eine andere Modifikation.' : 'The current is already on. Choose another allotrope.');
        if (id === 'make') return trigger('make', !p.gm, de ? 'Die Lösung ist fertig. Wähle eine andere Größe oder gib Salz dazu.' : 'The solution is ready. Choose another size or add salt.');
        if (id === 'salt') {
          if (busy()) return;
          if (!p.gm) {
            ctx.announce(de ? 'Erst die Lösung herstellen, dann Salz dazugeben.' : 'Make the solution first, then add salt.');
            warn();
            return;
          }
          if (p.gz) {
            ctx.announce(de ? 'Das Salz ist schon drin.' : 'The salt is already in.');
            warn();
            return;
          }
          return begin('salt');
        }
        if (id === 'rate') return trigger('rate', !p.bv, de ? 'Schon bewertet. Wähle ein anderes Produkt.' : 'Already assessed. Choose another product.');
        if (id === 'again') {
          anim = null;
          const mode = p.mode as Mode;
          if (mode === 'wuerfel') ctx.set({ ws: 0, vw: 'offen' });
          else if (mode === 'lotus') ctx.set({ dp: '0', ti: 0, vl: 'offen' });
          else if (mode === 'kohlenstoff') ctx.set({ co: false, vc: 'offen' });
          else if (mode === 'gold') ctx.set({ gm: false, gz: false, vg: 'offen' });
          else if (mode === 'bewertung') ctx.set({ bv: false, vr: 'offen' });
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
        if (anim) {
          anim.t += h;
          if (anim.t >= DUR[anim.kind]) finish(anim.kind);
        }
        // Kohlenstoff-Modelle drehen sich langsam; sonst pausieren, wenn nichts läuft
        if ((still() || p.mode !== 'kohlenstoff') && !anim && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        anim = null;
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
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'wuerfel') {
          drawCubeView(v, r, { step: step(), anim: prog('split'), ask: p.ask, guess: String(p.vw), simple: simple(), warn: w });
        } else if (mode === 'lotus') {
          const ds = dropState();
          drawLotusView(v, r, { id: surf(), tilt: tilt(), placed: ds > 0, rolled: ds === 2, fall: prog('fall'), roll: prog('roll'), ask: p.ask, guess: String(p.vl), simple: simple(), warn: w });
        } else if (mode === 'kohlenstoff') {
          drawCarbonView(v, r, { id: carbon(), rot: p.cr, on: !!p.co, anim: prog('current'), ask: p.ask, guess: String(p.vc), simple: simple(), warn: w });
        } else if (mode === 'gold') {
          const a = prog('make', 'salt');
          const ak = anim && (anim.kind === 'make' || anim.kind === 'salt') ? anim.kind : null;
          drawGoldView(v, r, { d: goldD(), made: !!p.gm, salt: !!p.gz, anim: a, animKind: ak, ask: p.ask, guess: String(p.vg), simple: simple(), warn: w });
        } else if (mode === 'bewertung') {
          drawRiskView(v, r, { id: product(), rated: !!p.bv, anim: prog('rate'), ask: p.ask, guess: String(p.vr), simple: simple(), warn: w });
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
