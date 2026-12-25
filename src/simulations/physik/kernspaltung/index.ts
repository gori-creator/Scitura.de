import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { CHANNELS, collisionsNeeded, E_THERMAL, massDefect, MOD_A, plantPower, remaining, WASTE, xi, coalEquivalent, householdYears, uraniumHeat, channelEnergy, type ModId, type ReactionId } from './model';
import { bindingMessage, drawBinding, drawFission } from './scene-nucleus';
import { chainState, COLS, drawChain, drawModerator, energyOf, evText, factor, MAXGEN, NU, probability, ROWS, STATE_TEXT, type ChainState } from './scene-chain';
import { drawMass } from './scene-mass';
import { drawPlant, energyText, massText, PART_INFO, PARTS, type PartId, type PlantState } from './scene-plant';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawWaste, percentText, timeText } from './scene-waste';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type NuclearTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/** Kleiner, reproduzierbarer Zufallsgenerator. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Kernspaltung und Kernfusion: Bindungsenergie, eine Spaltung, Kettenreaktion,
 * Massendefekt und Fusion, Kernkraftwerk, Moderator, Abfall und Aufgaben.
 */
export default defineSimulation({
  id: 'kernspaltung',
  images: { ...IMAGES },
  animated: true,
  animatedIf: (v) => v.mode === 'spaltung' || v.mode === 'moderator' || (v.mode === 'masse' && v.re !== 'spaltung') || (v.mode === 'kraftwerk' && v.kw === 'aufbau'),
  layout: { aspect: 1.25, aspectNarrow: 0.6, aspectPhone: 0.47 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'bindung', label: L('Bindungsenergie: Spaltung und Fusion', 'Binding energy: fission and fusion') },
        { value: 'kette', label: L('Kettenreaktion', 'Chain reaction') },
        { value: 'spaltung', label: L('Eine Spaltung in Zeitlupe', 'One fission in slow motion') },
        { value: 'masse', label: L('Massendefekt, Fusion und Sonne', 'Mass defect, fusion and the Sun') },
        { value: 'kraftwerk', label: L('Kernkraftwerk', 'Nuclear power plant') },
        { value: 'moderator', label: L('Moderator: Neutronen abbremsen', 'Moderator: slowing neutrons') },
        { value: 'abfall', label: L('Abfall: Wie lange strahlt es?', 'Waste: how long does it stay radioactive?') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'bindung',
      display: 'menu',
    },
    {
      key: 'ch',
      type: 'choice',
      label: L('Spaltprodukte', 'Fission products'),
      options: [
        { value: 'baKr', label: L('Barium-141 + Krypton-92', 'barium-141 + krypton-92') },
        { value: 'xeSr', label: L('Xenon-140 + Strontium-94', 'xenon-140 + strontium-94') },
        { value: 'csRb', label: L('Cäsium-137 + Rubidium-97', 'caesium-137 + rubidium-97') },
        { value: 'teZr', label: L('Tellur-134 + Zirkonium-100', 'tellurium-134 + zirconium-100') },
      ],
      default: 'baKr',
      display: 'menu',
      visibleIf: (v) => v.mode === 'spaltung',
    },
    {
      key: 're',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'spaltung', label: L('Kernspaltung von Uran', 'fission of uranium') },
        { value: 'dt', label: L('Fusion von Deuterium und Tritium', 'fusion of deuterium and tritium') },
        { value: 'sonne', label: L('Fusion in der Sonne', 'fusion in the Sun') },
      ],
      default: 'spaltung',
      display: 'menu',
      visibleIf: (v) => v.mode === 'masse',
    },
    { key: 'g', type: 'number', label: L('Gespaltenes Uran-235', 'Uranium-235 split'), min: 1, max: 5000, step: 1, default: 1, unit: 'g', visibleIf: (v) => v.mode === 'kraftwerk' && v.kw === 'uran' },
    {
      key: 'kw',
      type: 'choice',
      label: L('Kraftwerk', 'Power plant'),
      options: [
        { value: 'aufbau', label: L('Aufbau des Kraftwerks', 'plant layout') },
        { value: 'uran', label: L('Uran oder Kohle', 'uranium or coal') },
      ],
      default: 'uran',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'kraftwerk',
    },
    {
      key: 'st',
      type: 'choice',
      label: L('Reaktor', 'Reactor'),
      options: [
        { value: 'betrieb', label: L('Betrieb', 'running') },
        { value: 'aus', label: L('abgeschaltet', 'shut down') },
      ],
      default: 'betrieb',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'kraftwerk' && v.kw === 'aufbau',
    },
    {
      key: 'pt',
      type: 'choice',
      label: L('Bauteil', 'Component'),
      options: PARTS.map((id) => ({ value: id, label: L(PART_INFO[id].name[0], PART_INFO[id].name[1]) })),
      default: 'kern',
      display: 'menu',
      visibleIf: (v) => v.mode === 'kraftwerk' && v.kw === 'aufbau',
    },
    {
      key: 'mod',
      type: 'choice',
      label: L('Moderator', 'Moderator'),
      options: [
        { value: 'wasser', label: L('Wasser (Wasserstoff, A = 1)', 'water (hydrogen, A = 1)') },
        { value: 'graphit', label: L('Graphit (Kohlenstoff, A = 12)', 'graphite (carbon, A = 12)') },
        { value: 'blei', label: L('Blei (A = 207)', 'lead (A = 207)') },
      ],
      default: 'wasser',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'moderator',
    },
    {
      key: 'lt',
      type: 'number',
      label: L('Zeit seit dem Ende der Kettenreaktion (Zehnerpotenz in Jahren)', 'Time since the chain reaction stopped (power of ten in years)'),
      min: -2,
      max: 5,
      step: 0.1,
      default: 1.5,
      visibleIf: (v) => v.mode === 'abfall',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
    { key: 'A', type: 'number', label: L('Massenzahl A', 'Mass number A'), min: 2, max: 240, step: 1, default: 235, visibleIf: (v) => v.mode === 'bindung' },
    {
      key: 'stab',
      type: 'number',
      label: L('Steuerstäbe: absorbierte Neutronen', 'Control rods: absorbed neutrons'),
      min: 0,
      max: 90,
      step: 5,
      default: 40,
      unit: '%',
      visibleIf: (v) => v.mode === 'kette',
    },
    { key: 'leck', type: 'number', label: L('Neutronen, die entweichen', 'Neutrons escaping'), min: 0, max: 80, step: 5, default: 30, unit: '%', visibleIf: (v) => v.mode === 'kette' },
  ],
  hint: (v) =>
    v.mode === 'spaltung'
      ? L(
          'Drücke Start: Das Neutron wird eingefangen, der Kern schwingt, verformt sich und zerplatzt in zwei Bruchstücke und einige Neutronen.',
          'Press play: the neutron is captured, the nucleus oscillates, deforms and bursts into two fragments and a few neutrons.',
        )
      : v.mode === 'masse'
        ? L(
            'Nach der Reaktion ist die Masse etwas kleiner. Wähle Spaltung, Fusion oder Sonne und vergleiche.',
            'After the reaction the mass is slightly smaller. Choose fission, fusion or the Sun and compare.',
          )
        : v.mode === 'kraftwerk'
          ? L(
              'Tippe im Schema auf eine Ziffer oder vergleiche Uran und Kohle.',
              'Tap a number in the diagram or compare uranium and coal.',
            )
          : v.mode === 'moderator'
            ? L(
                'Drücke Start: Das schnelle Neutron stößt mit den Kernen des Moderators zusammen und wird mit jedem Stoß langsamer.',
                'Press play: the fast neutron collides with the moderator’s nuclei and gets slower with every collision.',
              )
            : v.mode === 'abfall'
              ? L(
                  'Verschiebe die Zeit: Kurzlebige Stoffe sind schnell weg, langlebige strahlen Jahrtausende.',
                  'Move the time: short-lived substances vanish quickly, long-lived ones stay radioactive for thousands of years.',
                )
              : v.mode === 'ueben'
                ? L('Gib die Zahl oder die Nummer der Antwort ein und drücke „Prüfen“.', 'Enter the number or the number of the answer and press “Check”.')
                : v.mode === 'bindung'
                  ? L(
                      'Je höher die Kurve, desto fester sind die Nukleonen gebunden. Energie wird frei, wenn Kerne zur Mitte hin „aufsteigen“.',
                      'The higher the curve, the more tightly the nucleons are bound. Energy is released when nuclei “climb” towards the middle.',
                    )
                  : L(
                      'Jede Spaltung setzt 2–3 Neutronen frei. Wie viele davon eine neue Spaltung auslösen, entscheidet, ob die Reaktion erlischt oder anwächst.',
                      'Each fission releases 2–3 neutrons. How many of them cause a new fission decides whether the reaction dies out or grows.',
                    ),
  actions: [
    { id: 'gen', label: L('Nächste Generation', 'Next generation'), primary: true, visibleIf: (v) => v.mode === 'kette' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
    { id: 'reset', label: L('Neu starten', 'Restart'), visibleIf: (v) => v.mode === 'kette' },
  ],
  readouts: [
    { key: 'B', label: L('Bindung', 'Binding'), spoiler: true },
    { key: 'E', label: L('Energie', 'Energy'), spoiler: true },
    { key: 'k', label: L('Vermehrungsfaktor', 'Multiplication factor'), spoiler: true },
    { key: 'gen', label: L('Stand', 'Status') },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'u', label: L('Uran-235', 'Uranium-235'), values: { mode: 'bindung', A: 235 } },
    { id: 'fe', label: L('Eisen-56', 'Iron-56'), values: { mode: 'bindung', A: 56 } },
    { id: 'he', label: L('Helium-4', 'Helium-4'), values: { mode: 'bindung', A: 4 } },
    { id: 'krit', label: L('Kritisch (k = 1)', 'Critical (k = 1)'), values: { mode: 'kette', stab: 20, leck: 50 } },
    { id: 'sub', label: L('Unterkritisch', 'Subcritical'), values: { mode: 'kette', stab: 70, leck: 30 } },
    { id: 'super', label: L('Überkritisch', 'Supercritical'), values: { mode: 'kette', stab: 10, leck: 30 } },
    { id: 'baKr', label: L('Spaltung: Barium und Krypton', 'Fission: barium and krypton'), values: { mode: 'spaltung', ch: 'baKr' } },
    { id: 'csRb', label: L('Spaltung: Cäsium und Rubidium', 'Fission: caesium and rubidium'), values: { mode: 'spaltung', ch: 'csRb' } },
    { id: 'mUran', label: L('Massendefekt bei der Spaltung', 'Mass defect in fission'), values: { mode: 'masse', re: 'spaltung' } },
    { id: 'mDT', label: L('Massendefekt bei der Fusion', 'Mass defect in fusion'), values: { mode: 'masse', re: 'dt' } },
    { id: 'mSonne', label: L('Energiequelle der Sonne', 'Energy source of the Sun'), values: { mode: 'masse', re: 'sonne' } },
    { id: 'gramm', label: L('1\u00a0g Uran gegen Kohle', '1\u00a0g of uranium versus coal'), values: { mode: 'kraftwerk', g: 1 } },
    { id: 'tag', label: L('Ein Kraftwerk an einem Tag', 'A power plant in one day'), values: { mode: 'kraftwerk', g: 4100 } },
    { id: 'wasser', label: L('Moderator Wasser', 'Water moderator'), values: { mode: 'moderator', mod: 'wasser' } },
    { id: 'graphit', label: L('Moderator Graphit', 'Graphite moderator'), values: { mode: 'moderator', mod: 'graphit' } },
    { id: 'blei', label: L('Blei bremst kaum', 'Lead hardly slows'), values: { mode: 'moderator', mod: 'blei' } },
    { id: 'monat', label: L('Abfall nach einem Monat', 'Waste after one month'), values: { mode: 'abfall', lt: -1.1 } },
    { id: 'hundert', label: L('Abfall nach 100 Jahren', 'Waste after 100\u00a0years'), values: { mode: 'abfall', lt: 2 } },
    { id: 'aufbau', label: L('Druckwasserreaktor im Betrieb', 'Pressurised water reactor running'), values: { mode: 'kraftwerk', kw: 'aufbau', st: 'betrieb', pt: 'primaer' } },
    { id: 'aus', label: L('Abgeschaltet: Nachzerfallswärme', 'Shut down: decay heat'), values: { mode: 'kraftwerk', kw: 'aufbau', st: 'aus', pt: 'stab' } },
    { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const fmt = ctx.fmt;
    const tv = { lang, fmt };
    const say = (de: string, en: string) => (lang === 'de' ? de : en);

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';

    /* Kettenreaktion */
    let random = rng(42);
    let split: boolean[] = [];
    let active: number[] = [];
    let history: number[] = [];
    let fissions = 0;

    function resetChain(): void {
      random = rng(42);
      split = Array.from({ length: COLS * ROWS }, () => false);
      const mid = Math.floor(ROWS / 2) * COLS + Math.floor(COLS / 2);
      split[mid] = true;
      fissions = 1;
      active = [mid];
      history = [1];
    }

    function nextGen(): void {
      if (history.length > MAXGEN) return;
      const prob = probability({ stab: Number(p.stab), leck: Number(p.leck) });
      const next: number[] = [];
      let neutrons = 0;
      for (let a = 0; a < active.length; a++) {
        const nu = random() < 0.5 ? NU - 0.5 : NU + 0.5;
        for (let i = 0; i < nu; i++) {
          if (random() >= prob) continue;
          neutrons++;
          const free = split.map((s, idx) => (s ? -1 : idx)).filter((idx) => idx >= 0);
          if (free.length === 0) continue;
          const idx = free[Math.floor(random() * free.length)]!;
          split[idx] = true;
          next.push(idx);
        }
      }
      fissions += next.length;
      active = next;
      history.push(neutrons);
    }

    /* Animation */
    let ta = 0;
    let restarted = false;
    let nColl = 0;
    let collT = 0;
    let nx = 0.1;
    let ny = 0.5;
    let ndir = 0.4;
    const channel = () => CHANNELS.find((c) => c.id === p.ch) ?? CHANNELS[0]!;

    /* Übung */
    let task: NuclearTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let invalid = false;
    const score = { right: 0, all: 0, streak: 0 };

    const chainNow = (): ChainState => ({ stab: Number(p.stab), leck: Number(p.leck), split, active, history, fissions });
    const plantNow = (): PlantState => ({ kw: p.kw as 'uran' | 'aufbau', g: Number(p.g), running: p.st !== 'aus', part: p.pt as PartId, t: ta });

    function updateReadouts(): void {
      for (const key of ['B', 'E', 'k', 'gen', 'info']) ctx.readout(key, null);
      const mode = p.mode;
      if (mode === 'bindung') {
        const m = bindingMessage(tv, { A: Number(p.A) });
        ctx.readout('B', m.B);
        ctx.readout('E', m.E);
      } else if (mode === 'kette') {
        const s = chainNow();
        const k = factor(s);
        ctx.readout('k', `k = ν · p = 2,5 · ${fmt.num(probability(s), 2)} ≈ ${fmt.num(k, 2)} (${STATE_TEXT[chainState(k)][lang === 'de' ? 0 : 1]})`.replace('2,5', fmt.num(NU, 1)));
        const g = history.length - 1;
        ctx.readout('gen', say(`Generation ${g}: ${history[g] ?? 0} Neutronen, bisher ${fissions} Spaltungen (erwartet etwa ${fmt.num(k ** g, 1)} Neutronen)`, `generation ${g}: ${history[g] ?? 0} neutrons, ${fissions} fissions so far (expected about ${fmt.num(k ** g, 1)} neutrons)`));
      } else if (mode === 'spaltung') {
        const c = channel();
        ctx.readout('B', say(`Nukleonen: 235 + 1 = ${c.a.A} + ${c.b.A} + ${c.n}; Protonen: 92 = ${c.a.Z} + ${c.b.Z}`, `nucleons: 235 + 1 = ${c.a.A} + ${c.b.A} + ${c.n}; protons: 92 = ${c.a.Z} + ${c.b.Z}`));
        ctx.readout('E', say(`sofort etwa ${fmt.num(channelEnergy(c), 0)}\u00a0MeV (mit den späteren Zerfällen rund 200\u00a0MeV)`, `about ${fmt.num(channelEnergy(c), 0)}\u00a0MeV at once (about 200\u00a0MeV including later decays)`));
      } else if (mode === 'masse') {
        const md = massDefect(p.re as ReactionId);
        ctx.readout('B', say(`Massendefekt Δm = ${fmt.num(md.dm, 4)}\u00a0u (${fmt.num(md.share * 100, 2)}\u00a0% der Masse)`, `mass defect Δm = ${fmt.num(md.dm, 4)}\u00a0u (${fmt.num(md.share * 100, 2)}\u00a0% of the mass)`));
        ctx.readout('E', `E = Δm · c² ≈ ${fmt.num(md.E, 1)}\u00a0MeV`);
      } else if (mode === 'kraftwerk') {
        if (p.kw === 'aufbau') {
          const pw = plantPower(p.st !== 'aus');
          const part = PART_INFO[p.pt as PartId];
          ctx.readout('E', say(`Wärme ${fmt.num(pw.heat, 0)}\u00a0MW, Strom ${fmt.num(pw.electric, 0)}\u00a0MW, Kühlung ${fmt.num(pw.waste, 0)}\u00a0MW`, `heat ${fmt.num(pw.heat, 0)}\u00a0MW, electricity ${fmt.num(pw.electric, 0)}\u00a0MW, cooling ${fmt.num(pw.waste, 0)}\u00a0MW`));
          ctx.readout('info', `${part.name[lang === 'de' ? 0 : 1]}: ${part.text[lang === 'de' ? 0 : 1]}`);
        } else {
          const J = uraniumHeat(Number(p.g));
          ctx.readout('E', say(`Wärme: ${energyText(tv, J)}`, `heat: ${energyText(tv, J)}`));
          ctx.readout('B', say(`gleich viel Wärme wie ${massText(tv, coalEquivalent(J))} Steinkohle`, `as much heat as ${massText(tv, coalEquivalent(J))} of hard coal`));
          ctx.readout('gen', say(`Strom für etwa ${fmt.num(householdYears(J), 1)}\u00a0Haushaltsjahre`, `electricity for about ${fmt.num(householdYears(J), 1)}\u00a0household-years`));
        }
      } else if (mode === 'moderator') {
        const mod = p.mod as ModId;
        ctx.readout('B', say(`nötig: etwa ${fmt.num(collisionsNeeded(MOD_A[mod]), 0)}\u00a0Stöße bis zur thermischen Energie (0,025\u00a0eV)`, `needed: about ${fmt.num(collisionsNeeded(MOD_A[mod]), 0)}\u00a0collisions to thermal energy (0.025\u00a0eV)`));
        ctx.readout('E', say(`Energie je Stoß im Mittel auf ${fmt.num(Math.exp(-xi(MOD_A[mod])) * 100, 1)}\u00a0% gesunken`, `energy per collision falls on average to ${fmt.num(Math.exp(-xi(MOD_A[mod])) * 100, 1)}\u00a0%`));
        const shown = energyOf(mod, nColl) <= E_THERMAL ? Math.round(collisionsNeeded(MOD_A[mod])) : nColl;
        ctx.readout('gen', say(`Stoß ${shown}: ${evText(tv, energyOf(mod, nColl))}`, `collision ${shown}: ${evText(tv, energyOf(mod, nColl))}`));
      } else if (mode === 'abfall') {
        const t = 10 ** Number(p.lt);
        ctx.readout('B', `${say('nach', 'after')} ${timeText(tv, Number(p.lt))}: ${WASTE.map((w) => `${w.name[lang]} ${percentText(tv, remaining(w.T, t))}`).join(', ')}`);
      } else ctx.readout('gen', scoreText(tv, score));
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${String(p.mode)}`));
      updateReadouts();
      ctx.requestRender();
    }

    function tap(id: string): void {
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (ctx.locked) return;
      if (kind === 'A') ctx.set({ A: Number(a) });
      else if (kind === 're') ctx.set({ re: a as ReactionId });
      else if (kind === 'kw') ctx.set({ kw: a as 'uran' | 'aufbau' });
      else if (kind === 'st') ctx.set({ st: a as 'betrieb' | 'aus' });
      else if (kind === 'pt') ctx.set({ pt: a as PartId });
      else if (kind === 'g') ctx.set({ g: Number(a) });
      else if (kind === 'lt') ctx.set({ lt: Number(a) });
      else if (kind === 'opt') ctx.set({ qa: a });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let k = hits.length - 1; k >= 0; k--) {
          const { r } = hits[k]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[k]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      invalid = res === null;
      if (res === null) return;
      const solved = verdict === true;
      verdict = res;
      if (solved) return;
      tries++;
      if (tries === 1) {
        score.all++;
        if (res) score.right++;
        score.streak = res ? score.streak + 1 : 0;
      }
      ctx.announce(`${res ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    resetChain();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
          invalid = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          invalid = false;
        }
        if (fresh || changed.has('mode') || changed.has('ch')) ta = 0;
        if (changed.has('mode') || changed.has('mod')) nColl = 0;
        if (fresh || changed.has('mode') || changed.has('stab') || changed.has('leck')) resetChain();
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'gen') {
          nextGen();
          updateReadouts();
          ctx.announce(say(`Generation ${history.length - 1}: ${history[history.length - 1]} Neutronen`, `generation ${history.length - 1}: ${history[history.length - 1]} neutrons`));
        } else resetChain();
        refresh();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        if (p.mode === 'spaltung') {
          if (ta >= 4.2 && !restarted) {
            ta = 0;
            restarted = true;
          }
          ta += h;
          if (ta > 4.2) {
            ta = 4.2;
            restarted = false;
            ctx.clock.pause();
          }
        } else if (p.mode === 'moderator') {
          const mod = p.mod as ModId;
          if (energyOf(mod, nColl) <= E_THERMAL && !restarted) {
            nColl = 0;
            restarted = true;
          }
          const need = collisionsNeeded(MOD_A[mod]);
          const interval = Math.max(0.05, 6 / Math.min(need, 60));
          const per = need > 60 ? Math.ceil(need / 60) : 1;
          nx += Math.cos(ndir) * h * 0.5;
          ny += Math.sin(ndir) * h * 0.5;
          if (nx < 0.03 || nx > 0.97) ndir = Math.PI - ndir;
          if (ny < 0.05 || ny > 0.95) ndir = -ndir;
          nx = Math.min(0.97, Math.max(0.03, nx));
          ny = Math.min(0.95, Math.max(0.05, ny));
          collT += h;
          if (collT >= interval && energyOf(mod, nColl) > E_THERMAL) {
            collT = 0;
            nColl += per;
            ndir += 1 + Math.sin(nColl * 7.3) * 1.5;
            updateReadouts();
          }
          if (energyOf(mod, nColl) <= E_THERMAL) {
            restarted = false;
            ctx.clock.pause();
          }
        } else if (!prefersReducedMotion()) ta += h;
        ctx.requestRender();
      },
      resetTime() {
        ta = 0;
        nColl = 0;
        nx = 0.1;
        ny = 0.5;
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt,
          hidden: ctx.isHidden('E') || ctx.isHidden('B'),
          compact: surface.width < 560,
          hit: (id, r, label) => hits.push({ id, r, label }),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = p.mode;
        const t = prefersReducedMotion() ? 0.35 : ta;
        if (m === 'bindung') drawBinding(v, r, { A: Number(p.A) });
        else if (m === 'spaltung') drawFission(v, r, { channel: channel(), t: prefersReducedMotion() ? 4 : ta });
        else if (m === 'kette') drawChain(v, r, chainNow());
        else if (m === 'masse') drawMass(v, r, { re: p.re as ReactionId, t });
        else if (m === 'kraftwerk') drawPlant(v, r, { ...plantNow(), t });
        else if (m === 'moderator') drawModerator(v, r, { mod: p.mod as ModId, n: nColl, x: nx, y: ny });
        else if (m === 'abfall') drawWaste(v, r, { lt: Number(p.lt) });
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, invalid, tries, score });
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
