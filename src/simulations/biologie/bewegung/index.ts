import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { toPx } from './arm';
import { axisOf } from './joints';
import {
  activeMuscle,
  AXES,
  BEND_MAX,
  BEND_MIN,
  BONE_IDS,
  forePoint,
  HAND,
  JOINT_IDS,
  KNEE_PARTS,
  LEVELS,
  loadForce,
  MUSCLE_MODES,
  muscleForce,
  sarcomereLength,
  SWING,
  TARGET,
  type BoneId,
  type JointId,
  type KneePart,
  type MuscleMode,
} from './model';
import { drawArmScene, type ArmGeometry } from './scene-arm';
import { drawFibre } from './scene-faser';
import { drawJoints } from './scene-gelenke';
import { drawLever } from './scene-hebel';
import { drawKnee } from './scene-knie';
import { drawTaskFigure } from './scene-quiz';
import { drawSkeletonScene } from './scene-skelett';
import { STRINGS, type TextKey } from './strings';
import { checkTask, makeTask, type Level, type MoveTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const plain = (s: string) => s.replaceAll('-|', '').replaceAll('|', ' ');
const option = (value: string, key: TextKey) => ({ value, label: L(plain(STRINGS.de[key]!), plain(STRINGS.en[key]!)) });

type Mode = 'arm' | 'gelenke' | 'knie' | 'skelett' | 'hebel' | 'faser' | 'ueben';
const MOVING: readonly Mode[] = ['arm', 'gelenke', 'knie', 'faser'];

/**
 * Muskeln und Gelenke: Gegenspieler am Arm, vier Gelenkarten, Kniegelenk im Schnitt,
 * Skelett, Unterarm als Hebel, Blick in den Muskel und Aufgaben.
 */
export default defineSimulation({
  id: 'bewegung',
  layout: { aspect: 1.55, aspectNarrow: 0.52 },
  images: { hinge: 'tuerscharnier.webp', ballHead: 'stativkopf.webp', saddle: 'reitsattel.webp', dumbbell: 'hantel.webp' },
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as Mode),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'arm', label: L('Gegenspieler am Arm', 'Antagonists in the arm') },
        { value: 'gelenke', label: L('Gelenkarten', 'Kinds of joints') },
        { value: 'knie', label: L('Im Gelenk', 'Inside a joint') },
        { value: 'skelett', label: L('Skelett', 'Skeleton') },
        { value: 'hebel', label: L('Hebel', 'Lever') },
        { value: 'faser', label: L('Im Muskel', 'Inside a muscle') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'arm',
    },
    { key: 'w', type: 'number', label: L('Beugung im Ellenbogen', 'Bend of the elbow'), min: BEND_MIN, max: BEND_MAX, step: 1, default: 90, unit: '°', visibleIf: (v) => v.mode === 'arm' || v.mode === 'hebel' },
    { key: 'mus', type: 'choice', label: L('Welcher Muskel zieht?', 'Which muscle pulls?'), options: MUSCLE_MODES.map((m) => option(m, `mus_${m}`)), default: 'wechsel', visibleIf: (v) => v.mode === 'arm' },
    { key: 'last', type: 'number', label: L('Last in der Hand', 'Load in the hand'), min: 0, max: 5, step: 1, default: 2, unit: 'kg', visibleIf: (v) => v.mode === 'arm' || v.mode === 'hebel' },
    { key: 'g', type: 'choice', label: L('Gelenkart', 'Kind of joint'), options: JOINT_IDS.map((j) => option(j, `j_${j}`)), default: 'kugel', visibleIf: (v) => v.mode === 'gelenke' },
    { key: 'a', type: 'number', label: L('Bewegungsrichtung Nr.', 'Direction of movement no.'), min: 1, max: 3, step: 1, default: 1, visibleIf: (v) => v.mode === 'gelenke' },
    { key: 'aus', type: 'number', label: L('Auslenkung', 'Deflection'), min: -100, max: 100, step: 1, default: 40, unit: '%', visibleIf: (v) => v.mode === 'gelenke' },
    { key: 'gt', type: 'choice', label: L('Teil des Gelenks', 'Part of the joint'), options: KNEE_PARTS.map((k) => option(k, `kp_${k}`)), default: 'kopf', visibleIf: (v) => v.mode === 'knie' },
    { key: 'kn', type: 'boolean', label: L('mit Knorpel', 'with cartilage'), default: true, visibleIf: (v) => v.mode === 'knie' },
    { key: 'teil', type: 'choice', label: L('Knochen', 'Bone'), options: BONE_IDS.map((b) => option(b, `b_${b}`)), default: 'schaedel', visibleIf: (v) => v.mode === 'skelett' },
    { key: 'st', type: 'number', label: L('Stufe der Vergrößerung', 'Level of enlargement'), min: 0, max: LEVELS - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'faser' },
    { key: 'k', type: 'number', label: L('Verkürzung', 'Shortening'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'faser' },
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
    { id: 'joint', label: L('Nächstes Gelenk', 'Next joint'), primary: true, visibleIf: (v) => v.mode === 'gelenke' },
    { id: 'part', label: L('Nächster Teil', 'Next part'), primary: true, visibleIf: (v) => v.mode === 'knie' },
    { id: 'bone', label: L('Nächster Knochen', 'Next bone'), primary: true, visibleIf: (v) => v.mode === 'skelett' },
    { id: 'level', label: L('Nächste Stufe', 'Next level'), primary: true, visibleIf: (v) => v.mode === 'faser' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'arm'
      ? L('Ziehe den Unterarm oder wähle, welcher Muskel zieht.', 'Drag the forearm or choose which muscle pulls.')
      : v.mode === 'gelenke'
        ? L('Wähle ein Gelenk und eine Bewegungsrichtung.', 'Choose a joint and a direction.')
        : v.mode === 'knie'
          ? L('Tippe einen Teil an. Vergleiche mit und ohne Knorpel.', 'Tap a part. Compare with and without cartilage.')
          : v.mode === 'skelett'
            ? L('Tippe einen Knochen an.', 'Tap a bone.')
            : v.mode === 'hebel'
              ? L('Ziehe den Unterarm und ändere die Last.', 'Drag the forearm and change the load.')
              : v.mode === 'faser'
                ? L('Tippe eine Stufe an und verkürze den Muskel.', 'Tap a level and shorten the muscle.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'winkel', label: L('Beugung', 'Bend') },
    { key: 'muskel', label: L('Angespannt', 'Tensed'), spoiler: true },
    { key: 'gelenk', label: L('Gelenkart', 'Kind of joint'), spoiler: true },
    { key: 'achsen', label: L('Achsen', 'Axes'), spoiler: true },
    { key: 'teil', label: L('Teil', 'Part'), spoiler: true },
    { key: 'kraft', label: L('Kraft des Bizeps', 'Biceps force'), spoiler: true },
    { key: 'gewicht', label: L('Gewichtskraft', 'Weight') },
    { key: 'sark', label: L('Länge des Sarkomers', 'Sarcomere length'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'beugen', label: L('Nur der Beuger zieht', 'Only the flexor pulls'), values: { mode: 'arm', mus: 'beuger', w: 130 } },
    { id: 'strecken', label: L('Nur der Strecker zieht', 'Only the extensor pulls'), values: { mode: 'arm', mus: 'strecker', w: 0 } },
    { id: 'keiner', label: L('Kein Muskel: Arm hängt', 'No muscle: arm hangs'), values: { mode: 'arm', mus: 'keiner', w: 0 } },
    { id: 'schwer', label: L('5 kg in der Hand', '5 kg in the hand'), values: { mode: 'arm', mus: 'beuger', w: 90, last: 5 } },
    { id: 'schulter', label: L('Schulter: Kugelgelenk', 'Shoulder: ball-and-socket'), values: { mode: 'gelenke', g: 'kugel', a: 1, aus: 60 } },
    { id: 'tuer', label: L('Ellenbogen und Türscharnier', 'Elbow and door hinge'), values: { mode: 'gelenke', g: 'scharnier', aus: 40 } },
    { id: 'daumen', label: L('Daumen: Sattelgelenk', 'Thumb: saddle joint'), values: { mode: 'gelenke', g: 'sattel', a: 2, aus: 70 } },
    { id: 'nein', label: L('Kopfschütteln: Drehgelenk', 'Shaking your head: pivot'), values: { mode: 'gelenke', g: 'dreh', aus: -70 } },
    { id: 'schmiere', label: L('Gelenkschmiere', 'Joint fluid'), values: { mode: 'knie', gt: 'spalt' } },
    { id: 'ohne', label: L('Ohne Knorpel', 'Without cartilage'), values: { mode: 'knie', gt: 'knorpel', kn: false } },
    { id: 'rippen', label: L('Der Brustkorb schützt', 'The rib cage protects'), values: { mode: 'skelett', teil: 'rippen' } },
    { id: 'bein', label: L('Längster Knochen', 'Longest bone'), values: { mode: 'skelett', teil: 'oberschenkel' } },
    { id: 'hebel2', label: L('2 kg am waagerechten Arm', '2 kg, forearm horizontal'), values: { mode: 'hebel', w: 90, last: 2 } },
    { id: 'hebel5', label: L('5 kg am waagerechten Arm', '5 kg, forearm horizontal'), values: { mode: 'hebel', w: 90, last: 5 } },
    { id: 'steil', label: L('Stark gebeugt', 'Strongly bent'), values: { mode: 'hebel', w: 140, last: 5 } },
    { id: 'filamente', label: L('Filamente in Ruhe', 'Filaments at rest'), values: { mode: 'faser', st: 3, k: 0 } },
    { id: 'kurz', label: L('Sarkomer verkürzt', 'Sarcomere shortened'), values: { mode: 'faser', st: 3, k: 100 } },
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

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Winkel (Grad), Auslenkung (%) und Verkürzung (%) stufenlos */
    let wf = 90;
    let ausf = 40;
    let kf = 0;
    let phase = 0;
    let move = 0;
    let hold = 0;
    let sync = 0;
    let geo: ArmGeometry | null = null;
    let dragging = false;
    // Üben
    let task: MoveTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    let hits: Hit[] = [];
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h));
    /** Abstand zum Unterarm samt Hand, in cm */
    function onForearm(x: number, y: number): boolean {
      if (!geo || ctx.locked || (mode() !== 'arm' && mode() !== 'hebel')) return false;
      const a = toPx(geo.place, 0, 0);
      const end = forePoint(wf, HAND + 4);
      const b = toPx(geo.place, end.x, end.y);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Math.max(0.15, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - a.x - dx * t, y - a.y - dy * t) < Math.max(22, 6 * geo.place.s);
    }
    function dragTo(x: number, y: number): void {
      if (!geo) return;
      const a = toPx(geo.place, 0, 0);
      const deg = (Math.atan2(x - a.x, y - a.y) * 180) / Math.PI;
      // hinter dem Arm: oben ganz gebeugt, unten gestreckt
      const next = deg < -90 ? BEND_MAX : Math.max(BEND_MIN, Math.min(BEND_MAX, deg));
      if (Math.abs(next - wf) > 0.4) move = Math.sign(next - wf);
      wf = next;
      ctx.set({ w: Math.round(wf) });
      updateReadouts();
      ctx.requestRender();
    }
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || onForearm(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        if (!onForearm(e.px, e.py)) return false;
        dragging = true;
        move = 0;
        ctx.clock.pause();
        surface.setCursor('grabbing');
        return true;
      },
      pointerMove(e) {
        if (dragging) dragTo(e.px, e.py);
      },
      pointerUp() {
        dragging = false;
        move = 0;
        updateReadouts();
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(!e ? '' : hitAt(e.px, e.py) ? 'pointer' : onForearm(e.px, e.py) ? 'grab' : '');
      },
      wheel: () => false,
    });

    const active = () => activeMuscle(p.mus as MuscleMode, move, wf, p.last);

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'mus') ctx.set({ mus: a as MuscleMode });
      else if (what === 'joint') ctx.set({ g: a as JointId, a: 1 });
      else if (what === 'dir') ctx.set({ a: Number(a) });
      else if (what === 'knee') ctx.set({ gt: a as KneePart });
      else if (what === 'cart') ctx.set({ kn: a === '1' });
      else if (what === 'bone') ctx.set({ teil: a as BoneId });
      else if (what === 'level') ctx.set({ st: Number(a) });
      if (what === 'mus') startArm();
      else if (what === 'joint' || what === 'dir') start();
      updateReadouts();
      ctx.requestRender();
    }
    /** nach einer Wahl: Bewegung starten */
    function start(): void {
      if (!still()) ctx.clock.play();
    }
    function startArm(): void {
      hold = 0;
      const m = p.mus as MuscleMode;
      if (m === 'wechsel') phase = Math.acos(Math.max(-1, Math.min(1, (70 - wf) / 60)));
      if (still()) {
        if (m !== 'wechsel') wf = TARGET[m];
        ctx.set({ w: Math.round(wf) });
      } else ctx.clock.play();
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
      const arm = m === 'arm' || m === 'hebel';
      const a = active();
      ctx.readout('winkel', arm ? `${fmt.num(Math.round(wf), 0)}°` : null);
      ctx.readout('muskel', m === 'arm' ? (a === 'bizeps' ? tr('a_biceps').replace(/^./, (c) => c.toUpperCase()) : a === 'trizeps' ? tr('a_triceps').replace(/^./, (c) => c.toUpperCase()) : tr('mus_keiner')) : null);
      ctx.readout('gelenk', m === 'gelenke' ? tr(`j_${p.g}`) : null);
      ctx.readout('achsen', m === 'gelenke' ? fmt.num(AXES[p.g as JointId], 0) : null);
      ctx.readout('teil', m === 'knie' ? plain(tr(`kp_${p.gt}`)) : m === 'skelett' ? plain(tr(`b_${p.teil}`)) : null);
      ctx.readout('kraft', m === 'hebel' ? `${fmt.num(muscleForce(p.last, wf), 0)} N` : null);
      ctx.readout('gewicht', m === 'hebel' ? `${fmt.num(loadForce(p.last), 0)} N` : null);
      ctx.readout('sark', m === 'faser' ? `${fmt.fixed(sarcomereLength(kf), 1)} µm` : null);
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

    /** Ansicht mit stufenloser Bewegung: Schritt um `h` Sekunden */
    function advance(h: number): void {
      const m = mode();
      if (m === 'arm') {
        if (dragging) return;
        const mus = p.mus as MuscleMode;
        if (mus === 'wechsel') {
          phase += (h * 2 * Math.PI) / 6;
          wf = (SWING.min + SWING.max) / 2 - ((SWING.max - SWING.min) / 2) * Math.cos(phase);
          move = Math.sign(Math.sin(phase));
          return;
        }
        const target = TARGET[mus];
        if (Math.abs(wf - target) > 0.5) {
          const speed = mus === 'keiner' ? 90 : 60;
          wf += Math.sign(target - wf) * Math.min(Math.abs(target - wf), speed * h);
          move = Math.sign(target - wf);
          hold = 0;
        } else {
          move = 0;
          // kurz stehen bleiben, dann von vorn
          if ((hold += h) > 1.4) {
            wf = mus === 'beuger' ? 10 : mus === 'strecker' ? 120 : 90;
            hold = 0;
          }
        }
      } else if (m === 'gelenke') {
        phase += (h * 2 * Math.PI) / 5;
        ausf = 100 * Math.sin(phase);
      } else if (m === 'faser') {
        phase += (h * 2 * Math.PI) / 5;
        kf = 50 - 50 * Math.cos(phase);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (source !== 'sim') {
          if (fresh || changed.has('w')) wf = p.w;
          if (fresh || changed.has('aus')) ausf = p.aus;
          if (fresh || changed.has('k')) kf = p.k;
        }
        if (source !== 'sim' && (fresh || changed.has('mode') || changed.has('g') || changed.has('a') || changed.has('aus'))) phase = Math.asin(Math.max(-1, Math.min(1, ausf / 100)));
        if (m === 'faser' && source !== 'sim' && (fresh || changed.has('mode') || changed.has('k'))) phase = Math.acos(Math.max(-1, Math.min(1, 1 - kf / 50)));
        if (m === 'arm' && (fresh || changed.has('mode'))) {
          phase = Math.acos(Math.max(-1, Math.min(1, (70 - wf) / 60)));
          move = 0;
          hold = 0;
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stellung bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((m === 'arm' && (p.w !== 90 || p.mus !== 'wechsel' || p.last !== 2)) || (m === 'gelenke' && (p.aus !== 40 || p.a !== 1)) || (m === 'faser' && p.k !== 0) || (m === 'knie' && (!p.kn || p.gt !== 'kopf')));
          if (MOVING.includes(m) && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input') {
          if (changed.has('w') || changed.has('aus') || changed.has('k')) {
            ctx.clock.pause();
            move = 0;
          } else if (changed.has('mus')) startArm();
          else if (changed.has('g') || changed.has('a')) start();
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
        if (id === 'joint') tap(`joint_${JOINT_IDS[(JOINT_IDS.indexOf(p.g as JointId) + 1) % JOINT_IDS.length]!}`);
        else if (id === 'part') ctx.set({ gt: KNEE_PARTS[(KNEE_PARTS.indexOf(p.gt as KneePart) + 1) % KNEE_PARTS.length]! });
        else if (id === 'bone') ctx.set({ teil: BONE_IDS[(BONE_IDS.indexOf(p.teil as BoneId) + 1) % BONE_IDS.length]! });
        else if (id === 'level') ctx.set({ st: (p.st + 1) % LEVELS });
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
        if (!MOVING.includes(m)) {
          ctx.clock.pause();
          return;
        }
        time += h;
        advance(h);
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (m === 'arm') ctx.set({ w: Math.round(wf) });
          else if (m === 'gelenke') ctx.set({ aus: Math.round(ausf) });
          else if (m === 'faser') ctx.set({ k: Math.round(kf) });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        phase = 0;
        move = 0;
        hold = 0;
        wf = p.w;
        ausf = p.aus;
        kf = p.k;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        geo = null;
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true, hit: () => {} }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'arm') geo = drawArmScene(v, r, { w: wf, load: p.last, mus: p.mus as MuscleMode, active: active() });
        else if (m === 'gelenke') drawJoints(v, r, { joint: p.g as JointId, dir: axisOf(p.g as JointId, p.a) + 1, f: ausf / 100 });
        else if (m === 'knie') drawKnee(v, r, { part: p.gt as KneePart, cartilage: p.kn, bend: still() ? 12 : 12 + 13 * (1 - Math.cos(time * 1.7)) });
        else if (m === 'skelett') drawSkeletonScene(v, r, { part: p.teil as BoneId });
        else if (m === 'hebel') geo = drawLever(v, r, { w: wf, load: p.last });
        else drawFibre(v, r, { level: p.st, k: kf });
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
