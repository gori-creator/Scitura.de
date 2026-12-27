import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { GHS_INFO } from '../../../sim-core/chem';
import { type View } from './common';
import {
  airbagGas,
  amountUnit,
  chosenCodes,
  dust,
  energyJ,
  FUELS,
  fuel,
  isFuel,
  isSubstance,
  isTox,
  powerW,
  SIGNAL_NAME,
  scaledDoseMg,
  SUBSTANCES,
  substance,
  timeFromExp,
  TOX,
  tox,
  type Localized,
  type Signal,
} from './model';
import { drawBoomView, type Part } from './scene-boom';
import { drawKennView } from './scene-kenn';
import { drawQuiz } from './scene-quiz';
import { drawToxView } from './scene-tox';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'kenn' | 'gift' | 'boom' | 'ueben';

const PIC_KEYS = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'] as const;
/** Dauer der Gasbildung in Zeitlupe und Pause danach (s) */
const GAS_RUN = 2.4;
const GAS_HOLD = 1.6;

/**
 * Gefahrstoffe und Kennzeichnung (Klasse 7–10): GHS-Piktogramme und Signalwörter
 * Stoffen zuordnen, Giftigkeit als LD50 hochrechnen und vergleichen, und
 * verstehen, warum eine Explosion gefährlich ist (viel Gas, sehr schnell).
 * Keine Herstellung, keine Mischungen oder Mengen von Sprengstoffen.
 */
export default defineSimulation({
  id: 'gefahrstoffe',
  animated: true,
  animatedIf: (v) => v.mode === 'boom' && v.ex === 'gas',
  layout: { aspect: 1.65, aspectNarrow: 0.58 },
  groups: [{ id: 'pic', label: L('Piktogramme wählen', 'Choose pictograms') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kenn', label: L('Kennzeichnung', 'Labelling') },
        { value: 'gift', label: L('Giftigkeit (LD50)', 'Toxicity (LD50)') },
        { value: 'boom', label: L('Explosion', 'Explosion') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'kenn',
    },
    // Kennzeichnung
    { key: 'st', type: 'choice', label: L('Stoff', 'Substance'), options: SUBSTANCES.map((s) => ({ value: s.id, label: s.name })), default: 'spiritus', visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g1', type: 'boolean', group: 'pic', label: L('1: Explodierende Bombe', '1: Exploding bomb'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g2', type: 'boolean', group: 'pic', label: L('2: Flamme', '2: Flame'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g3', type: 'boolean', group: 'pic', label: L('3: Flamme über einem Kreis', '3: Flame over circle'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g4', type: 'boolean', group: 'pic', label: L('4: Gasflasche', '4: Gas cylinder'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g5', type: 'boolean', group: 'pic', label: L('5: Ätzwirkung', '5: Corrosion'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g6', type: 'boolean', group: 'pic', label: L('6: Totenkopf', '6: Skull and crossbones'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g7', type: 'boolean', group: 'pic', label: L('7: Ausrufezeichen', '7: Exclamation mark'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g8', type: 'boolean', group: 'pic', label: L('8: Gesundheitsgefahr', '8: Health hazard'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    { key: 'g9', type: 'boolean', group: 'pic', label: L('9: Umwelt', '9: Environment'), default: false, visibleIf: (v) => v.mode === 'kenn' },
    {
      key: 'sw',
      type: 'choice',
      label: L('Signalwort', 'Signal word'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'none', label: SIGNAL_NAME.none },
        { value: 'warning', label: SIGNAL_NAME.warning },
        { value: 'danger', label: SIGNAL_NAME.danger },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'kenn',
    },
    { key: 'ls', type: 'boolean', label: L('Auflösung zeigen', 'Show answer'), default: false, spoiler: true, visibleIf: (v) => v.mode === 'kenn' },
    // Giftigkeit
    { key: 'ds', type: 'choice', label: L('Stoff', 'Substance'), options: TOX.map((t) => ({ value: t.id, label: t.name })), default: 'koffein', visibleIf: (v) => v.mode === 'gift' },
    { key: 'kg', type: 'number', label: L('Körpermasse', 'Body mass'), min: 20, max: 100, step: 1, default: 70, unit: 'kg', visibleIf: (v) => v.mode === 'gift' },
    // Explosion
    {
      key: 'ex',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'gas', label: L('Aus Feststoff wird Gas', 'Solid becomes gas') },
        { value: 'zeit', label: L('Verbrennen oder explodieren', 'Burning or exploding') },
        { value: 'staub', label: L('Staub: Oberfläche', 'Dust: surface') },
      ],
      default: 'gas',
      visibleIf: (v) => v.mode === 'boom',
    },
    { key: 'm', type: 'number', label: L('Masse Natriumazid', 'Mass of sodium azide'), min: 10, max: 100, step: 5, default: 65, unit: 'g', visibleIf: (v) => v.mode === 'boom' && v.ex === 'gas' },
    { key: 'tg', type: 'number', label: L('Gastemperatur', 'Gas temperature'), min: 20, max: 600, step: 5, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'boom' && v.ex === 'gas' },
    { key: 'se', type: 'choice', label: L('Stoff', 'Substance'), options: FUELS.map((f) => ({ value: f.id, label: f.name })), default: 'benzin', visibleIf: (v) => v.mode === 'boom' && v.ex === 'zeit' },
    { key: 'te', type: 'number', label: L('Zeit der Freisetzung (Zehnerpotenz, in s)', 'Release time (power of ten, in s)'), min: -5, max: 3, step: 0.5, default: 2, visibleIf: (v) => v.mode === 'boom' && v.ex === 'zeit' },
    { key: 'ka', type: 'number', label: L('Teilung: Kante durch 10 hoch …', 'Division: edge divided by 10 to the …'), min: 0, max: 4, step: 0.5, default: 2, visibleIf: (v) => v.mode === 'boom' && v.ex === 'staub' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kenn'
      ? v.ls
        ? L('Die Lösung mit den vollständigen Gefahrenhinweisen steht unter „Ergebnisse“.', 'The answer with the full hazard statements is under “Results”.')
        : L('Piktogramme antippen, Signalwort wählen, dann „Auflösung zeigen“.', 'Tap pictograms, choose the signal word, then “Show answer”.')
      : v.mode === 'gift'
        ? L('Stoff in der Liste antippen, Körpermasse einstellen. Tierversuchswert, nicht auf Menschen übertragbar.', 'Tap a substance in the list, set the body mass. Animal test value, not transferable to humans.')
        : v.mode === 'boom'
          ? L('Teil wählen und die Regler bewegen; in „Aus Feststoff wird Gas“ gibt es Abspielen.', 'Choose a part and move the sliders; “Solid becomes gas” has Play.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'clear', label: L('Auswahl löschen', 'Clear choice'), visibleIf: (v) => v.mode === 'kenn' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'spiritus', label: L('Brennspiritus: Flamme und Ausrufezeichen', 'Methylated spirits: flame and exclamation mark'), values: { mode: 'kenn', st: 'spiritus', g2: true, g7: true, sw: 'danger', ls: true } },
    { id: 'abfluss', label: L('Abflussreiniger: ätzend', 'Drain cleaner: corrosive'), values: { mode: 'kenn', st: 'abfluss', g5: true, sw: 'danger', ls: true } },
    { id: 'benzin', label: L('Benzin: vier Piktogramme', 'Petrol: four pictograms'), values: { mode: 'kenn', st: 'benzin', g2: true, g7: true, g8: true, g9: true, sw: 'danger', ls: true } },
    { id: 'h2o2-3', label: L('Wasserstoffperoxid 3 %: keine Kennzeichnung', 'Hydrogen peroxide 3 %: no labelling'), values: { mode: 'kenn', st: 'h2o2-3', sw: 'none', ls: true } },
    { id: 'h2o2-30', label: L('Wasserstoffperoxid 30 %: ätzend', 'Hydrogen peroxide 30 %: corrosive'), values: { mode: 'kenn', st: 'h2o2-30', g5: true, g7: true, sw: 'danger', ls: true } },
    { id: 'salz', label: L('Kochsalz: keine Kennzeichnung', 'Table salt: no labelling'), values: { mode: 'kenn', st: 'kochsalz', sw: 'none', ls: true } },
    { id: 'koffein', label: L('LD50 Koffein, 70 kg', 'LD50 caffeine, 70 kg'), values: { mode: 'gift', ds: 'koffein', kg: 70 } },
    { id: 'kochsalz', label: L('LD50 Kochsalz: auch Salz hat einen LD50', 'LD50 table salt: salt has an LD50 too'), values: { mode: 'gift', ds: 'kochsalz', kg: 70 } },
    { id: 'nikotin', label: L('LD50 Nikotin: ganz links auf der Skala', 'LD50 nicotine: far left on the scale'), values: { mode: 'gift', ds: 'nikotin', kg: 70 } },
    { id: 'airbag', label: L('Airbag: 65 g Feststoff werden 37 L Gas', 'Airbag: 65 g of solid become 37 L of gas'), values: { mode: 'boom', ex: 'gas', m: 65, tg: 25 } },
    { id: 'heiss', label: L('Heißes Gas braucht mehr Platz (300 °C)', 'Hot gas needs more space (300 °C)'), values: { mode: 'boom', ex: 'gas', m: 65, tg: 300 } },
    { id: 'benzin-zeit', label: L('Benzin brennt: 43 MJ in 100 s', 'Petrol burns: 43 MJ in 100 s'), values: { mode: 'boom', ex: 'zeit', se: 'benzin', te: 2 } },
    { id: 'tnt-zeit', label: L('Sprengstoff: 4 MJ in 10 µs', 'Explosive: 4 MJ in 10 µs'), values: { mode: 'boom', ex: 'zeit', se: 'tnt', te: -5 } },
    { id: 'staub', label: L('Mehlstaub: 1 000-fache Oberfläche', 'Flour dust: 1,000 times the surface'), values: { mode: 'boom', ex: 'staub', ka: 3 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    vitc: 'vitamin-c.webp',
    tabletten: 'tabletten-weiss.webp',
    kochsalz: 'kochsalz.webp',
    essig: 'essig.webp',
    ethanol: 'ethanol.webp',
    propan: 'propangasflasche.webp',
    laborflasche: 'laborflasche.webp',
    tropfflasche: 'tropfflasche.webp',
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasK'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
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

    let time = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const still = () => prefersReducedMotion();
    const mode = () => p.mode as Mode;
    const part = (): Part => (p.ex === 'zeit' ? 'zeit' : p.ex === 'staub' ? 'staub' : 'gas');
    const flags = (): boolean[] => PIC_KEYS.map((k) => !!p[k]);
    const signal = (): Signal | 'open' => (p.sw === 'none' || p.sw === 'warning' || p.sw === 'danger' ? p.sw : 'open');
    const phase = (): number => {
      if (still() || time <= 0) return 1;
      const cycle = GAS_RUN + GAS_HOLD;
      return Math.min(1, (time % cycle) / GAS_RUN);
    };

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      const [kind, val] = id.split(':');
      if (kind === 'pic' && val) {
        const k = PIC_KEYS[Number(val) - 1];
        if (k) ctx.set({ [k]: !p[k] });
      } else if (kind === 'sig' && (val === 'none' || val === 'warning' || val === 'danger')) {
        ctx.set({ sw: val });
      } else if (kind === 'tox' && val && isTox(val)) {
        ctx.set({ ds: val });
      } else if (kind === 'fuel' && val && isFuel(val)) {
        ctx.set({ se: val, te: fuel(val).typicalExp });
      }
    }

    const keyAnswer = (): string => {
      const s = substance(p.st);
      const names = s.pictograms.length ? s.pictograms.map((c) => GHS_INFO[c].short[ctx.lang]).join(', ') : tx('keine Piktogramme', 'no pictograms');
      const summary = tr('rdKey', { p: names, s: SIGNAL_NAME[s.signal][ctx.lang] });
      const hazards = s.hazards.map(({ code, text }) => `${code}: ${text[ctx.lang]}`);
      return [summary, ...hazards].join('. ');
    };

    function updateReadouts(): void {
      const m = mode();
      let info = '–';
      let key: string | null = null;
      if (m === 'kenn') {
        const n = chosenCodes(flags()).length;
        info = tr('rdKenn', { n, s: signal() === 'open' ? tx('offen', 'open') : SIGNAL_NAME[signal() as Signal][ctx.lang] });
        key = keyAnswer();
      } else if (m === 'gift') {
        const t = tox(p.ds);
        const a = amountUnit(scaledDoseMg(t.ld50, p.kg));
        info = tr('rdGift', { x: t.name[ctx.lang].replace(/ \(.*\)$/, ''), l: fmt.num(t.ld50, 0), d: `${fmt.sig(a.value, 3)} ${a.unit} (${fmt.num(p.kg, 0)} kg)` });
      } else if (m === 'boom') {
        if (p.ex === 'gas') {
          const r = airbagGas(p.m, p.tg);
          info = tr('rdGas', { f: fmt.sig(r.factor, 3), m: fmt.num(p.m, 0), v: fmt.sig(r.vGas, 3) });
        } else if (p.ex === 'zeit') {
          const f = fuel(p.se);
          const t = timeFromExp(p.te);
          const P = powerW(f, t);
          const pt = P >= 1e9 ? `${fmt.sig(P / 1e9, 3)} GW` : P >= 1e6 ? `${fmt.sig(P / 1e6, 3)} MW` : P >= 1e3 ? `${fmt.sig(P / 1e3, 3)} kW` : `${fmt.sig(P, 3)} W`;
          const tt = t >= 1 ? `${fmt.sig(t, 3)} s` : t >= 1e-3 ? `${fmt.sig(t * 1e3, 3)} ms` : `${fmt.sig(t * 1e6, 3)} µs`;
          info = tr('rdZeit', { e: fmt.num(energyJ(f) / 1e6, 3), t: tt, p: pt });
        } else {
          const d = dust(p.ka);
          info = tr('rdStaub', { a: fmt.sig(d.areaCm2, 3), f: fmt.sig(d.factor, 3) });
        }
      } else {
        info = tr('rdQuiz', { k: score.right, n: score.total, s: score.streak });
      }
      ctx.readout('info', info);
      ctx.readout('key', key);
    }

    const canvasLabel = () => {
      const k = { kenn: 'canvasK', gift: 'canvasG', boom: 'canvasB', ueben: 'canvasQ' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (source === 'input') {
          // Anderer Stoff: neue Aufgabe, Auswahl von vorn
          if (changed.has('st')) ctx.set({ g1: false, g2: false, g3: false, g4: false, g5: false, g6: false, g7: false, g8: false, g9: false, sw: 'offen', ls: false });
          // anderer Brennstoff: typische Zeit als Ausgangspunkt
          if (changed.has('se') && !changed.has('te')) ctx.set({ te: fuel(p.se).typicalExp });
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'clear') {
          ctx.set({ g1: false, g2: false, g3: false, g4: false, g5: false, g6: false, g7: false, g8: false, g9: false, sw: 'offen', ls: false });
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
        time += Math.min(dt, 0.05);
        if (still()) ctx.clock.pause();
      },
      resetTime() {
        time = 0;
      },
      render() {
        const g = surface.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          time,
          still: still(),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
        };
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode() === 'kenn') {
          drawKennView(v, r, { id: isSubstance(p.st) ? p.st : 'spiritus', chosen: flags(), signal: signal(), solved: !!p.ls });
        } else if (mode() === 'gift') {
          drawToxView(v, r, { id: isTox(p.ds) ? p.ds : 'koffein', kg: p.kg });
        } else if (mode() === 'boom') {
          drawBoomView(v, r, { part: part(), m: p.m, tg: p.tg, phase: phase(), time, fuel: isFuel(p.se) ? p.se : 'benzin', te: p.te, ka: p.ka });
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
      destroy: () => surface.destroy(),
    };
  },
});
