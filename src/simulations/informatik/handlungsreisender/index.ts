import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { mapGeo, mapRect, toCity } from './draw-map';
import { bestPack, greedy, itemsOf, MAX_CAP, MIN_CAP, sumV, sumW, type Rule } from './pack';
import { PRESETS } from './presets';
import { allMessage, allView, drawAll, type AllView } from './scene-all';
import { drawNear, nearMessage, nearView, type NearView } from './scene-near';
import { drawPack, nameList, packMessage, readSet, type PackView } from './scene-pack';
import { drawQuiz } from './scene-quiz';
import { drawTour, tourMessage, tourView, type TourView } from './scene-tour';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { bestTour, cityMap, indexOf, letter, MAX_CITIES, MIN_CITIES, moveCity, nearest, openFrom, parseCities, roundName, tourCount, tourLength, writeCities, type City } from './tour';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['tour', 'alle', 'nachbar', 'rucksack', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Zeit zwischen zwei Rundreisen beim Abspielen (Sekunden) und wie viele auf einmal, damit auch 20 160 nur kurz dauern. */
export const pace = (total: number): { wait: number; jump: number } => ({ wait: total <= 3 ? 1.4 : total <= 12 ? 0.8 : 0.15, jump: Math.max(1, Math.round(total / 120)) });

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const onMap = is('tour', 'alle', 'nachbar');
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const same = (s: string) => L(s, s);

/**
 * Optimieren: Rundreisen selbst suchen, alle probieren, Nearest Neighbour mit
 * Verbesserung und das Rucksackproblem mit Greedy-Regeln.
 */
export default defineSimulation({
  id: 'handlungsreisender',
  animated: true,
  animatedIf: is('alle'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tour', label: L('Rundreise', 'Round trip') },
        { value: 'alle', label: L('Alle probieren', 'Trying all') },
        { value: 'nachbar', label: same('Nearest Neighbour') },
        { value: 'rucksack', label: L('Rucksack', 'Backpack') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tour',
    },
    // Karte (gemeinsam für die ersten drei Ansichten)
    { key: 'kn', type: 'number', label: L('Städte', 'Cities'), min: MIN_CITIES, max: MAX_CITIES, step: 1, default: 7, visibleIf: onMap },
    { key: 'kk', type: 'number', label: L('Karte Nr.', 'Map no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: onMap },
    { key: 'kc', type: 'text', label: L('Lage der Städte', 'Positions of the cities'), default: '', maxLength: 18, control: false },
    // Rundreise
    { key: 'tw', type: 'text', label: L('Reihenfolge', 'Order'), default: '', maxLength: 8, control: false },
    { key: 'tb', type: 'boolean', label: L('Kürzeste zeigen', 'Show the shortest'), default: false, visibleIf: is('tour') },
    // Alle probieren
    { key: 'as', type: 'text', label: L('Geprüft', 'Checked'), default: '0', maxLength: 5, control: false },
    // Nearest Neighbour
    {
      key: 'ns',
      type: 'choice',
      label: L('Start', 'Start'),
      options: [
        { value: 'A', label: same('A') },
        { value: 'B', label: same('B') },
        { value: 'C', label: same('C') },
        { value: 'D', label: same('D') },
        { value: 'E', label: same('E') },
        { value: 'F', label: same('F') },
        { value: 'G', label: same('G') },
        { value: 'H', label: same('H') },
        { value: 'I', label: same('I') },
      ],
      default: 'A',
      visibleIf: is('nachbar'),
    },
    { key: 'nw', type: 'text', label: L('Weg', 'Path'), default: '', maxLength: 8, control: false },
    { key: 'nv', type: 'text', label: L('Verbesserungen', 'Improvements'), default: '0', maxLength: 2, control: false },
    // Rucksack
    { key: 'gn', type: 'number', label: L('Gepäck Nr.', 'Luggage no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('rucksack') },
    { key: 'gk', type: 'number', label: L('Platz in kg', 'Room in kg'), min: MIN_CAP, max: MAX_CAP, step: 1, default: 10, visibleIf: is('rucksack') },
    {
      key: 'gr',
      type: 'choice',
      label: L('Regel', 'Rule'),
      options: [
        { value: 'nutzen', label: L('meiste Punkte', 'most points') },
        { value: 'leicht', label: L('leichteste', 'lightest') },
        { value: 'quote', label: L('Punkte je kg', 'points per kg') },
      ],
      default: 'nutzen',
      visibleIf: is('rucksack'),
    },
    { key: 'gp', type: 'text', label: L('Eingepackt', 'Packed'), default: '', maxLength: 6, control: false },
    { key: 'gz', type: 'boolean', label: L('Vergleich zeigen', 'Show comparison'), default: false, visibleIf: is('rucksack') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: is('tour', 'nachbar') },
    { id: 'step', label: L('Nächste Rundreise', 'Next round trip'), visibleIf: is('alle') },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: is('alle', 'nachbar') },
    { id: 'fix', label: L('Verbessern', 'Improve'), visibleIf: is('nachbar') },
    { id: 'rule', label: L('Nach der Regel packen', 'Pack by the rule'), visibleIf: is('rucksack') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'fresh', label: L('Neue Karte', 'New map'), visibleIf: onMap },
    { id: 'items', label: L('Neues Gepäck', 'New luggage'), visibleIf: is('rucksack') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      tour: L('Städte der Reihe nach antippen. Ziehen verschiebt eine Stadt.', 'Tap the cities one after the other. Dragging moves a city.'),
      alle: L('„Abspielen“ prüft alle Rundreisen. Stelle die Zahl der Städte höher und vergleiche.', '“Play” checks all round trips. Raise the number of cities and compare.'),
      nachbar: L('Immer die nächste Stadt antippen, die noch fehlt. Danach „Verbessern“ probieren.', 'Always tap the nearest city that is still missing. Then try “Improve”.'),
      rucksack: L('Gegenstände antippen, dann „Vergleich zeigen“ einschalten.', 'Tap items, then switch on “Show comparison”.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.tour;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;
    /** Letzter falscher Versuch (Nummer der Stadt oder des Gegenstands); steht nicht im Link. */
    let miss: number | null = null;
    /** Stadt unter dem Finger: wird ab ein paar Pixeln Weg gezogen, sonst zählt es als Antippen. */
    let grab: { k: number; x: number; y: number; moved: boolean } | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Verdeckt „Weiter“, „Ende“ oder Abspielen versucht: Die Meldung erklärt, warum nichts passiert. */
    let blocked = false;
    const cities = (): City[] => parseCities(String(p.kc), Number(p.kn)) ?? cityMap(Number(p.kk), Number(p.kn));
    const tripView = (): TourView => ({ ...tourView(cities(), veiled() ? '' : String(p.tw), p.tb === true), held: grab?.moved ? grab.k : null, hidden: veiled() });
    const scanView = (): AllView => ({ ...allView(cities(), veiled() ? 0 : whole(p.as, 0)), hidden: veiled(), blocked });
    const nextView = (): NearView => ({ ...nearView(cities(), indexOf(String(p.ns)), veiled() ? '' : String(p.nw), whole(p.nv, 0)), wrong: miss, hidden: veiled(), blocked });
    const bagView = (): PackView => {
      const items = itemsOf(Number(p.gn));
      const cap = Number(p.gk);
      return { items, cap, rule: p.gr as Rule, set: veiled() ? [] : readSet(items, cap, String(p.gp)), compare: p.gz === true && !veiled(), wrong: miss, hidden: veiled(), blocked };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'tour':
          return tourMessage(tv, tripView()).text;
        case 'alle':
          return allMessage(tv, scanView()).text;
        case 'nachbar':
          return nearMessage(tv, nextView()).text;
        case 'rucksack':
          return packMessage(tv, bagView()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen und Ziehen ---------------- */
    const word = (path: readonly number[]) => path.map(letter).join('');
    function tap(id: string): void {
      const m = mode();
      const k = Number(id.slice(2));
      miss = null;
      blocked = false;
      halt();
      if (m === 'tour') {
        const { path } = tripView();
        if (!path.includes(k)) ctx.set({ tw: word([...path.slice(1), k]) });
      } else if (m === 'nachbar') {
        const s = nextView();
        const open = openFrom(s.m, s.path);
        // Bei gleicher Entfernung sind beide richtig
        if (open.some((o) => o.k === k && o.d === open[0]!.d)) ctx.set({ nw: word([...s.path.slice(1), k]), nv: '0' });
        else miss = k;
      } else if (m === 'rucksack') {
        const s = bagView();
        if (s.set.includes(k)) ctx.set({ gp: s.set.filter((i) => i !== k).join('') });
        else if (sumW(s.items, s.set) + s.items[k]!.w <= s.cap) ctx.set({ gp: [...s.set, k].sort((a, b) => a - b).join('') });
        else miss = k;
      } else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Tippfläche an dieser Stelle; bei überlappenden zählt die nächste Mitte. */
    function hitAt(px: number, py: number): string | null {
      const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
      return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
    }
    const movable = (id: string | null) => mode() === 'tour' && id !== null && id.startsWith('n-');
    new TapTarget(surface, { hit: (x, y) => (movable(hitAt(x, y)) ? null : hitAt(x, y)), onTap: tap });
    const DRAG_FROM = 8;
    surface.addTarget({
      contains: (x, y) => movable(hitAt(x, y)),
      pointerDown: (e) => {
        const id = hitAt(e.px, e.py);
        if (!movable(id)) return false;
        grab = { k: Number(id!.slice(2)), x: e.px, y: e.py, moved: false };
        return true;
      },
      pointerMove: (e) => {
        if (!grab) return;
        grab.moved ||= Math.hypot(e.px - grab.x, e.py - grab.y) > DRAG_FROM;
        if (!grab.moved) return;
        const now = cities();
        const geo = mapGeo(mapRect({ compact: surface.width < 560 }, surface.width));
        const kc = writeCities(moveCity(now, grab.k, toCity(geo, e.px, e.py)));
        // Auf der verschobenen Karte beginnen die anderen Ansichten von vorn
        if (kc !== writeCities(now)) ctx.set({ kc, as: '0', nw: '', nv: '0' });
        refresh();
      },
      pointerUp: () => {
        const g = grab;
        grab = null;
        if (g && !g.moved) tap(`n-${g.k}`);
        else if (g) {
          ctx.announce(message());
          refresh();
        }
      },
      hover: (e) => {
        if (e && movable(hitAt(e.px, e.py))) surface.setCursor('grab');
      },
      wheel: () => false,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa), lang);
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const veil = veiled();
      switch (mode()) {
        case 'tour': {
          const s = tripView();
          if (!veil && !s.show && s.path.length < s.cities.length) return null;
          const best = bestTour(s.m);
          return tr('rTour', { a: roundName(best.tour), d: best.length });
        }
        case 'alle': {
          const s = scanView();
          if (!veil && s.scan.step < s.scan.total) return null;
          const best = bestTour(s.m);
          return tr('rAlle', { t: ctx.fmt.num(tourCount(s.cities.length), 0), a: roundName(best.tour), b: best.length });
        }
        case 'nachbar': {
          const s = nextView();
          if (!veil && !s.tour) return null;
          const tour = nearest(s.m, s.start);
          return tr('rNachbar', { a: roundName(tour), d: tourLength(s.m, tour), b: bestTour(s.m).length });
        }
        case 'rucksack': {
          const s = bagView();
          if (!veil && !s.compare) return null;
          const best = bestPack(s.items, s.cap);
          return tr('rRucksack', { a: nameList(tv, s.items, best), p: sumV(s.items, best), w: sumW(s.items, best) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    function back(m: Mode): void {
      if (m === 'tour') ctx.set({ tw: word(tripView().path.slice(1, -1)) });
      else if (m === 'nachbar') {
        const s = nextView();
        if (s.fixes) ctx.set({ nv: String(s.fixes - 1) });
        else ctx.set({ nw: word(s.path.slice(1, -1)) });
      }
    }
    function again(m: Mode): void {
      if (m === 'tour') ctx.set({ tw: '' });
      else if (m === 'alle') ctx.set({ as: '0' });
      else if (m === 'nachbar') ctx.set({ nw: '', nv: '0' });
      else if (m === 'rucksack') ctx.set({ gp: '' });
    }
    /** `jump` Rundreisen weiter; `false`, wenn alle geprüft sind. */
    function forward(jump: number): boolean {
      if (veiled()) {
        blocked = true;
        return false;
      }
      const { step, total } = scanView().scan;
      if (step >= total) return false;
      ctx.set({ as: String(Math.min(total, step + jump)) });
      return true;
    }
    /** Den Rest des Wegs nach der Regel ergänzen. */
    function finish(): void {
      const s = nextView();
      const path = [...s.path];
      while (path.length < s.cities.length) path.push(openFrom(s.m, path)[0]!.k);
      ctx.set({ nw: word(path.slice(1)) });
    }
    const cycle = (x: unknown) => (Number(x) % 99) + 1;

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        miss = null;
        if (source === 'input') {
          if (any('kn', 'kk') && !changed.has('kc')) ctx.set({ kc: '', tw: '', as: '0', nw: '', nv: '0' });
          if (changed.has('ns') && !changed.has('nw')) ctx.set({ nw: '', nv: '0' });
          if (any('gn', 'gk') && !changed.has('gp')) ctx.set({ gp: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'kn', 'kk')) halt();
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          blocked = false;
          // Nach einem falschen Versuch nimmt „Zurück“ nur die Meldung weg
          const cleared = miss !== null;
          miss = null;
          if (veiled() && ['step', 'end', 'fix', 'rule'].includes(id)) blocked = true;
          else if (id === 'back' && !cleared && !veiled()) back(m);
          else if (id === 'again') again(m);
          else if (id === 'step') forward(1);
          else if (id === 'end' && m === 'alle') forward(Infinity);
          else if (id === 'end') finish();
          else if (id === 'fix' && nextView().swap) ctx.set({ nv: String(nextView().fixes + 1) });
          else if (id === 'rule') ctx.set({ gp: greedy(bagView().items, Number(p.gk), p.gr as Rule).join('') });
          else if (id === 'items') ctx.set({ gn: cycle(p.gn), gp: '' });
          else if (id === 'fresh') ctx.set({ kk: cycle(p.kk), kc: '', tw: '', as: '0', nw: '', nv: '0' });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'alle') {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (veiled()) {
          halt();
          blocked = true;
          ctx.announce(message());
          refresh();
          return;
        }
        const { wait, jump } = pace(scanView().scan.total);
        time += Math.min(dt, 0.2);
        if (time < wait) return;
        time -= wait;
        miss = null;
        if (!forward(jump)) {
          halt();
          ctx.announce(message());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        time = 0;
        miss = null;
        again(mode());
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'tour') drawTour(v, r, tripView());
        else if (m === 'alle') drawAll(v, r, scanView());
        else if (m === 'nachbar') drawNear(v, r, nextView());
        else if (m === 'rucksack') drawPack(v, r, bagView());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
