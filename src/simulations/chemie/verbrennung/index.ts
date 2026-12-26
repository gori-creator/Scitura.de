import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { loc, type View } from './common';
import { boundO2, burnDuration, burnTime, ELEMENT, ELEMENTS, fireDuration, fireState, FUEL, FUELS, MATERIALS, MAX_HUBS, o2Share, oxideBalance, SIZES, surface, syringeVolume, type ElementId, type FuelId, type Localized, type MaterialId, type Measure } from './model';
import { drawAir } from './scene-air';
import { drawFire, fireText } from './scene-fire';
import { drawOxide, OX_T } from './scene-oxide';
import { drawQuiz } from './scene-quiz';
import { drawSplit, sizeText, SPLIT_T_MAX } from './scene-split';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'feuer' | 'zerteilung' | 'oxide' | 'luft' | 'ueben';

/** Zeitraffer: Sekunden Modellzeit je Sekunde Echtzeit */
const FIRE_SPEED = 1.5;
const SPLIT_SPEED = 2;
const OX_SPEED = 1.2;
/** Hübe je Sekunde Echtzeit */
const HUB_SPEED = 0.8;

const fuelOptions = FUELS.map((f) => ({ value: f, label: FUEL[f].name }));
const elementOptions = ELEMENTS.map((e) => ({ value: e, label: ELEMENT[e].name }));
const sizeLabels: Localized[] = [L('1 cm (Block, Nagel)', '1 cm (block, nail)'), L('1 mm (Späne)', '1 mm (shavings)'), L('0,1 mm (Wolle, Sägemehl)', '0.1 mm (wool, sawdust)'), L('0,01 mm (Pulver, Staub)', '0.01 mm (powder, dust)')];

/**
 * Verbrennung und Oxidation auf drei Ebenen: Kerze unter dem Glas, Proben in
 * der Brennerflamme, Standzylinder mit Sauerstoff, Kolbenprober (Stoff);
 * Teilchen-Zoom in Flamme, Oberfläche, Oxid und Luft (Teilchen);
 * Branddreieck, Sauerstoffkurve, Oberflächenrechnung, Gleichungen und
 * Massenbilanz (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'verbrennung',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  // Foto des Bunsenbrenners (Runde 18); das Luftloch und die Flamme bleiben gezeichnet
  images: {
    bench: 'labortisch.webp',
    bunsenbrenner: 'bunsenbrenner.webp',
    kerze: 'kerze.webp',
    syringe: 'kolbenprober.webp',
    splint: 'holzspan.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'feuer', label: L('Feuer und Löschen', 'Fire and extinguishing') },
        { value: 'zerteilung', label: L('Zerteilungsgrad', 'Degree of division') },
        { value: 'oxide', label: L('Oxide: Verbrennen in Sauerstoff', 'Oxides: burning in oxygen') },
        { value: 'luft', label: L('Luft: Sauerstoffanteil bestimmen', 'Air: measuring the oxygen content') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'feuer',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'br', type: 'choice', label: L('Brennstoff', 'Fuel'), options: fuelOptions, default: 'kerze', visibleIf: (v) => v.mode === 'feuer' },
    { key: 'o2', type: 'number', label: L('Sauerstoffanteil', 'Oxygen content'), min: 15, max: 100, step: 1, default: 21, unit: '%', visibleIf: (v) => v.mode === 'feuer' && v.lvl === 'vertieft' },
    {
      key: 'lm',
      type: 'choice',
      label: L('Löschmaßnahme', 'Extinguishing method'),
      options: [
        { value: 'keine', label: L('keine (brennt)', 'none (burning)') },
        { value: 'deckel', label: L('Glas bzw. Deckel darüber', 'glass or lid over it') },
        { value: 'wasser', label: L('Wasser', 'water') },
        { value: 'weg', label: L('Brennstoff entfernen', 'remove the fuel') },
      ],
      default: 'keine',
      visibleIf: (v) => v.mode === 'feuer',
    },
    { key: 'gl', type: 'number', label: L('Volumen des Glases', 'Volume of the glass'), min: 0.25, max: 2, step: 0.25, default: 1, unit: 'L', visibleIf: (v) => v.mode === 'feuer' && v.lm === 'deckel' },
    { key: 'ft', type: 'number', label: L('Zeit seit dem Löschen', 'Time since extinguishing'), min: 0, max: 60, step: 1, default: 0, unit: 's', visibleIf: (v) => v.mode === 'feuer' && v.lm !== 'keine' },
    {
      key: 'mat',
      type: 'choice',
      label: L('Stoff', 'Material'),
      options: [
        { value: 'eisen', label: L('Eisen', 'iron') },
        { value: 'holz', label: L('Holz', 'wood') },
      ],
      default: 'eisen',
      visibleIf: (v) => v.mode === 'zerteilung',
    },
    { key: 'ka', type: 'choice', label: L('Größe der Stücke', 'Size of the pieces'), options: sizeLabels.map((label, i) => ({ value: String(i), label })), default: '2', visibleIf: (v) => v.mode === 'zerteilung' },
    { key: 'zt', type: 'number', label: L('Zeit in der Flamme', 'Time in the flame'), min: 0, max: SPLIT_T_MAX, step: 1, default: 4, unit: 's', visibleIf: (v) => v.mode === 'zerteilung' },
    { key: 'el', type: 'choice', label: L('Stoff', 'Substance'), options: elementOptions, default: 'mg', visibleIf: (v) => v.mode === 'oxide' },
    { key: 'm', type: 'number', label: L('Masse', 'Mass'), min: 0.1, max: 5, step: 0.1, default: 1, unit: 'g', visibleIf: (v) => v.mode === 'oxide' && v.lvl === 'vertieft' },
    { key: 'ot', type: 'number', label: L('Zeit seit dem Zünden', 'Time since ignition'), min: 0, max: OX_T, step: 1, default: OX_T, unit: 's', visibleIf: (v) => v.mode === 'oxide' },
    { key: 'wa', type: 'boolean', label: L('Produkt in Wasser mit Indikator', 'Product in water with indicator'), default: true, visibleIf: (v) => v.mode === 'oxide' },
    { key: 'v0', type: 'number', label: L('Luft am Anfang', 'Air at the start'), min: 50, max: 100, step: 10, default: 100, unit: 'mL', visibleIf: (v) => v.mode === 'luft' && v.lvl === 'vertieft' },
    { key: 'hub', type: 'number', label: L('Hübe über das Kupfer', 'Strokes over the copper'), min: 0, max: MAX_HUBS, step: 1, default: 0, visibleIf: (v) => v.mode === 'luft' },
    { key: 'gs', type: 'boolean', label: L('Glimmspanprobe', 'Glowing splint test'), default: true, visibleIf: (v) => v.mode === 'luft' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'feuer'
      ? L('„Anzünden“, dann eine Löschmaßnahme wählen. Welche Seite des Branddreiecks fällt weg?', '"Light", then choose a way to put the fire out. Which side of the fire triangle disappears?')
      : v.mode === 'zerteilung'
        ? L('Wähle die Größe der Stücke und halte sie mit „In die Flamme“ in den Brenner.', 'Choose the size of the pieces and hold them in the burner with "Into the flame".')
        : v.mode === 'oxide'
          ? L('„Zünden“ verbrennt den Stoff im Standzylinder mit Sauerstoff.', '"Ignite" burns the substance in the gas jar filled with oxygen.')
          : v.mode === 'luft'
            ? L('„Hub“ schiebt die Luft einmal über das glühende Kupfer.', '"Stroke" pushes the air over the glowing copper once.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'light', label: L('Anzünden', 'Light'), primary: true, visibleIf: (v) => v.mode === 'feuer' },
    { id: 'cover', label: L('Glas darüber', 'Glass over it'), visibleIf: (v) => v.mode === 'feuer' },
    { id: 'water', label: L('Wasser', 'Water'), visibleIf: (v) => v.mode === 'feuer' },
    { id: 'remove', label: L('Brennstoff weg', 'Remove fuel'), visibleIf: (v) => v.mode === 'feuer' },
    { id: 'flame', label: L('In die Flamme', 'Into the flame'), primary: true, visibleIf: (v) => v.mode === 'zerteilung' },
    { id: 'ignite', label: L('Zünden', 'Ignite'), primary: true, visibleIf: (v) => v.mode === 'oxide' },
    { id: 'stroke', label: L('Hub', 'Stroke'), primary: true, visibleIf: (v) => v.mode === 'luft' },
    { id: 'strokes', label: L('Bis zum Ende', 'To the end'), visibleIf: (v) => v.mode === 'luft' },
    { id: 'zero', label: L('Neue Luft', 'Fresh air'), visibleIf: (v) => v.mode === 'luft' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'glas', label: L('Kerze unter dem Glas erlischt', 'A candle under a glass goes out'), values: { mode: 'feuer', br: 'kerze', o2: 21, lm: 'deckel', gl: 1, ft: 8 } },
    { id: 'glas-gross', label: L('Großes Glas: Die Kerze brennt länger', 'Large glass: the candle burns longer'), values: { mode: 'feuer', br: 'kerze', o2: 21, lm: 'deckel', gl: 2, ft: 20, lvl: 'vertieft', nums: true } },
    { id: 'sauerstoff', label: L('Mehr Sauerstoff: Die Flamme wird größer', 'More oxygen: the flame grows'), values: { mode: 'feuer', br: 'kerze', o2: 60, lm: 'keine', lvl: 'vertieft' } },
    { id: 'fettbrand', label: L('Fettbrand: Wasser ist gefährlich', 'Fat fire: water is dangerous'), values: { mode: 'feuer', br: 'oel', o2: 21, lm: 'wasser', ft: 1 } },
    { id: 'deckel', label: L('Fettbrand richtig löschen: Deckel drauf', 'Putting out a fat fire: lid on'), values: { mode: 'feuer', br: 'oel', o2: 21, lm: 'deckel', gl: 0.25, ft: 6 } },
    { id: 'eisen', label: L('Eisennagel, Eisenwolle, Eisenpulver', 'Iron nail, steel wool, iron powder'), values: { mode: 'zerteilung', mat: 'eisen', ka: '2', zt: 4 } },
    { id: 'mehl', label: L('Mehlstaub verpufft', 'Flour dust deflagrates'), values: { mode: 'zerteilung', mat: 'holz', ka: '3', zt: 1 } },
    { id: 'magnesium', label: L('Magnesium verbrennt mit grellem Licht', 'Magnesium burns with a dazzling light'), values: { mode: 'oxide', el: 'mg', m: 1, ot: 4, wa: true } },
    { id: 'schwefel', label: L('Schwefel: saure Lösung', 'Sulfur: acidic solution'), values: { mode: 'oxide', el: 's', m: 1, ot: OX_T, wa: true } },
    { id: 'kohle', label: L('Holzkohle: Das Produkt ist ein Gas', 'Charcoal: the product is a gas'), values: { mode: 'oxide', el: 'c', m: 1.2, ot: OX_T, lvl: 'vertieft', nums: true } },
    { id: 'kolbenprober', label: L('Sauerstoffanteil der Luft mit dem Kolbenprober', 'Oxygen content of air with the gas syringe'), values: { mode: 'luft', v0: 100, hub: 10, gs: true } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasF'));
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

    // Zeitraffer: läuft der Ablauf, gilt runT statt des Zeitreglers
    let running = false;
    let runT = 0;
    let runEnd = 0;
    // Üben
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const fuel = (): FuelId => ((FUELS as readonly string[]).includes(p.br) ? (p.br as FuelId) : 'kerze');
    const measure = (): Measure => (['keine', 'deckel', 'wasser', 'weg'].includes(p.lm) ? (p.lm as Measure) : 'keine');
    const o2 = () => (simple() ? 21 : p.o2);
    const mat = (): MaterialId => ((MATERIALS as readonly string[]).includes(p.mat) ? (p.mat as MaterialId) : 'eisen');
    const size = () => SIZES[Math.max(0, Math.min(SIZES.length - 1, Number(p.ka) || 0))]!;
    const element = (): ElementId => ((ELEMENTS as readonly string[]).includes(p.el) ? (p.el as ElementId) : 'mg');
    const mass = () => (simple() ? 1 : p.m);
    const v0 = () => (simple() ? 100 : p.v0);
    /** aktuelle Zeit bzw. Hubzahl der Ansicht */
    const now = (key: 'ft' | 'zt' | 'ot' | 'hub') => (running ? runT : (p[key] as number));

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      updateReadouts();
      ctx.requestRender();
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
      let key = '–';
      const mode = p.mode as Mode;
      if (mode === 'feuer') {
        const st = fireState(fuel(), o2(), measure(), p.gl, now('ft'));
        ctx.readout('info', ctx.t(fireText({ fuel: fuel(), o2: o2(), measure: measure() }, st)));
        key = measure() === 'deckel' ? tr('rdOut', { t: fmt.num(burnTime(fuel(), p.gl, o2()), 1) }) : tr('rdTz', { t: fmt.num(FUEL[fuel()].tz, 0) });
        if (st.burning && measure() === 'deckel') key += ` · ${tr('rdO2', { o: fmt.num(st.o2, 1) })}`;
      } else if (mode === 'zerteilung') {
        const a = size();
        const d = burnDuration(mat(), a);
        ctx.readout('info', tr('rdSplit', { a: sizeText(fmt, a), s: fmt.num(surface(a), 0) }));
        key = d === null ? ctx.t('noSustain') : tr('rdDur', { t: fmt.num(d, d < 1 ? 2 : 1) });
      } else if (mode === 'oxide') {
        const e = ELEMENT[element()];
        const b = oxideBalance(element(), mass());
        ctx.readout('info', tr('rdOxide', { e: loc({ lang: ctx.lang } as View, e.name), o: loc({ lang: ctx.lang } as View, e.oxideName) }));
        key = tr('rdMass', { m: fmt.fixed(mass(), 1), x: fmt.fixed(b.oxide, 2) });
      } else if (mode === 'luft') {
        const n = now('hub');
        const V = syringeVolume(v0(), n);
        ctx.readout('info', tr('rdAir', { n: fmt.num(Math.floor(n), 0), v: fmt.num(V, 1) }));
        key = tr('rdShare', { s: fmt.num(o2Share(v0(), V), 1), b: fmt.num(boundO2(v0(), n), 1) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { feuer: 'canvasF', zerteilung: 'canvasZ', oxide: 'canvasO', luft: 'canvasL', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasF';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Ablauf im Zeitraffer von from bis end starten; ohne Bewegung gleich ans Ende */
    const start = (key: 'ft' | 'zt' | 'ot' | 'hub', from: number, end: number, extra: Record<string, string | number | boolean> = {}) => {
      runEnd = end;
      if (still()) {
        running = false;
        ctx.set({ ...extra, [key]: Math.round(end) });
        return;
      }
      running = true;
      runT = from;
      if (Object.keys(extra).length || p[key] !== from) ctx.set({ ...extra, [key]: from });
      play();
    };

    const fireAction = (m: Measure) => {
      const end = fireDuration(fuel(), o2(), m, p.gl);
      start('ft', 0, Math.min(60, end), { lm: m });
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
        // eigene Änderungen (beim Start eines Ablaufs) halten den Zeitraffer nicht an
        if (!fresh && source === 'input' && ['ft', 'zt', 'ot', 'hub', 'mode', 'br', 'o2', 'gl', 'mat', 'ka', 'el', 'v0'].some((k) => changed.has(k))) running = false;
        // Flammen und Teilchen bewegen sich weiter
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'light') {
          running = false;
          ctx.set({ lm: 'keine', ft: 0 });
          return;
        }
        if (id === 'cover') return fireAction('deckel');
        if (id === 'water') return fireAction('wasser');
        if (id === 'remove') return fireAction('weg');
        if (id === 'flame') return start('zt', 0, SPLIT_T_MAX);
        if (id === 'ignite') return start('ot', 0, OX_T);
        if (id === 'stroke') {
          const n = Math.min(MAX_HUBS, Math.floor(p.hub) + 1);
          if (p.hub >= MAX_HUBS) return;
          return start('hub', Math.floor(p.hub), n);
        }
        if (id === 'strokes') return start('hub', Math.floor(p.hub) >= MAX_HUBS ? 0 : Math.floor(p.hub), MAX_HUBS);
        if (id === 'zero') {
          running = false;
          if (p.hub !== 0) {
            ctx.set({ hub: 0 });
            return;
          }
        } else if (id === 'check') runCheck();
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
        if (running) {
          const speed = p.mode === 'feuer' ? FIRE_SPEED : p.mode === 'zerteilung' ? SPLIT_SPEED : p.mode === 'oxide' ? OX_SPEED : HUB_SPEED;
          runT = Math.min(runEnd, runT + h * speed);
          if (runT >= runEnd) {
            running = false;
            const key = p.mode === 'feuer' ? 'ft' : p.mode === 'zerteilung' ? 'zt' : p.mode === 'oxide' ? 'ot' : 'hub';
            if (p[key] !== Math.round(runEnd)) ctx.set({ [key]: Math.round(runEnd) });
          }
        }
        if (still() && !running) ctx.clock.pause();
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
          dpr: surfaceEl.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'feuer':
            drawFire(v, r, { fuel: fuel(), o2: o2(), measure: measure(), V: p.gl, t: now('ft'), numbers: numbers(), simple: simple() });
            break;
          case 'zerteilung':
            drawSplit(v, r, { mat: mat(), a: size(), t: now('zt'), numbers: numbers(), simple: simple() });
            break;
          case 'oxide':
            drawOxide(v, r, { el: element(), m: mass(), t: now('ot'), water: p.wa, numbers: numbers(), simple: simple() });
            break;
          case 'luft':
            drawAir(v, r, { V0: v0(), n: now('hub'), splint: p.gs, numbers: numbers(), simple: simple() });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
            break;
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
