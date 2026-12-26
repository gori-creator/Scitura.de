import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  AREAS,
  airPressure,
  barometerHeight,
  bloodPressureAt,
  bottomPressure,
  checkTask,
  circleArea,
  G,
  hemisphereForce,
  hydraulic,
  LIQUIDS,
  makeTask,
  MAX_TASK,
  P0,
  pressureCm2,
  pumpWork,
  RHO_FRESH,
  RHO_HG,
  RHO_SEA,
  strawHeight,
  tapPressure,
  vessels,
  waterPressureBar,
  type Footwear,
  type Liquid,
  type PressureTask,
} from './model';
import { L, PARAMS } from './params';
import { drawAir } from './scene-air';
import { drawArea } from './scene-area';
import { drawBlood } from './scene-blood';
import { drawDive } from './scene-dive';
import { drawMeasure } from './scene-measure';
import { drawPress, MAX_STROKES, STROKE } from './scene-press';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawStraw, strawTarget } from './scene-straw';
import { drawVessels } from './scene-vessels';
import { drawWind } from './scene-wind';
import { STRINGS } from './strings';
import { IMAGES } from './tiles';

/** Dauer eines Pumphubs (s). */
const STROKE_T = 0.7;

/**
 * Druck in zehn Ansichten: Auflagedruck (mit Elefant), hydraulische Presse,
 * Schweredruck beim Tauchen, Gefäße und Wasserturm, Luftdruck in der Höhe,
 * Barometer und Halbkugeln, Land-See-Wind, Strohhalm, Blutdruck und Üben.
 */
export default defineSimulation({
  id: 'druck',
  images: IMAGES,
  animated: true,
  animatedIf: (v) => v.mode === 'wind' || v.mode === 'halm' || v.mode === 'blut' || (v.mode === 'gefaesse' && v.gv === 'turm') || (v.mode === 'messen' && v.mv === 'magde'),
  layout: { aspect: 1.2, aspectNarrow: 0.55, aspectPhone: 0.42 },
  params: PARAMS,
  hint: (v) =>
    v.mode === 'auflage'
      ? L('Dieselbe Kraft, verschiedene Flächen: Wie tief sinkt man im Schnee ein?', 'Same force, different areas: how deep do you sink into the snow?')
      : v.mode === 'hydraulik'
        ? L(
            'Der Druck ist in der ganzen Flüssigkeit gleich – am großen Kolben wirkt eine viel größere Kraft. Pumpe und beobachte, wie weit sich die Kolben bewegen.',
            'Pressure is the same throughout the liquid – the large piston feels a much larger force. Pump and watch how far the pistons move.',
          )
        : v.mode === 'wasser'
          ? L('Alle 10\u00a0m Wassertiefe kommt etwa 1\u00a0bar dazu.', 'Every 10\u00a0m of water adds about 1\u00a0bar.')
          : v.mode === 'gefaesse'
            ? L(
                'Der Druck am Boden hängt nur von der Höhe des Wassers ab – nicht davon, wie viel Wasser im Gefäß ist.',
                'The pressure at the bottom depends only on the height of the water – not on how much water is in the vessel.',
              )
            : v.mode === 'luft'
              ? L('Je höher, desto weniger Luft liegt über uns.', 'The higher up, the less air lies above us.')
              : v.mode === 'messen'
                ? L(
                    'Der Luftdruck hält einer Flüssigkeitssäule das Gleichgewicht – und drückt luftleere Halbkugeln mit großer Kraft zusammen.',
                    'Air pressure balances a column of liquid – and presses evacuated hemispheres together with a large force.',
                  )
                : v.mode === 'halm'
                  ? L(
                      'Du saugst nicht das Getränk an – du senkst den Druck im Mund. Der äußere Luftdruck drückt die Flüssigkeit hoch. Wie lang darf der Halm sein?',
                      'You do not suck up the drink – you lower the pressure in your mouth. The outside air pressure pushes the liquid up. How long can the straw be?',
                    )
                  : v.mode === 'blut'
                    ? L(
                        'Das Blut in den Adern ist eine Flüssigkeitssäule: Unterhalb des Herzens ist der Druck größer, oberhalb kleiner. Darum misst man am Oberarm auf Herzhöhe.',
                        'The blood in the vessels is a column of liquid: below the heart the pressure is higher, above it lower. That is why it is measured at the upper arm at heart level.',
                      )
                    : v.mode === 'wind'
                      ? L(
                          'Wo die Luft warm wird, steigt sie auf; am Boden entsteht tiefer Druck, und Wind strömt nach.',
                          'Where air gets warm it rises; low pressure forms at the ground and wind flows in.',
                        )
                      : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  actions: [
    { id: 'pump', label: L('Pumpen (ein Hub)', 'Pump (one stroke)'), primary: true, visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'pump10', label: L('10 Hübe', '10 strokes'), visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'down', label: L('Ablassen', 'Release'), visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'p', label: L('Druck', 'Pressure'), spoiler: true },
    { key: 'F2', label: L('Kraft', 'Force'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'heel', label: L('Stöckelschuh', 'High heel'), values: { mode: 'auflage', flaeche: 'absatz' } },
    { id: 'snow', label: L('Schneeschuh', 'Snowshoe'), values: { mode: 'auflage', flaeche: 'schneeschuh' } },
    { id: 'car', label: L('Auto heben', 'Lift a car'), values: { mode: 'hydraulik', F1: 100, d1: 2, d2: 20 } },
    { id: 'same', label: L('Gleiche Kolben: keine Verstärkung', 'Equal pistons: no gain'), values: { mode: 'hydraulik', F1: 100, d1: 10, d2: 10 } },
    { id: 'dive', label: L('Tauchen 10\u00a0m', 'Diving 10\u00a0m'), values: { mode: 'wasser', h: 10 } },
    { id: 'dive30', label: L('Tauchen 30\u00a0m im Meer', 'Diving 30\u00a0m in the sea'), values: { mode: 'wasser', h: 30, salz: true } },
    { id: 'paradox', label: L('Hydrostatisches Paradoxon', 'Hydrostatic paradox'), values: { mode: 'gefaesse', gv: 'form', fh: 30 } },
    { id: 'tower', label: L('Wasserturm 40\u00a0m', 'Water tower 40\u00a0m'), values: { mode: 'gefaesse', gv: 'turm', th: 40 } },
    { id: 'towerlow', label: L('Turm zu niedrig: oben kein Wasser', 'Tower too low: no water at the top'), values: { mode: 'gefaesse', gv: 'turm', th: 20 } },
    { id: 'zug', label: L('Zugspitze', 'Zugspitze'), values: { mode: 'luft', hoehe: 2962 } },
    { id: 'everest', label: L('Mount Everest', 'Mount Everest'), values: { mode: 'luft', hoehe: 8849 } },
    { id: 'baro', label: L('Barometer: Quecksilber und Wasser', 'Barometer: mercury and water'), values: { mode: 'messen', mv: 'baro', pa: 1013 } },
    { id: 'storm', label: L('Sturmtief 960\u00a0hPa', 'Storm low 960\u00a0hPa'), values: { mode: 'messen', mv: 'baro', pa: 960 } },
    { id: 'magde', label: L('Magdeburger Halbkugeln (1656)', 'Magdeburg hemispheres (1656)'), values: { mode: 'messen', mv: 'magde', r: 25, pin: 50 } },
    { id: 'day', label: L('Seewind am Tag', 'Sea breeze by day'), values: { mode: 'wind', tag: true } },
    { id: 'night', label: L('Landwind in der Nacht', 'Land breeze at night'), values: { mode: 'wind', tag: false } },
    { id: 'halm', label: L('Strohhalm 25\u00a0cm', 'Straw 25\u00a0cm'), values: { mode: 'halm', hdp: 40, hl: 25, hfl: 'wasser' } },
    { id: 'halm2', label: L('Strohhalm 2\u00a0m – zu lang?', 'Straw 2\u00a0m – too long?'), values: { mode: 'halm', hdp: 100, hl: 200, hfl: 'wasser' } },
    { id: 'fuss', label: L('Blutdruck an den Füßen', 'Blood pressure at the feet'), values: { mode: 'blut', bsys: 120, bmh: -120, bliegt: false } },
    { id: 'arm', label: L('Arm hochgestreckt', 'Arm raised'), values: { mode: 'blut', bsys: 120, bmh: 50, bliegt: false } },
    { id: 'ski', label: L('Ski', 'Skis'), values: { mode: 'auflage', flaeche: 'ski' } },
    { id: 'seawater', label: L('Tauchen 20\u00a0m im Meer', 'Diving 20\u00a0m in the sea'), values: { mode: 'wasser', h: 20, salz: true } },
    { id: 'blanc', label: L('Mont Blanc', 'Mont Blanc'), values: { mode: 'luft', hoehe: 4806 } },
    { id: 'mercury', label: L('Strohhalm mit Quecksilber (gedacht)', 'Straw with mercury (imagined)'), values: { mode: 'halm', hdp: 100, hl: 25, hfl: 'quecksilber' } },
    { id: 'lying', label: L('Blutdruck im Liegen', 'Blood pressure lying down'), values: { mode: 'blut', bsys: 120, bliegt: true } },
    { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_auflage'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'de' ? de : en);
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;

    /* Hydraulik: Hübe und laufender Hub */
    let strokes = 0;
    let queued = 0;
    let strokePhase = 0;
    /* Strohhalm: Flüssigkeit läuft ihrem Ziel nach */
    let strawLevel = 0;
    const target = () => strawTarget(p.hdp, p.hl, p.hfl as Liquid);

    /* Übung */
    let task: PressureTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let invalid = false;
    const score = { right: 0, all: 0, streak: 0 };

    function updateReadouts(): void {
      for (const key of ['p', 'F2', 'info']) ctx.readout(key, null);
      const n = (x: number, d = 0) => fmt.num(x, d);
      const bar = (pa: number) => `${fmt.fixed(pa / 1e5, 2)}\u00a0bar`;
      switch (p.mode) {
        case 'auflage': {
          const A = AREAS[p.flaeche as Footwear];
          const pa = pressureCm2(p.F, A);
          const value = pa >= 1e5 ? bar(pa) : pa >= 1000 ? `${n(pa / 1000, 1)}\u00a0kPa` : `${n(pa)}\u00a0Pa`;
          ctx.readout('p', `p = F : A = ${n(p.F)}\u00a0N : ${n(A)}\u00a0cm² ≈ ${value}`);
          break;
        }
        case 'hydraulik': {
          const h = hydraulic(p.F1, circleArea(p.d1), circleArea(p.d2), 1);
          ctx.readout('p', say(`p = F₁ : A₁ ≈ ${bar(h.p)} (überall in der Flüssigkeit gleich)`, `p = F₁ / A₁ ≈ ${bar(h.p)} (the same everywhere in the liquid)`));
          ctx.readout('F2', say(`F₂ = p · A₂ ≈ ${n(h.F2)}\u00a0N, ${n(h.F2 / p.F1, 1)}-mal so groß; dafür bewegt sich der große Kolben entsprechend weniger weit.`, `F₂ = p · A₂ ≈ ${n(h.F2)}\u00a0N, ${n(h.F2 / p.F1, 1)} times as large; in return the large piston moves that much less.`));
          if (strokes > 0) {
            const w = pumpWork(p.F1, p.d1, p.d2, STROKE, strokes);
            ctx.readout('info', say(`${strokes} Hübe: großer Kolben ${n(w.way2 * 100, 2)}\u00a0cm gehoben; Arbeit ${n(w.W1, 1)}\u00a0J links und ${n(w.W2, 1)}\u00a0J rechts`, `${strokes} strokes: large piston raised ${n(w.way2 * 100, 2)}\u00a0cm; work ${n(w.W1, 1)}\u00a0J on the left and ${n(w.W2, 1)}\u00a0J on the right`));
          }
          break;
        }
        case 'wasser': {
          const w = waterPressureBar(p.h, p.salz ? RHO_SEA : RHO_FRESH);
          ctx.readout('p', say(`p = p_Luft + ρ · g · h ≈ ${fmt.fixed(w.air, 3)}\u00a0bar + ${fmt.fixed(w.water, 2)}\u00a0bar = ${fmt.fixed(w.total, 3)}\u00a0bar (Gesamtdruck)`, `p = p_air + ρ · g · h ≈ ${fmt.fixed(w.air, 3)}\u00a0bar + ${fmt.fixed(w.water, 2)}\u00a0bar = ${fmt.fixed(w.total, 3)}\u00a0bar (total pressure)`));
          break;
        }
        case 'gefaesse':
          if (p.gv === 'form') {
            const pa = bottomPressure(RHO_FRESH, p.fh / 100, 1).p;
            ctx.readout('p', say(`p = ρ · g · h ≈ ${n(pa)}\u00a0Pa am Boden, in allen Gefäßen gleich (ohne Luftdruck)`, `p = ρ · g · h ≈ ${n(pa)}\u00a0Pa at the bottom, the same in every vessel (without air pressure)`));
            const v = vessels(p.fh);
            ctx.readout('F2', say(`Wassermengen ${v.map((x) => `${n(x.litres, 1)}\u00a0l`).join(', ')}, trotzdem gleicher Druck`, `amounts of water ${v.map((x) => `${n(x.litres, 1)}\u00a0l`).join(', ')}, still the same pressure`));
          } else {
            ctx.readout('p', say(`Überdruck am Hahn: Erdgeschoss ${bar(tapPressure(p.th, 0))}, in 32\u00a0m Höhe ${bar(tapPressure(p.th, 32))}`, `gauge pressure at the tap: ground floor ${bar(tapPressure(p.th, 0))}, at 32\u00a0m ${bar(tapPressure(p.th, 32))}`));
            ctx.readout('info', say('Wo der Hahn höher liegt als der Wasserspiegel im Turm, kommt kein Wasser.', 'Where the tap is higher than the water level in the tower, no water comes out.'));
          }
          break;
        case 'luft': {
          const pa = airPressure(p.hoehe);
          ctx.readout('p', say(`p ≈ ${n(pa)}\u00a0hPa (${n((100 * pa) / P0)}\u00a0% des Drucks auf Meereshöhe)`, `p ≈ ${n(pa)}\u00a0hPa (${n((100 * pa) / P0)}\u00a0% of the pressure at sea level)`));
          break;
        }
        case 'messen':
          if (p.mv === 'baro') {
            ctx.readout('p', say(`Quecksilbersäule ${n(barometerHeight(p.pa, RHO_HG) * 1000)}\u00a0mm, Wassersäule ${n(barometerHeight(p.pa, 1000), 2)}\u00a0m`, `mercury column ${n(barometerHeight(p.pa, RHO_HG) * 1000)}\u00a0mm, water column ${n(barometerHeight(p.pa, 1000), 2)}\u00a0m`));
            ctx.readout('info', say('Der Luftdruck drückt auf die offene Schale und hält die Säule im Rohr. Über der Säule ist fast Vakuum.', 'Air pressure pushes on the open dish and holds up the column in the tube. Above the column there is almost a vacuum.'));
          } else {
            const F = hemisphereForce(p.r / 100, p.pin);
            ctx.readout('F2', say(`F = (p_außen − p_innen) · π · r² ≈ ${n(F)}\u00a0N, so viel wie die Gewichtskraft von ${n(F / G)}\u00a0kg`, `F = (p_out − p_in) · π · r² ≈ ${n(F)}\u00a0N, as much as the weight of ${n(F / G)}\u00a0kg`));
            ctx.readout('info', say('Innen fehlt die Luft, außen drückt sie mit voller Kraft. Otto von Guericke ließ 1656 Pferde daran ziehen.', 'Inside there is no air, outside it pushes with full force. In 1656 Otto von Guericke had horses pull on them.'));
          }
          break;
        case 'wind':
          ctx.readout(
            'info',
            p.tag
              ? say('Tagsüber wird das Land wärmer als das Meer. Über dem Land steigt warme Luft auf, am Boden entsteht ein Tief (T). Die Luft strömt vom Hoch (H) über dem Meer zum Land: Seewind.', 'By day the land gets warmer than the sea. Warm air rises over the land, a low (L) forms at the ground. Air flows from the high (H) over the sea to the land: sea breeze.')
              : say('Nachts kühlt das Land schneller ab als das Meer. Jetzt steigt die Luft über dem wärmeren Meer auf, und der Wind weht vom Land aufs Meer: Landwind.', 'At night the land cools faster than the sea. Now air rises over the warmer sea and the wind blows from land to sea: land breeze.'),
          );
          break;
        case 'halm': {
          const max = strawHeight(p.hdp, LIQUIDS[p.hfl as Liquid]) * 100;
          ctx.readout('p', say(`außen ${n(P0)}\u00a0hPa, im Mund ${n(P0 - p.hdp)}\u00a0hPa`, `outside ${n(P0)}\u00a0hPa, in the mouth ${n(P0 - p.hdp)}\u00a0hPa`));
          ctx.readout('F2', max >= p.hl ? say('Die Flüssigkeit erreicht den Mund, du trinkst.', 'The liquid reaches your mouth, you are drinking.') : say(`Zu lang: Die Flüssigkeit bleibt nach ${n(max, max < 10 ? 1 : 0)}\u00a0cm stehen.`, `Too long: the liquid stops after ${n(max, max < 10 ? 1 : 0)}\u00a0cm.`));
          ctx.readout('info', say('Mit dem Mund schafft man etwa 100\u00a0hPa Unterdruck, genug für rund einen Meter Wasser. Auch die beste Saugpumpe hebt Wasser höchstens etwa 10\u00a0m, weil der Luftdruck nicht mehr hergibt.', 'With your mouth you can manage about 100\u00a0hPa of underpressure, enough for roughly one metre of water. Even the best suction pump lifts water by at most about 10\u00a0m because air pressure cannot give more.'));
          break;
        }
        case 'blut':
          ctx.readout('p', p.bliegt ? say(`Im Liegen: überall etwa ${n(p.bsys)}\u00a0mmHg`, `Lying down: about ${n(p.bsys)}\u00a0mmHg everywhere`) : say(`An der Messstelle: ${n(bloodPressureAt(p.bsys, -p.bmh / 100))}\u00a0mmHg`, `At the measuring point: ${n(bloodPressureAt(p.bsys, -p.bmh / 100))}\u00a0mmHg`));
          ctx.readout('info', say('Unter dem Herzen kommt der Druck der Blutsäule hinzu, darüber fehlt er. Beim Liegen sind alle Stellen etwa auf Herzhöhe. Eine Giraffe braucht am Herzen etwa doppelt so viel Druck wie wir, damit das Blut den Kopf erreicht.', 'Below the heart the pressure of the blood column is added, above it it is missing. When lying down all points are roughly at heart level. A giraffe needs about twice our pressure at the heart so that the blood reaches its head.'));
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
      if (kind === 'flaeche') ctx.set({ flaeche: a as typeof p.flaeche });
      else if (kind === 'salz') ctx.set({ salz: a === '1' });
      else if (kind === 'gv') ctx.set({ gv: a as typeof p.gv });
      else if (kind === 'hoehe') ctx.set({ hoehe: Number(a) });
      else if (kind === 'mv') ctx.set({ mv: a as typeof p.mv });
      else if (kind === 'tag') ctx.set({ tag: a === '1' });
      else if (kind === 'hfl') ctx.set({ hfl: a as typeof p.hfl });
      else if (kind === 'bliegt') ctx.set({ bliegt: a === '1' });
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

    function queuePump(count: number): void {
      if (prefersReducedMotion()) {
        strokes = Math.min(MAX_STROKES, strokes + count);
        strokePhase = 0;
      } else {
        queued += count;
        ctx.clock.play();
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || ['F1', 'd1', 'd2', 'mode'].some((k) => changed.has(k as 'mode'))) {
          strokes = 0;
          queued = 0;
          strokePhase = 0;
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
        if (fresh || changed.has('mode') || changed.has('hfl')) strawLevel = 0;
        if (p.mode === 'halm' && prefersReducedMotion()) strawLevel = target();
        if (!prefersReducedMotion() && (p.mode === 'halm' || p.mode === 'blut' || p.mode === 'wind')) ctx.clock.play();
        refresh();
      },
      action(id) {
        if (id === 'pump') queuePump(1);
        else if (id === 'pump10') queuePump(10);
        else if (id === 'down') {
          strokes = 0;
          queued = 0;
          strokePhase = 0;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'halm') strawLevel += (target() - strawLevel) * Math.min(1, dt * 2.5);
        if (p.mode === 'hydraulik' && (queued > 0 || strokePhase > 0)) {
          strokePhase += dt / STROKE_T;
          if (strokePhase >= 1) {
            strokePhase = 0;
            strokes = Math.min(MAX_STROKES, strokes + 1);
            queued = strokes >= MAX_STROKES ? 0 : Math.max(0, queued - 1);
          }
          updateReadouts();
        }
        ctx.requestRender();
      },
      resetTime() {
        time = 0;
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
          case 'auflage':
            drawArea(v, r, { F: p.F, shoe: p.flaeche as Footwear });
            break;
          case 'hydraulik':
            drawPress(v, r, { F1: p.F1, d1: p.d1, d2: p.d2, strokes, phase: strokePhase });
            break;
          case 'wasser':
            drawDive(v, r, { h: p.h, sea: Boolean(p.salz) });
            break;
          case 'gefaesse':
            drawVessels(v, r, { version: p.gv === 'turm' ? 'turm' : 'form', fh: p.fh, th: p.th, t });
            break;
          case 'luft':
            drawAir(v, r, { h: p.hoehe });
            break;
          case 'messen':
            drawMeasure(v, r, { version: p.mv === 'magde' ? 'magde' : 'baro', pa: p.pa, r: p.r, pin: p.pin, t });
            break;
          case 'wind':
            drawWind(v, r, { day: Boolean(p.tag), t });
            break;
          case 'halm':
            drawStraw(v, r, { hdp: p.hdp, hl: p.hl, liquid: p.hfl as Liquid, level: still ? target() : strawLevel });
            break;
          case 'blut':
            drawBlood(v, r, { bsys: p.bsys, bmh: p.bmh, lying: Boolean(p.bliegt), t });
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
      destroy: () => surface.destroy(),
    };
  },
});
