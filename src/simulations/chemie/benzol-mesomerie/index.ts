import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  addBromine,
  aromaCase,
  aromaVerdict,
  AROMA_IDS,
  checkTask,
  delocalizedOrder,
  equilibriumOrgFraction,
  hydrogenation,
  HYD_IDS,
  isomerName,
  makeTask,
  newBench,
  observation,
  popcount,
  resonanceEnergy,
  shakeTube,
  species,
  SPECIES_IDS,
  stepBench,
  TUBE_KINDS,
  type Bench,
  type BzTask,
  type HydId,
  type Localized,
} from './model';
import { drawEnergy } from './scene-energy';
import { drawExperiment } from './scene-experiment';
import { drawKekule, type KekuleView } from './scene-kekule';
import { drawOrbital } from './scene-orbital';
import { drawQuiz } from './scene-quiz';
import { drawResonance, resonanceAnnouncement } from './scene-resonance';
import { STRINGS } from './strings';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'kekule' | 'grenz' | 'energie' | 'orbital' | 'versuch' | 'ueben';

/** Dauer des Übergangs zwischen zwei Grenzformeln (s). */
const SWITCH_TIME = 1.6;

/** Stellungen als Text („1,2“) → Bitmaske (Position 1 = Ecke 0 oben). */
export function parsePositions(text: string): number {
  let mask = 0;
  for (const ch of String(text)) {
    const d = Number(ch);
    if (Number.isInteger(d) && d >= 1 && d <= 6) mask |= 1 << (d - 1);
  }
  return mask;
}

export function positionsText(mask: number): string {
  const out: number[] = [];
  for (let i = 0; i < 6; i++) if (mask & (1 << i)) out.push(i + 1);
  return out.join(',');
}

/**
 * Benzol und Mesomerie auf drei Ebenen: Bromwasser-Versuch mit Hexan,
 * Cyclohexen und Benzol (Stoff), Ringmodell mit p-Orbitalen und Teilchen in
 * den Phasen (Teilchen), Kekulé-Formeln, Grenzformeln mit Pfeilen,
 * Bindungsordnungen, Hydrierenthalpien und Frost-Kreis (Symbol); dazu
 * 14 Übungsaufgaben.
 */
export default defineSimulation({
  id: 'benzol-mesomerie',
  images: {
    abzug: 'abzug.webp',
    staender: 'staender.webp',
    tropfflasche: 'tropfflasche.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'grenz' || v.mode === 'versuch' || v.mode === 'orbital',
  layout: { aspect: 1.65, aspectNarrow: 0.45, aspectPhone: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kekule', label: L('Kekulé: Benzolring und Isomere', 'Kekulé: benzene ring and isomers') },
        { value: 'grenz', label: L('Mesomere Grenzformeln', 'Resonance structures') },
        { value: 'energie', label: L('Mesomerieenergie', 'Resonance energy') },
        { value: 'versuch', label: L('Versuch: Bromwasser', 'Experiment: bromine water') },
        { value: 'orbital', label: L('Orbitale und Hückel-Regel (erhöhtes Niveau)', 'Orbitals and Hückel’s rule (advanced)') },
        { value: 'ueben', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks') },
      ],
      default: 'kekule',
      display: 'menu',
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
      display: 'buttons',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'br', type: 'text', label: L('Br-Atome an Position (1–6)', 'Br atoms at position (1–6)'), default: '1,2', visibleIf: (v) => v.mode === 'kekule' },
    {
      key: 'kv',
      type: 'choice',
      label: L('Formel', 'Formula'),
      options: [
        { value: 'a', label: L('Kekulé-Formel 1', 'Kekulé structure 1') },
        { value: 'b', label: L('Kekulé-Formel 2', 'Kekulé structure 2') },
        { value: 'ring', label: L('Ring mit Kreis', 'ring with circle') },
      ],
      default: 'a',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'kekule',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: SPECIES_IDS.map((id) => ({ value: id, label: species(id).name })),
      default: 'benzol',
      display: 'menu',
      visibleIf: (v) => v.mode === 'grenz',
    },
    { key: 'gs', type: 'number', label: L('Grenzformel', 'Structure'), min: 0, max: 4, step: 1, default: 0, visibleIf: (v) => v.mode === 'grenz' },
    { key: 'prop', type: 'boolean', label: L('Regelprüfung: falscher Vorschlag', 'Rule check: wrong proposal'), default: false, visibleIf: (v) => v.mode === 'grenz' && v.lvl === 'vertieft' },
    {
      key: 'hy',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: HYD_IDS.map((id) => ({ value: id, label: hydrogenation(id).name })),
      default: 'benzol',
      display: 'menu',
      visibleIf: (v) => v.mode === 'energie',
    },
    {
      key: 'ar',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: AROMA_IDS.map((id) => ({ value: id, label: aromaCase(id).name })),
      default: 'benzol',
      display: 'menu',
      visibleIf: (v) => v.mode === 'orbital',
    },
    { key: 'tilt', type: 'number', label: L('Neigung', 'Tilt'), min: 0, max: 85, step: 5, default: 60, unit: '°', visibleIf: (v) => v.mode === 'orbital' },
    { key: 'ov', type: 'boolean', label: L('Überlappung (π-Wolke)', 'Overlap (π cloud)'), default: false, visibleIf: (v) => v.mode === 'orbital' },
    { key: 'spin', type: 'boolean', label: L('Langsam drehen', 'Rotate slowly'), default: false, visibleIf: (v) => v.mode === 'orbital' },
    { key: 'warm', type: 'boolean', label: L('Glas 4 erwärmen', 'Warm tube 4'), default: true, visibleIf: (v) => v.mode === 'versuch' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kekule'
      ? L('Tippe auf die Ecken des Rings, um Br-Atome zu setzen. Wechsle zwischen den Kekulé-Formeln.', 'Tap the corners of the ring to place Br atoms. Switch between the Kekulé structures.')
      : v.mode === 'grenz'
        ? L('Gehe mit „Nächste Grenzformel“ weiter. Die roten Pfeile zeigen, welche Elektronenpaare sich verschieben.', 'Go on with “Next structure”. The red arrows show which electron pairs move.')
        : v.mode === 'energie'
          ? L('Tippe auf einen Stoff im Diagramm. Vergleiche Benzol mit dem gedachten Cyclohexatrien.', 'Tap a substance in the diagram. Compare benzene with the imagined cyclohexatriene.')
          : v.mode === 'orbital'
            ? L('Schalte die Überlappung ein und prüfe die vier Kriterien der Aromatizität.', 'Switch on the overlap and check the four criteria of aromaticity.')
            : v.mode === 'versuch'
              ? L('Wähle ein Glas, gib Bromwasser zu und schüttle. Vergleiche die Farben der Phasen.', 'Choose a tube, add bromine water and shake. Compare the colours of the layers.')
              : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the value and press “Check”.'),
  actions: [
    { id: 'kswap', label: L('Kekulé-Formel wechseln', 'Switch Kekulé structure'), visibleIf: (v) => v.mode === 'kekule' },
    { id: 'kclear', label: L('Alle Br entfernen', 'Remove all Br'), visibleIf: (v) => v.mode === 'kekule' },
    { id: 'gprev', label: L('Vorige Grenzformel', 'Previous structure'), visibleIf: (v) => v.mode === 'grenz' },
    { id: 'gnext', label: L('Nächste Grenzformel', 'Next structure'), primary: true, visibleIf: (v) => v.mode === 'grenz' },
    { id: 'add', label: L('Bromwasser zugeben', 'Add bromine water'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'shake', label: L('Schütteln', 'Shake'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'all', label: L('Alle Gläser: zugeben und schütteln', 'All tubes: add and shake'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'restart', label: L('Neu ansetzen', 'Start again'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'kekule', label: L('Benzol: zwei Kekulé-Formeln, eine Wirklichkeit', 'Benzene: two Kekulé structures, one reality'), values: { mode: 'kekule', br: '', kv: 'a' } },
    { id: 'ortho', label: L('Nur ein 1,2-Dibrombenzol', 'Only one 1,2-dibromobenzene'), values: { mode: 'kekule', br: '1,2', kv: 'a' } },
    { id: 'para', label: L('Para-Dibrombenzol', 'Para-dibromobenzene'), values: { mode: 'kekule', br: '1,4', kv: 'ring' } },
    { id: 'tri', label: L('Drei Tribrombenzole', 'Three tribromobenzenes'), values: { mode: 'kekule', br: '1,2,4', kv: 'ring' } },
    { id: 'benzol', label: L('Grenzformeln des Benzols', 'Resonance structures of benzene'), values: { mode: 'grenz', sp: 'benzol', gs: 0, prop: false } },
    { id: 'carbonat', label: L('Carbonat-Ion: drei Grenzformeln', 'Carbonate ion: three structures'), values: { mode: 'grenz', sp: 'carbonat', gs: 0, prop: false } },
    { id: 'acetat', label: L('Acetat-Ion', 'Acetate ion'), values: { mode: 'grenz', sp: 'acetat', gs: 0, prop: false } },
    { id: 'tauto', label: L('Regelprüfung: Tautomerie ist keine Mesomerie', 'Rule check: tautomerism is not resonance'), values: { mode: 'grenz', sp: 'acetat', prop: true, lvl: 'vertieft' } },
    { id: 'energie', label: L('Mesomerieenergie des Benzols', 'Resonance energy of benzene'), values: { mode: 'energie', hy: 'benzol' } },
    { id: 'konj', label: L('Konjugation in Cyclohexa-1,3-dien', 'Conjugation in cyclohexa-1,3-diene'), values: { mode: 'energie', hy: 'dien13', lvl: 'vertieft', nums: true } },
    { id: 'wolke', label: L('π-Elektronenwolke', 'π electron cloud'), values: { mode: 'orbital', ar: 'benzol', ov: true, tilt: 60, lvl: 'vertieft' } },
    { id: 'anti', label: L('Cyclobutadien: antiaromatisch', 'Cyclobutadiene: antiaromatic'), values: { mode: 'orbital', ar: 'cyclobutadien', ov: false, lvl: 'vertieft' } },
    { id: 'versuch', label: L('Versuch: Bromwasser mit Cyclohexen und Benzol', 'Experiment: bromine water with cyclohexene and benzene'), values: { mode: 'versuch', warm: true } },
    { id: 'quiz', label: L('Üben: 14 Aufgaben', 'Practice: 14 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasK'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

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

    // Grenzformeln
    let progress = 1;
    let selectedBond: string | null = null;
    // Orbitale
    let spin = 0;
    // Versuch
    let bench: Bench = newBench(p.warm);
    let tubeSel = 1;
    // Üben
    let task: BzTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    const numbers = () => !simple() && p.nums;
    const still = () => prefersReducedMotion();
    const mask = () => parsePositions(p.br);
    const structureCount = () => species(p.sp).structures.length;
    const gsIndex = () => Math.max(0, Math.min(structureCount(), Math.round(p.gs)));

    const play = () => {
      if (!still()) ctx.clock.play();
    };

    // läuft, solange geschüttelt wird, Brom noch reagiert oder sich noch auf die Phasen verteilt
    const benchBusy = () =>
      bench.tubes.some((t) => {
        const left = t.aq + t.org;
        if (t.shake > 0) return true;
        if (!t.added || left < 0.005) return false;
        if (t.kind === 'cyclohexen' || t.kind === 'kat') return true;
        return Math.abs(t.org - equilibriumOrgFraction() * left) > 0.01;
      });

    const addTo = (i: number) => {
      addBromine(bench, i);
      play();
    };
    const shake = (i: number) => {
      shakeTube(bench, i);
      play();
    };

    function tap(id: string): void {
      if (id.startsWith('pos-')) {
        const k = Number(id.slice(4));
        let m = mask() ^ (1 << k);
        // höchstens drei Br-Atome (für die Isomerenübersicht)
        if (popcount(m) > 3) m = 1 << k;
        ctx.set({ br: positionsText(m) });
        return;
      } else if (id.startsWith('kv-')) {
        ctx.set({ kv: id.slice(3) as KekuleView });
        return;
      } else if (id.startsWith('gs')) {
        ctx.set({ gs: Number(id.slice(2)) });
        return;
      } else if (id.startsWith('bd-')) {
        const b = id.slice(3);
        selectedBond = selectedBond === b ? null : b;
      } else if (id.startsWith('hy-')) {
        ctx.set({ hy: id.slice(3) as HydId });
        return;
      } else if (id === 'overlap') {
        ctx.set({ ov: !p.ov });
        return;
      } else if (id.startsWith('tube-')) tubeSel = Number(id.slice(5));
      else if (id.startsWith('row-')) tubeSel = Number(id.slice(4));
      else if (id.startsWith('opt')) {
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
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const l = ctx.lang;
      let key = '–';
      if (p.mode === 'kekule') {
        ctx.readout('info', isomerName(mask())[l]);
        key = tr('rdBond', { pm: fmt.num(139, 0) });
      } else if (p.mode === 'grenz') {
        const sp = species(p.sp);
        const i = gsIndex();
        ctx.readout('info', i >= sp.structures.length ? tr('rdMean', { name: sp.name[l] }) : tr('rdStructure', { k: i + 1, n: sp.structures.length, name: sp.name[l] }));
        key = tr('rdOrder', { o: fmt.num(delocalizedOrder(sp), 2) });
      } else if (p.mode === 'energie') {
        const h = hydrogenation(p.hy);
        ctx.readout('info', tr('rdHyd', { name: h.name[l], h: fmt.num(h.dH, 0) }));
        key = tr('rdRes', { e: fmt.num(resonanceEnergy(), 0) });
      } else if (p.mode === 'orbital') {
        const c = aromaCase(p.ar);
        ctx.readout('info', tr('rdArom', { name: c.name[l], e: c.piElectrons }));
        key = tr(`verdict_${aromaVerdict(c)}`);
      } else if (p.mode === 'versuch') {
        const t = bench.tubes[tubeSel]!;
        ctx.readout('info', tr('rdTube', { n: tubeSel + 1, name: tr(`obs_${observation(t)}`) }));
        key = tr('rdTubes', { n: bench.tubes.filter((x) => observation(x) === 'decolorized').length });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { kekule: 'canvasK', grenz: 'canvasG', energie: 'canvasE', orbital: 'canvasO', versuch: 'canvasV', ueben: 'canvasQ' }[p.mode as Mode];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (changed.has('sp')) {
          selectedBond = null;
          if (source === 'input' && p.gs !== 0) ctx.set({ gs: 0 });
        }
        if (changed.has('gs') || changed.has('sp')) {
          progress = !fresh && changed.has('gs') && !still() ? 0 : 1;
          if (p.mode === 'grenz' && !fresh) ctx.announce(resonanceAnnouncement({ lang: ctx.lang }, p.sp, gsIndex()));
          if (progress < 1) play();
        }
        if (changed.has('warm')) bench.warm = p.warm;
        if (fresh) bench = newBench(p.warm);
        if (changed.has('spin') && p.spin) play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'kswap') {
          ctx.set({ kv: p.kv === 'a' ? 'b' : 'a' });
          return;
        } else if (id === 'kclear') {
          ctx.set({ br: '' });
          return;
        } else if (id === 'gnext') {
          ctx.set({ gs: gsIndex() >= structureCount() ? 0 : gsIndex() + 1 });
          return;
        } else if (id === 'gprev') {
          ctx.set({ gs: Math.max(0, gsIndex() - 1) });
          return;
        } else if (id === 'add') addTo(tubeSel);
        else if (id === 'shake') shake(tubeSel);
        else if (id === 'all') {
          TUBE_KINDS.forEach((_, i) => {
            addBromine(bench, i);
            shakeTube(bench, i);
          });
          play();
        } else if (id === 'restart') bench = newBench(p.warm);
        else if (id === 'check') runCheck();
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
        let busy = false;
        if (p.mode === 'grenz') {
          progress = Math.min(1, progress + h / SWITCH_TIME);
          busy = progress < 1;
        } else if (p.mode === 'orbital') {
          if (p.spin) spin += h * 0.35;
          busy = p.spin;
        } else if (p.mode === 'versuch') {
          stepBench(bench, h);
          busy = benchBusy();
        }
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        progress = 1;
        spin = 0;
        if (p.mode === 'versuch') bench = newBench(p.warm);
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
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
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'kekule':
            drawKekule(v, r, { mask: mask(), view: p.kv as KekuleView, numbers: numbers(), simple: simple() });
            break;
          case 'grenz':
            drawResonance(v, r, { species: p.sp, index: gsIndex(), progress: still() ? 1 : progress, proposal: p.prop, numbers: numbers(), simple: simple(), selectedBond });
            break;
          case 'energie':
            drawEnergy(v, r, { selected: p.hy, numbers: numbers(), simple: simple() });
            break;
          case 'orbital':
            drawOrbital(v, r, { id: p.ar, tilt: p.tilt, overlap: p.ov, numbers: numbers(), spin });
            break;
          case 'versuch':
            drawExperiment(v, r, { bench, selected: tubeSel, numbers: numbers(), time });
            break;
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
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
      destroy: () => surface.destroy(),
    };
  },
});
