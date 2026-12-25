import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { type Lang, type Mode, type Params, type View } from './common';
import { addend, bracketText, chipPlan, expandBracket, makeExpr, product, quotient, sceneOf, sign, sumText, tempAfter, balanceAfter, type Expr, type SceneId } from './model';
import { PRESETS } from './presets';
import { drawAlltagScene } from './scene-alltag';
import { drawKlammerScene } from './scene-klammer';
import { drawLineViews } from './scene-line';
import { drawChipScene, opOf } from './scene-plaettchen';
import { drawPunktScene } from './scene-punkt';
import { drawQuiz } from './scene-quiz';
import { drawTafelScene } from './scene-tafel';
import { drawVieleScene } from './scene-viele';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { drawStrip, IMAGES, type ImageKey } from './tiles';

const L = (de: string, en: string) => ({ de, en });
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

const NOTE_KEY = { start: 'pStart', dot: 'pDot', signs: 'pSigns', sum: 'pSum' } as const;

/** Fotos unter der Zeichnung, je Ansicht und Situation. */
const STRIP: Record<Exclude<Mode, 'ueben' | 'alltag'>, ImageKey[]> = {
  strahl: ['frosch', 'sanduhr', 'plaettchen', 'preisschild'],
  muster: ['schneefeld', 'gefrierfach', 'kuehlschrank', 'eiswuerfel'],
  schulden: ['schuldschein', 'sparschwein', 'geldbeutel', 'muenzen'],
  teilen: ['muenzen', 'kassenbon', 'preisschild', 'geldbeutel'],
  tafel: ['plaettchen', 'sanduhr', 'eiswuerfel', 'preisschild'],
  viele: ['plaettchen', 'muenzen', 'eiswuerfel', 'sanduhr'],
  punkt: ['kassenbon', 'preisschild', 'muenzen', 'geldbeutel'],
  klammer: ['geldbeutel', 'kassenbon', 'preisschild', 'muenzen'],
  plaettchen: ['plaettchen', 'sparschwein', 'eiswuerfel', 'geldbeutel'],
};
const SCENE_STRIP: Record<SceneId, ImageKey[]> = {
  temp: ['fensterthermometer', 'eiswuerfel', 'gefrierfach', 'schneefeld'],
  tauch: ['tauchroboter', 'meer', 'tauchmaske', 'hoehenmesser'],
  lift: ['glasaufzug', 'aufzugtasten', 'aufzuginnen', 'sanduhr'],
  konto: ['kontoauszug', 'sparbuch', 'sparschwein', 'geldbeutel'],
};

/**
 * Vorzeichenregeln: Sprünge am Zahlenstrahl mit Gegenzahl, Permanenzprinzip,
 * Schuldenmodell, Plättchen (Rechen- und Vorzeichen), Division,
 * Einmaleins-Tafel, viele Faktoren und Potenzen, Änderung mal Zeit im Alltag,
 * Punkt vor Strich, Klammern und Üben mit 12 Aufgabenarten.
 */
export default defineSimulation({
  id: 'vorzeichenregeln',
  images: { thermo: 'thermometer.webp', ...IMAGES },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.58 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'strahl', label: L('Zahlenstrahl', 'Number line') },
        { value: 'muster', label: L('Muster fortsetzen', 'Continue the pattern') },
        { value: 'schulden', label: L('Schuldenmodell', 'Debt model') },
        { value: 'plaettchen', label: L('Plättchen: Rechen- und Vorzeichen', 'Counters: operation and number signs') },
        { value: 'teilen', label: L('Dividieren', 'Dividing') },
        { value: 'tafel', label: L('Einmaleins-Tafel mit Vorzeichen', 'Times table with signs') },
        { value: 'viele', label: L('Viele Faktoren und Potenzen', 'Many factors and powers') },
        { value: 'alltag', label: L('Alltag: Änderung mal Zeit', 'Everyday: change times time') },
        { value: 'punkt', label: L('Punkt vor Strich mit Vorzeichen', 'Order of operations with signs') },
        { value: 'klammer', label: L('Klammern auflösen', 'Removing brackets') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'strahl',
      display: 'menu',
    },
    { key: 'a', type: 'number', label: L('erster Faktor a', 'first factor a'), min: -6, max: 6, step: 1, default: -3, visibleIf: is('strahl', 'muster', 'tafel') },
    { key: 'b', type: 'number', label: L('zweiter Faktor b', 'second factor b'), min: -6, max: 6, step: 1, default: -4, visibleIf: is('strahl', 'muster', 'tafel') },
    { key: 'nf', type: 'number', label: L('Anzahl der Faktoren', 'Number of factors'), min: 2, max: 8, step: 1, default: 5, visibleIf: is('viele') },
    { key: 'nn', type: 'number', label: L('davon negativ', 'of which negative'), min: 0, max: 8, step: 1, default: 3, visibleIf: is('viele') },
    { key: 'fv', type: 'number', label: L('Betrag jedes Faktors', 'Size of each factor'), min: 1, max: 3, step: 1, default: 2, visibleIf: is('viele') },
    {
      key: 'sz',
      type: 'choice',
      label: L('Situation', 'Situation'),
      options: [
        { value: 'temp', label: L('Temperatur', 'Temperature') },
        { value: 'tauch', label: L('Tauchroboter', 'Diving robot') },
        { value: 'lift', label: L('Aufzug', 'Lift') },
        { value: 'konto', label: L('Konto', 'Account') },
      ],
      default: 'temp',
      visibleIf: is('alltag'),
    },
    { key: 'ts', type: 'number', label: L('Stand jetzt', 'Value now'), min: -10, max: 20, step: 1, default: 2, visibleIf: is('alltag') },
    { key: 'rt', type: 'number', label: L('Änderung je Zeitschritt', 'Change per time step'), min: -5, max: 5, step: 1, default: -3, visibleIf: is('alltag') },
    { key: 'hh', type: 'number', label: L('Zeitschritte (− = vorher)', 'Time steps (− = earlier)'), min: -6, max: 6, step: 1, default: -4, visibleIf: is('alltag') },
    { key: 'ex', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('punkt') },
    { key: 'kf', type: 'number', label: L('Faktor vor der Klammer', 'Factor in front of the bracket'), min: -4, max: 4, step: 1, default: -1, visibleIf: is('klammer') },
    { key: 'k1', type: 'number', label: L('erster Summand', 'first term'), min: -9, max: 9, step: 1, default: 3, visibleIf: is('klammer') },
    { key: 'k2', type: 'number', label: L('zweiter Summand', 'second term'), min: -9, max: 9, step: 1, default: -5, visibleIf: is('klammer') },
    { key: 'k3', type: 'number', label: L('dritter Summand', 'third term'), min: -9, max: 9, step: 1, default: 1, visibleIf: is('klammer') },
    { key: 'pa', type: 'number', label: L('erste Zahl', 'first number'), min: -9, max: 9, step: 1, default: 2, visibleIf: is('plaettchen') },
    {
      key: 'po',
      type: 'choice',
      label: L('Rechenzeichen', 'Operation'),
      options: [
        { value: 'plus', label: L('+ addieren', '+ add') },
        { value: 'minus', label: L('− subtrahieren', '− subtract') },
      ],
      default: 'minus',
      display: 'buttons',
      visibleIf: is('plaettchen'),
    },
    { key: 'pb', type: 'number', label: L('zweite Zahl', 'second number'), min: -9, max: 9, step: 1, default: -4, visibleIf: is('plaettchen') },
    { key: 'dq', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'da', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
    { key: 'st', type: 'number', label: L('Kontostand vorher', 'Balance before'), min: -40, max: 40, step: 5, default: -20, unit: '€', visibleIf: is('schulden') },
    { key: 'k', type: 'number', label: L('Karten: dazu (+) oder weg (−)', 'Cards: added (+) or removed (−)'), min: -6, max: 6, step: 1, default: -3, visibleIf: is('schulden') },
    { key: 'w', type: 'number', label: L('Wert einer Karte (− = Schuldschein)', 'Value of one card (− = IOU)'), min: -6, max: 6, step: 1, default: -5, unit: '€', visibleIf: is('schulden') },
    { key: 'dd', type: 'number', label: L('Dividend', 'Dividend'), min: -36, max: 36, step: 1, default: -12, visibleIf: is('teilen') },
    { key: 'dv', type: 'number', label: L('Divisor', 'Divisor'), min: -6, max: 6, step: 1, default: 3, visibleIf: is('teilen') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      strahl: L('Ein negativer erster Faktor bedeutet: erst springen, dann an der Null spiegeln (Gegenzahl).', 'A negative first factor means: jump first, then reflect at zero (opposite number).'),
      muster: L('Geht der erste Faktor um 1 nach unten, ändert sich das Ergebnis immer um denselben Betrag. Setze das Muster über die Null hinaus fort.', 'When the first factor goes down by 1, the result always changes by the same amount. Continue the pattern past zero.'),
      schulden: L('Überlege: Was passiert mit dem Konto, wenn Schuldscheine gestrichen werden?', 'Think: what happens to the account when IOUs are cancelled?'),
      plaettchen: L('Das Rechenzeichen sagt, was man tut. Das Vorzeichen sagt, welche Plättchen es sind. Ein + und ein − heben sich auf.', 'The operation sign says what you do. The number sign says which counters they are. A + and a − cancel out.'),
      teilen: L('Dividieren ist die Umkehrung des Multiplizierens. Deshalb gelten dieselben Vorzeichenregeln.', 'Dividing undoes multiplying, so the same sign rules apply.'),
      tafel: L('Tippe ein Feld an. Vergleiche die vier Viertel der Tafel.', 'Tap a cell. Compare the four quarters of the table.'),
      viele: L('Zähle die Minuszeichen: Bei einer geraden Anzahl ist das Produkt positiv, bei einer ungeraden negativ.', 'Count the minus signs: with an even number the product is positive, with an odd number negative.'),
      alltag: L('Änderung je Zeitschritt mal Zahl der Zeitschritte. „Vorher“ zählt negativ. Die Situationen sind erfunden und rechnen mit gleichmäßiger Änderung.', 'Change per time step times number of time steps. “Earlier” counts as negative. The situations are made up and assume a steady change.'),
      punkt: L('Erst Mal und Geteilt, dann Plus und Minus. Rechen- und Vorzeichen fasst man zusammen: + (−3) wird − 3, − (−3) wird + 3.', 'Multiply and divide first, then add and subtract. Combine operation and sign: + (−3) becomes − 3, − (−3) becomes + 3.'),
      klammer: L('Jeder Summand in der Klammer wird mit dem Faktor multipliziert. Bei einem negativen Faktor klappt jedes Vorzeichen um.', 'Every term in the bracket is multiplied by the factor. With a negative factor, every sign flips.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.strahl;
  },
  actions: [
    { id: 'pnext', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('punkt') },
    { id: 'pback', label: L('Von vorn', 'Start again'), visibleIf: is('punkt') },
    { id: 'pnew', label: L('Neue Aufgabe', 'New task'), visibleIf: is('punkt') },
    { id: 'dcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'dnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  readouts: [
    { key: 'term', label: L('Aufgabe', 'Task') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'rule', label: L('Regel', 'Rule') },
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
      mode: mode(),
      lang,
      fmt: ctx.fmt,
      say,
      tr,
      veiled: ctx.isHidden('res'),
      image: (k) => ctx.images.get(k) ?? null,
      hit: (id, r, label) => hits.push({ id, r, label }),
    });

    /* ---------- Animation ----------
       Eine Animation pro Ansicht, Fortschritt ta von 0 bis 1. Sie startet beim
       Wechsel der Ansicht, bei einem Beispiel und mit dem Knopf „Abspielen“
       unten in der Leiste. Bei reduzierter Bewegung steht sofort das Endbild. */
    let ta = 1;
    let playing = false;
    const DURATION: Record<Mode, number> = { strahl: 4.2, muster: 4.5, schulden: 3.6, plaettchen: 4.8, teilen: 4.2, tafel: 3.2, viele: 4.2, alltag: 3, punkt: 4.5, klammer: 2.6, ueben: 0.6 };
    function startAnim(): void {
      if (prefersReducedMotion()) {
        ta = 1;
        playing = false;
        return;
      }
      ta = 0;
      playing = true;
      if (!ctx.clock.playing) ctx.clock.play();
    }
    function stopAnim(): void {
      ta = 1;
      playing = false;
    }
    // „Abspielen“ in der Leiste: Animation von vorn
    const offClock = ctx.clock.onChange((on) => {
      if (on && !playing) {
        startAnim();
        ctx.requestRender();
      }
    });

    /* ---------- Zustand ---------- */
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let expr: Expr = makeExpr(1);
    let pStep = 0;

    const n = (x: number, d = 0) => ctx.fmt.num(x === 0 ? 0 : x, d);
    const par = (x: number, d = 0) => (x < 0 ? `(${n(x, d)})` : n(x, d));
    const qDec = (q: number) => (ctx.fmt.isExact(q, 0) ? 0 : 2);
    const ruleOf = (s: number, zero = 'ruleZero') => (s === 0 ? ctx.t(zero) : ctx.t(s > 0 ? 'ruleSame' : 'ruleDiff'));

    function readouts(): [string, string, string] {
      const m = mode();
      const veil = ctx.isHidden('res');
      if (m === 'punkt') return [expr.steps[0]!, `= ${expr.steps[expr.steps.length - 1]}`, ctx.t(NOTE_KEY[expr.notes[pStep]!])];
      if (m === 'klammer') {
        const t = [p.k1, p.k2, p.k3];
        return [bracketText(p.kf, t), `= ${sumText(expandBracket(p.kf, t))} = ${n(p.kf * (t[0]! + t[1]! + t[2]!))}`, tr(p.kf === -1 ? 'kFlip' : p.kf === 1 ? 'kKeep' : 'kRule', { k: par(p.kf) })];
      }
      if (m === 'viele') {
        const nn = Math.min(p.nn, p.nf);
        const f = Array.from({ length: p.nf }, (_, i) => (i < nn ? -p.fv : p.fv));
        return [f.map((x, i) => (i ? par(x) : n(x))).join(' · '), `= ${n(product(f))}`, tr(nn % 2 === 0 ? 'vEven' : 'vOdd', { k: nn })];
      }
      if (m === 'alltag') {
        const sz = sceneOf(p.sz);
        return [tr(`aText_${sz}`, { r: par(p.rt), h: par(p.hh), d: veil ? '?' : tr(`val_${sz}`, { v: n(p.rt * p.hh) }) }), tr(`aRes_${sz}`, { t: n(tempAfter(p.ts, p.rt, p.hh)) }), ruleOf(sign(p.rt) * sign(p.hh))];
      }
      if (m === 'ueben') return [task.question[lang], solved() ? (task.options ? task.options[task.answer - 1]![lang] : `${n(task.answer)} ${task.unit}`) : '–', `${say('Punkte', 'Score')}: ${score.right} / ${score.total}, ${say('Serie', 'streak')} ${score.streak}`];
      if (m === 'plaettchen') {
        const op = opOf(p.po);
        const res = chipPlan(p.pa, op, p.pb).result;
        const s = op === 'plus' ? '+' : '−';
        return [`${par(p.pa)} ${s} ${par(p.pb)}`, op === 'plus' ? `= ${n(res)}` : `= ${par(p.pa)} + ${par(addend(op, p.pb))} = ${n(res)}`, ctx.t(op === 'plus' ? 'rulePlus' : 'ruleMinus')];
      }
      if (m === 'teilen') {
        const q = quotient(p.dd, p.dv);
        return [`${n(p.dd)} : ${par(p.dv)}`, q === null ? ctx.t('divZero') : `${ctx.fmt.rel(q, 2)} ${n(q, qDec(q))}`, p.dv === 0 ? ctx.t('divZero') : ruleOf(sign(p.dd) * sign(p.dv), 'ruleZeroDiv')];
      }
      if (m === 'schulden') return [`${n(p.st)} + ${par(p.k)} · ${par(p.w)}`, `= ${tr('euro', { v: n(balanceAfter(p.st, p.k, p.w)) })}`, ruleOf(sign(p.k) * sign(p.w))];
      return [`${par(p.a)} · ${par(p.b)}`, `= ${n(p.a * p.b)}`, ruleOf(sign(p.a) * sign(p.b))];
    }

    const solved = () => verdict === 'ok' || (verdict === 'no' && tries >= 2);
    const CANVAS_KEY: Partial<Record<Mode, string>> = { punkt: 'canvasP', klammer: 'canvasK', plaettchen: 'canvasC', ueben: 'canvasQ' };

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(CANVAS_KEY[mode()] ?? 'canvas'));
      const [term, res, rule] = readouts();
      ctx.readout('term', term);
      ctx.readout('res', res);
      // verdeckt: die Regel würde das Vorzeichen verraten
      ctx.readout('rule', ctx.isHidden('res') && mode() !== 'ueben' ? say('Erst selbst überlegen.', 'Think first.') : rule);
      ctx.requestRender();
    }

    function check(): void {
      const res = checkTask(task, p.da);
      const done = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || done) return;
      tries++;
      if (tries === 1) {
        score.total++;
        if (res === 'ok') {
          score.right++;
          score.streak++;
        } else score.streak = 0;
      }
      ctx.announce(res === 'ok' ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    function tap(id: string): void {
      const [key, x, y] = id.split(':') as [string, string, string?];
      if (key === 'da') ctx.set({ da: x });
      else if (key === 't') ctx.set({ a: Number(x), b: Number(y) });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
      onTap: tap,
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('dq') && !changed.has('da')) ctx.set({ da: '' });
        if (first || changed.has('dq')) {
          task = makeTask(p.dq);
          verdict = null;
          tries = 0;
        }
        if (changed.has('da') && verdict !== 'ok') verdict = null;
        if (first || changed.has('ex')) {
          expr = makeExpr(p.ex);
          pStep = 0;
        }
        // Neue Ansicht oder Beispiel: Animation läuft einmal ab. Beim Ziehen an Reglern steht das Endbild.
        if (source !== 'init' && (changed.has('mode') || source === 'replace') && mode() !== 'ueben') startAnim();
        else if (source !== 'init' && changed.size > 0 && !changed.has('da') && !changed.has('dq')) stopAnim();
        refresh();
      },
      action(id) {
        if (id === 'pnext') pStep = Math.min(expr.steps.length - 1, pStep + 1);
        else if (id === 'pback') pStep = 0;
        else if (id === 'pnew') {
          ctx.set({ ex: p.ex >= 99 ? 1 : p.ex + 1 });
          return;
        } else if (id === 'dcheck') check();
        else if (id === 'dnext') {
          ctx.set({ dq: p.dq >= MAX_TASK ? 1 : p.dq + 1, da: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!playing) {
          ctx.clock.pause();
          return;
        }
        ta = Math.min(1, ta + dt / DURATION[mode()]);
        // Punkt vor Strich: die Schritte laufen mit der Animation durch
        if (mode() === 'punkt') {
          const s = Math.min(expr.steps.length - 1, Math.floor(ta * expr.steps.length));
          if (s !== pStep) {
            pStep = s;
            refresh();
          }
        }
        if (ta >= 1) {
          playing = false;
          if (mode() === 'punkt') pStep = expr.steps.length - 1;
          ctx.clock.pause();
        }
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const W = surface.width;
        const H = surface.height;
        const u = playing ? ta : 1;
        const v = view();
        const m = mode();
        if (m === 'ueben') drawQuiz(v, { x: 0, y: 0, w: W, h: H }, { n: p.dq, task, answer: p.da, verdict, tries, score });
        else {
          // unten eine Fotozeile, darüber die Zeichnung der Ansicht
          const strip = W < 560 ? 112 : Math.round(Math.max(96, Math.min(132, H * 0.19)));
          const h = H - strip - 8;
          if (m === 'punkt') drawPunktScene(v, W, h, expr, pStep);
          else if (m === 'klammer') drawKlammerScene(v, W, h, u);
          else if (m === 'tafel') drawTafelScene(v, W, h, u);
          else if (m === 'viele') drawVieleScene(v, W, h, u);
          else if (m === 'alltag') drawAlltagScene(v, W, h, u);
          else if (m === 'plaettchen') drawChipScene(v, W, h, u);
          else drawLineViews(v, W, h, u);
          drawStrip(v, { x: 8, y: h + 2, w: W - 16, h: strip }, m === 'alltag' ? SCENE_STRIP[sceneOf(p.sz)] : STRIP[m]);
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
