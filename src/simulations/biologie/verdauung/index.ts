import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { ABSORBED, areaAt, digest, fatSplit, FOOD_IDS, NUTRIENTS, PLACES, STATIONS, type Absorbed, type FoodId, type Nutrient, type Place } from './model';
import { drawArea, areaDigits } from './scene-flaeche';
import { drawFat } from './scene-fett';
import { drawMeal } from './scene-mahl';
import { drawTaskFigure } from './scene-quiz';
import { drawSplit } from './scene-spalten';
import { drawWay, durationText, phText } from './scene-weg';
import { drawVillus } from './scene-zotte';
import { STRINGS } from './strings';
import { checkTask, makeTask, type DigestTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: keyof typeof STRINGS.de) => ({ value, label: L(STRINGS.de[key]!, STRINGS.en[key]!) });

type Mode = 'weg' | 'spalten' | 'fett' | 'flaeche' | 'zotte' | 'mahl' | 'ueben';
/** Ansichten mit Fortschritt `z` und dessen Dauer in Sekunden */
const PROGRESS: Partial<Record<Mode, number>> = { spalten: 8, fett: 12, mahl: 10 };
/** Ruhezeit am Ende, bevor es von vorn beginnt, in s */
const HOLD = 2.5;
/** Sekunden je Station beim Abspielen der Reise */
const PER_STATION = 4.5;

/**
 * Verdauung: Reise eines Bissens durch den Körper, Nährstoffe zerlegen, Galle und
 * Lipase, Oberfläche des Dünndarms, Aufnahme in der Zotte, Mahlzeit und Aufgaben.
 */
export default defineSimulation({
  id: 'verdauung',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: { bread: 'brot.webp', egg: 'ei-gekocht.webp', apple: 'apfel.webp', butter: 'butter.webp', sandwich: 'butterbrot.webp', beans: 'bohnen.webp', oilWater: 'glas-oel-wasser.webp', emulsion: 'glas-emulsion.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'flaeche',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'weg', label: L('Reise durch den Körper', 'Journey through the body') },
        { value: 'spalten', label: L('Nährstoffe zerlegen', 'Breaking down nutrients') },
        { value: 'fett', label: L('Galle und Lipase', 'Bile and lipase') },
        { value: 'flaeche', label: L('Oberfläche des Dünndarms', 'Surface of the small intestine') },
        { value: 'zotte', label: L('Aufnahme in der Zotte', 'Absorption in a villus') },
        { value: 'mahl', label: L('Mahlzeit', 'A meal') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'weg',
    },
    { key: 'ort', type: 'number', label: L('Station des Bissens', 'Station of the bite'), min: 0, max: STATIONS.length - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'weg' },
    { key: 'stoff', type: 'choice', label: L('Nährstoff', 'Nutrient'), options: NUTRIENTS.map((n) => option(n, `n_${n}`)), default: 'staerke', visibleIf: (v) => v.mode === 'spalten' },
    { key: 'ort2', type: 'choice', label: L('Ort', 'Place'), options: PLACES.map((n) => option(n, `pl_${n}`)), default: 'mund', visibleIf: (v) => v.mode === 'spalten' },
    { key: 'galle', type: 'boolean', label: L('Galle zugeben', 'Add bile'), default: false, visibleIf: (v) => v.mode === 'fett' },
    { key: 'lipase', type: 'boolean', label: L('Lipase zugeben', 'Add lipase'), default: false, visibleIf: (v) => v.mode === 'fett' },
    { key: 'z', type: 'number', label: L('Zeitverlauf', 'Progress'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => !!PROGRESS[v.mode as Mode] },
    { key: 'stufe', type: 'number', label: L('Stufe der Vergrößerung', 'Level of enlargement'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'flaeche' },
    { key: 'was', type: 'choice', label: L('Stoff in der Zotte', 'Substance in the villus'), options: ['alle', ...ABSORBED].map((a) => option(a, `z_${a}` as keyof typeof STRINGS.de)), default: 'alle', visibleIf: (v) => v.mode === 'zotte' },
    { key: 'essen', type: 'choice', label: L('Lebensmittel', 'Food'), options: FOOD_IDS.map((f) => option(f, `f_${f}`)), default: 'brot', visibleIf: (v) => v.mode === 'mahl' },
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
    { id: 'station', label: L('Nächste Station', 'Next station'), primary: true, visibleIf: (v) => v.mode === 'weg' },
    { id: 'place', label: L('Nächster Ort', 'Next place'), primary: true, visibleIf: (v) => v.mode === 'spalten' },
    { id: 'again', label: L('Noch einmal', 'Once more'), visibleIf: (v) => !!PROGRESS[v.mode as Mode] },
    { id: 'level', label: L('Nächste Stufe', 'Next level'), primary: true, visibleIf: (v) => v.mode === 'flaeche' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'weg'
      ? L('Tippe ein Organ oder eine Nummer an.', 'Tap an organ or a number.')
      : v.mode === 'spalten'
        ? L('Wähle den Nährstoff und tippe einen Ort an.', 'Choose the nutrient and tap a place.')
        : v.mode === 'fett'
          ? L('Tippe einen der vier Versuche an.', 'Tap one of the four trials.')
          : v.mode === 'flaeche'
            ? L('Tippe eine Stufe an.', 'Tap a level.')
            : v.mode === 'zotte'
              ? L('Tippe einen Stoff an, um seinen Weg zu verfolgen.', 'Tap a substance to follow its way.')
              : v.mode === 'mahl'
                ? L('Tippe ein Lebensmittel an.', 'Tap a food.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'station', label: L('Station', 'Station'), spoiler: true },
    { key: 'dauer', label: L('Verweildauer', 'Time there'), spoiler: true },
    { key: 'ph', label: L('pH-Wert', 'pH'), spoiler: true },
    { key: 'ergebnis', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'fett', label: L('Gespaltenes Fett', 'Fat split'), spoiler: true },
    { key: 'flaeche', label: L('Innenfläche', 'Inner surface'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'mund', label: L('Im Mund', 'In the mouth'), values: { mode: 'weg', ort: 0 } },
    { id: 'speise', label: L('In der Speiseröhre', 'In the gullet'), values: { mode: 'weg', ort: 1 } },
    { id: 'magen', label: L('Im Magen', 'In the stomach'), values: { mode: 'weg', ort: 2 } },
    { id: 'zwoelf', label: L('Säfte kommen dazu', 'Juices are added'), values: { mode: 'weg', ort: 3 } },
    { id: 'dick', label: L('Im Dickdarm', 'In the large intestine'), values: { mode: 'weg', ort: 5 } },
    { id: 'brot', label: L('Stärke im Mund', 'Starch in the mouth'), values: { mode: 'spalten', stoff: 'staerke', ort2: 'mund', z: 100 } },
    { id: 'falsch', label: L('Eiweiß im Mund: nichts passiert', 'Protein in the mouth: nothing'), values: { mode: 'spalten', stoff: 'eiweiss', ort2: 'mund', z: 100 } },
    { id: 'pepsin', label: L('Pepsin im Magen', 'Pepsin in the stomach'), values: { mode: 'spalten', stoff: 'eiweiss', ort2: 'magen', z: 100 } },
    { id: 'lipase', label: L('Lipase im Dünndarm', 'Lipase in the small intestine'), values: { mode: 'spalten', stoff: 'fett', ort2: 'darm', z: 100 } },
    { id: 'maltase', label: L('Maltase in der Darmwand', 'Maltase in the gut wall'), values: { mode: 'spalten', stoff: 'staerke', ort2: 'wand', z: 100 } },
    { id: 'galle', label: L('Nur Galle', 'Bile only'), values: { mode: 'fett', galle: true, lipase: false, z: 100 } },
    { id: 'beide', label: L('Galle und Lipase', 'Bile and lipase'), values: { mode: 'fett', galle: true, lipase: true, z: 40 } },
    { id: 'ohnegalle', label: L('Lipase ohne Galle', 'Lipase without bile'), values: { mode: 'fett', galle: false, lipase: true, z: 40 } },
    { id: 'rohr', label: L('Glattes Rohr', 'Smooth tube'), values: { mode: 'flaeche', stufe: 0 } },
    { id: 'mikro', label: L('Mit Mikrovilli', 'With microvilli'), values: { mode: 'flaeche', stufe: 3 } },
    { id: 'fettweg', label: L('Fett geht in die Lymphe', 'Fat goes into the lymph'), values: { mode: 'zotte', was: 'fett' } },
    { id: 'butterbrot', label: L('Butterbrot', 'Bread and butter'), values: { mode: 'mahl', essen: 'butterbrot', z: 100 } },
    { id: 'apfel', label: L('Apfel', 'Apple'), values: { mode: 'mahl', essen: 'apfel', z: 100 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    let hits: Hit[] = [];
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) tap(h.id);
        return !!h;
      },
      pointerMove() {},
      pointerUp() {},
      hover(e) {
        surface.setCursor(e && hitAt(e.px, e.py) ? 'pointer' : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Ort des Bissens: ganze Zahl = Station, Nachkommastellen = Anteil darin */
    let pos = 0.5;
    /** Fortschritt 0 … 1 (fein), dazu Wartezeit am Ende */
    let prog = 0;
    let hold = 0;
    let sync = 0;
    // Üben
    let task: DigestTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const station = () => Math.min(STATIONS.length - 1, Math.floor(pos));
    /** angezeigter Fortschritt; ohne Bewegung sofort das Ende, außer ein Link nennt eine Stelle */
    const shown = () => (still() && p.z === 0 ? 1 : prog);

    function setStation(i: number): void {
      ctx.clock.pause();
      pos = i + 0.5;
      ctx.set({ ort: i });
      ctx.announce(tr(`st_${STATIONS[i]!.id}`));
      updateReadouts();
    }
    function restart(): void {
      prog = 0;
      hold = 0;
      ctx.set({ z: 0 });
      if (!still()) ctx.clock.play();
    }

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'ort') setStation(Number(a));
      else if (what === 'pl') {
        ctx.set({ ort2: a });
        restart();
      } else if (what === 'combo') {
        ctx.set({ galle: a[0] === '1', lipase: a[1] === '1' });
        updateReadouts();
      } else if (what === 'st') ctx.set({ stufe: Number(a) });
      else if (what === 'was') ctx.set({ was: a as Absorbed | 'alle' });
      else if (what === 'food') {
        ctx.set({ essen: a as FoodId });
        restart();
      }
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
      grab: () => {},
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    function updateReadouts(): void {
      const m = mode();
      const way = m === 'weg';
      const st = STATIONS[station()]!;
      const v = view(surface.g);
      ctx.readout('station', way ? tr(`st_${st.id}`) : null);
      ctx.readout('dauer', way ? durationText(v, st) : null);
      ctx.readout('ph', way ? phText(v, st) : null);
      ctx.readout('ergebnis', m === 'spalten' ? tr(`sg_${digest(p.stoff as Nutrient, p.ort2 as Place).to}`) : null);
      ctx.readout('fett', m === 'fett' ? `${fmt.num(fatSplit(shown() * 100, p.galle, p.lipase) * 100, 0)} %` : null);
      ctx.readout('flaeche', m === 'flaeche' ? `${fmt.num(areaAt(p.stufe), areaDigits(p.stufe))} m²` : null);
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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (source !== 'sim') {
          if (fresh || changed.has('ort')) pos = p.ort + 0.5;
          if (fresh || changed.has('z')) prog = p.z / 100;
        }
        // neue Auswahl: von vorn
        const chosen = source === 'input' && ['stoff', 'ort2', 'galle', 'lipase', 'essen'].some((k) => changed.has(k)) && !changed.has('z');
        if (chosen) {
          prog = 0;
          hold = 0;
          ctx.set({ z: 0 });
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((m === 'weg' && p.ort > 0) || (!!PROGRESS[m] && p.z > 0));
          if (!fixed && m === 'weg' && p.ort === 0) pos = 0;
          if (m !== 'ueben' && m !== 'flaeche' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('ort') || changed.has('z'))) ctx.clock.pause();
        else if (chosen && !still()) ctx.clock.play();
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
        if (id === 'station') setStation((station() + 1) % STATIONS.length);
        else if (id === 'place') tap(`pl_${PLACES[(PLACES.indexOf(p.ort2 as Place) + 1) % PLACES.length]!}`);
        else if (id === 'again') restart();
        else if (id === 'level') ctx.set({ stufe: (p.stufe + 1) % 4 });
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
        if (m === 'ueben' || m === 'flaeche') {
          ctx.clock.pause();
          return;
        }
        const dur = PROGRESS[m];
        if (dur) {
          if (prog < 1) prog = Math.min(1, prog + h / dur);
          else if ((hold += h) > HOLD) {
            prog = 0;
            hold = 0;
          }
        }
        if (m === 'weg') pos = (pos + h / PER_STATION) % STATIONS.length;
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (dur) ctx.set({ z: Math.round(prog * 100) });
          else if (m === 'weg') ctx.set({ ort: station() });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        pos = 0;
        prog = 0;
        hold = 0;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'weg') drawWay(v, r, { station: station(), f: still() ? 0.5 : pos - station() });
        else if (m === 'spalten') drawSplit(v, r, { stoff: p.stoff as Nutrient, place: p.ort2 as Place, z: shown() });
        else if (m === 'fett') drawFat(v, r, { bile: p.galle, lipase: p.lipase, z: shown() * 100 });
        else if (m === 'flaeche') drawArea(v, r, { stufe: p.stufe });
        else if (m === 'zotte') drawVillus(v, r, { was: p.was as Absorbed | 'alle' });
        else drawMeal(v, r, { food: p.essen as FoodId, z: shown() });
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${m}|${targets.length}|${Math.round(W)}`;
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
