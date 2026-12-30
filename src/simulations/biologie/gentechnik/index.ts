import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import {
  AGAROSE, ENZYME_IDS, ENZYMES, fits, fragmentsOf, lengthAt, MAX_CYCLES, mixResult, onBand, phaseAt, PHASE_START, PROBE_IDS, PROBES, round2,
  targetDuplexes, TEMPERATURE, temperatureAt, duplexes, type Agarose, type CaseId, type EnzymeId, type Mix, type Phase, type ProbeId,
} from './model';
import { drawBands, LINE_MAX, LINE_MIN } from './scene-banden';
import { drawFinger } from './scene-finger';
import { drawGelView } from './scene-gel';
import { drawMix } from './scene-mix';
import { drawPcr } from './scene-pcr';
import { drawTaskFigure } from './scene-quiz';
import { drawCut } from './scene-schnitt';
import { amount, drawCycles } from './scene-zyklen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type GeneTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'pcr' | 'zyklen' | 'mix' | 'schnitt' | 'gel' | 'banden' | 'finger' | 'ueben';
/** Ansichten mit stufenlosem Fortschritt: Parameter und Dauer in Sekunden */
const PROGRESS: Partial<Record<Mode, { key: 't' | 'z'; seconds: number }>> = {
  pcr: { key: 't', seconds: 14 },
  mix: { key: 'z', seconds: 6 },
  schnitt: { key: 'z', seconds: 7 },
  gel: { key: 'z', seconds: 14 },
};
/** Sekunden je Zyklus beim Abspielen des Stammbaums */
const PER_CYCLE = 1.1;
/** Ruhezeit am Ende, bevor es von vorn beginnt, in s */
const HOLD = 3;

/**
 * PCR und Gelelektrophorese: ein Zyklus, Verdopplung, fehlende Zutaten,
 * Restriktionsenzyme, Gel, Banden auswerten, genetischer Fingerabdruck und Aufgaben.
 */
export default defineSimulation({
  id: 'gentechnik',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: { cycler: 'thermocycler.webp', tube: 'reaktionsgefaess.webp', pipette: 'mikropipette.webp', netz: 'netzgeraet.webp', table: 'leuchttisch.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'finger' && v.mode !== 'banden',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pcr', label: L('Ein PCR-Zyklus', 'One PCR cycle') },
        { value: 'zyklen', label: L('Zyklus für Zyklus', 'Cycle by cycle') },
        { value: 'mix', label: L('Was fehlt im Gefäß?', 'What is missing in the tube?') },
        { value: 'schnitt', label: L('DNA schneiden', 'Cutting DNA') },
        { value: 'gel', label: L('Gel laufen lassen', 'Running the gel') },
        { value: 'banden', label: L('Banden auswerten', 'Reading the bands') },
        { value: 'finger', label: L('Genetischer Fingerabdruck', 'Genetic fingerprint') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'pcr',
    },
    { key: 't', type: 'number', label: L('Stelle im Zyklus', 'Position in the cycle'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'pcr' },
    { key: 'n', type: 'number', label: L('Zahl der Zyklen n', 'Number of cycles n'), min: 0, max: MAX_CYCLES, step: 1, default: 0, visibleIf: (v) => v.mode === 'zyklen' },
    {
      key: 'start',
      type: 'choice',
      label: L('Doppelstränge am Anfang', 'Double strands at the start'),
      options: ['1', '10', '100'].map((x) => ({ value: x, label: L(x, x) })),
      default: '1',
      visibleIf: (v) => v.mode === 'zyklen',
    },
    { key: 'log', type: 'boolean', label: L('logarithmische Achse', 'logarithmic axis'), default: false, visibleIf: (v) => v.mode === 'zyklen' },
    { key: 'vorl', type: 'boolean', label: L('Vorlage (DNA) dazugeben', 'Add the template (DNA)'), default: true, visibleIf: (v) => v.mode === 'mix' },
    {
      key: 'prim',
      type: 'choice',
      label: L('Primer', 'Primers'),
      options: [
        { value: '2', label: L('beide Primer', 'both primers') },
        { value: '1', label: L('nur ein Primer', 'one primer only') },
        { value: '0', label: L('kein Primer', 'no primer') },
      ],
      default: '2',
      visibleIf: (v) => v.mode === 'mix',
    },
    { key: 'poly', type: 'boolean', label: L('Polymerase dazugeben', 'Add polymerase'), default: true, visibleIf: (v) => v.mode === 'mix' },
    { key: 'nukl', type: 'boolean', label: L('Nukleotide dazugeben', 'Add nucleotides'), default: true, visibleIf: (v) => v.mode === 'mix' },
    {
      key: 'enzym',
      type: 'choice',
      label: L('Restriktionsenzym', 'Restriction enzyme'),
      options: ENZYME_IDS.map((id) => ({ value: id, label: L(ENZYMES[id].name, ENZYMES[id].name) })),
      default: 'ecori',
      visibleIf: (v) => v.mode === 'schnitt' || v.mode === 'gel',
    },
    { key: 'spann', type: 'number', label: L('Spannung', 'Voltage'), min: 50, max: 150, step: 10, default: 100, unit: 'V', visibleIf: (v) => v.mode === 'gel' },
    {
      key: 'agarose',
      type: 'choice',
      label: L('Agarose im Gel', 'Agarose in the gel'),
      options: AGAROSE.map((a) => ({ value: a, label: L(`${Number(a) / 10} %`.replace('.', ','), `${Number(a) / 10} %`) })),
      default: '10',
      visibleIf: (v) => v.mode === 'gel',
    },
    { key: 'z', type: 'number', label: L('Zeitverlauf', 'Progress'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'mix' || v.mode === 'schnitt' || v.mode === 'gel' },
    { key: 'licht', type: 'boolean', label: L('Gel auf den Leuchttisch legen', 'Put the gel on the light table'), default: false, visibleIf: (v) => v.mode === 'gel' },
    {
      key: 'probe',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: PROBE_IDS.map((id) => ({ value: id, label: L(`Probe ${id.toUpperCase()}`, `Sample ${id.toUpperCase()}`) })),
      default: 'a',
      visibleIf: (v) => v.mode === 'banden',
    },
    { key: 'h', type: 'number', label: L('Ableselinie', 'Reading line'), min: LINE_MIN, max: LINE_MAX, step: 0.5, default: 20, unit: 'mm', visibleIf: (v) => v.mode === 'banden' },
    {
      key: 'fall',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'spur', label: L('Spur am Pokal', 'Trace on the cup') },
        { value: 'eltern', label: L('Wer ist Vater?', 'Who is the father?') },
      ],
      default: 'spur',
      visibleIf: (v) => v.mode === 'finger',
    },
    {
      key: 'wahl',
      type: 'choice',
      label: L('Person vergleichen', 'Compare a person'),
      options: [
        { value: '0', label: L('keine', 'none') },
        { value: '1', label: L('A oder Mann 1', 'A or man 1') },
        { value: '2', label: L('B oder Mann 2', 'B or man 2') },
        { value: '3', label: L('C (nur bei der Spur)', 'C (trace case only)') },
      ],
      default: '0',
      visibleIf: (v) => v.mode === 'finger',
    },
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
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'pcr' },
    { id: 'cycle', label: L('Nächster Zyklus', 'Next cycle'), primary: true, visibleIf: (v) => v.mode === 'zyklen' },
    { id: 'again', label: L('Noch einmal', 'Once more'), visibleIf: (v) => v.mode === 'mix' || v.mode === 'schnitt' || v.mode === 'gel' || v.mode === 'zyklen' },
    { id: 'table', label: L('Leuchttisch an oder aus', 'Light table on or off'), primary: true, visibleIf: (v) => v.mode === 'gel' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'pcr'
      ? L('Tippe einen der drei Schritte an.', 'Tap one of the three steps.')
      : v.mode === 'zyklen'
        ? L('Tippe eine Zeile im Stammbaum an.', 'Tap a row in the family tree.')
        : v.mode === 'mix'
          ? L('Tippe eine Zutat an, um sie wegzulassen.', 'Tap an ingredient to leave it out.')
          : v.mode === 'schnitt'
            ? L('Wähle ein Enzym.', 'Choose an enzyme.')
            : v.mode === 'gel'
              ? L('Spannung und Agarose ändern, dann auf den Leuchttisch.', 'Change voltage and agarose, then use the light table.')
              : v.mode === 'banden'
                ? L('Ziehe die Linie auf die Bande.', 'Drag the line onto the band.')
                : v.mode === 'finger'
                  ? L('Tippe eine Person an und vergleiche.', 'Tap a person and compare.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'temp', label: L('Temperatur', 'Temperature'), spoiler: true },
    { key: 'ideal', label: L('Doppelstränge (ideal)', 'Double strands (ideal)'), spoiler: true },
    { key: 'ziel', label: L('beide Stränge Zielstück', 'both strands target'), spoiler: true },
    { key: 'ergebnis', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'stuecke', label: L('Stücke', 'Pieces'), spoiler: true },
    { key: 'laenge', label: L('Länge an der Linie', 'Length at the line'), spoiler: true },
    { key: 'vergleich', label: L('Vergleich', 'Comparison'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'trennen', label: L('Stränge trennen', 'Separating strands'), values: { mode: 'pcr', t: 29 } },
    { id: 'anlagern', label: L('Primer anlagern', 'Binding primers'), values: { mode: 'pcr', t: 56 } },
    { id: 'verlaengern', label: L('Halb verlängert', 'Half extended'), values: { mode: 'pcr', t: 80 } },
    { id: 'fertig', label: L('Zwei Doppelstränge', 'Two double strands'), values: { mode: 'pcr', t: 100 } },
    { id: 'drei', label: L('Drei Zyklen: erste Zielstücke', 'Three cycles: first targets'), values: { mode: 'zyklen', n: 3 } },
    { id: 'zehn', label: L('10 Zyklen: 1024', '10 cycles: 1024'), values: { mode: 'zyklen', n: 10, log: false } },
    { id: 'saettigung', label: L('30 Zyklen mit Sättigung', '30 cycles with saturation'), values: { mode: 'zyklen', n: 30, log: true } },
    { id: 'alles', label: L('Alle Zutaten', 'All ingredients'), values: { mode: 'mix', vorl: true, prim: '2', poly: true, nukl: true, z: 100 } },
    { id: 'einprimer', label: L('Nur ein Primer', 'One primer only'), values: { mode: 'mix', prim: '1', z: 100 } },
    { id: 'ohnepoly', label: L('Ohne Polymerase', 'Without polymerase'), values: { mode: 'mix', poly: false, z: 100 } },
    { id: 'ecori', label: L('EcoRI: klebrige Enden', 'EcoRI: sticky ends'), values: { mode: 'schnitt', enzym: 'ecori', z: 100 } },
    { id: 'smai', label: L('SmaI: glatte Enden', 'SmaI: blunt ends'), values: { mode: 'schnitt', enzym: 'smai', z: 100 } },
    { id: 'lauf', label: L('Proben halb gelaufen', 'Samples halfway'), values: { mode: 'gel', z: 50 } },
    { id: 'leucht', label: L('Gel auf dem Leuchttisch', 'Gel on the light table'), values: { mode: 'gel', z: 100, licht: true } },
    { id: 'viel', label: L('Viel Agarose', 'Much agarose'), values: { mode: 'gel', agarose: '20', z: 100, licht: true } },
    { id: 'probea', label: L('Probe A ablesen', 'Read sample A'), values: { mode: 'banden', probe: 'a', h: 20 } },
    { id: 'spur', label: L('Spur am Pokal', 'Trace on the cup'), values: { mode: 'finger', fall: 'spur', wahl: '0' } },
    { id: 'vater', label: L('Wer ist Vater?', 'Who is the father?'), values: { mode: 'finger', fall: 'eltern', wahl: '0' } },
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

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    interface Grab {
      r: Rect;
      move: (x: number, y: number) => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let dragging: Grab | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const g = grabAt(e.px, e.py);
        if (g) {
          dragging = g;
          g.move(e.px, e.py);
          return true;
        }
        const h = hitAt(e.px, e.py);
        if (h) tap(h.id);
        return !!h;
      },
      pointerMove(e) {
        dragging?.move(e.px, e.py);
      },
      pointerUp() {
        dragging = null;
      },
      hover(e) {
        surface.setCursor(e && grabAt(e.px, e.py) ? 'ns-resize' : e && hitAt(e.px, e.py) ? 'pointer' : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Fortschritt 0 … 1 (fein), dazu Wartezeit am Ende */
    let prog = 0;
    let hold = 0;
    let sync = 0;
    let cycleClock = 0;
    // Üben
    let task: GeneTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /** angezeigter Fortschritt; ohne Bewegung sofort das Ende, außer ein Link nennt eine Stelle */
    const shown = (): number => {
      const pr = PROGRESS[mode()];
      return pr && still() && p[pr.key] === 0 ? 1 : prog;
    };

    function restart(): void {
      const pr = PROGRESS[mode()];
      prog = 0;
      hold = 0;
      cycleClock = 0;
      if (pr) ctx.set({ [pr.key]: 0 });
      if (mode() === 'zyklen') ctx.set({ n: 0 });
      if (!still()) ctx.clock.play();
    }

    /** zu einem PCR-Schritt springen: Anfang des Schritts, dann läuft er */
    function goPhase(phase: Phase): void {
      // Ende des Schritts als Standbild ohne Bewegung
      const end = phase === 'trennen' ? PHASE_START.anlagern - 1 : phase === 'anlagern' ? PHASE_START.verlaengern - 1 : 100;
      const from = still() ? end : PHASE_START[phase];
      prog = from / 100;
      hold = 0;
      ctx.set({ t: from });
      if (!still()) ctx.clock.play();
      ctx.announce(`${tr(`ph_${phase}`)}${ctx.hidden ? '' : `: ${TEMPERATURE[phase]} °C`}. ${tr(`px_${phase}`)}`);
    }

    function setLine(mm: number): void {
      if (mm === p.h) return;
      ctx.set({ h: mm });
      updateReadouts();
      ctx.requestRender();
    }

    function tap(id: string): void {
      const at = id.indexOf('_');
      const what = at < 0 ? id : id.slice(0, at);
      const a = at < 0 ? '' : id.slice(at + 1);
      if (what === 'ph') goPhase(a as Phase);
      else if (what === 'n') {
        ctx.clock.pause();
        ctx.set({ n: Number(a) });
      } else if (what === 'scale') ctx.set({ log: a === 'log' });
      else if (what === 'mix') {
        if (a === 'vorl') ctx.set({ vorl: !p.vorl });
        else if (a === 'prim') ctx.set({ prim: p.prim === '2' ? '1' : p.prim === '1' ? '0' : '2' });
        else if (a === 'poly') ctx.set({ poly: !p.poly });
        else ctx.set({ nukl: !p.nukl });
        restart();
      } else if (what === 'enz') {
        ctx.set({ enzym: a as EnzymeId });
        restart();
      } else if (what === 'licht') toggleLight();
      else if (what === 'probe') ctx.set({ probe: a as ProbeId });
      else if (what === 'fall') ctx.set({ fall: a as CaseId, wahl: '0' });
      else if (what === 'wahl') ctx.set({ wahl: (p.wahl === a ? '0' : a) as '0' | '1' | '2' | '3' });
      updateReadouts();
      ctx.requestRender();
    }

    function toggleLight(): void {
      const on = !p.licht;
      if (on) {
        ctx.clock.pause();
        // ein noch nicht gelaufenes Gel zeigt nichts: dann bis zum Ende laufen lassen
        if (prog === 0) {
          prog = 1;
          ctx.set({ z: 100 });
        }
      }
      ctx.set({ licht: on });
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
      grab: (_id, r, move) => grabs.push({ r, move }),
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    const mixOf = (): Mix => ({ template: p.vorl, primers: Number(p.prim) as 0 | 1 | 2, polymerase: p.poly, nucleotides: p.nukl });
    const pickOf = (): number => Number(p.wahl);

    function updateReadouts(): void {
      const m = mode();
      const v = view(surface.g);
      const t = (PROGRESS.pcr && m === 'pcr' ? shown() : 0) * 100;
      ctx.readout('schritt', m === 'pcr' ? tr(`ph_${phaseAt(t)}`) : null);
      ctx.readout('temp', m === 'pcr' ? `${fmt.num(Math.round(temperatureAt(t)), 0)} °C` : null);
      ctx.readout('ideal', m === 'zyklen' ? amount(v, duplexes(p.n, Number(p.start))) : null);
      ctx.readout('ziel', m === 'zyklen' ? amount(v, targetDuplexes(p.n, Number(p.start))) : null);
      const res = mixResult(mixOf());
      ctx.readout('ergebnis', m === 'mix' ? tr(res === 'voll' ? 'xBand' : 'xNoBand') : null);
      ctx.readout('stuecke', m === 'schnitt' ? `${fragmentsOf(p.enzym as EnzymeId).map((x) => fmt.num(x, 0)).join(' + ')} bp` : null);
      const probe = p.probe as ProbeId;
      ctx.readout('laenge', m === 'banden' ? `${fmt.approx(round2(onBand(p.h, probe) ? PROBES[probe] : lengthAt(p.h)), 0)} bp` : null);
      const pick = pickOf();
      const n = p.fall === 'spur' ? 3 : 2;
      ctx.readout('vergleich', m === 'finger' && pick >= 1 && pick <= n ? tr(fits(p.fall as CaseId, pick - 1) ? `fy_${p.fall}` : 'fNo') : null);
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
        const pr = PROGRESS[m];
        if (source !== 'sim' && pr && (fresh || changed.has('mode') || changed.has(pr.key))) prog = p[pr.key] / 100;
        // neue Auswahl: von vorn
        const chosen = source === 'input' && ['vorl', 'prim', 'poly', 'nukl', 'enzym', 'spann', 'agarose'].some((k) => changed.has(k)) && !changed.has('z') && m !== 'gel';
        if (chosen && pr) {
          prog = 0;
          hold = 0;
          ctx.set({ z: 0 });
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((!!pr && p[pr.key] > 0) || (m === 'zyklen' && p.n > 0) || (m === 'gel' && p.licht));
          hold = 0;
          cycleClock = 0;
          if (!fixed && (pr || m === 'zyklen') && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('t') || changed.has('z') || changed.has('n') || (changed.has('licht') && p.licht))) ctx.clock.pause();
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
        if (id === 'step') goPhase(({ trennen: 'anlagern', anlagern: 'verlaengern', verlaengern: 'trennen' } as const)[phaseAt(shown() * 100)]);
        else if (id === 'cycle') {
          ctx.clock.pause();
          ctx.set({ n: p.n >= MAX_CYCLES ? 0 : p.n + 1 });
        } else if (id === 'again') restart();
        else if (id === 'table') toggleLight();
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
        if (m === 'ueben' || m === 'finger' || m === 'banden') {
          ctx.clock.pause();
          return;
        }
        const pr = PROGRESS[m];
        if (pr) {
          // am Leuchttisch läuft kein Strom mehr
          if (m === 'gel' && p.licht) ctx.set({ licht: false });
          if (prog < 1) prog = Math.min(1, prog + h / pr.seconds);
          else if ((hold += h) > HOLD) {
            prog = 0;
            hold = 0;
          }
        }
        if (m === 'zyklen') {
          cycleClock += h;
          if (cycleClock > (p.n >= MAX_CYCLES ? HOLD : PER_CYCLE)) {
            cycleClock = 0;
            ctx.set({ n: p.n >= MAX_CYCLES ? 0 : p.n + 1 });
            updateReadouts();
          }
        }
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (pr) {
            ctx.set({ [pr.key]: Math.round(prog * 100) });
            updateReadouts();
          }
        }
      },
      resetTime() {
        time = 0;
        prog = 0;
        hold = 0;
        cycleClock = 0;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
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
        if (m === 'pcr') drawPcr(v, r, { t: shown() * 100 });
        else if (m === 'zyklen') drawCycles(v, r, { n: p.n, start: Number(p.start), log: p.log });
        else if (m === 'mix') drawMix(v, r, { mix: mixOf(), z: shown() });
        else if (m === 'schnitt') drawCut(v, r, { enzyme: p.enzym as EnzymeId, z: shown() });
        else if (m === 'gel') drawGelView(v, r, { volt: p.spann, z: shown() * 100, agarose: p.agarose as Agarose, light: p.licht, enzyme: p.enzym as EnzymeId, running: ctx.clock.playing && prog < 1 });
        else if (m === 'banden') drawBands(v, r, { probe: p.probe as ProbeId, h: p.h, setLine });
        else drawFinger(v, r, { id: p.fall as CaseId, pick: pickOf() });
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
