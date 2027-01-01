import { defineSimulation, Surface, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import {
  BODY_IDS, FURNITURE, FURNITURE_IDS, MAX_PIECES, parseHeights, parsePieces, PLAN_IDS, PLANS, ROOF_IDS, writeHeights, writePieces,
  TOP_HEIGHT, fits, footprint, type BodyId, type FurnitureId, type Piece, type PlanId, type RoofId,
} from './model';
import { plain } from '../../../sim-core/math-board';
import { PRESETS } from './presets';
import { cubeMessage, cubeResult, drawCubes, type CubeState } from './scene-cubes';
import { drawOblique, obliqueMessage, obliqueResult, type ObliqueState } from './scene-oblique';
import { drawPlan, planMessage, planResult, type PlanFrame, type PlanState } from './scene-plan';
import { drawQuiz } from './scene-quiz';
import { drawRoof, ROOF_NAMES, roofMessage, roofResult, type RoofState } from './scene-roof';
import { drawSection, sectionMessage, sectionResult, type SectionState } from './scene-section';
import { BODY_NAMES, drawViews, viewsMessage, viewsResult, type ViewsState } from './scene-views';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['tafeln', 'schraeg', 'grundriss', 'dach', 'schnitt', 'wuerfel', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});
const bool = <K extends string>(key: K, label: { de: string; en: string }, def: boolean, visibleIf: (v: Values) => boolean) => ({ key, type: 'boolean' as const, label, default: def, visibleIf });

const solidMode = (v: Values) => v.mode === 'tafeln' || v.mode === 'schraeg';
const roofed = (v: Values) => ['haus', 'walm', 'pult'].includes(v.body as string);
const ROOMS = [...new Map(PLAN_IDS.flatMap((p) => PLANS[p].rooms).map((r) => [r.id, r.name])).entries()].map(([id, name]) => [id, name.de, name.en] as const);

/**
 * Baupläne und Bauzeichnungen: drei Ansichten, Schrägbild, Grundriss im
 * Maßstab, Dach in wahrer Größe, Schnitt durch ein Haus, Körper aus Würfeln
 * und Übungen.
 */
export default defineSimulation({
  id: 'bauzeichnungen',
  layout: { aspect: 1.42, aspectNarrow: 0.52, aspectPhone: 0.44 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tafeln', label: L('Drei Ansichten', 'Three views') },
        { value: 'schraeg', label: L('Schrägbild', 'Oblique drawing') },
        { value: 'grundriss', label: L('Grundriss', 'Floor plan') },
        { value: 'dach', label: L('Dach in wahrer Größe', 'Roof in true size') },
        { value: 'schnitt', label: L('Schnitt durchs Haus', 'Section of a house') },
        { value: 'wuerfel', label: L('Körper aus Würfeln', 'Solids of cubes') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tafeln',
    },
    // Drei Ansichten und Schrägbild
    choice('body', L('Körper', 'Solid'), BODY_IDS.map((id) => [id, ...BODY_NAMES[id]] as const), 'haus', solidMode),
    num('a', L('Länge a', 'Length a'), 6, 14, 0.5, 10, solidMode, 'm'),
    num('b', L('Breite b', 'Width b'), 3, 10, 0.5, 6, solidMode, 'm'),
    num('h', L('Wandhöhe h', 'Wall height h'), 2, 8, 0.5, 3, solidMode, 'm'),
    num('d', L('Dachhöhe', 'Roof height'), 0.5, 5, 0.5, 3, (v) => solidMode(v) && roofed(v), 'm'),
    num('pt', L('Punkt P (Ecke Nr.)', 'Point P (corner no.)'), 0, 16, 1, 0, is('tafeln')),
    bool('ln', L('Ordnungslinien', 'Projection lines'), true, is('tafeln')),
    num('rot', L('Körper drehen', 'Turn the solid'), -180, 175, 5, -30, (v) => v.mode === 'tafeln' || v.mode === 'wuerfel', '°'),
    num('al', L('Winkel α der Tiefenlinien', 'Angle α of the depth lines'), 15, 75, 5, 45, is('schraeg'), '°'),
    num('k', L('Verkürzungsfaktor k', 'Shortening factor k'), 0.3, 1, 0.05, 0.5, is('schraeg')),
    bool('iso', L('Isometrie zum Vergleich', 'Compare with isometric'), false, is('schraeg')),
    // Grundriss
    choice('fp', L('Wohnung', 'Flat'), [['wohnung', 'Zwei Zimmer', 'Two rooms'], ['studio', 'Ein Zimmer', 'Studio']] as const, 'wohnung', is('grundriss')),
    choice('ms', L('Maßstab', 'Scale'), [['50', '1 : 50', '1 : 50'], ['100', '1 : 100', '1 : 100']] as const, '100', is('grundriss')),
    choice('rm', L('Raum', 'Room'), ROOMS, 'wohnen', is('grundriss')),
    bool('pm', L('Maße wie auf dem Blatt (cm)', 'Dimensions as on paper (cm)'), false, is('grundriss')),
    choice('mo', L('Möbelstück', 'Furniture'), FURNITURE_IDS.map((id) => [id, FURNITURE[id].name.de, FURNITURE[id].name.en] as const), 'bett', is('grundriss')),
    num('mx', L('Lage von links', 'Position from the left'), 0, 90, 1, 5, is('grundriss'), 'dm'),
    num('my', L('Lage von oben', 'Position from the top'), 0, 68, 1, 5, is('grundriss'), 'dm'),
    bool('md', L('Gedreht', 'Turned'), false, is('grundriss')),
    { key: 'ml', type: 'text', label: L('Hingestellte Möbel', 'Placed furniture'), default: '', maxLength: 200, visibleIf: () => false },
    // Dach
    choice('rt', L('Dachform', 'Roof type'), ROOF_IDS.map((id) => [id, ...ROOF_NAMES[id]] as const), 'sattel', is('dach')),
    num('ra', L('Länge a', 'Length a'), 9, 14, 0.5, 10, is('dach'), 'm'),
    num('rb', L('Breite b', 'Width b'), 5, 8, 0.5, 6, is('dach'), 'm'),
    num('beta', L('Neigung β', 'Pitch β'), 10, 60, 5, 35, is('dach'), '°'),
    num('kl', L('Umklappen', 'Unfold'), 0, 100, 5, 100, is('dach'), '%'),
    // Schnitt
    choice('cut', L('Schnitt', 'Section'), [['quer', 'senkrecht', 'vertical'], ['waag', 'waagerecht (Grundriss)', 'horizontal (floor plan)']] as const, 'quer', is('schnitt')),
    num('ge', L('Geschosse', 'Storeys'), 2, 3, 1, 2, is('schnitt', (v) => v.cut === 'quer')),
    num('gh', L('Geschosshöhe', 'Storey height'), 2.6, 3.2, 0.05, 2.8, is('schnitt', (v) => v.cut === 'quer'), 'm'),
    num('st', L('Stufen (Steigungen)', 'Steps (risers)'), 14, 18, 1, 16, is('schnitt', (v) => v.cut === 'quer')),
    num('au', L('Auftritt a', 'Going a'), 23, 32, 1, 28, is('schnitt', (v) => v.cut === 'quer'), 'cm'),
    // Würfel
    { key: 'wb', type: 'text', label: L('Bauplan (3 Reihen von hinten)', 'Building plan (3 rows from the back)'), default: '120/310/201', maxLength: 11, visibleIf: is('wuerfel') },
    bool('gleich', L('Zweiten Körper mit gleichen Ansichten zeigen', 'Show a second solid with the same views'), false, is('wuerfel')),
    num('nr', L('Welcher zweite Körper', 'Which second solid'), 1, 60, 1, 1, is('wuerfel', (v) => v.gleich === true)),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'place', label: L('Hinstellen', 'Place'), primary: true, visibleIf: is('grundriss') },
    { id: 'turn', label: L('Drehen', 'Turn'), visibleIf: is('grundriss') },
    { id: 'clear', label: L('Möbel wegräumen', 'Remove furniture'), visibleIf: is('grundriss') },
    { id: 'unfold', label: L('Umklappen', 'Unfold'), primary: true, visibleIf: is('dach') },
    { id: 'empty', label: L('Bauplan leeren', 'Clear plan'), visibleIf: is('wuerfel') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      tafeln: L('Tippe eine Ecke an und suche sie in allen drei Ansichten. Welche Maße zeigt jede Ansicht?', 'Tap a corner and find it in all three views. Which dimensions does each view show?'),
      schraeg: L('Verändere α und k. Welche Kanten behalten ihre Länge, welche nicht?', 'Change α and k. Which edges keep their length and which do not?'),
      grundriss: L('Lies Breite und Tiefe ab, rechne in den Plan um. Ziehe ein Möbelstück in einen Raum.', 'Read width and depth and convert them to the plan. Drag a piece of furniture into a room.'),
      dach: L('Klappe das Dach um: Um wie viel ist die Fläche größer als der Grundriss?', 'Unfold the roof: how much larger is the surface than its plan?'),
      schnitt: L('Welche Treppe geht sich bequem? Prüfe 2s + a.', 'Which stairs are comfortable? Check 2s + a.'),
      wuerfel: L('Tippe im Bauplan auf ein Feld. Kannst du einen zweiten Körper mit denselben Ansichten finden?', 'Tap a square of the plan. Can you find a second solid with the same views?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.tafeln;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasTafeln'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const veiled = () => ctx.isHidden('res');
    const short = { fmt: ctx.fmt, say };

    let hits: { id: string; r: Rect; label: string }[] = [];
    let turnAreas: Rect[] = [];
    let planFrame: PlanFrame | null = null;
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const viewsS = (): ViewsState => ({ id: p.body as BodyId, a: p.a, b: p.b, h: p.h, d: p.d, rot: p.rot, pt: p.pt, lines: p.ln });
    const obliqueS = (): ObliqueState => ({ id: p.body as BodyId, a: p.a, b: p.b, h: p.h, d: p.d, al: p.al, k: p.k, compare: p.iso });
    const current = (): Piece => {
      // Das Möbelstück bleibt über dem Plan, auch wenn Regler oder Link weiter hinaus wollen
      const piece: Piece = { id: p.mo as FurnitureId, x: p.mx, y: p.my, turned: p.md };
      const plan = PLANS[p.fp as PlanId];
      const size = footprint(piece);
      return { ...piece, x: Math.min(piece.x, plan.w - size.w), y: Math.min(piece.y, plan.d - size.d) };
    };
    const planS = (): PlanState => ({ plan: p.fp as PlanId, scale: Number(p.ms), room: p.rm, paper: p.pm, piece: current(), placed: parsePieces(p.ml) });
    const roofS = (): RoofState => ({ kind: p.rt as RoofId, a: p.ra, b: p.rb, beta: p.beta, open: p.kl });
    const sectionS = (): SectionState => ({ cut: p.cut as 'quer' | 'waag', floors: p.ge, storey: p.gh, steps: p.st, going: p.au });
    const cubeS = (): CubeState => ({ h: parseHeights(p.wb), rot: p.rot, other: p.gleich, nr: p.nr });

    function rawMessage(): string {
      switch (mode()) {
        case 'tafeln':
          return viewsMessage({ ...short, veiled: veiled() }, viewsS());
        case 'schraeg':
          return obliqueMessage(short, obliqueS());
        case 'grundriss':
          return planMessage(short, planS());
        case 'dach':
          return roofMessage({ ...short, veiled: veiled() }, roofS());
        case 'schnitt':
          return sectionMessage({ ...short, veiled: veiled() }, sectionS());
        case 'wuerfel':
          return cubeMessage({ ...short, veiled: veiled() }, cubeS());
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }
    const message = (): string => plain(rawMessage(), lang);

    function result(): string | null {
      switch (mode()) {
        case 'tafeln':
          return viewsResult(short, viewsS());
        case 'schraeg':
          return obliqueResult(short, obliqueS());
        case 'grundriss':
          return planResult(short, planS());
        case 'dach':
          return roofResult(short, roofS());
        case 'schnitt':
          return p.cut === 'quer' ? sectionResult(short, sectionS()) : null;
        case 'wuerfel':
          return cubeResult(short, cubeS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', m === 'ueben' ? null : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      if (m === 'grundriss') {
        const placed = parsePieces(p.ml);
        ctx.setAction('place', { enabled: placed.length < MAX_PIECES && fits(PLANS[p.fp as PlanId], current(), placed).ok });
        ctx.setAction('clear', { enabled: placed.length > 0 });
      }
      if (m === 'dach') ctx.setAction('unfold', { label: p.kl >= 100 ? say('Zurückklappen', 'Fold back') : say('Umklappen', 'Unfold') });
      ctx.requestRender();
    }

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        verdict = null;
      } else if (id.startsWith('pt')) {
        const k = Number(id.slice(2).split('.')[0]);
        ctx.set({ pt: p.pt === k ? 0 : k });
      } else if (id.startsWith('room:')) ctx.set({ rm: id.slice(5) });
      else if (id.startsWith('cell:')) {
        const [, row, col] = id.split(':').map(Number);
        const h = parseHeights(p.wb);
        h[row!]![col!] = (h[row!]![col!]! + 1) % (TOP_HEIGHT + 1);
        ctx.set({ wb: writeHeights(h), nr: 1 });
      }
      refresh();
    }
    const within = (r: Rect, px: number, py: number) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => within(r, px, py))?.id ?? null;

    /** Ziehen: Körper drehen oder das Möbelstück verschieben. */
    let drag: { kind: 'turn'; x: number; rot: number } | { kind: 'move'; dx: number; dy: number } | null = null;
    const pieceRect = (): Rect | null => {
      if (mode() !== 'grundriss' || !planFrame) return null;
      const f = footprint(current());
      const s = planFrame.s;
      return { x: planFrame.x + f.x * s, y: planFrame.y + f.y * s, w: f.w * s, h: f.d * s };
    };
    const turnAt = (px: number, py: number) => turnAreas.some((r) => within(r, px, py));
    surface.addTarget({
      contains: (px, py) => !ctx.locked && (hitAt(px, py) !== null || turnAt(px, py) || (pieceRect() !== null && within(pieceRect()!, px, py))),
      pointerDown(q) {
        const piece = pieceRect();
        if (piece && within(piece, q.px, q.py)) {
          drag = { kind: 'move', dx: q.px - piece.x, dy: q.py - piece.y };
          return true;
        }
        if (turnAt(q.px, q.py)) {
          drag = { kind: 'turn', x: q.px, rot: p.rot };
          return true;
        }
        const id = hitAt(q.px, q.py);
        if (id === null) return false;
        drag = null;
        tap(id);
        return true;
      },
      pointerMove(q) {
        if (!drag) return;
        if (drag.kind === 'turn') {
          const rot = drag.rot + (q.px - drag.x) * 0.8;
          ctx.set({ rot: ((((rot + 180) % 360) + 360) % 360) - 180 });
        } else if (planFrame) {
          const x = Math.round((q.px - drag.dx - planFrame.x) / planFrame.s);
          const y = Math.round((q.py - drag.dy - planFrame.y) / planFrame.s);
          ctx.set({ mx: x, my: y });
        }
        refresh();
      },
      pointerUp() {
        drag = null;
      },
      hover(q) {
        const piece = pieceRect();
        const grab = q && ((piece && within(piece, q.px, q.py)) || turnAt(q.px, q.py));
        surface.setCursor(!q || ctx.locked ? '' : grab ? 'grab' : hitAt(q.px, q.py) ? 'pointer' : '');
      },
      wheel: () => false,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || done) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(res === 'ok' ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        // Andere Wohnung: gestellte Möbel und Raum passen nicht mehr
        if (source === 'input' && changed.has('fp')) ctx.set({ ml: '', rm: PLANS[p.fp as PlanId].rooms[0]!.id });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'place') {
          const placed = parsePieces(p.ml);
          if (placed.length < MAX_PIECES && fits(PLANS[p.fp as PlanId], current(), placed).ok) ctx.set({ ml: writePieces([...placed, current()]) });
        } else if (id === 'turn') ctx.set({ md: !p.md });
        else if (id === 'clear') ctx.set({ ml: '' });
        else if (id === 'unfold') ctx.set({ kl: p.kl >= 100 ? 0 : 100 });
        else if (id === 'empty') ctx.set({ wb: '000/000/000', nr: 1 });
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        turnAreas = [];
        planFrame = null;
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          units: UNITS,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'tafeln') turnAreas = [drawViews(v, r, viewsS(), message())];
        else if (m === 'schraeg') drawOblique(v, r, obliqueS(), message());
        else if (m === 'grundriss') planFrame = drawPlan(v, r, planS(), message());
        else if (m === 'dach') drawRoof(v, r, roofS(), message());
        else if (m === 'schnitt') drawSection(v, r, sectionS(), message());
        else if (m === 'wuerfel') turnAreas = drawCubes(v, r, cubeS(), message());
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        // Jede Antwort, Ecke usw. einmal auch mit der Tastatur erreichbar
        const seen = new Set<string>();
        const keys: KeyTarget[] = hits
          .filter((h) => {
            const id = h.id.split('.')[0]!;
            if (seen.has(id)) return false;
            seen.add(id);
            return true;
          })
          .map((h) => ({ id: h.id.split('.')[0]!, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
