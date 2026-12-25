import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { checkTask, makeTask, MAX_TASK, type ExpansionTask } from './model';
import {
  airDensity,
  ALPHA,
  balloonLift,
  BRIDGE,
  cableSag,
  gapWidth,
  gasVolume,
  ICE_EXPANSION,
  IRON,
  lengthChange,
  LINE,
  RAIL,
  riseOf,
  SEA_DENSITY,
  submergedFraction,
  T0,
  thermostatStep,
  waterDensity,
  type SolidId,
} from './physics';
import { L, PARAMS } from './params';
import { drawBalloon } from './scene-balloon';
import { drawEveryday, type Everyday } from './scene-everyday';
import { drawGas } from './scene-gas';
import { drawIce } from './scene-ice';
import { drawIron } from './scene-iron';
import { drawLiquid, type LiquidView } from './scene-liquid';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawSolids, type SolidView } from './scene-solid';
import { drawWater, type WaterView } from './scene-water';
import { STRINGS } from './strings';
import { IMAGES } from './tiles';

/**
 * Wärmeausdehnung: feste Körper (Stäbe, Bimetall, Loch, Teilchen), Flüssigkeiten und
 * Gase, Dichteanomalie des Wassers, Alltag, Bimetall-Thermostat, Heißluftballon,
 * Gefrieren und eine Übung.
 */
export default defineSimulation({
  id: 'waermeausdehnung',
  images: IMAGES,
  animated: true,
  animatedIf: (v) => v.mode === 'thermostat' || v.mode === 'ballon' || v.mode === 'eis' || (v.mode === 'fest' && v.fv === 'teilchen'),
  layout: { aspect: 1.2, aspectNarrow: 0.55, aspectPhone: 0.42 },
  params: PARAMS,
  hint: (v) =>
    v.mode === 'ballon'
      ? L('Warme Luft dehnt sich aus und ist darum leichter als die kalte Luft draußen. Heize auf, bis der Ballon steigt.', 'Warm air expands and is therefore lighter than the cold air outside. Heat it until the balloon rises.')
      : v.mode === 'eis'
        ? L('Wasser ist eine Ausnahme: Beim Gefrieren dehnt es sich um etwa 9\u00a0% aus. Darum schwimmt Eis, und volle Flaschen platzen.', 'Water is an exception: when it freezes it expands by about 9\u00a0%. That is why ice floats and full bottles burst.')
        : v.mode === 'fest'
          ? L('Die Längenänderung ist stark vergrößert gezeichnet. Wähle oben im Bild: Was passiert mit einem Loch, mit den Teilchen, mit einem doppelt so langen Stab?', 'The change in length is drawn strongly magnified. Choose at the top of the picture: what happens to a hole, to the particles, to a rod twice as long?')
          : v.mode === 'gas'
            ? L('Gase dehnen sich viel stärker aus als feste Stoffe, alle etwa gleich. Rechne mit Kelvin.', 'Gases expand much more than solids, all of them about the same. Calculate with kelvin.')
            : v.mode === 'wasser'
              ? L('Wasser ist bei 4\u00a0°C am dichtesten. Darum frieren Seen von oben zu.', 'Water is densest at 4\u00a0°C. That is why lakes freeze from the top.')
              : v.mode === 'fluessig'
                ? L('Drei Thermometer mit gleichem Glas, aber verschiedenen Flüssigkeiten. Welche steigt am stärksten, und was macht Wasser unter 4\u00a0°C?', 'Three thermometers with the same glass but different liquids. Which rises most, and what does water do below 4\u00a0°C?')
                : v.mode === 'alltag'
                  ? L('Schiebe die Temperatur von Winter bis Hochsommer. Warum braucht man Fugen und Lücken?', 'Slide the temperature from winter to midsummer. Why are joints and gaps needed?')
                  : v.mode === 'thermostat'
                    ? L('Drücke „Einschalten“: Das Bimetall öffnet den Kontakt, wenn es heiß wird, und schließt ihn beim Abkühlen wieder.', 'Press “Switch on”: the bimetal opens the contact when it gets hot and closes it again as it cools.')
                    : L('Antworte durch Antippen oder gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Answer by tapping or enter the number. A comma or a point are both fine.'),
  actions: [
    { id: 'go', label: L('Einschalten', 'Switch on'), primary: true, visibleIf: (v) => v.mode === 'thermostat' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'dL', label: L('Längenänderung', 'Change in length'), spoiler: true },
    { key: 'V', label: L('Volumen', 'Volume'), spoiler: true },
    { key: 'rho', label: L('Dichte', 'Density'), spoiler: true },
    { key: 'lake', label: L('Im See', 'In the lake') },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'alu', label: L('Aluminium gegen Stahl', 'Aluminium vs steel'), values: { mode: 'fest', mat: 'aluminium', t: 80 } },
    { id: 'bridge', label: L('Stahlstab 100\u00a0m im Sommer', 'Steel rod 100\u00a0m in summer'), values: { mode: 'fest', mat: 'steel', L0: 100, t: 60 } },
    { id: 'invar', label: L('Invar: dehnt sich kaum', 'Invar: hardly expands'), values: { mode: 'fest', mat: 'invar', t: 100 } },
    { id: 'coldRod', label: L('Kälte: Stäbe werden kürzer', 'Cold: rods get shorter'), values: { mode: 'fest', mat: 'aluminium', t: -20 } },
    { id: 'double', label: L('Doppelt so langer Stab', 'Rod twice as long'), values: { mode: 'fest', fv: 'laenge', mat: 'copper', L0: 10, t: 80 } },
    { id: 'hole', label: L('Loch in der Platte', 'Hole in a plate'), values: { mode: 'fest', fv: 'loch', mat: 'aluminium', t: 100 } },
    { id: 'particles', label: L('Teilchen beim Erwärmen', 'Particles when heated'), values: { mode: 'fest', fv: 'teilchen', mat: 'aluminium', t: 100 } },
    { id: 'gas', label: L('Gas erwärmen', 'Heat a gas'), values: { mode: 'gas', t: 80 } },
    { id: 'cold', label: L('Gas abkühlen', 'Cool a gas'), values: { mode: 'gas', t: -20 } },
    { id: 'autumn', label: L('See im Herbst', 'Lake in autumn'), values: { mode: 'wasser', luft: 8 } },
    { id: 'winter', label: L('See im Winter', 'Lake in winter'), values: { mode: 'wasser', luft: -6 } },
    { id: 'density', label: L('Wasser bei 0\u00a0°C: nicht am dichtesten', 'Water at 0\u00a0°C: not the densest'), values: { mode: 'wasser', wv: 'dichte', wt: 0 } },
    { id: 'thermo', label: L('Thermometer bei 80\u00a0°C', 'Thermometer at 80\u00a0°C'), values: { mode: 'fluessig', t: 80 } },
    { id: 'thermo2', label: L('Wasser-Thermometer bei 2\u00a0°C', 'Water thermometer at 2\u00a0°C'), values: { mode: 'fluessig', t: 2 } },
    { id: 'compare', label: L('1\u00a0L Stahl, Ethanol, Luft', '1\u00a0L of steel, ethanol, air'), values: { mode: 'fluessig', fl: 'vergleich', t: 80 } },
    { id: 'bridgeW', label: L('Brücke im Winter (−20\u00a0°C)', 'Bridge in winter (−20\u00a0°C)'), values: { mode: 'alltag', av: 'bruecke', jt: -20 } },
    { id: 'bridgeS', label: L('Brücke im Hochsommer (50\u00a0°C)', 'Bridge in midsummer (50\u00a0°C)'), values: { mode: 'alltag', av: 'bruecke', jt: 50 } },
    { id: 'rail', label: L('Schienen: Lücke schließt sich', 'Rails: the gap closes'), values: { mode: 'alltag', av: 'schiene', jt: 50 } },
    { id: 'line', label: L('Stromleitung im Sommer', 'Power line in summer'), values: { mode: 'alltag', av: 'leitung', jt: 40 } },
    { id: 'iron', label: L('Bügeleisen: Baumwolle (200\u00a0°C)', 'Iron: cotton (200\u00a0°C)'), values: { mode: 'thermostat', set: 200, hy: 12 } },
    { id: 'silk', label: L('Bügeleisen: Seide (110\u00a0°C)', 'Iron: silk (110\u00a0°C)'), values: { mode: 'thermostat', set: 110, hy: 12 } },
    { id: 'ballonStart', label: L('Heißluftballon startet', 'Hot-air balloon takes off'), values: { mode: 'ballon', bvol: 2500, bto: 15, bti: 100, blast: 600 } },
    { id: 'ballonSommer', label: L('Heißer Sommertag: zu wenig Auftrieb', 'Hot summer day: not enough lift'), values: { mode: 'ballon', bvol: 2500, bto: 35, bti: 80, blast: 600 } },
    { id: 'flasche', label: L('Volle Flasche im Gefrierfach', 'Full bottle in the freezer'), values: { mode: 'eis', ifill: 95, isalt: true } },
    { id: 'flascheHalb', label: L('Flasche mit Platz', 'Bottle with room'), values: { mode: 'eis', ifill: 80, isalt: false } },
    { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_fest'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'de' ? de : en);
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;
    /** Zeit seit dem Start des Ballons (s). */
    let flight = 0;

    /* Thermostat */
    let tt = 0;
    let st = { T: IRON.env, on: true };
    let running = false;
    let hist: [number, number, boolean][] = [];
    let preview: [number, number][] = [];
    const thermoOpts = () => ({ set: p.set, hyst: p.hy, heat: IRON.heat, k: IRON.k, env: IRON.env });
    function resetThermo(): void {
      tt = 0;
      st = { T: IRON.env, on: true };
      hist = [[0, st.T, st.on]];
      running = false;
      let s = { T: IRON.env, on: true };
      preview = [[0, s.T]];
      for (let i = 1; i <= IRON.dur * 4; i++) {
        s = thermostatStep(s, 0.25, thermoOpts());
        preview.push([i * 0.25, s.T]);
      }
    }
    resetThermo();

    /* Übung */
    let task: ExpansionTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let invalid = false;
    const score = { right: 0, all: 0, streak: 0 };

    const n = (x: number, d = 0) => fmt.num(x, d);
    const len = (m: number) => (Math.abs(m) >= 1 ? `${n(m, 3)}\u00a0m` : Math.abs(m) >= 0.01 ? `${n(m * 100, 2)}\u00a0cm` : `${n(m * 1000, 2)}\u00a0mm`);

    function updateReadouts(): void {
      for (const k of ['dL', 'V', 'rho', 'lake', 'info']) ctx.readout(k, null);
      switch (p.mode) {
        case 'fest': {
          const a = ALPHA[p.mat as SolidId];
          const dT = p.t - T0;
          if (p.fv === 'loch') ctx.readout('dL', say(`Loch 80\u00a0mm: Änderung ${n(lengthChange(a, 80, dT), 3)}\u00a0mm; Platte 200\u00a0mm: ${n(lengthChange(a, 200, dT), 3)}\u00a0mm`, `hole 80\u00a0mm: change ${n(lengthChange(a, 80, dT), 3)}\u00a0mm; plate 200\u00a0mm: ${n(lengthChange(a, 200, dT), 3)}\u00a0mm`));
          else if (p.fv === 'teilchen') ctx.readout('rho', say(`Dichte ändert sich um etwa ${n(-300 * a * dT, 2)}\u00a0%, Masse bleibt gleich`, `density changes by about ${n(-300 * a * dT, 2)}\u00a0%, mass stays the same`));
          else
            ctx.readout(
              'dL',
              `ΔL = α · L₀ · ΔT = ${n(a * 1e6, 1)} · 10⁻⁶\u00a01/K · ${n(p.L0)}\u00a0m · ${n(dT)}\u00a0K ≈ ${len(lengthChange(a, p.L0, dT))}; ${say('Stahl zum Vergleich', 'steel for comparison')}: ${len(lengthChange(ALPHA.steel, p.L0, dT))}`,
            );
          break;
        }
        case 'fluessig':
          ctx.readout(
            'V',
            say(
              `Steighöhe über der 20-°C-Marke: Ethanol ${n(riseOf('ethanol', p.t))}\u00a0mm, Quecksilber ${n(riseOf('mercury', p.t))}\u00a0mm, Wasser ${p.t < 0 ? 'gefroren' : `${n(riseOf('water', p.t))}\u00a0mm`}`,
              `rise above the 20 °C mark: ethanol ${n(riseOf('ethanol', p.t))}\u00a0mm, mercury ${n(riseOf('mercury', p.t))}\u00a0mm, water ${p.t < 0 ? 'frozen' : `${n(riseOf('water', p.t))}\u00a0mm`}`,
            ),
          );
          break;
        case 'gas':
          ctx.readout('V', `V = V₀ · T / T₀ = 1\u00a0L · ${n(p.t + 273.15)}\u00a0K / 293\u00a0K ≈ ${n(gasVolume(1, T0, p.t), 3)}\u00a0L`);
          break;
        case 'wasser': {
          const at = p.wv === 'dichte' ? p.wt : Math.max(0, p.luft);
          ctx.readout('rho', say(`Wasser bei ${n(at, 1)}\u00a0°C: ${n(waterDensity(at), 2)}\u00a0kg/m³ (am dichtesten bei 4\u00a0°C: 999,97\u00a0kg/m³; Eis: 917\u00a0kg/m³)`, `water at ${n(at, 1)}\u00a0°C: ${n(waterDensity(at), 2)}\u00a0kg/m³ (densest at 4\u00a0°C: 999.97\u00a0kg/m³; ice: 917\u00a0kg/m³)`));
          if (p.wv === 'see')
            ctx.readout(
              'lake',
              p.luft >= 6
                ? say('Oben warmes, leichteres Wasser, unten kühleres.', 'Warm, lighter water on top, cooler water below.')
                : p.luft >= 4
                  ? say('Das Oberflächenwasser kühlt ab, wird dichter und sinkt.', 'Surface water cools, gets denser and sinks.')
                  : p.luft > 0
                    ? say('Unter 4\u00a0°C wird das Wasser wieder leichter und bleibt oben.', 'Below 4\u00a0°C water becomes lighter again and stays on top.')
                    : say('Oben Eis, es schwimmt. Am Grund bleibt 4\u00a0°C warmes Wasser.', 'Ice on top, it floats. 4\u00a0°C water remains at the bottom.'),
            );
          break;
        }
        case 'alltag': {
          if (p.av === 'leitung') {
            ctx.readout('dL', say(`Durchhang ${n(cableSag(LINE.span, LINE.f0, ALPHA.aluminium, p.jt), 2)}\u00a0m bei ${n(p.jt)}\u00a0°C (bei 20\u00a0°C: ${n(LINE.f0)}\u00a0m); Spannweite ${LINE.span}\u00a0m`, `sag ${n(cableSag(LINE.span, LINE.f0, ALPHA.aluminium, p.jt), 2)}\u00a0m at ${n(p.jt)}\u00a0°C (at 20\u00a0°C: ${n(LINE.f0)}\u00a0m); span ${LINE.span}\u00a0m`));
            break;
          }
          const bridge = p.av === 'bruecke';
          const part = bridge ? BRIDGE : RAIL;
          const g = gapWidth(ALPHA.steel, part.L, part.gap0, p.jt);
          const d = lengthChange(ALPHA.steel, part.L, p.jt - T0) * 1000;
          ctx.readout(
            'dL',
            g > 0
              ? say(`${bridge ? 'Fuge' : 'Lücke'} ${n(g * 1000, 1)}\u00a0mm (bei 20\u00a0°C: ${n(part.gap0 * 1000)}\u00a0mm); ${part.L}\u00a0m, Änderung ${n(d, 1)}\u00a0mm`, `${bridge ? 'joint' : 'gap'} ${n(g * 1000, 1)}\u00a0mm (at 20\u00a0°C: ${n(part.gap0 * 1000)}\u00a0mm); ${part.L}\u00a0m, change ${n(d, 1)}\u00a0mm`)
              : say('Lücke geschlossen: Die Schienen drücken gegeneinander und können sich verbiegen.', 'Gap closed: the rails push against each other and can buckle.'),
          );
          break;
        }
        case 'thermostat':
          ctx.readout('V', say(`ϑ ≈ ${n(st.T)}\u00a0°C (schaltet aus bei ${n(p.set + p.hy / 2)}\u00a0°C, ein bei ${n(p.set - p.hy / 2)}\u00a0°C)`, `ϑ ≈ ${n(st.T)}\u00a0°C (switches off at ${n(p.set + p.hy / 2)}\u00a0°C, on at ${n(p.set - p.hy / 2)}\u00a0°C)`));
          ctx.readout('lake', st.on ? say('Heizung an: Bimetall gerade, Kontakt geschlossen', 'heating on: bimetal straight, contact closed') : say('Heizung aus: Bimetall gebogen, Kontakt offen', 'heating off: bimetal bent, contact open'));
          break;
        case 'ballon':
          ctx.readout('rho', say(`Luftdichte draußen ${n(airDensity(p.bto), 3)}\u00a0kg/m³, im Ballon ${n(airDensity(p.bti), 3)}\u00a0kg/m³`, `air density outside ${n(airDensity(p.bto), 3)}\u00a0kg/m³, in the balloon ${n(airDensity(p.bti), 3)}\u00a0kg/m³`));
          ctx.readout('V', say(`Tragkraft der warmen Luft: ${n(balloonLift(p.bvol, p.bto, p.bti))}\u00a0kg, zu tragen: ${n(p.blast)}\u00a0kg`, `lift of the warm air: ${n(balloonLift(p.bvol, p.bto, p.bti))}\u00a0kg, to be carried: ${n(p.blast)}\u00a0kg`));
          break;
        case 'eis':
          ctx.readout('V', say(`Eis: ${n((p.ifill / 100) * ICE_EXPANSION * 100)}\u00a0% des Flaschenvolumens`, `ice: ${n((p.ifill / 100) * ICE_EXPANSION * 100)}\u00a0% of the bottle volume`));
          ctx.readout('rho', say(`Über Wasser: etwa ${n((1 - submergedFraction(p.isalt ? SEA_DENSITY : 1000)) * 100)}\u00a0%`, `above water: about ${n((1 - submergedFraction(p.isalt ? SEA_DENSITY : 1000)) * 100)}\u00a0%`));
          break;
        default:
          ctx.readout('info', scoreText(lang, score));
      }
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${String(p.mode)}`));
      updateReadouts();
      ctx.requestRender();
    }

    function tap(id: string): void {
      if (ctx.locked) return;
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (kind === 'fv') ctx.set({ fv: a as SolidView });
      else if (kind === 'fl') ctx.set({ fl: a as LiquidView });
      else if (kind === 'wv') ctx.set({ wv: a as WaterView });
      else if (kind === 'opt') ctx.set({ qa: a });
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

    /** Abspielen: Thermostat einschalten bzw. Ballon von vorn. */
    const offClock = ctx.clock.onChange((on) => {
      if (!on) return;
      if (p.mode === 'thermostat' && !running) {
        resetThermo();
        running = true;
      } else if (p.mode === 'ballon' && flight > 12) flight = 0;
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || ['mode', 'set', 'hy'].some((k) => changed.has(k as 'mode'))) {
          resetThermo();
          ctx.clock.pause();
        }
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          invalid = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          invalid = false;
        }
        if (['mode', 'bti', 'blast', 'bto', 'bvol'].some((k) => changed.has(k as 'mode'))) flight = 0;
        if (p.mode === 'ballon' || p.mode === 'eis' || (p.mode === 'fest' && p.fv === 'teilchen')) {
          if (prefersReducedMotion()) flight = 100;
          else ctx.clock.play();
        }
        refresh();
      },
      action(id) {
        if (id === 'go') {
          resetThermo();
          running = true;
          if (prefersReducedMotion()) {
            while (tt < IRON.dur) {
              st = thermostatStep(st, 0.05, thermoOpts());
              tt += 0.05;
              hist.push([tt, st.T, st.on]);
            }
            running = false;
          } else ctx.clock.play();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const h0 = Math.min(dt, 0.05);
        time += h0;
        flight += h0;
        if (p.mode === 'ballon') {
          // Der Ballon braucht die Uhr nur, bis er oben ist
          if (flight > 12) ctx.clock.pause();
        } else if (p.mode === 'thermostat') {
          if (!running) {
            ctx.clock.pause();
            return;
          }
          const h = (h0 * IRON.speed) / 10;
          for (let k = 0; k < 10; k++) {
            st = thermostatStep(st, h, thermoOpts());
            tt += h;
          }
          hist.push([tt, st.T, st.on]);
          if (tt >= IRON.dur) running = false;
          updateReadouts();
        }
        ctx.requestRender();
      },
      resetTime() {
        time = 0;
        resetThermo();
        updateReadouts();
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
          dpr: surface.dpr,
          hidden: ctx.hidden && p.mode !== 'ueben',
          compact: surface.width < 560,
          hit: (id, r, label) => hits.push({ id, r, label }),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const still = prefersReducedMotion();
        const t = still ? 0 : time;
        switch (p.mode) {
          case 'fest':
            drawSolids(v, r, { view: p.fv as SolidView, mat: p.mat as SolidId, t: p.t, L0: p.L0, time: t });
            break;
          case 'fluessig':
            drawLiquid(v, r, { view: p.fl as LiquidView, t: p.t });
            break;
          case 'gas':
            drawGas(v, r, { t: p.t });
            break;
          case 'wasser':
            drawWater(v, r, { view: p.wv as WaterView, luft: p.luft, wt: p.wt });
            break;
          case 'alltag':
            drawEveryday(v, r, { av: p.av as Everyday, jt: p.jt });
            break;
          case 'thermostat':
            drawIron(v, r, { set: p.set, hy: p.hy, T: st.T, on: st.on, tt, hist, preview });
            break;
          case 'ballon':
            drawBalloon(v, r, { vol: p.bvol, out: p.bto, inside: p.bti, load: p.blast, time: still ? 100 : flight });
            break;
          case 'eis':
            drawIce(v, r, { fill: p.ifill, salt: Boolean(p.isalt), time: t });
            break;
          default:
            drawQuiz(v, r, { n: p.qn, task, answer: String(p.qa), verdict, invalid, tries, score });
        }
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
