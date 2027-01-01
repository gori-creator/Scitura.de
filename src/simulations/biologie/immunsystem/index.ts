import { defineSimulation, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';
import { cellColor, drawAntibody, drawCell, drawVirus } from './cells';
import { activePct, antigen, CARDS, cloneCells, IMPF_DAYS, outbreak, passivePct, PRIMARY, SECONDARY, shuffled, STEPS, T_END, TAG_MAX, threshold, type CardId, type CellId, type Outbreak } from './model';
import { drawFlow } from './scene-flow';
import { drawHerd } from './scene-herd';
import { drawClone, drawFit } from './scene-lock';
import { drawOrder } from './scene-order';
import { drawCurve, drawVaccine, height } from './scene-time';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Figure, type ImmuneTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ablauf' | 'passt' | 'klon' | 'kurve' | 'impf' | 'herde' | 'ueben';
/** Stelle im Schritt, an der ein Standbild am meisten zeigt */
const STILL = [0.6, 0.5, 0.8, 0.8, 0.9, 0.5, 0.45, 0.9] as const;
/** Schritte je Sekunde */
const SPEED = 0.34;
/** Sekunden, die ein Antikörper bis zum Erreger braucht */
const TRIAL = 1.8;

/**
 * Immunsystem und Impfung: Abwehr Schritt für Schritt, Schlüssel-Schloss-Prinzip,
 * Vermehrung der passenden B-Zelle, Erst- und Zweitreaktion, aktive und passive
 * Immunisierung, Herdenschutz und Aufgaben.
 */
export default defineSimulation({
  id: 'immunsystem',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { pills: 'tabletten.webp', macrophage: 'fresszelle-rem.webp', vaccineTray: 'impfbesteck.webp', plaster: 'pflaster.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ablauf', label: L('Abwehr im Überblick', 'Defence overview') },
        { value: 'passt', label: L('Antigen und Antikörper', 'Antigen and antibody') },
        { value: 'klon', label: L('Die passende B-Zelle', 'The matching B cell') },
        { value: 'kurve', label: L('Erst- und Zweitkontakt', 'First and second contact') },
        { value: 'impf', label: L('Impfung', 'Immunisation') },
        { value: 'herde', label: L('Schutz in der Gruppe', 'Protection in a group') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ablauf',
    },
    { key: 'schritt', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 7, step: 1, default: 0, visibleIf: (v) => v.mode === 'ablauf' },
    {
      key: 'ag',
      type: 'number',
      label: L('Erreger (1 = A … 4 = D)', 'Pathogen (1 = A … 4 = D)'),
      min: 1,
      max: 4,
      step: 1,
      default: 1,
      visibleIf: (v) => v.mode === 'passt' || v.mode === 'klon',
    },
    { key: 'ak', type: 'number', label: L('Antikörper am Erreger (0 = keiner)', 'Antibody at the pathogen (0 = none)'), min: 0, max: 4, step: 1, default: 0, visibleIf: (v) => v.mode === 'passt' },
    { key: 'tag', type: 'number', label: L('Tag seit der Aktivierung', 'Day since activation'), min: 0, max: TAG_MAX, step: 0.5, default: 0, visibleIf: (v) => v.mode === 'klon' },
    { key: 't2', type: 'number', label: L('Zweiter Kontakt am Tag', 'Second contact on day'), min: 21, max: 70, step: 1, default: 40, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'neu', type: 'boolean', label: L('Beim zweiten Mal ein anderer Erreger', 'A different pathogen the second time'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    {
      key: 'art',
      type: 'choice',
      label: L('Immunisierung', 'Immunisation'),
      options: [
        { value: 'aktiv', label: L('aktiv', 'active') },
        { value: 'passiv', label: L('passiv', 'passive') },
      ],
      default: 'aktiv',
      visibleIf: (v) => v.mode === 'impf',
    },
    { key: 'itag', type: 'number', label: L('Tag nach der Impfung', 'Day after immunisation'), min: 0, max: IMPF_DAYS, step: 1, default: 21, visibleIf: (v) => v.mode === 'impf' },
    { key: 'quote', type: 'number', label: L('Anteil Immuner', 'Share immune'), min: 0, max: 100, step: 1, default: 60, unit: '%', visibleIf: (v) => v.mode === 'herde' },
    { key: 'r0', type: 'number', label: L('Ansteckungszahl R₀', 'Reproduction number R₀'), min: 1, max: 18, step: 0.5, default: 4, visibleIf: (v) => v.mode === 'herde' },
    { key: 'w', type: 'number', label: L('Versuch Nr.', 'Run no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'herde' },
    {
      key: 'teil',
      type: 'choice',
      label: L('Art der Übung', 'Kind of practice'),
      options: [
        { value: 'fragen', label: L('Aufgaben', 'Tasks') },
        { value: 'ordnen', label: L('Schritte ordnen', 'Order the steps') },
      ],
      default: 'fragen',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'o', type: 'number', label: L('Mischung', 'Shuffle'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' && v.teil === 'ordnen' },
    {
      key: 'niv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'grund', label: L('Grundniveau', 'Basic') },
        { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
      ],
      default: 'grund',
      visibleIf: (v) => v.mode === 'ueben' && v.teil === 'fragen',
    },
    { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' && v.teil === 'fragen' },
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' && v.teil === 'fragen' },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'again', label: L('Neuer Versuch', 'New run'), primary: true, visibleIf: (v) => v.mode === 'herde' },
    { id: 'order', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' && v.teil === 'ordnen' },
    { id: 'mix', label: L('Neu mischen', 'Shuffle again'), visibleIf: (v) => v.mode === 'ueben' && v.teil === 'ordnen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' && v.teil === 'fragen' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' && v.teil === 'fragen' },
  ],
  hint: (v) =>
    v.mode === 'ablauf'
      ? L('Tippe eine Zahl an. Tippe eine Zelle an, um ihre Aufgabe zu lesen.', 'Tap a number. Tap a cell to read about its job.')
      : v.mode === 'passt'
        ? L('Zieh einen Antikörper auf den Erreger oder tippe ihn an.', 'Drag an antibody onto the pathogen or tap it.')
        : v.mode === 'klon'
          ? L('Zieh an der Zeit oder lass sie laufen.', 'Drag the time or let it run.')
          : v.mode === 'kurve'
            ? L('Zieh den zweiten Kontakt und wechsle den Erreger.', 'Drag the second contact and switch the pathogen.')
            : v.mode === 'impf'
              ? L('Wähle aktiv oder passiv und zieh an den Tagen.', 'Choose active or passive and drag through the days.')
              : v.mode === 'herde'
                ? L('Zieh den Anteil der Immunen und wähle R₀.', 'Drag the share of immune people and choose R₀.')
                : v.teil === 'ordnen'
                  ? L('Tippe die Karten der Reihe nach an, dann „Prüfen“.', 'Tap the cards one after another, then “Check”.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'zellen', label: L('Zellen', 'Cells'), spoiler: true },
    { key: 'menge', label: L('Antikörper heute', 'Antibodies now'), spoiler: true },
    { key: 'schwelle', label: L('Schwelle', 'Threshold'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'wunde', label: L('Erreger dringt ein', 'A pathogen gets in'), values: { mode: 'ablauf', schritt: 0 } },
    { id: 'plasma', label: L('Antikörper binden', 'Antibodies bind'), values: { mode: 'ablauf', schritt: 5 } },
    { id: 'killer', label: L('T-Killerzelle', 'T killer cell'), values: { mode: 'ablauf', schritt: 6 } },
    { id: 'passt', label: L('Passender Antikörper', 'Matching antibody'), values: { mode: 'passt', ag: 2, ak: 2 } },
    { id: 'passtnicht', label: L('Antikörper passt nicht', 'Antibody does not fit'), values: { mode: 'passt', ag: 2, ak: 3 } },
    { id: 'klon', label: L('1024 Zellen nach 5 Tagen', '1024 cells after 5 days'), values: { mode: 'klon', tag: 5 } },
    { id: 'gedaechtnis', label: L('Zweiter Kontakt', 'Second contact'), values: { mode: 'kurve', t2: 40, neu: false } },
    { id: 'anderer', label: L('Anderer Erreger', 'Different pathogen'), values: { mode: 'kurve', t2: 40, neu: true } },
    { id: 'aktiv', label: L('Aktiv geimpft', 'Active immunisation'), values: { mode: 'impf', art: 'aktiv', itag: 28 } },
    { id: 'passiv', label: L('Passiv: nach 42 Tagen', 'Passive: after 42 days'), values: { mode: 'impf', art: 'passiv', itag: 42 } },
    { id: 'wenig', label: L('Wenige sind immun', 'Few are immune'), values: { mode: 'herde', quote: 30, r0: 4, w: 1 } },
    { id: 'viele', label: L('Viele sind immun', 'Many are immune'), values: { mode: 'herde', quote: 85, r0: 4, w: 1 } },
    { id: 'masern', label: L('Sehr ansteckend (R₀ = 15)', 'Very contagious (R₀ = 15)'), values: { mode: 'herde', quote: 85, r0: 15, w: 1 } },
    { id: 'ordnen', label: L('Schritte ordnen', 'Order the steps'), values: { mode: 'ueben', teil: 'ordnen', o: 1 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', teil: 'fragen', niv: 'grund', nr: 1 } },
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
      end?: () => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let active: { id: string; moved: boolean; x: number; y: number } | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    // Treffer mit „key:“ gelten nur für die Tastatur, dort wird gezogen
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => !h.id.startsWith('key:') && inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    const pointer: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        active = { id: g.id, moved: false, x: e.px, y: e.py };
        if (!g.id.startsWith('a_')) g.move(e.px, e.py);
        ctx.requestRender();
        return true;
      },
      pointerMove(e) {
        if (!active) return;
        // Antikörper: erst ab etwas Weg wird gezogen, sonst zählt es als Antippen
        if (!active.moved && Math.hypot(e.px - active.x, e.py - active.y) < 6) return;
        active.moved = true;
        grabs.find((g) => g.id === active!.id)?.move(e.px, e.py);
        ctx.requestRender();
      },
      pointerUp() {
        const a = active;
        active = null;
        if (!a) return;
        if (a.id.startsWith('a_') && !a.moved) tap(a.id);
        else grabs.find((x) => x.id === a.id)?.end?.();
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(e ? (hitAt(e.px, e.py) ? 'pointer' : grabAt(e.px, e.py) ? 'grab' : '') : '');
      },
      wheel: () => false,
    };
    surface.addTarget(pointer);

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Ablauf 0…8 */
    let pos = 0;
    let until: number | null = null;
    let selected: CellId | null = null;
    // Antikörper
    let trialAt: number | null = null;
    let drag: { n: number; x: number; y: number } | null = null;
    // Zeitverläufe
    let tagF = 0;
    let now = T_END;
    let dayF = 21;
    let round = 0;
    let herd: Outbreak = outbreak(60, 4, 1);
    // Üben
    let cards: CardId[] = shuffled(1);
    let picked: (CardId | null)[] = [];
    let checked = false;
    let task: ImmuneTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    function showStep(i: number): void {
      ctx.set({ schritt: i });
      selected = null;
      if (still()) {
        pos = i + STILL[i]!;
        until = null;
        ctx.clock.pause();
      } else {
        pos = i;
        until = i + 0.97;
        ctx.clock.play();
      }
      ctx.announce(tr('goStep', { n: i, t: ctx.t(`st_${STEPS[i]!}`) }));
      updateReadouts();
    }

    function tryAntibody(n: number): void {
      drag = null;
      trialAt = still() ? null : time;
      ctx.set({ ak: n });
      if (!still()) ctx.clock.play();
      if (!ctx.hidden) ctx.announce(tr(antigen(n) === antigen(p.ag) ? 'fitYes' : 'fitNo', { n }));
    }

    function pickCard(id: CardId): void {
      if (checked && CARDS.every((x, i) => x === picked[i])) return;
      const at = picked.indexOf(id);
      const free = CARDS.findIndex((_, i) => !picked[i]);
      picked = CARDS.map((_, i) => (at >= 0 ? (i === at ? null : (picked[i] ?? null)) : i === free ? id : (picked[i] ?? null)));
      checked = false;
    }

    function tap(id: string): void {
      const key = id.startsWith('key:') ? id.slice(4) : id;
      const cut = key.indexOf('_');
      const what = key.slice(0, cut);
      const a = key.slice(cut + 1);
      if (what === 's') showStep(Number(a));
      else if (what === 'c') {
        selected = a as CellId;
        ctx.announce(`${ctx.t(`n_${a}`)}: ${ctx.t(`ro_${a}`)}`);
      } else if (what === 'o') pickCard(a as CardId);
      else if (what === 'g') ctx.set({ ag: Number(a), ak: 0 });
      else if (what === 'a') tryAntibody(Number(a));
      else if (what === 'n') ctx.set({ neu: a === '1' });
      else if (what === 'm') ctx.set({ art: a as 'aktiv' | 'passiv' });
      else if (what === 'r') {
        ctx.set({ r0: Number(a) });
        restartHerd();
      }
      updateReadouts();
      ctx.requestRender();
    }

    function restartHerd(): void {
      herd = outbreak(p.quote, p.r0, p.w);
      if (still() || ctx.hidden) {
        round = herd.fresh.length;
        if (mode() === 'herde') ctx.clock.pause();
      } else {
        round = 0;
        if (mode() === 'herde') ctx.clock.play();
      }
    }

    function updateReadouts(): void {
      const m = mode();
      const i = Math.min(7, Math.floor(pos));
      ctx.readout('schritt', m === 'ablauf' ? `${i} · ${ctx.t(`st_${STEPS[i]!}`)}` : null);
      ctx.readout('zellen', m === 'klon' ? fmt.num(cloneCells(p.tag), 0) : null);
      const x = p.art === 'passiv' ? passivePct(p.itag) : activePct(p.itag);
      ctx.readout('menge', m === 'impf' ? `${fmt.num(Math.round(x * 10) / 10, Math.round(x * 10) % 10 ? 1 : 0)} %` : null);
      ctx.readout('schwelle', m === 'herde' ? `${fmt.num(Math.round(threshold(p.r0) * 1000) / 10, 1)} %` : null);
      ctx.readout('punkte', m === 'ueben' && p.teil === 'fragen' ? tr('qScore', { r: score.right, n: score.all }) : null);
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

    /** Bild zur Aufgabe */
    function figure(v: PanelView, f: Figure, r: Rect): void {
      const g = v.g;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const size = Math.min(r.w, r.h);
      if (f.kind === 'cell') {
        if (f.id === 'antikoerper') drawAntibody(v, cx, cy - size * 0.04, size * 0.85, 0, antigen(1));
        else drawCell(v, f.id, cx, cy, size * (f.id === 'bzelle' ? 0.27 : 0.33), { receptor: antigen(1) });
      } else if (f.kind === 'fit') {
        // Erreger und vier Antikörper in zwei Reihen
        const wide = r.w > r.h * 1.35;
        const box: Rect = wide ? { x: r.x + r.w * 0.34, y: r.y, w: r.w * 0.66, h: r.h } : { x: r.x, y: r.y + r.h * 0.34, w: r.w, h: r.h * 0.66 };
        const vr = wide ? Math.min(r.h * 0.22, r.w * 0.1) : Math.min(r.h * 0.11, r.w * 0.17);
        drawVirus(v, wide ? r.x + r.w * 0.17 : cx, wide ? cy : r.y + r.h * 0.18, vr, antigen(f.ag));
        const sw = box.w / 2;
        const sh = box.h / 2;
        const s = Math.min(sw * 0.9, sh * 0.9, 130);
        f.order.forEach((n, i) => {
          const x = box.x + sw * ((i % 2) + 0.5);
          const y = box.y + sh * (Math.floor(i / 2) + 0.5) - s * 0.06;
          drawAntibody(v, x, y, s, 0, antigen(n));
          label(v, String(i + 1), x - s * 0.3, y + s * 0.3, { size: 15, weight: 750, align: 'center' });
        });
      } else if (f.kind === 'pills') {
        const img = v.image('pills');
        if (img) {
          const k = Math.min(r.w / img.width, r.h / img.height);
          g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
        } else
          for (let i = 0; i < 6; i++) {
            const x = cx + ((i % 3) - 1) * size * 0.42;
            const y = cy + (Math.floor(i / 3) - 0.5) * size * 0.4;
            const gr = g.createRadialGradient(x - size * 0.05, y - size * 0.06, 1, x, y, size * 0.17);
            gr.addColorStop(0, '#ffffff');
            gr.addColorStop(1, v.th.dark ? '#aeb6c4' : '#d6dbe4');
            g.beginPath();
            g.arc(x, y, size * 0.16, 0, Math.PI * 2);
            g.fillStyle = gr;
            g.fill();
            g.strokeStyle = withAlpha(v.th.text, 0.35);
            g.lineWidth = 1.2;
            g.stroke();
          }
      } else {
        const left = r.x + 34;
        const right = r.x + r.w - 10;
        const top = r.y + 8;
        const bottom = r.y + r.h - 20;
        const X = (t: number) => left + (t / T_END) * (right - left);
        const Y = (e: number) => bottom - ((e + 1.5) / 3.85) * (bottom - top);
        roundRect(g, r.x, r.y, r.w, r.h, 10);
        g.fillStyle = withAlpha(v.th.text, 0.04);
        g.fill();
        for (const e of [-1, 0, 1, 2]) {
          g.strokeStyle = v.th.grid;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(left, Y(e));
          g.lineTo(right, Y(e));
          g.stroke();
          label(v, fmt.num(10 ** e, 1), left - 6, Y(e), { size: 11.5, align: 'right', color: v.th.muted });
        }
        g.strokeStyle = cellColor(v, 'antikoerper');
        g.lineWidth = 2.8;
        g.lineJoin = 'round';
        g.beginPath();
        for (let i = 0; i <= 300; i++) {
          const t = (i / 300) * T_END;
          g.lineTo(X(t), Y(height(t, [[0, PRIMARY], [f.t2, f.neu ? PRIMARY : SECONDARY]])));
        }
        g.stroke();
        for (const [t, n] of [
          [0, 1],
          [f.t2, 2],
        ] as const) {
          g.strokeStyle = withAlpha(v.th.text, 0.45);
          g.setLineDash([4, 4]);
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(X(t), top);
          g.lineTo(X(t), bottom);
          g.stroke();
          g.setLineDash([]);
          label(v, ctx.t(`contact${n}`), X(t) + 5, top + 7, { size: 11.5, weight: 650, halo: true });
        }
        label(v, ctx.t('axDays'), right, bottom + 11, { size: 11.5, align: 'right', color: v.th.muted });
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        const enter = fresh || changed.has('mode');
        if (source !== 'sim' && (fresh || changed.has('schritt'))) {
          pos = p.schritt > 0 || (still() && m === 'ablauf') ? p.schritt + STILL[p.schritt]! : 0;
          until = null;
          selected = null;
        }
        if (source !== 'sim' && (fresh || changed.has('tag'))) tagF = p.tag === 0 ? -2 : p.tag;
        if (source !== 'sim' && (fresh || changed.has('itag'))) dayF = p.itag;
        if (fresh || changed.has('ag') || changed.has('ak')) {
          if (!fresh && changed.has('ag') && !changed.has('ak') && source === 'input' && p.ak !== 0) ctx.set({ ak: 0 });
          if (source === 'input' && changed.has('ak') && trialAt === null && !still()) trialAt = time;
          if (fresh || p.ak === 0) trialAt = null;
        }
        if (enter || changed.has('quote') || changed.has('r0') || changed.has('w')) restartHerd();
        if (enter) {
          selected = null;
          drag = null;
          if (changed.has('mode') && !fresh) trialAt = null;
          now = still() || ctx.hidden ? T_END : 0;
          // Ein Link auf einen bestimmten Zustand bleibt dort stehen, sonst läuft das Bild
          const run =
            !still() &&
            ((m === 'ablauf' && p.schritt === 0) || m === 'passt' || (m === 'klon' && p.tag === 0) || (m === 'kurve' && !ctx.hidden) || (m === 'herde' && !ctx.hidden));
          if (run) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input') {
          if (changed.has('schritt') || changed.has('tag') || changed.has('itag')) ctx.clock.pause();
          if (changed.has('t2') || changed.has('neu')) {
            now = T_END;
            ctx.clock.pause();
          }
        }
        if (fresh || changed.has('o')) {
          cards = shuffled(p.o);
          picked = [];
          checked = false;
        }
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
        if (id === 'step') showStep((Math.min(7, Math.floor(pos)) + 1) % 8);
        else if (id === 'again') {
          ctx.set({ w: p.w >= 99 ? 1 : p.w + 1 });
          restartHerd();
        } else if (id === 'order') {
          checked = picked.some(Boolean);
          if (!checked) ctx.announce(ctx.t('orderFew'));
          else {
            const n = picked.filter((x, i) => x === CARDS[i]).length;
            ctx.announce(n === CARDS.length ? ctx.t('orderOk') : tr('orderNo', { n }));
          }
        } else if (id === 'mix') ctx.set({ o: p.o >= 99 ? 1 : p.o + 1 });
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
        if (m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        if (m === 'ablauf') {
          const before = Math.floor(pos);
          pos += h * SPEED;
          if (until !== null && pos >= until) {
            pos = until;
            until = null;
            ctx.clock.pause();
          }
          if (pos >= 8.4) pos = 0;
          const step = Math.min(7, Math.floor(pos));
          if (step !== Math.min(7, before)) {
            selected = null;
            ctx.set({ schritt: step });
            updateReadouts();
          }
        } else if (m === 'klon') {
          if (tagF >= TAG_MAX) tagF = -2;
          tagF = Math.min(TAG_MAX, tagF + h * 0.7);
          const t = Math.max(0, Math.floor(tagF * 2) / 2);
          if (t !== p.tag) {
            ctx.set({ tag: t });
            updateReadouts();
          }
          if (tagF >= TAG_MAX) ctx.clock.pause();
        } else if (m === 'impf') {
          if (dayF >= IMPF_DAYS) dayF = 0;
          dayF = Math.min(IMPF_DAYS, dayF + h * 7);
          const d = Math.floor(dayF);
          if (d !== p.itag) {
            ctx.set({ itag: d });
            updateReadouts();
          }
          if (dayF >= IMPF_DAYS) ctx.clock.pause();
        } else if (m === 'kurve') {
          now += h * 9;
          if (now > T_END + 25) now = 0;
        } else if (m === 'herde') {
          if (round >= herd.fresh.length) round = 0;
          round += h * 0.9;
          if (round >= herd.fresh.length) {
            round = herd.fresh.length;
            ctx.clock.pause();
          }
        }
      },
      resetTime() {
        time = 0;
        pos = 0;
        until = null;
        trialAt = null;
        tagF = -2;
        now = 0;
        dayF = 0;
        round = 0;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v: PanelView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, r, name) => hits.push({ id, r, label: name }),
          grab: (id, r, move, end) => grabs.push({ id, r, move, end }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          hide: ctx.hidden,
        };
        const m = mode();
        if (m === 'ueben' && p.teil === 'fragen') {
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
            figure: f === undefined ? null : (r) => figure({ ...v, still: true, time: 0 }, f, r),
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'ablauf') drawFlow(v, r, { pos, selected });
        else if (m === 'passt') {
          const t = trialAt === null || still() ? 1 : Math.min(1, (time - trialAt) / TRIAL);
          drawFit(v, r, {
            ag: p.ag,
            ak: p.ak,
            p: t,
            drag,
            startDrag: (n, x, y) => {
              drag = { n, x, y };
            },
            moveDrag: (x, y) => {
              if (drag) drag = { n: drag.n, x, y };
            },
            endDrag: (near) => {
              const n = drag?.n;
              drag = null;
              if (near && n) tryAntibody(n);
              ctx.requestRender();
            },
          });
        } else if (m === 'klon') {
          drawClone(v, r, {
            ag: p.ag,
            tag: ctx.clock.playing ? Math.max(0, tagF) : p.tag,
            setTag: (t) => {
              tagF = t === 0 ? -2 : t;
              ctx.clock.pause();
              ctx.set({ tag: t });
              updateReadouts();
            },
          });
        } else if (m === 'kurve') {
          drawCurve(v, r, {
            t2: p.t2,
            neu: p.neu,
            now,
            setT2: (d) => {
              now = T_END;
              ctx.clock.pause();
              ctx.set({ t2: d });
            },
          });
        } else if (m === 'impf') {
          drawVaccine(v, r, {
            art: p.art as 'aktiv' | 'passiv',
            day: p.itag,
            setDay: (d) => {
              dayF = d;
              ctx.clock.pause();
              ctx.set({ itag: d });
              updateReadouts();
            },
          });
        } else if (m === 'herde') {
          drawHerd(v, r, {
            quote: p.quote,
            r0: p.r0,
            o: herd,
            round,
            setQuote: (q) => {
              if (q === p.quote) return;
              ctx.set({ quote: q });
              restartHerd();
              updateReadouts();
            },
          });
        } else drawOrder(v, r, { cards, picked, checked });
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sig = `${m}|${targets.length}`;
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
