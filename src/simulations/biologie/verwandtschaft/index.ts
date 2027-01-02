import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, Tween, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { calibratedRate, clockAge, CRIT_IDS, distance, GROUP_IDS, JUDGE, lca, ORIGIN, PAIRS, pairKey, BRANCHES, SEQ_IDS, SPECIES, TRAITS, BONES, type CritId, type GroupId, type Kinship, type SeqId, type Species, type TraitId } from './model';
import { drawBuild } from './scene-baum';
import { drawDna } from './scene-dna';
import { drawHomo, EXAMPLES, type Example } from './scene-homo';
import { drawCrit } from './scene-krit';
import { drawRead, slotsFor } from './scene-lesen';
import { drawTraits, type Branch } from './scene-merkmal';
import { drawTaskFigure } from './scene-quiz';
import { drawClock } from './scene-uhr';
import { STRINGS } from './strings';
import { checkTask, makeTask, type KinTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: keyof typeof STRINGS.de) => ({ value, label: L(STRINGS.de[key]!, STRINGS.en[key]!) });

type Mode = 'lesen' | 'dna' | 'baum' | 'homo' | 'krit' | 'merkmal' | 'uhr' | 'ueben';
/** Parameter je Merkmal (Ast, auf dem es liegt; 'x' = noch nirgends) */
const PLACE_KEY = { wirbel: 'mw', glieder: 'mg', amnion: 'me', haare: 'mh', federn: 'mf' } as const;
const placeParam = (t: TraitId) => ({
  key: PLACE_KEY[t],
  type: 'choice' as const,
  label: L(STRINGS.de[`tr_${t}`]!, STRINGS.en[`tr_${t}`]!),
  options: [option('x', 'br_none'), ...BRANCHES.map((b) => option(b, `br_${b}` as keyof typeof STRINGS.de))],
  default: 'x',
  visibleIf: (v: { mode?: unknown; gr?: unknown }) => v.mode === 'merkmal' && v.gr === 'x',
});

/**
 * Stammbäume und Verwandtschaft: Baum lesen, DNA vergleichen, Baum bauen,
 * Homologie und Analogie, Merkmale ordnen, molekulare Uhr und Aufgaben.
 */
export default defineSimulation({
  id: 'verwandtschaft',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: {
    forelle: 'bachforelle.webp',
    frosch: 'grasfrosch.webp',
    eidechse: 'zauneidechse.webp',
    amsel: 'amsel.webp',
    maus: 'maus.webp',
    delfin: 'delfin.webp',
    hai: 'hai.webp',
    fledermaus: 'fledermaus.webp',
    maulwurf: 'maulwurf.webp',
    grille: 'maulwurfsgrille.webp',
    schmetterling: 'schmetterling.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'merkmal',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lesen', label: L('Stammbaum lesen', 'Reading a tree') },
        { value: 'dna', label: L('DNA vergleichen', 'Comparing DNA') },
        { value: 'baum', label: L('Baum bauen', 'Building a tree') },
        { value: 'homo', label: L('Homolog oder analog?', 'Homologous or analogous?') },
        { value: 'krit', label: L('Homologiekriterien', 'Criteria of homology') },
        { value: 'merkmal', label: L('Merkmale ordnen', 'Ordering traits') },
        { value: 'uhr', label: L('Molekulare Uhr', 'Molecular clock') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lesen',
    },
    { key: 'a', type: 'choice', label: L('Erste Art', 'First species'), options: SPECIES.map((s) => option(s, `sp_${s}`)), default: 'eidechse', visibleIf: (v) => v.mode === 'lesen' },
    { key: 'b', type: 'choice', label: L('Zweite Art', 'Second species'), options: SPECIES.map((s) => option(s, `sp_${s}`)), default: 'mensch', visibleIf: (v) => v.mode === 'lesen' },
    { key: 'dreh', type: 'number', label: L('Gedrehte Knoten', 'Rotated nodes'), min: 0, max: 31, step: 1, default: 0, visibleIf: (v) => v.mode === 'lesen' },
    { key: 'x', type: 'choice', label: L('Erste Sequenz', 'First sequence'), options: SEQ_IDS.map((s) => ({ value: s, label: L(`Art ${s}`, `Species ${s}`) })), default: 'A', visibleIf: (v) => v.mode === 'dna' },
    { key: 'y', type: 'choice', label: L('Zweite Sequenz', 'Second sequence'), options: SEQ_IDS.map((s) => ({ value: s, label: L(`Art ${s}`, `Species ${s}`) })), default: 'B', visibleIf: (v) => v.mode === 'dna' },
    { key: 'schritt', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'baum' },
    { key: 'bsp', type: 'choice', label: L('Beispiel', 'Example'), options: EXAMPLES.map((e) => option(e, `ex_${e}`)), default: 'vorder', visibleIf: (v) => v.mode === 'homo' },
    { key: 'k', type: 'choice', label: L('Kriterium', 'Criterion'), options: CRIT_IDS.map((c) => option(c, `k_${c}`)), default: 'lage', visibleIf: (v) => v.mode === 'krit' },
    { key: 'gr', type: 'choice', label: L('Gruppe prüfen', 'Check a group'), options: [option('x', 'g_none'), ...GROUP_IDS.map((g) => option(g, `g_${g}`))], default: 'x', visibleIf: (v) => v.mode === 'merkmal' },
    ...TRAITS.map(placeParam),
    { key: 'rate', type: 'number', label: L('Rate je Linie', 'Rate per lineage'), min: 0.1, max: 1, step: 0.05, default: 0.5, unit: '%', visibleIf: (v) => v.mode === 'uhr' },
    { key: 'unt', type: 'number', label: L('Unterschiede', 'Differences'), min: 1, max: 20, step: 0.5, default: 6, unit: '%', visibleIf: (v) => v.mode === 'uhr' },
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
    { id: 'flip', label: L('Äste drehen', 'Rotate branches'), primary: true, visibleIf: (v) => v.mode === 'lesen' },
    { id: 'all', label: L('Alle Paare zählen', 'Count all pairs'), visibleIf: (v) => v.mode === 'dna' },
    { id: 'pair', label: L('Nächstes Paar', 'Next pair'), primary: true, visibleIf: (v) => v.mode === 'dna' },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'baum' },
    { id: 'example', label: L('Nächstes Beispiel', 'Next example'), primary: true, visibleIf: (v) => v.mode === 'homo' },
    { id: 'crit', label: L('Nächstes Kriterium', 'Next criterion'), primary: true, visibleIf: (v) => v.mode === 'krit' },
    { id: 'solve', label: L('Auflösen', 'Reveal'), visibleIf: (v) => (v.mode === 'homo' && v.bsp !== 'vorder') || v.mode === 'merkmal' },
    { id: 'reset', label: L('Merkmale weglegen', 'Clear traits'), visibleIf: (v) => v.mode === 'merkmal' },
    { id: 'calib', label: L('Am Fossil eichen', 'Calibrate with the fossil'), primary: true, visibleIf: (v) => v.mode === 'uhr' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lesen'
      ? L('Tippe zwei Arten an. Tippe einen Knoten an, um die Äste zu drehen.', 'Tap two species. Tap a node to rotate its branches.')
      : v.mode === 'dna'
        ? L('Tippe eine Zeile oder ein Tabellenfeld an.', 'Tap a row or a table cell.')
        : v.mode === 'baum'
          ? L('„Nächster Schritt“ fasst die nächsten beiden Gruppen zusammen.', '“Next step” merges the next two groups.')
          : v.mode === 'homo'
            ? L('Wähle ein Beispiel und urteile: homolog oder analog.', 'Choose an example and judge: homologous or analogous.')
            : v.mode === 'krit'
              ? L('Tippe eines der drei Kriterien an.', 'Tap one of the three criteria.')
              : v.mode === 'merkmal'
                ? L('Ziehe ein Merkmal auf einen Ast oder tippe beides nacheinander an.', 'Drag a trait onto a branch, or tap one after the other.')
                : v.mode === 'uhr'
                  ? L('Ziehe die Linie nach oben oder unten.', 'Drag the line up or down.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'vorfahr', label: L('Gemeinsamer Vorfahr', 'Common ancestor'), spoiler: true },
    { key: 'unterschiede', label: L('Unterschiede', 'Differences'), spoiler: true },
    { key: 'alter', label: L('Alter', 'Age'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'eidmensch', label: L('Eidechse und Mensch', 'Lizard and human'), values: { mode: 'lesen', a: 'eidechse', b: 'mensch' } },
    { id: 'mausmensch', label: L('Maus und Mensch', 'Mouse and human'), values: { mode: 'lesen', a: 'maus', b: 'mensch' } },
    { id: 'forfrosch', label: L('Forelle und Frosch', 'Trout and frog'), values: { mode: 'lesen', a: 'forelle', b: 'frosch' } },
    { id: 'gedreht', label: L('Äste gedreht', 'Branches rotated'), values: { mode: 'lesen', a: 'amsel', b: 'eidechse', dreh: 9 } },
    { id: 'dnaab', label: L('DNA: A und B', 'DNA: A and B'), values: { mode: 'dna', x: 'A', y: 'B' } },
    { id: 'dnaad', label: L('DNA: A und D', 'DNA: A and D'), values: { mode: 'dna', x: 'A', y: 'D' } },
    { id: 'start', label: L('Baum: Ausgangstabelle', 'Tree: starting table'), values: { mode: 'baum', schritt: 0 } },
    { id: 'fertig', label: L('Baum: fertig', 'Tree: finished'), values: { mode: 'baum', schritt: 3 } },
    { id: 'arme', label: L('Vier Arme', 'Four limbs'), values: { mode: 'homo', bsp: 'vorder' } },
    { id: 'form', label: L('Delfin und Hai', 'Dolphin and shark'), values: { mode: 'homo', bsp: 'form' } },
    { id: 'fluegel', label: L('Vogel und Fledermaus', 'Bird and bat'), values: { mode: 'homo', bsp: 'fluegel' } },
    { id: 'lage', label: L('Kriterium der Lage', 'Criterion of position'), values: { mode: 'krit', k: 'lage' } },
    { id: 'pferd', label: L('Die Pferdereihe', 'The horse series'), values: { mode: 'krit', k: 'kontinuitaet' } },
    { id: 'setzen', label: L('Merkmale setzen', 'Placing traits'), values: { mode: 'merkmal' } },
    { id: 'reptil', label: L('Sind „Reptilien“ eine Gruppe?', 'Are “reptiles” a group?'), values: { mode: 'merkmal', gr: 'rept' } },
    { id: 'uhr6', label: L('Uhr: 6 % Unterschiede', 'Clock: 6 % differences'), values: { mode: 'uhr', unt: 6 } },
    { id: 'uhr16', label: L('Uhr: 16 % Unterschiede', 'Clock: 16 % differences'), values: { mode: 'uhr', unt: 16 } },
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
      id: string;
      r: Rect;
      move: (x: number, y: number) => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let dragged: string | null = null;
    let drag: { t: TraitId; x: number; y: number; sx: number; sy: number } | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const g = grabAt(e.px, e.py);
        if (g?.id.startsWith('trait_')) {
          drag = { t: g.id.slice(6) as TraitId, x: e.px, y: e.py, sx: e.px, sy: e.py };
          ctx.requestRender();
          return true;
        }
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        if (!g) return false;
        dragged = g.id;
        g.move(e.px, e.py);
        return true;
      },
      pointerMove(e) {
        if (drag) {
          drag = { ...drag, x: e.px, y: e.py };
          ctx.requestRender();
        } else grabs.find((g) => g.id === dragged)?.move(e.px, e.py);
      },
      pointerUp() {
        dragged = null;
        if (!drag) return;
        const { t, x, y, sx, sy } = drag;
        drag = null;
        if (Math.hypot(x - sx, y - sy) < 8) tap(`trait_${t}`);
        else {
          const branch = hits.find((h) => h.id.startsWith('br_') && inside(h.r, x, y));
          if (branch) place(t, branch.id.slice(3) as Branch);
        }
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(e && hitAt(e.px, e.py) ? 'pointer' : e && grabAt(e.px, e.py) ? (mode() === 'uhr' ? 'ns-resize' : 'grab') : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Fortschritt beim Zählen und bei der Uhr 0 … 1 */
    let prog = 0;
    let hold = 0;
    let stepTime = 0;
    const flipTween = new Tween(650);
    const growTween = new Tween(800);
    let fromSlots = slotsFor(0);
    let toSlots = slotsFor(0);
    const seen = new Set<string>();
    const judged = new Map<string, Kinship>();
    let armed: TraitId | null = null;
    let mono: boolean | null = null;
    // Üben
    let task: KinTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const slot = (id: string): number => fromSlots[id]! + (toSlots[id]! - fromSlots[id]!) * flipTween.value;
    /** angezeigter Fortschritt; ohne Bewegung sofort das Ende */
    const shown = () => (still() ? 1 : prog);
    const group = (): GroupId | '' => (p.gr === 'x' ? '' : (p.gr as GroupId));
    const placed = (): Record<TraitId, Branch> => Object.fromEntries(TRAITS.map((t) => [t, p[PLACE_KEY[t]] === 'x' ? '' : p[PLACE_KEY[t]]])) as Record<TraitId, Branch>;

    function place(t: TraitId, branch: Branch): void {
      ctx.set({ [PLACE_KEY[t]]: branch || 'x' } as Partial<typeof p>);
      armed = null;
      if (branch) ctx.announce(tr('traitPlaced', { t: tr(`tr_${t}`), b: tr(`br_${branch}`) }));
      updateReadouts();
      ctx.requestRender();
    }
    function restart(): void {
      prog = 0;
      hold = 0;
      if (!still()) ctx.clock.play();
    }
    const choose = (values: Partial<typeof p>): void => {
      ctx.set(values);
      updateReadouts();
    };

    function setFlips(n: number): void {
      fromSlots = Object.fromEntries(SPECIES.map((s) => [s, slot(s)]));
      toSlots = slotsFor(n);
      flipTween.play();
    }
    function setStep(n: number): void {
      stepTime = 0;
      growTween.play();
      choose({ schritt: n });
    }

    function tap(id: string): void {
      const i = id.indexOf('_');
      const what = id.slice(0, i);
      const a = id.slice(i + 1);
      if (what === 'sp') {
        const s = a as Species;
        if (s !== p.a && s !== p.b) choose({ a: p.b, b: s });
      } else if (what === 'node') {
        const bit = ['wirbel', 'land', 'amnion', 'rep', 'saeuger'].indexOf(a);
        const n = p.dreh ^ (1 << bit);
        setFlips(n);
        choose({ dreh: n });
        ctx.announce(tr('turned'));
      } else if (what === 'row') {
        if (a !== p.y) {
          choose({ x: p.y, y: a as SeqId });
          restart();
        }
      } else if (what === 'pair') {
        choose({ x: a[0] as SeqId, y: a[1] as SeqId });
        restart();
      } else if (what === 'ex') {
        judged.clear();
        choose({ bsp: a as Example });
      } else if (what === 'judge') {
        const cut = a.lastIndexOf('_');
        const key = a.slice(0, cut);
        const c = a.slice(cut + 1) as Kinship;
        judged.set(key, c);
        const right = JUDGE[p.bsp as Exclude<Example, 'vorder'>].find((q) => q.key === key)!.right;
        ctx.announce(tr(c === right ? 'right' : 'wrong'));
      } else if (what === 'crit') choose({ k: a as CritId });
      else if (what === 'trait') {
        const t = a as TraitId;
        armed = armed === t ? null : t;
        if (armed) ctx.announce(tr('traitArmed', { t: tr(`tr_${t}`) }));
      } else if (what === 'br') {
        if (armed) place(armed, a as Branch);
        else armed = TRAITS.find((t) => placed()[t] === a) ?? null;
      } else if (what === 'grp') {
        mono = null;
        armed = null;
        choose({ gr: (a || 'x') as GroupId });
      } else if (what === 'mono') {
        mono = a === 'yes';
      }
      ctx.requestRender();
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: ctx.lang,
      fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: (id, r, move) => grabs.push({ id, r, move }),
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    function updateReadouts(): void {
      const m = mode();
      const a = p.a as Species;
      const b = p.b as Species;
      ctx.readout('vorfahr', m === 'lesen' && a !== b ? tr('lcaAge', { t: fmt.num(lca(a, b).age, 0) }) : null);
      ctx.readout('unterschiede', m === 'dna' && p.x !== p.y ? `${p.x}–${p.y}: ${fmt.num(distance(p.x as SeqId, p.y as SeqId), 0)}` : null);
      ctx.readout('alter', m === 'uhr' ? tr('uhrAge', { t: fmt.num(clockAge(p.unt, p.rate), 1) }) : null);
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
        if (fresh || changed.has('dreh')) {
          if (fresh) {
            fromSlots = slotsFor(p.dreh);
            toSlots = fromSlots;
            flipTween.finish();
          } else if (source === 'input') setFlips(p.dreh);
        }
        if (source === 'input' && changed.has('schritt')) {
          growTween.play();
          stepTime = 0;
        }
        if (fresh) {
          growTween.finish();
          judged.clear();
          mono = null;
          armed = null;
        }
        if (changed.has('bsp') && source === 'input') judged.clear();
        if (changed.has('gr') && source === 'input') mono = null;
        const newPair = source === 'input' && (changed.has('x') || changed.has('y'));
        const newClock = source === 'input' && (changed.has('unt') || changed.has('rate'));
        if (newPair) {
          prog = 0;
          hold = 0;
          if (!still()) ctx.clock.play();
        }
        if (newClock) {
          // beim Einstellen steht die Uhr am Ende
          prog = 1;
          hold = 0;
          ctx.clock.pause();
        }
        if (fresh || changed.has('mode')) {
          prog = 0;
          hold = 0;
          stepTime = 0;
          time = 0;
          // Ein Link mit festem Schritt bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && m === 'baum' && p.schritt > 0;
          if (m !== 'ueben' && m !== 'merkmal' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && m === 'baum' && changed.has('schritt')) ctx.clock.pause();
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
        if (id === 'flip') {
          // den gemeinsamen Vorfahren der beiden Arten drehen
          const node = lca(p.a, p.b);
          tap(`node_${node.children ? node.id : 'wirbel'}`);
        } else if (id === 'all') {
          for (const [a, b] of PAIRS) seen.add(pairKey(a, b));
          prog = 1;
        } else if (id === 'pair') {
          const at = PAIRS.findIndex(([a, b]) => pairKey(a, b) === pairKey(p.x as SeqId, p.y as SeqId));
          const [a, b] = PAIRS[(at + 1) % PAIRS.length]!;
          tap(`pair_${a}${b}`);
        } else if (id === 'step') {
          ctx.clock.pause();
          setStep((p.schritt + 1) % 4);
        } else if (id === 'example') tap(`ex_${EXAMPLES[(EXAMPLES.indexOf(p.bsp as Example) + 1) % EXAMPLES.length]!}`);
        else if (id === 'crit') tap(`crit_${CRIT_IDS[(CRIT_IDS.indexOf(p.k as CritId) + 1) % CRIT_IDS.length]!}`);
        else if (id === 'solve') {
          if (mode() === 'homo' && p.bsp !== 'vorder') for (const q of JUDGE[p.bsp as Exclude<Example, 'vorder'>]) judged.set(q.key, q.right);
          else if (mode() === 'merkmal' && group()) mono = group() !== 'rept' && group() !== 'warm';
          else if (mode() === 'merkmal') for (const t of TRAITS) ctx.set({ [PLACE_KEY[t]]: ORIGIN[t] } as Partial<typeof p>);
        } else if (id === 'reset') {
          armed = null;
          mono = null;
          for (const t of TRAITS) ctx.set({ [PLACE_KEY[t]]: 'x' } as Partial<typeof p>);
        } else if (id === 'calib') {
          choose({ rate: calibratedRate() });
          restart();
        } else if (id === 'check') runCheck();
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
        if (m === 'ueben' || m === 'merkmal') {
          ctx.clock.pause();
          return;
        }
        time += h;
        if (m === 'dna' || m === 'uhr') {
          const dur = m === 'dna' ? 5 : 6;
          if (prog < 1) prog = Math.min(1, prog + h / dur);
          else if ((hold += h) > 3) {
            prog = 0;
            hold = 0;
          }
        } else if (m === 'baum') {
          stepTime += h;
          if (stepTime > (p.schritt === 3 ? 6 : 3)) setStep((p.schritt + 1) % 4);
        }
      },
      resetTime() {
        time = 0;
        prog = 0;
        hold = 0;
        stepTime = 0;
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
            unit: task.unit === 'Mio. J.' && lang === 'en' ? 'Ma' : task.unit,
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
        const playing = ctx.clock.playing;
        if (m === 'lesen') drawRead(v, r, { a: p.a as Species, b: p.b as Species, flips: p.dreh, slot, pulse: still() || !playing ? -1 : (time * 0.34) % 1 });
        else if (m === 'dna') {
          const key = pairKey(p.x as SeqId, p.y as SeqId);
          if (shown() >= 1 && p.x !== p.y) seen.add(key);
          drawDna(v, r, { x: p.x as SeqId, y: p.y as SeqId, z: shown(), seen });
        } else if (m === 'baum') drawBuild(v, r, { schritt: p.schritt, grow: still() ? 1 : growTween.value });
        else if (m === 'homo') drawHomo(v, r, { bsp: p.bsp as Example, focus: playing && !still() ? BONES[Math.floor(time / 1.3) % BONES.length]! : null, judged, flap: still() ? 0 : Math.sin(time * 2.6) });
        else if (m === 'krit') drawCrit(v, r, { k: p.k as CritId, step: playing && !still() ? Math.floor(time / 1.3) : -1 });
        else if (m === 'merkmal') drawTraits(v, r, { place: placed(), group: group(), armed, drag, answer: mono });
        else
          drawClock(v, r, {
            rate: p.rate,
            unt: p.unt,
            z: shown(),
            drag: (d) => {
              const unt = Math.max(1, Math.min(20, Math.round(d * 2) / 2));
              prog = 1;
              ctx.clock.pause();
              choose({ unt });
            },
          });
        if ((m === 'lesen' && flipTween.running) || (m === 'baum' && growTween.running)) ctx.requestRender();
        const done = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !done.has(h.id) && !!done.add(h.id));
        // beim Drehen der Äste wandern die Flächen: Lage nach dem Drehen neu übernehmen
        const turn = m === 'lesen' ? `|${p.dreh}|${flipTween.running ? 1 : 0}` : '';
        const sig = `${m}|${targets.map((h) => h.id).join()}|${Math.round(W)}${turn}`;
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
