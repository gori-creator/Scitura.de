import { defineSimulation, ease, Plot, prefersReducedMotion, seededRandom, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { BOXES, emptyTally, guardRound, drawCoin, hundredGame, MANY, openedDoors, playRound, playRoundUninformed, relationSign, remainingDoor, ruleChance, runRule, RULES, winProbabilities, winProbabilitiesUninformed, type Rule, type RuleTally } from './model';
import { caseRemaining, CASE_STEPS, drawCases, stepText } from './scene-cases';
import { chartRegion, drawSimulation } from './scene-chart';
import { drawBoxes, drawPrisoners, type BoxState, type PrisonState } from './scene-cousins';
import { drawHundred } from './scene-hundred';
import { drawQuiz } from './scene-quiz';
import { drawRules } from './scene-rules';
import { drawShow } from './scene-show';
import { drawTree } from './scene-tree';
import { SIM_STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import type { View } from './ui';

const L = (de: string, en: string) => ({ de, en });
const OPEN_MS = 650;
const MAX_HISTORY = 100_000;
/** Platz für die Achsenbeschriftungen im Diagramm (Pixel). */
const CHART_PADDING = { left: 50, right: 18, top: 16, bottom: 24 };
/** Dauer, in der die 98 Türen aufgehen. */
const HUNDRED_MS = 3200;

type Mode = 'play' | 'simulate' | 'tree' | 'cases' | 'hundred' | 'rules' | 'cousins' | 'quiz';
type Values = Record<string, unknown>;
type Phase = 'pick' | 'decide' | 'done';

const inModes =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

/**
 * Ziegenproblem: selbst spielen, viele Spiele simulieren, Baumdiagramm, alle
 * Fälle, 100 Türen, andere Regeln der Moderation, verwandte Rätsel und Üben.
 * Bei n Türen öffnet die Moderation alle Türen außer der gewählten und einer weiteren.
 */
export default defineSimulation({
  id: 'ziegenproblem',
  layout: { aspect: 1.6, aspectNarrow: 0.66, aspectPhone: 0.6 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Modus', 'Mode'),
      options: [
        { value: 'play', label: L('Selbst spielen', 'Play yourself') },
        { value: 'simulate', label: L('Viele Spiele simulieren', 'Simulate many games') },
        { value: 'tree', label: L('Baumdiagramm: Warum?', 'Tree diagram: why?') },
        { value: 'cases', label: L('Alle Fälle', 'All cases') },
        { value: 'hundred', label: L('100 Türen', '100 doors') },
        { value: 'rules', label: L('Regeln ändern', 'Change the rules') },
        { value: 'cousins', label: L('Verwandte Rätsel', 'Related puzzles') },
        { value: 'quiz', label: L('Üben', 'Practice') },
      ],
      default: 'play',
    },
    {
      key: 'host',
      type: 'choice',
      label: L('Die Moderation …', 'The host …'),
      options: [
        { value: 'knows', label: L('weiß, wo das Auto ist', 'knows where the car is') },
        { value: 'guess', label: L('öffnet zufällig (weiß es nicht)', 'opens at random (does not know)') },
      ],
      default: 'knows',
      visibleIf: inModes('simulate'),
    },
    {
      key: 'strat',
      type: 'choice',
      label: L('Strategie', 'Strategy'),
      options: [
        { value: 'switch', label: L('Wechseln', 'Switch') },
        { value: 'stay', label: L('Bleiben', 'Stay') },
      ],
      default: 'switch',
      visibleIf: inModes('tree'),
    },
    { key: 'doors', type: 'number', label: L('Anzahl der Türen', 'Number of doors'), min: 3, max: 10, step: 1, default: 3, visibleIf: inModes('play', 'simulate', 'tree', 'cases') },
    { key: 'speed', type: 'number', label: L('Spiele pro Sekunde', 'Games per second'), min: 1, max: 500, step: 1, default: 60, visibleIf: inModes('simulate') },
    { key: 'cs', type: 'number', label: L('Schritt', 'Step'), min: 0, max: CASE_STEPS, step: 1, default: 0, visibleIf: inModes('cases') },
    { key: 'pk', type: 'number', label: L('Deine Tür (0 = noch keine)', 'Your door (0 = none yet)'), min: 0, max: MANY, step: 1, default: 0, visibleIf: inModes('hundred') },
    { key: 'g', type: 'number', label: L('Spiel Nr.', 'Game no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('hundred') },
    {
      key: 'rule',
      type: 'choice',
      label: L('Regel der Moderation', 'Rule of the host'),
      options: [
        { value: 'knows', label: L('weiß Bescheid, öffnet eine Ziege', 'knows, opens a goat') },
        { value: 'random', label: L('öffnet zufällig', 'opens at random') },
        { value: 'mean', label: L('gemein: Wechsel nur beim Auto', 'mean: switch only if you have the car') },
        { value: 'nice', label: L('freundlich: Wechsel nur bei Ziege', 'kind: switch only if you have a goat') },
        { value: 'lazy', label: L('faul: nimmt die rechte Tür', 'lazy: takes the right door') },
      ],
      default: 'knows',
      display: 'menu',
      visibleIf: inModes('rules'),
    },
    {
      key: 'rz',
      type: 'choice',
      label: L('Rätsel', 'Puzzle'),
      options: [
        { value: 'boxes', label: L('Drei Schachteln', 'Three boxes') },
        { value: 'prisoners', label: L('Drei Gefangene', 'Three prisoners') },
      ],
      default: 'boxes',
      visibleIf: inModes('cousins'),
    },
    {
      key: 'nv',
      type: 'choice',
      label: L('Aufgaben', 'Tasks'),
      options: [
        { value: '1', label: L('Grundlagen', 'Basics') },
        { value: '2', label: L('Erweitert', 'Advanced') },
      ],
      default: '1',
      visibleIf: inModes('quiz'),
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: inModes('quiz') },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('z. B. 2/3 oder 66,7 %', 'e.g. 2/3 or 66.7 %'), visibleIf: inModes('quiz') },
  ],
  actions: [
    { id: 'stay', label: L('Bleiben', 'Stay'), primary: true, visibleIf: inModes('play', 'hundred') },
    { id: 'switch', label: L('Wechseln', 'Switch'), primary: true, visibleIf: inModes('play', 'hundred') },
    { id: 'new', label: L('Neues Spiel', 'New game'), visibleIf: inModes('play', 'hundred') },
    { id: 'rounds', label: L('Viele Runden', 'Many rounds'), visibleIf: inModes('hundred') },
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: inModes('cases') },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: inModes('cases') },
    { id: 'draw', label: L('Münze ziehen', 'Draw a coin'), primary: true, visibleIf: (v) => v.mode === 'cousins' && v.rz !== 'prisoners' },
    { id: 'round', label: L('Neue Runde', 'New round'), primary: true, visibleIf: (v) => v.mode === 'cousins' && v.rz === 'prisoners' },
    { id: 'run100', label: L('100 Spiele', '100 games'), primary: true, visibleIf: inModes('simulate', 'rules', 'cousins') },
    { id: 'run1000', label: L('1000 Spiele', '1000 games'), visibleIf: inModes('simulate', 'rules', 'cousins') },
    { id: 'auto', label: L('Automatisch spielen', 'Play automatically'), visibleIf: inModes('simulate') },
    { id: 'clear', label: L('Statistik löschen', 'Clear statistics'), visibleIf: inModes('play', 'simulate', 'hundred', 'rules', 'cousins') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: inModes('quiz') },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: inModes('quiz') },
  ],
  images: {
    stage: 'buehne.webp',
    door: 'tuer.webp',
    goat: 'ziege.webp',
    car: 'auto.webp',
  },
  readouts: [
    { key: 'yours', label: L('Deine Spiele', 'Your games') },
    { key: 'sim', label: L('Simulation', 'Simulation') },
    { key: 'theory', label: L('Theoretische Gewinnchance', 'Theoretical chance of winning'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'cases':
        return L('Tipp: Geh die Schritte nacheinander durch und zähle die Häkchen.', 'Tip: Go through the steps one by one and count the ticks.');
      case 'hundred':
        return L('Tipp: Überlege, wie wahrscheinlich deine erste Wahl richtig ist.', 'Tip: Think about how likely your first pick is right.');
      case 'rules':
        return L('Tipp: Wähle eine Regel und lies genau, wonach gefragt ist.', 'Tip: Choose a rule and read exactly what is asked.');
      case 'cousins':
        return L('Tipp: Zähle die gleich wahrscheinlichen Fälle, die zur Information passen.', 'Tip: Count the equally likely cases that fit the information.');
      case 'quiz':
        return L('Tipp: Antworte per Antippen oder unter „Deine Antwort“ und tippe auf „Prüfen“.', 'Tip: Tap an answer or type it under “Your answer”, then tap “Check”.');
      case 'play':
        return L('Tipp: Tippe eine Tür an. Nach dem Öffnen bleibst du oder wechselst.', 'Tip: Tap a door. After the host opens doors, you stay or switch.');
      default:
        return null;
    }
  },
  presets: [
    { id: 'three', label: L('3 Türen', '3 doors'), values: {} },
    { id: 'ten', label: L('10 Türen', '10 doors'), values: { doors: 10 } },
    { id: 'sim', label: L('Simulation', 'Simulation'), values: { mode: 'simulate' } },
    { id: 'guess', label: L('Moderation rät', 'Host guesses'), values: { mode: 'simulate', host: 'guess' } },
    { id: 'tree', label: L('Baumdiagramm', 'Tree diagram'), values: { mode: 'tree' } },
    { id: 'cases', label: L('Alle Fälle', 'All cases'), values: { mode: 'cases' } },
    { id: 'cases10', label: L('Alle Fälle mit 10 Türen', 'All cases with 10 doors'), values: { mode: 'cases', doors: 10, cs: 1 } },
    { id: 'hundred', label: L('100 Türen', '100 doors'), values: { mode: 'hundred' } },
    { id: 'hundredopen', label: L('100 Türen: 98 sind offen', '100 doors: 98 are open'), values: { mode: 'hundred', pk: 37, g: 4 } },
    { id: 'random', label: L('Zufällige Moderation', 'Random host'), values: { mode: 'rules', rule: 'random' } },
    { id: 'mean', label: L('Gemeine Moderation', 'Mean host'), values: { mode: 'rules', rule: 'mean' } },
    { id: 'nice', label: L('Freundliche Moderation', 'Kind host'), values: { mode: 'rules', rule: 'nice' } },
    { id: 'lazy', label: L('Faule Moderation', 'Lazy host'), values: { mode: 'rules', rule: 'lazy' } },
    { id: 'boxes', label: L('Drei Schachteln', 'Three boxes'), values: { mode: 'cousins' } },
    { id: 'prisoners', label: L('Drei Gefangene', 'Three prisoners'), values: { mode: 'cousins', rz: 'prisoners' } },
    { id: 'quiz', label: L('Üben: Grundlagen', 'Practice: basics'), values: { mode: 'quiz', nv: '1', q: 1, ans: '' } },
    { id: 'quiz2', label: L('Üben: erweitert', 'Practice: advanced'), values: { mode: 'quiz', nv: '2', q: 1, ans: '' } },
  ],
  strings: SIM_STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(780, 540);
    const p = ctx.params;
    const lang = ctx.lang as 'de' | 'en';
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const mode = () => p.mode as Mode;
    const random = seededRandom((Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0);

    const plot = new Plot(surface, {
      x: [0, 100],
      y: [-0.04, 1.04],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (p.mode === 'simulate' ? chartRegion(w, h) : { x: -10, y: -10, w: 1, h: 1 }),
      xAxis: { label: 'n', minStep: 1, format: (v) => fmt.num(v, 0) },
      yAxis: { label: '', format: (v) => `${fmt.num(v * 100, 0)} %` },
    });

    /* ---------- Spielzustand „Selbst spielen“ ---------- */
    let phase: Phase = 'pick';
    let car = 0;
    let chosen = -1;
    let other = -1;
    let finalChoice = -1;
    let openedAt: number[] = [];
    let hovered: string | null = null;
    const yours = { stay: { played: 0, won: 0 }, switch: { played: 0, won: 0 } };

    /* ---------- Simulation ---------- */
    let games = 0;
    let invalid = 0;
    let stayWins = 0;
    let switchWins = 0;
    let stayHistory: number[] = [];
    let switchHistory: number[] = [];
    let auto = false;
    let lastFrame = 0;
    let carry = 0;
    let xMax = 100;

    /* ---------- weitere Ansichten ---------- */
    let hundredStart = -1;
    let hundredFinal = -1;
    let hundredTally = { n: 0, stay: 0, switch: 0 };
    let rule: RuleTally = emptyTally();
    const boxes: BoxState = { drawn: null, draws: 0, gold: 0, otherGold: 0 };
    const prison: PrisonState = { last: null, rounds: 0, saidB: 0, a: 0, c: 0 };
    let task: Task = makeTask(1, 1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let hits: { id: string; r: Rect; label: string; disabled?: boolean }[] = [];
    let keySig = '';

    function newGame(): void {
      car = Math.floor(random() * p.doors);
      chosen = -1;
      other = -1;
      finalChoice = -1;
      phase = 'pick';
      openedAt = Array.from({ length: p.doors }, () => -1);
      syncActions();
    }

    function choose(door: number): void {
      chosen = door;
      other = remainingDoor(p.doors, car, chosen, random);
      const now = performance.now();
      openedDoors(p.doors, chosen, other).forEach((d, i) => (openedAt[d] = now + 250 + i * 120));
      phase = 'decide';
      syncActions();
    }

    function decide(stay: boolean): void {
      if (mode() === 'hundred') return decideHundred(stay);
      if (phase !== 'decide') return;
      finalChoice = stay ? chosen : other;
      const now = performance.now();
      openedAt[finalChoice] = now + 150;
      openedAt[stay ? other : chosen] = now + 650;
      const stat = stay ? yours.stay : yours.switch;
      stat.played++;
      if (finalChoice === car) stat.won++;
      phase = 'done';
      syncActions();
      updateReadouts();
    }

    /* ---------- 100 Türen ---------- */
    const hundredNow = () => hundredGame(p.g, p.pk - 1, seededRandom);
    /** Wie viele der 98 Türen sind offen? */
    function opened(now: number): number {
      if (p.pk < 1) return 0;
      if (hundredStart < 0 || prefersReducedMotion()) return MANY - 2;
      return Math.min(MANY - 2, Math.max(0, Math.floor(((now - hundredStart - 250) / HUNDRED_MS) * (MANY - 2))));
    }
    function decideHundred(stay: boolean): void {
      if (p.pk < 1 || hundredFinal >= 0 || opened(performance.now()) < MANY - 2) return;
      const gm = hundredNow();
      hundredFinal = stay ? p.pk - 1 : gm.remaining;
      const stat = stay ? yours.stay : yours.switch;
      stat.played++;
      if (hundredFinal === gm.car) stat.won++;
      syncActions();
      updateReadouts();
      ctx.announce(hundredFinal === gm.car ? say('Gewonnen, das Auto!', 'You win, the car!') : say(`Ziege. Das Auto stand hinter Tür ${gm.car + 1}.`, `Goat. The car was behind door ${gm.car + 1}.`));
      ctx.requestRender();
    }
    function manyRounds(count: number): void {
      for (let i = 0; i < count; i++) {
        const r = playRound(MANY, random);
        hundredTally.n++;
        if (r.stayWins) hundredTally.stay++;
        if (r.switchWins) hundredTally.switch++;
      }
    }

    /* ---------- Simulation ---------- */
    function runGames(count: number): void {
      for (let i = 0; i < count; i++) {
        let r: { stayWins: boolean; switchWins: boolean };
        if (p.host === 'guess') {
          // Moderation weiß nichts: Zeigt sie das Auto, ist das Spiel ungültig und zählt nicht
          const u = playRoundUninformed(p.doors, random);
          if (!u.valid) {
            invalid++;
            continue;
          }
          r = u;
        } else r = playRound(p.doors, random);
        games++;
        if (r.stayWins) stayWins++;
        if (r.switchWins) switchWins++;
        if (stayHistory.length < MAX_HISTORY) {
          stayHistory.push(stayWins / games);
          switchHistory.push(switchWins / games);
        }
      }
      if (games > xMax) {
        const base = 10 ** Math.floor(Math.log10(games));
        xMax = [1, 2, 5, 10].map((m) => m * base).find((v) => v >= games) ?? games;
        plot.setRangePadded([0, xMax], [0, 1], CHART_PADDING);
      }
      updateReadouts();
    }

    function clearSimulation(): void {
      games = 0;
      invalid = 0;
      stayWins = 0;
      switchWins = 0;
      stayHistory = [];
      switchHistory = [];
      xMax = 100;
      plot.setRangePadded([0, xMax], [0, 1], CHART_PADDING);
    }

    /** Startbild der Regel-Ansicht: schon 1000 Spiele, immer dieselben. */
    function resetRule(): void {
      rule = emptyTally();
      runRule(p.rule as Rule, 1000, seededRandom(RULES.indexOf(p.rule as Rule) * 101 + 7), rule);
    }

    /* ---------- verwandte Rätsel ---------- */
    /** Eine oder viele Münzen ziehen; `box` legt die Schachtel fest. */
    function draw(box?: number, count = 1): void {
      for (let i = 0; i < count; i++) {
        const d = drawCoin(random, box);
        boxes.draws++;
        if (d.gold) {
          boxes.gold++;
          if (d.otherGold) boxes.otherGold++;
        }
        boxes.drawn = { box: d.box, coin: d.coin };
      }
      updateReadouts();
    }
    function guard(count: number): void {
      for (let i = 0; i < count; i++) {
        const r = guardRound(random);
        prison.rounds++;
        prison.last = r;
        if (r.named === 1) {
          prison.saidB++;
          if (r.pardoned === 0) prison.a++;
          else prison.c++;
        }
      }
      updateReadouts();
    }

    function syncActions(): void {
      if (mode() === 'hundred') {
        const can = p.pk > 0 && hundredFinal < 0 && opened(performance.now()) >= MANY - 2;
        ctx.setAction('stay', { enabled: can });
        ctx.setAction('switch', { enabled: can });
      } else {
        ctx.setAction('stay', { enabled: phase === 'decide' });
        ctx.setAction('switch', { enabled: phase === 'decide' });
      }
      ctx.setAction('more', { enabled: p.cs < CASE_STEPS });
      ctx.setAction('restart', { enabled: p.cs > 0 });
      ctx.setAction('auto', { label: ctx.t(auto ? 'autoOff' : 'autoOn') });
    }

    function percent(won: number, played: number): string {
      return played ? ` (${fmt.num((won / played) * 100, 0)} %)` : '';
    }
    /** Wahrscheinlichkeit als „= 25 %“ (exakt) bzw. „≈ 33,3 %“ (gerundet). */
    const probText = (value: number): string => `${relationSign(value, 1)} ${fmt.num(value * 100, 1)} %`;

    function updateReadouts(): void {
      for (const k of ['yours', 'sim', 'theory', 'task', 'verdict']) ctx.readout(k, null);
      const m = mode();
      const parts: string[] = [];
      if (yours.stay.played) parts.push(tr('stayStat', { won: yours.stay.won, played: yours.stay.played, rate: percent(yours.stay.won, yours.stay.played) }));
      if (yours.switch.played) parts.push(tr('switchStat', { won: yours.switch.won, played: yours.switch.played, rate: percent(yours.switch.won, yours.switch.played) }));
      if (m === 'play' || m === 'hundred') ctx.readout('yours', parts.length ? parts.join(' · ') : ctx.t('none'));
      if (m === 'simulate')
        ctx.readout(
          'sim',
          games === 0
            ? ctx.t('none')
            : `${tr('games', { n: fmt.num(games, 0) })}: ${ctx.t('stay')} ${fmt.fixed((stayWins / games) * 100, 1)} %, ${ctx.t('switch')} ${fmt.fixed((switchWins / games) * 100, 1)} %${invalid ? ` · ${tr('invalid', { k: fmt.num(invalid, 0) })}` : ''}`,
        );
      if (m === 'play' || m === 'simulate' || m === 'tree' || m === 'cases') {
        const th = winProbabilities(p.doors);
        ctx.readout(
          'theory',
          m === 'simulate' && p.host === 'guess'
            ? tr('theoryGuess', { n: p.doors })
            : tr('theory', { n: p.doors, m: p.doors - 1, stay: probText(th.stay), switch: probText(th.switch) }),
        );
      } else if (m === 'hundred') {
        ctx.readout('theory', tr('theory', { n: MANY, m: MANY - 1, stay: probText(1 / MANY), switch: probText(1 - 1 / MANY) }));
      } else if (m === 'rules') {
        const r = p.rule as Rule;
        const v = (opened?: number) => {
          const f = ruleChance(r, opened).switch;
          return `${f.num === 0 ? '0' : f.num === f.den ? '1' : `${f.num}/${f.den}`} ${probText(f.num / f.den)}`;
        };
        ctx.readout(
          'theory',
          r === 'lazy'
            ? say(`Wechseln: Tür 3 offen ${v(2)}, Tür 2 offen ${v(1)}`, `Switching: door 3 open ${v(2)}, door 2 open ${v(1)}`)
            : say(`Wechseln gewinnt ${v()}${r === 'mean' || r === 'nice' ? ' (wenn der Wechsel angeboten wird)' : r === 'random' ? ' (wenn eine Ziege zu sehen ist)' : ''}`, `Switching wins ${v()}${r === 'mean' || r === 'nice' ? ' (when the switch is offered)' : r === 'random' ? ' (when a goat is shown)' : ''}`),
        );
      } else if (m === 'cousins') {
        ctx.readout('theory', p.rz === 'prisoners' ? say('Wache nennt B: A frei 1/3, C frei 2/3', 'Guard names B: A free 1/3, C free 2/3') : say('Gold gezogen: andere Münze auch Gold 2/3', 'Drew gold: other coin gold too 2/3'));
      } else if (m === 'quiz') {
        ctx.readout('task', task.question[lang]);
        ctx.readout('verdict', feedback());
      }
    }

    function feedback(): string {
      if (!verdict) return say('Trag dein Ergebnis ein oder tippe eine Antwort an, dann „Prüfen“.', 'Enter your result or tap an answer, then “Check”.');
      if (verdict.got === null) return say('Deine Antwort fehlt noch.', 'Your answer is still missing.');
      if (verdict.ok) return say('Richtig!', 'Correct!');
      return say(`Noch nicht. Tipp: ${task.hint.de}`, `Not yet. Hint: ${task.hint.en}`);
    }

    function newTask(): void {
      task = makeTask(p.q, p.nv === '2' ? 2 : 1);
      verdict = null;
      tries = 0;
    }

    function check(): void {
      const already = verdict?.ok === true;
      verdict = checkTask(task, String(p.ans));
      if (verdict.got !== null && !already) tries++;
      updateReadouts();
      ctx.announce(feedback());
      ctx.requestRender();
    }

    /** Meldung im Bild „Selbst spielen“. */
    function messageText(): string {
      if (phase === 'decide') {
        const open = openedDoors(p.doors, chosen, other);
        return p.doors === 3 ? tr('decide3', { opened: open[0]! + 1, chosen: chosen + 1, other: other + 1 }) : tr('decideN', { count: open.length, chosen: chosen + 1, other: other + 1 });
      }
      if (phase === 'done') return `${ctx.t(finalChoice === car ? 'win' : 'lose')} ${ctx.t('again')}`;
      return ctx.t('pick');
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      const i = Number(value);
      if (key === 'door') {
        if (phase === 'pick') choose(i);
        else if (phase === 'decide') {
          if (i === chosen) decide(true);
          else if (i === other) decide(false);
          else return;
        } else {
          newGame();
          choose(i);
        }
        // Die Meldung steht nur im Bild – für Bildschirmleser ansagen
        ctx.announce(messageText());
      } else if (key === 'h') {
        const gm = p.pk > 0 ? hundredNow() : null;
        if (!gm) {
          ctx.set({ pk: i + 1 });
          hundredFinal = -1;
          hundredStart = performance.now();
          updateReadouts();
          ctx.announce(say(`Tür ${i + 1} gewählt. Die Moderation öffnet 98 Ziegentüren.`, `Door ${i + 1} picked. The host opens 98 goat doors.`));
        } else if (hundredFinal >= 0) nextHundred();
        else if (i === p.pk - 1) decideHundred(true);
        else if (i === gm.remaining) decideHundred(false);
      } else if (key === 'box') {
        draw(i);
        ctx.announce(boxMessage());
      } else {
        ctx.set({ ans: value });
        verdict = null;
        updateReadouts();
      }
      ctx.requestRender();
    }
    const boxMessage = () => {
      const d = boxes.drawn!;
      const gold = BOXES[d.box]![d.coin];
      return say(`Schachtel ${d.box + 1}: ${gold ? 'Gold' : 'Silber'} gezogen.`, `Box ${d.box + 1}: drew ${gold ? 'gold' : 'silver'}.`);
    };
    function nextHundred(): void {
      hundredFinal = -1;
      hundredStart = -1;
      ctx.set({ pk: 0, g: p.g >= 999 ? 1 : p.g + 1 });
      syncActions();
      ctx.announce(say('Neues Spiel. Wähle eine Tür.', 'New game. Pick a door.'));
    }

    new TapTarget(surface, {
      hit: (px, py) => hits.find(({ r, disabled }) => !disabled && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null,
      onHover: (id) => {
        hovered = id;
        ctx.requestRender();
      },
      onTap: tap,
    });

    /** Öffnungsgrad einer Tür im Spiel (0–1). */
    function openness(door: number, now: number): number {
      const t0 = openedAt[door] ?? -1;
      if (t0 < 0) return 0;
      // Reduzierte Bewegung: Türen sind sofort offen, ohne Verzögerung
      if (prefersReducedMotion()) return 1;
      if (now < t0) return 0;
      return ease.outCubic(Math.min(1, (now - t0) / OPEN_MS));
    }

    clearSimulation();
    newGame();

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const modeChange = changed.has('mode') && source !== 'init';
        if (changed.has('host') && source !== 'init') clearSimulation();
        if (changed.has('doors') || modeChange) {
          newGame();
          if (changed.has('doors') && source !== 'init') clearSimulation();
        }
        if (modeChange && source === 'input') {
          if (mode() === 'quiz') ctx.set({ ans: '' });
          if (mode() === 'cases') ctx.set({ cs: 0 });
          if (mode() === 'hundred') ctx.set({ pk: 0 });
        }
        if ((changed.has('pk') || changed.has('g')) && source !== 'sim') {
          hundredFinal = -1;
          // Animation nur beim Bedienen, Beispiele und Links zeigen den Endzustand
          hundredStart = source === 'input' && p.pk > 0 ? performance.now() : -1;
        }
        if (changed.has('rule') || first) resetRule();
        if (changed.has('rz') && source !== 'init') {
          Object.assign(boxes, { drawn: null, draws: 0, gold: 0, otherGold: 0 });
          Object.assign(prison, { last: null, rounds: 0, saidB: 0, a: 0, c: 0 });
        }
        if (source === 'input' && (changed.has('q') || changed.has('nv')) && !changed.has('ans')) ctx.set({ ans: '' });
        if (first || changed.has('q') || changed.has('nv')) newTask();
        if (changed.has('ans') && verdict && !verdict.ok) verdict = null;
        if (mode() !== 'simulate' && auto) auto = false;
        plot.resize();
        syncActions();
        updateReadouts();
      },

      action(id) {
        switch (id) {
          case 'stay':
          case 'switch':
            decide(id === 'stay');
            if (mode() === 'play') ctx.announce(messageText());
            break;
          case 'new':
            if (mode() === 'hundred') nextHundred();
            else {
              newGame();
              ctx.announce(messageText());
            }
            break;
          case 'rounds':
            manyRounds(1000);
            ctx.announce(say(`${hundredTally.n} Runden: Bleiben ${hundredTally.stay} Siege, Wechseln ${hundredTally.switch} Siege.`, `${hundredTally.n} rounds: staying ${hundredTally.stay} wins, switching ${hundredTally.switch} wins.`));
            break;
          case 'more':
            if (p.cs < CASE_STEPS) {
              ctx.set({ cs: p.cs + 1 });
              syncActions();
              ctx.announce(stepText(view(), p.cs, p.doors));
            }
            break;
          case 'restart':
            ctx.set({ cs: 0 });
            syncActions();
            break;
          case 'draw':
            draw();
            ctx.announce(boxMessage());
            break;
          case 'round':
            guard(1);
            ctx.announce(say(`Die Wache nennt ${'ABC'[prison.last!.named]}.`, `The guard names ${'ABC'[prison.last!.named]}.`));
            break;
          case 'run100':
          case 'run1000': {
            const n = id === 'run100' ? 100 : 1000;
            if (mode() === 'rules') runRule(p.rule as Rule, n, random, rule);
            else if (mode() === 'cousins') {
              if (p.rz === 'prisoners') guard(n);
              else draw(undefined, n);
            } else runGames(n);
            break;
          }
          case 'auto':
            auto = !auto;
            lastFrame = performance.now();
            carry = 0;
            syncActions();
            break;
          case 'clear':
            yours.stay = { played: 0, won: 0 };
            yours.switch = { played: 0, won: 0 };
            hundredTally = { n: 0, stay: 0, switch: 0 };
            clearSimulation();
            newGame();
            if (mode() === 'rules') rule = emptyTally();
            Object.assign(boxes, { drawn: null, draws: 0, gold: 0, otherGold: 0 });
            Object.assign(prison, { last: null, rounds: 0, saidB: 0, a: 0, c: 0 });
            updateReadouts();
            break;
          case 'check':
            check();
            break;
          case 'newq':
            ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
            break;
        }
        ctx.requestRender();
      },

      hiddenChange() {
        updateReadouts();
      },

      render() {
        const now = performance.now();
        surface.begin();
        hits = [];
        const v = view();
        const w = surface.width;
        const h = surface.height;
        const full: Rect = { x: 6, y: 6, w: w - 12, h: h - 12 };
        switch (mode()) {
          case 'tree':
            drawTree(v, w, h, p.doors, p.strat !== 'stay');
            break;
          case 'simulate':
            if (auto) {
              carry += ((now - lastFrame) / 1000) * p.speed;
              lastFrame = now;
              const m = Math.min(5000, Math.floor(carry));
              carry -= m;
              if (m > 0) runGames(m);
            }
            drawSimulation(v, plot, w, h, {
              doors: p.doors,
              games,
              stayWins,
              switchWins,
              stayHistory,
              switchHistory,
              theory: p.host === 'guess' ? winProbabilitiesUninformed(p.doors) : winProbabilities(p.doors),
              guess: p.host === 'guess',
            });
            if (auto) ctx.requestRender();
            break;
          case 'cases':
            drawCases(v, full, p.doors, p.cs);
            break;
          case 'hundred': {
            const open = opened(now);
            const gm = p.pk > 0 ? hundredNow() : { car: -1, remaining: -1 };
            drawHundred(v, w, h, { chosen: p.pk - 1, car: gm.car, remaining: gm.remaining, opened: open, final: hundredFinal, tally: hundredTally });
            if (p.pk > 0 && open < MANY - 2) ctx.requestRender();
            else if (hundredStart >= 0) {
              hundredStart = -1;
              syncActions();
              ctx.announce(say(`Nur Tür ${p.pk} und Tür ${gm.remaining + 1} sind noch zu.`, `Only door ${p.pk} and door ${gm.remaining + 1} are still closed.`));
            }
            break;
          }
          case 'rules':
            drawRules(v, full, p.rule as Rule, rule);
            break;
          case 'cousins':
            if (p.rz === 'prisoners') drawPrisoners(v, full, prison);
            else drawBoxes(v, full, boxes);
            break;
          case 'quiz':
            drawQuiz(v, full, { q: p.q, task, answer: p.ans, verdict, tries });
            break;
          default:
            drawShow(v, w, h, {
              doors: p.doors,
              phase,
              car,
              chosen,
              other,
              final: finalChoice,
              open: (d) => openness(d, now),
              message: phase === 'done' && openness(finalChoice, now) <= 0.6 ? '…' : messageText(),
              won: phase === 'done' && openness(finalChoice, now) > 0.6 ? finalChoice === car : null,
              labels: { yours: ctx.t('yourChoice'), other: ctx.t('otherDoor'), first: ctx.t('firstChoice'), final: ctx.t('finalChoice'), door: ctx.t('door') },
            });
            if (!prefersReducedMotion() && openedAt.some((t0) => t0 >= 0 && now < t0 + OPEN_MS)) ctx.requestRender();
        }
        const keys: KeyTarget[] = hits.map((k) => ({ id: k.id, label: k.label, rect: k.r, disabled: k.disabled, activate: () => tap(k.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${k.disabled ? 1 : 0}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },

      destroy: () => surface.destroy(),
    };

    function view(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang,
        fmt,
        say,
        hit: (id, r, label, disabled) => hits.push({ id, r, label, disabled }),
        compact: surface.width < 560,
        veiled: mode() !== 'quiz' && ctx.hidden,
        image: (k) => ctx.images.get(k) ?? null,
        hovered,
      };
    }
  },
});
