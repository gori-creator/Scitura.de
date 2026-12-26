import { defineSimulation, drawCard, ease, offscreenCanvas, Plot, roundRect, scaledSprite, seededRandom, softShadow, Surface, Tween, withAlpha, type Rect } from '../../../sim-core';
import { drawLine, fillRounded, pill, textCard, woodTable, type Line } from './cards';
import {
  checkCircleAnswer,
  circleTask,
  OBJECTS,
  polygonBounds,
  rearrangedWidth,
  sectorTarget,
  slopeThroughOrigin,
  type CircleQuantity,
  type CircleTask,
  type ObjectId,
} from './model';

const L = (de: string, en: string) => ({ de, en });
type Point = [number, number];

/**
 * Kreisumfang, Kreisfläche und die Zahl π: Ein Rad rollt einmal ab, Sektoren
 * einer Kreisfläche werden zu einem „Rechteck“ umgelegt, Vielecke schließen
 * π ein wie bei Archimedes, Alltagsgegenstände werden mit dem Maßband
 * vermessen, und Übungsaufgaben fragen Umfang, Fläche, Durchmesser und Radius ab.
 */
export default defineSimulation({
  id: 'kreiszahl-pi',
  // Schmal etwas flacher: Die Abrollstrecke ist breit, sonst bliebe auf dem Handy viel Fläche leer
  layout: { aspect: 1.75, aspectNarrow: 1.15 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'umfang', label: L('Umfang: Rad abrollen', 'Circumference: roll a wheel') },
        { value: 'flaeche', label: L('Fläche: Sektoren umlegen', 'Area: rearrange sectors') },
        { value: 'archimedes', label: L('π eingrenzen (Archimedes)', 'Bounding π (Archimedes)') },
        { value: 'messen', label: L('Messen im Alltag', 'Measuring everyday objects') },
        { value: 'ueben', label: L('Üben: Kreise berechnen', 'Practice: circle calculations') },
      ],
      default: 'umfang',
    },
    { key: 'd', type: 'number', label: L('Durchmesser d', 'Diameter d'), min: 1, max: 4, step: 0.5, default: 2, unit: 'cm', visibleIf: (v) => v.mode !== 'messen' && v.mode !== 'ueben' },
    { key: 'n', type: 'number', label: L('Anzahl der Sektoren', 'Number of sectors'), min: 4, max: 48, step: 2, default: 12, visibleIf: (v) => v.mode === 'flaeche' },
    { key: 'm', type: 'number', label: L('Eckenzahl der Vielecke', 'Number of polygon corners'), min: 3, max: 96, step: 1, default: 6, visibleIf: (v) => v.mode === 'archimedes' },
    {
      key: 'obj',
      type: 'choice',
      label: L('Gegenstand', 'Object'),
      options: [
        { value: 'knopf', label: L('Knopf', 'Button') },
        { value: 'dose', label: L('Dose', 'Tin can') },
        { value: 'tasse', label: L('Tasse', 'Cup') },
        { value: 'cd', label: L('CD', 'CD') },
        { value: 'teller', label: L('Teller', 'Plate') },
        { value: 'uhr', label: L('Wanduhr', 'Wall clock') },
      ],
      default: 'knopf',
      visibleIf: (v) => v.mode === 'messen',
    },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'ans', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('z. B. 12,6', 'e.g. 12.6'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) => {
    if (v.mode === 'ueben') return L('Tipp: Rechne mit Stift und Taschenrechner, trag das Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.', 'Tip: Work it out with pen and calculator, enter the result under “Your answer” and tap “Check”.');
    if (v.mode === 'messen') return L('Tipp: Wickle das Maßband ab und lies den Umfang ab. Mit „Nächster Gegenstand“ kommt ein weiterer Punkt ins Diagramm.', 'Tip: Unwind the tape measure and read off the circumference. “Next object” adds another point to the chart.');
    return null;
  },
  actions: [
    { id: 'roll', label: L('Abrollen', 'Roll'), primary: true, visibleIf: (v) => v.mode === 'umfang' },
    { id: 'arrange', label: L('Umlegen', 'Rearrange'), primary: true, visibleIf: (v) => v.mode === 'flaeche' },
    { id: 'double', label: L('Eckenzahl verdoppeln', 'Double the corners'), primary: true, visibleIf: (v) => v.mode === 'archimedes' },
    { id: 'wrap', label: L('Maßband abwickeln', 'Unwind the tape'), primary: true, visibleIf: (v) => v.mode === 'messen' },
    { id: 'next', label: L('Nächster Gegenstand', 'Next object'), visibleIf: (v) => v.mode === 'messen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  images: {
    wheel: 'fahrradrad.webp',
    pizza: 'pizza.webp',
    knopf: 'knopf.webp',
    dose: 'dose.webp',
    tasse: 'tasse.webp',
    cd: 'cd.webp',
    teller: 'teller.webp',
    uhr: 'wanduhr.webp',
    holz: 'holz.webp',
    asphalt: 'asphalt.webp',
  },
  readouts: [
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'verdict', label: L('Rückmeldung', 'Feedback') },
    { key: 'formula', label: L('Formel', 'Formula'), spoiler: true },
    { key: 'value', label: L('Mit Zahlen', 'With numbers'), spoiler: true },
    { key: 'approx', label: L('Annäherung', 'Approximation') },
  ],
  presets: [
    { id: 'roll', label: L('Rad abrollen', 'Roll a wheel'), values: {} },
    { id: 'area', label: L('12 Sektoren', '12 sectors'), values: { mode: 'flaeche' } },
    { id: 'area48', label: L('48 Sektoren', '48 sectors'), values: { mode: 'flaeche', n: 48 } },
    { id: 'archimedes', label: L('Sechseck', 'Hexagon'), values: { mode: 'archimedes' } },
    { id: 'archimedes96', label: L('96-Eck wie Archimedes', '96-gon like Archimedes'), values: { mode: 'archimedes', m: 96 } },
    { id: 'measure', label: L('Messen im Alltag', 'Measuring objects'), values: { mode: 'messen', obj: 'knopf' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', q: 1, ans: '' } },
  ],
  strings: {
    de: {
      canvas: 'Kreis, dessen Umfang abgerollt, dessen Fläche umgelegt oder der zwischen zwei Vielecke eingeschlossen wird',
      cUmfang: 'Umfang',
      cRatio: 'Verhältnis',
      cRolled: 'Abgerollt',
      cArea: 'Flächeninhalt',
      cShape: 'Umgelegt',
      shapeHint: 'Sektoren abwechselnd legen',
      shapeDone: 'Breite ≈ π · r, Höhe r',
      cBounds: 'π liegt dazwischen',
      corners: 'Ecken je Vieleck: m = {m}',
      lowerB: 'untere Schranke (innen)',
      upperB: 'obere Schranke (außen)',
      gap: 'Abstand der Schranken: {v}',
      cLadder: 'Je mehr Ecken, desto enger',
      cTable: 'Messungen in cm',
      cObject: 'Gegenstand',
      preview: 'Vorschau: Liegen die nächsten Punkte auf dieser Geraden?',
      previewShort: 'Vorschau',
      cTask: 'Aufgabe',
      cWay: 'Lösungsweg',
      roll: 'Abrollen',
      back: 'Zurück',
      arrange: 'Umlegen',
      undo: 'Zurücklegen',
      halfU: '≈ π · r (halber Umfang)',
      unwind: 'Maßband abwickeln',
      rewind: 'Aufwickeln',
      knopf: 'Knopf',
      dose: 'Dose',
      tasse: 'Tasse',
      cd: 'CD',
      teller: 'Teller',
      uhr: 'Wanduhr',
      measured: 'U ≈ {u} cm',
      fit: 'Ausgleichsgerade: U ≈ {k} · d',
      fitLabel: 'U ≈ {k} · d',
      ratio: 'U : d = {u} : {d} ≈ {r}',
      objects: '{n} Gegenstände gemessen',
      qText: 'Aufgabe {q}: Ein Kreis hat {given}. Berechne {find}.',
      qRound: 'Runde auf eine Nachkommastelle.',
      gd: 'den Durchmesser d = {v}\u00a0cm',
      gr: 'den Radius r = {v}\u00a0cm',
      gU: 'den Umfang U = {v}\u00a0cm',
      gA: 'den Flächeninhalt A = {v}\u00a0cm²',
      fd: 'den Durchmesser d',
      fr: 'den Radius r',
      fU: 'den Umfang U',
      fA: 'den Flächeninhalt A',
      okMsg: 'Richtig! {x} ≈ {v}',
      noMsg: 'Noch nicht. Tipp: {hint}',
      emptyMsg: 'Trag dein Ergebnis unter „Deine Antwort“ ein und tippe auf „Prüfen“.',
      wait: 'Deine Antwort fehlt noch.',
      h_dU: 'U = π · d',
      h_rU: 'U = 2 · π · r',
      h_rA: 'A = π · r²',
      h_dA: 'Erst r = d : 2, dann A = π · r².',
      h_Ud: 'd = U : π',
      h_Ar: 'r = √(A : π)',
    },
    en: {
      canvas: 'A circle whose circumference is rolled out, whose area is rearranged or which is trapped between two polygons',
      cUmfang: 'Circumference',
      cRatio: 'Ratio',
      cRolled: 'Rolled out',
      cArea: 'Area',
      cShape: 'Rearranged',
      shapeHint: 'Alternate the sectors',
      shapeDone: 'Width ≈ π · r, height r',
      cBounds: 'π lies in between',
      corners: 'Corners per polygon: m = {m}',
      lowerB: 'lower bound (inside)',
      upperB: 'upper bound (outside)',
      gap: 'Gap between the bounds: {v}',
      cLadder: 'More corners, narrower range',
      cTable: 'Measurements in cm',
      cObject: 'Object',
      preview: 'Preview: will the next points lie on this line?',
      previewShort: 'Preview',
      cTask: 'Task',
      cWay: 'Solution',
      roll: 'Roll',
      back: 'Back',
      arrange: 'Rearrange',
      undo: 'Put back',
      halfU: '≈ π · r (half the circumference)',
      unwind: 'Unwind the tape',
      rewind: 'Wind up',
      knopf: 'Button',
      dose: 'Tin can',
      tasse: 'Cup',
      cd: 'CD',
      teller: 'Plate',
      uhr: 'Wall clock',
      measured: 'C ≈ {u} cm',
      fit: 'Line of best fit: C ≈ {k} · d',
      fitLabel: 'C ≈ {k} · d',
      ratio: 'C : d = {u} : {d} ≈ {r}',
      objects: '{n} objects measured',
      qText: 'Task {q}: A circle has {given}. Find {find}.',
      qRound: 'Round to one decimal place.',
      gd: 'the diameter d = {v}\u00a0cm',
      gr: 'the radius r = {v}\u00a0cm',
      gU: 'the circumference C = {v}\u00a0cm',
      gA: 'the area A = {v}\u00a0cm²',
      fd: 'the diameter d',
      fr: 'the radius r',
      fU: 'the circumference C',
      fA: 'the area A',
      okMsg: 'Correct! {x} ≈ {v}',
      noMsg: 'Not yet. Hint: {hint}',
      emptyMsg: 'Enter your result under “Your answer” and tap “Check”.',
      wait: 'Your answer is still missing.',
      h_dU: 'C = π · d',
      h_rU: 'C = 2 · π · r',
      h_rA: 'A = π · r²',
      h_dA: 'First r = d : 2, then A = π · r².',
      h_Ud: 'd = C : π',
      h_Ar: 'r = √(A : π)',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const isWide = (w: number) => w >= 600;
    let taskState: { ok: boolean; got: number | null } | null = null;
    /** Höhe der Aufgabenkarte über der Zeichnung (nur beim Üben, schmal). */
    const stripH = (w: number) => (isWide(w) ? 0 : 108);
    /** Bühne der Ansicht (Zeichnung); die Karten liegen daneben bzw. darunter. */
    function stageRect(w: number, h: number): Rect {
      const wd = isWide(w);
      if (p.mode === 'messen') return { x: 6, y: 6, w: w - 12, h: Math.round(h * (wd ? 0.53 : 0.44)) };
      if (p.mode === 'archimedes') return wd ? { x: 8, y: 8, w: Math.min(h - 16, Math.round(w * 0.56)), h: h - 16 } : { x: 6, y: 6, w: w - 12, h: Math.round(h * 0.6) };
      if (p.mode === 'ueben') {
        if (wd) return { x: 8, y: 8, w: Math.round(w * 0.55), h: h - 16 };
        // schmal: nach der richtigen Lösung kommt darunter die Karte mit dem Lösungsweg
        const s = stripH(w);
        return { x: 6, y: s + 4, w: w - 12, h: h - s - 10 - (taskState?.ok ? 54 : 0) };
      }
      const card = wd ? 90 : 92;
      return { x: 6, y: 6, w: w - 12, h: h - card - 18 };
    }
    /** Platz für die Karten rechts bzw. unter der Bühne. */
    function cardRect(): Rect {
      const { width: w, height: h } = surface;
      const st = stageRect(w, h);
      if (isWide(w) && (p.mode === 'archimedes' || p.mode === 'ueben')) {
        const x = st.x + st.w + 10;
        return { x, y: st.y, w: w - x - 8, h: st.h };
      }
      const y = st.y + st.h + 6;
      return { x: st.x, y, w: st.w, h: h - y - 6 };
    }
    const inner = (w: number, h: number): Rect => {
      const r = stageRect(w, h);
      return { x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 };
    };
    const plot = new Plot(surface, {
      x: [-1, 8],
      y: [-1.5, 3],
      pan: false,
      zoom: false,
      controls: false,
      region: inner,
    });
    const U_NAME = ctx.lang === 'de' ? 'U' : 'C';
    const chart = new Plot(surface, {
      x: [-4, 33],
      y: [-9, 112],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      xAxis: { label: 'd in cm' },
      yAxis: { label: `${U_NAME} in cm` },
      region: (w, h) => {
        const st = stageRect(w, h);
        const y = st.y + st.h + 4;
        const x = isWide(w) ? 306 : 0;
        return { x, y, w: w - x, h: h - y };
      },
    });
    let task: CircleTask = circleTask(1, seededRandom(1));
    const pop = new Tween(450, ease.outBack);

    const tween = new Tween(3600, ease.inOutCubic);
    let from = 0;
    let to = 0;
    const progress = () => from + (to - from) * tween.value;
    let prevM = p.m;
    const morph = new Tween(900, ease.outCubic);

    const wide = () => isWide(surface.width);
    const r = () => p.d / 2;

    /** Bereich so wählen, dass der Inhalt samt Beschriftung (Ränder in Pixeln) in die Bühne passt. */
    function frame(x0: number, x1: number, y0: number, y1: number, left: number, right: number, bottom: number, top: number): void {
      const st = inner(surface.width, surface.height);
      const scale = Math.max(0.1, Math.min((st.w - left - right) / (x1 - x0), (st.h - bottom - top) / (y1 - y0)));
      plot.setRange([x0 - left / scale, x1 + right / scale], [y0 - bottom / scale, y1 + top / scale]);
    }

    function fit(): void {
      const rr = r();
      if (p.mode === 'umfang') {
        // Fahrbahn und Band stehen unter dem Rad (in Vielfachen von d)
        frame(-rr, Math.PI * p.d + rr, -0.62 * p.d, p.d, 12, 12, 24, 10);
      } else if (p.mode === 'flaeche') {
        const width = rearrangedWidth(p.n, rr) + 2 * rr * Math.sin(Math.PI / p.n);
        // am Ende rückt der Ausschnitt an das „Rechteck“ heran (erst, wenn die Sektoren fast liegen)
        const t = Math.min(1, Math.max(0, (progress() - 0.85) / 0.15));
        const x0 = (-2.75 + 2.25 * t * t * (3 - 2 * t)) * rr;
        if (wide()) frame(x0, Math.max(width, Math.PI * rr), -0.45 * rr, 1.5 * rr, 10, 12, 16, 10);
        else frame(-0.1 * rr, Math.max(width, Math.PI * rr), -0.3 * rr, 3.35 * rr, 24, 10, 24, 6);
      } else if (p.mode === 'messen') {
        const o = current();
        frame(-o.d / 2, o.u, 0, o.d, 12, 20, wide() ? 40 : 34, 10);
      } else if (p.mode === 'ueben') {
        frame(-1, 1, -1, 1, 26, 26, 22, 22);
      } else {
        // Ausschnitt nach dem äußeren Vieleck, damit auch das Dreieck ganz zu sehen ist
        const outerR = rr / Math.cos(Math.PI / p.m);
        const pts = Array.from({ length: p.m }, (_, k) => Math.PI / 2 + (2 * Math.PI * k) / p.m).map((a) => [outerR * Math.cos(a), outerR * Math.sin(a)]);
        const xs = pts.map((q) => q[0]!);
        const ys = pts.map((q) => q[1]!);
        frame(Math.min(-rr, ...xs), Math.max(rr, ...xs), Math.min(-rr, ...ys), Math.max(rr, ...ys), 14, 14, 14, 14);
      }
    }

    const objIndex = () => Math.max(0, OBJECTS.findIndex((o) => o.id === p.obj));
    const current = () => OBJECTS[objIndex()]!;
    /** Bisher gemessene Gegenstände: alle in der Liste bis einschließlich des gewählten. */
    const measuredSoFar = () => OBJECTS.slice(0, objIndex() + 1);

    function syncActions(): void {
      ctx.setAction('roll', { label: ctx.t(to > 0.5 ? 'back' : 'roll') });
      ctx.setAction('arrange', { label: ctx.t(to > 0.5 ? 'undo' : 'arrange') });
      ctx.setAction('double', { enabled: p.m * 2 <= 96 });
      ctx.setAction('wrap', { label: ctx.t(to > 0.5 ? 'rewind' : 'unwind') });
    }

    function updateReadouts(): void {
      const rr = r();
      ctx.readout('task', null);
      ctx.readout('verdict', null);
      if (p.mode === 'messen') {
        const o = current();
        const pts = measuredSoFar();
        ctx.readout('formula', tr('ratio', { u: fmt.num(o.u, 1), d: fmt.num(o.d, 1), r: fmt.num(o.u / o.d, 3) }));
        ctx.readout('value', pts.length > 1 ? `${tr('fit', { k: fmt.num(slopeThroughOrigin(pts), 3) })} (${tr('objects', { n: pts.length })})` : tr('objects', { n: 1 }));
        ctx.readout('approx', `π ≈ ${fmt.num(Math.PI, 5)}…`);
        return;
      }
      if (p.mode === 'ueben') {
        ctx.readout('formula', null);
        ctx.readout('value', null);
        ctx.readout('approx', null);
        ctx.readout('task', taskText());
        const fb = feedback();
        ctx.readout('verdict', fb ? fb.text : ctx.t('emptyMsg'));
        return;
      }
      if (p.mode === 'umfang') {
        // Im Englischen heißt der Umfang C (circumference), im Deutschen U.
        const U = ctx.lang === 'de' ? 'U' : 'C';
        ctx.readout('formula', { html: `<var>${U}</var> = π · <var>d</var> = 2π · <var>r</var>` });
        ctx.readout('value', `${U} = π · ${fmt.num(p.d, 1)} cm ≈ ${fmt.num(Math.PI * p.d, 3)} cm`);
        ctx.readout('approx', `${U} : d = π ≈ ${fmt.num(Math.PI, 5)}… (${ctx.lang === 'de' ? 'etwas mehr als 3 Durchmesser' : 'a little more than 3 diameters'})`);
      } else if (p.mode === 'flaeche') {
        ctx.readout('formula', { html: `<var>A</var> = π · <var>r</var>²` });
        ctx.readout('value', `A = π · (${fmt.num(rr, 2)} cm)² ≈ ${fmt.num(Math.PI * rr * rr, 3)} cm²`);
        const w = rearrangedWidth(p.n, rr);
        ctx.readout('approx', `${p.n} ${ctx.lang === 'de' ? 'Sektoren: Breite' : 'sectors: width'} ≈ ${fmt.num(w, 4)} cm, π · r ≈ ${fmt.num(Math.PI * rr, 4)} cm`);
      } else {
        const b = polygonBounds(p.m);
        ctx.readout('formula', { html: `<var>m</var> · sin(180°/<var>m</var>) &lt; π &lt; <var>m</var> · tan(180°/<var>m</var>)` });
        ctx.readout('value', `${fmt.num(b.lower, 5)} < π < ${fmt.num(b.upper, 5)}`);
        const rows = [6, 12, 24, 48, 96]
          .map((m) => {
            const q = polygonBounds(m);
            return `<tr${m === p.m ? ' class="is-current"' : ''}><td>${m}</td><td>${fmt.num(q.lower, 5)}</td><td>${fmt.num(q.upper, 5)}</td></tr>`;
          })
          .join('');
        ctx.readout('approx', { html: `<table class="mini-table"><tr><th><var>m</var></th><th>${ctx.lang === 'de' ? 'untere' : 'lower'}</th><th>${ctx.lang === 'de' ? 'obere Schranke' : 'upper bound'}</th></tr>${rows}</table>` });
      }
    }

    /* ---------- Umfang ---------- */
    const WHEEL_CROP: Rect = { x: 29.5, y: 29.5, w: 580, h: 580 };
    let wheelDark: { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement } | undefined;
    /** Radfoto in der Größe s × s, im Dunkelmodus mit Schleier nur auf den Bildpunkten. */
    function wheelSprite(img: HTMLImageElement, s: number): HTMLCanvasElement {
      const base = scaledSprite(img, s, s, surface.dpr, { crop: WHEEL_CROP });
      const theme = ctx.theme;
      if (!theme.dark) return base;
      const shade = withAlpha(theme.bg, 0.15);
      if (wheelDark && wheelDark.base === base && wheelDark.shade === shade) return wheelDark.canvas;
      const { canvas, g } = offscreenCanvas(s, s, surface.dpr);
      g.drawImage(base, 0, 0, s, s);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = shade;
      g.fillRect(0, 0, s, s);
      wheelDark = { base, shade, canvas };
      return canvas;
    }

    function drawWheel(u: number): void {
      const g = surface.g;
      const theme = ctx.theme;
      const rr = r();
      const U = Math.PI * p.d;
      const xc = U * u;
      const theta = 2 * Math.PI * u;
      // Fahrbahn mit Tiefe über die ganze Bühne
      const st = stageRect(surface.width, surface.height);
      const top = plot.py(0);
      const depth = Math.max(18, 0.22 * p.d * plot.scale.y);
      const road: Rect = { x: st.x + 2, y: top, w: st.w - 4, h: depth };
      fillRounded(
        g,
        road,
        2,
        ctx.images.get('asphalt'),
        160,
        () => {
          g.fillStyle = withAlpha(theme.muted, 0.55);
          g.fillRect(road.x, road.y, road.w, road.h);
        },
        theme.dark ? withAlpha(theme.bg, 0.4) : null,
      );
      const shade = g.createLinearGradient(0, top, 0, top + depth);
      shade.addColorStop(0, 'rgba(255,255,255,0.22)');
      shade.addColorStop(0.18, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.4)');
      g.fillStyle = shade;
      g.fillRect(road.x, road.y, road.w, road.h);
      // abgerollter Umfang als Spur auf der Fahrbahn
      if (u > 0) plot.segment([0, 0], [xc, 0], { color: theme.series[1], width: 6 });
      // Band aus d + d + d + 0,14 d: blass ganz, kräftig so weit abgerollt
      const by = -0.42 * p.d;
      const py = plot.py(by);
      const th = Math.max(10, Math.min(18, 0.11 * p.d * plot.scale.y));
      const parts: [number, number, string][] = [
        [0, p.d, theme.series[0]!],
        [p.d, 2 * p.d, theme.series[5]!],
        [2 * p.d, 3 * p.d, theme.series[0]!],
        [3 * p.d, U, theme.series[3]!],
      ];
      for (const [a, b, c] of parts) {
        g.fillStyle = withAlpha(c, 0.25);
        g.fillRect(plot.px(a), py - th / 2, plot.px(b) - plot.px(a), th);
        if (xc > a) {
          g.fillStyle = c;
          g.fillRect(plot.px(a), py - th / 2, plot.px(Math.min(b, xc)) - plot.px(a), th);
        }
        g.strokeStyle = c;
        g.lineWidth = 1.5;
        g.strokeRect(plot.px(a), py - th / 2, plot.px(b) - plot.px(a), th);
      }
      const label = (x: number, value: string, c: string) => {
        g.font = `italic 600 14px ${theme.mathFont}`;
        g.fillStyle = c;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(value, plot.px(x), py + th / 2 + 4);
      };
      for (let k = 0; k < 3; k++) label((k + 0.5) * p.d, 'd', theme.series[0]!);
      label(3 * p.d + (U - 3 * p.d) / 2, `${fmt.num(Math.PI - 3, 2)} d`, theme.series[3]!);
      // Rad
      const [cx, cy] = plot.toPx(xc, rr);
      const rp = rr * plot.scale.x;
      const img = ctx.images.get('wheel');
      // dunkel: heller Schein hinter dem Rad, sonst verschwindet der schwarze Reifen
      if (theme.dark) {
        g.beginPath();
        g.arc(cx, cy, rp * 1.04, 0, Math.PI * 2);
        g.fillStyle = withAlpha(theme.text, 0.16);
        g.fill();
      }
      g.save();
      g.translate(cx, cy);
      g.rotate(theta);
      if (img) {
        // Ausschnitt bis zur Reifenkante; das Ventil liegt unten wie die Startmarke
        g.drawImage(wheelSprite(img, Math.round(rp * 2)), -rp, -rp, rp * 2, rp * 2);
      } else {
        g.fillStyle = theme.dark ? 'rgba(255,255,255,0.06)' : 'rgba(30,40,60,0.05)';
        g.beginPath();
        g.arc(0, 0, rp, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = theme.dark ? '#c8ced8' : '#4a5160';
        g.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          g.beginPath();
          g.moveTo(Math.cos(a) * rp * 0.12, Math.sin(a) * rp * 0.12);
          g.lineTo(Math.cos(a) * rp * 0.9, Math.sin(a) * rp * 0.9);
          g.stroke();
        }
        g.lineWidth = Math.max(4, rp * 0.1);
        g.beginPath();
        g.arc(0, 0, rp * 0.94, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = theme.dark ? '#c8ced8' : '#4a5160';
        g.beginPath();
        g.arc(0, 0, rp * 0.12, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      // noch nicht abgerollter Teil des Umfangs (rot)
      if (u < 1) plot.arc(xc, rr, rr, -Math.PI / 2, (3 * Math.PI) / 2 - theta, { stroke: theme.series[1], width: 6 });
      // Startmarke (Ventil)
      const mark = -Math.PI / 2 - theta;
      plot.point(xc + rr * Math.cos(mark), rr + rr * Math.sin(mark), { color: theme.series[1], radius: 6 });
      // Durchmesser im Rad
      if (u === 0) {
        plot.segment([xc - rr, rr], [xc + rr, rr], { color: theme.series[0], width: 3 });
        plot.text(xc, rr, 'd', { color: theme.series[0], size: 16, math: true, weight: 'bold', offset: [0, -14] });
      }
    }

    /** Kartenzeile darunter: nebeneinander (breit) bzw. untereinander. */
    function factCards(facts: { title: string; line: Line; accent: string }[]): void {
      const g = surface.g;
      const theme = ctx.theme;
      const area = cardRect();
      if (wide()) {
        const gap = 10;
        const cw = (area.w - gap * (facts.length - 1)) / facts.length;
        facts.forEach((f, i) => textCard(g, { x: area.x + i * (cw + gap), y: area.y, w: cw, h: area.h }, theme, f.title, [f.line], f.accent, true));
        return;
      }
      drawCard(g, area, theme);
      const rh = (area.h - 8) / facts.length;
      facts.forEach((f, i) => drawLine(g, f.line, area.x + 12, area.y + 4 + rh * (i + 0.5), area.w - 24, theme));
    }

    function wheelFacts(u: number): void {
      const theme = ctx.theme;
      const U = Math.PI * p.d;
      const value = !ctx.isHidden('value');
      const q = '?';
      const size = wide() ? 17 : 14;
      factCards([
        { title: ctx.t('cUmfang'), line: { parts: [{ t: `${U_NAME} = π · d ≈ ` }, { t: value ? `${fmt.num(U, 2)} cm` : q, c: theme.series[1] }], size, bold: true }, accent: theme.series[1]! },
        { title: ctx.t('cRatio'), line: { parts: [{ t: `${U_NAME} : d = π ≈ ${fmt.num(Math.PI, 5)}…` }], size, bold: true }, accent: theme.series[0]! },
        {
          title: ctx.t('cRolled'),
          line: { parts: [{ t: `${ctx.t('cRolled')}: ` }, { t: value ? `${fmt.num(U * u, 2)} cm = ${fmt.num(Math.PI * u, 2)} d` : q, c: theme.series[1] }], size, bold: true },
          accent: theme.series[3]!,
        },
      ].map((f, i) => (wide() && i === 2 ? { ...f, line: { ...f.line, parts: f.line.parts.slice(1) } } : f)));
    }

    /* ---------- Fläche ---------- */
    function drawSectors(u: number): void {
      const g = surface.g;
      const theme = ctx.theme;
      const rr = r();
      const n = p.n;
      const delta = (2 * Math.PI) / n;
      const isW = wide();
      const center: Point = isW ? [-1.75 * rr, 0.5 * rr] : [rearrangedWidth(n, rr) / 2, 2.3 * rr];
      const origin: Point = [rr * Math.sin(delta / 2), 0];
      const img = ctx.images.get('pizza');
      // Ziel-Umriss (Rechteck π·r × r) als Hilfe, vorher blass mit Pfeil vom Kreis her
      const w = rearrangedWidth(n, rr);
      if (u < 0.02) {
        plot.polygon([[0, 0], [Math.PI * rr, 0], [Math.PI * rr, rr], [0, rr]], { stroke: theme.muted, width: 1.5, dash: [6, 5], fill: theme.muted, alpha: 0.05 });
        plot.polygon([[0, 0], [Math.PI * rr, 0], [Math.PI * rr, rr], [0, rr]], { stroke: theme.muted, width: 1.5, dash: [6, 5] });
        plot.text((Math.PI * rr) / 2, rr / 2, '?', { color: theme.muted, size: 28, weight: 'bold' });
        if (isW) plot.arrow([-0.62 * rr, 0.5 * rr], [-0.14 * rr, 0.5 * rr], { color: theme.muted, width: 2.5 });
      }
      if (u > 0.98) {
        plot.polygon(
          [
            [origin[0] - rr * Math.sin(delta / 2), 0],
            [origin[0] - rr * Math.sin(delta / 2) + Math.PI * rr, 0],
            [origin[0] - rr * Math.sin(delta / 2) + Math.PI * rr, rr],
            [origin[0] - rr * Math.sin(delta / 2), rr],
          ],
          { stroke: theme.text, width: 1.5, dash: [6, 5] },
        );
      }
      for (let i = 0; i < n; i++) {
        const local = Math.min(1, Math.max(0, (u * 1.6 - (i / n) * 0.6) / 1));
        const e = ease.inOutCubic(local);
        const target = sectorTarget(i, n, rr);
        const apex: Point = [center[0] + (origin[0] + target.apex[0] - center[0]) * e, center[1] + (origin[1] + target.apex[1] - center[1]) * e];
        const rot = target.rotation * e;
        const pts: Point[] = [apex];
        for (let k = 0; k <= 10; k++) {
          const a = i * delta + (delta * k) / 10 + rot;
          pts.push([apex[0] + rr * Math.cos(a), apex[1] + rr * Math.sin(a)]);
        }
        const px = pts.map(([x, y]) => plot.toPx(x, y));
        g.save();
        g.beginPath();
        px.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        if (img) {
          g.save();
          g.clip();
          const [ax, ay] = plot.toPx(apex[0], apex[1]);
          const rp = rr * plot.scale.x;
          g.translate(ax, ay);
          g.rotate(-rot);
          g.drawImage(img, -rp, -rp, rp * 2, rp * 2);
          g.restore();
          g.strokeStyle = 'rgba(255,255,255,0.9)';
        } else {
          g.fillStyle = withAlpha(i % 2 === 0 ? theme.series[0]! : theme.series[3]!, 0.55);
          g.fill();
          g.strokeStyle = theme.dark ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.95)';
        }
        g.lineWidth = 1.5;
        g.stroke();
        g.restore();
      }
      if (u > 0.98) {
        const x0 = origin[0] - rr * Math.sin(delta / 2);
        plot.segment([x0, -0.22 * rr], [x0 + w, -0.22 * rr], { color: theme.series[1], width: 2.5 });
        plot.text(x0 + w / 2, -0.22 * rr, wide() ? ctx.t('halfU') : '≈ π · r', { color: theme.series[1], size: 14, weight: 'bold', offset: [0, 16] });
        plot.segment([x0 - 0.12 * rr, 0], [x0 - 0.12 * rr, rr], { color: theme.series[2], width: 2.5 });
        plot.text(x0 - 0.12 * rr, rr / 2, 'r', { color: theme.series[2], size: 16, math: true, weight: 'bold', offset: [-12, 0], align: 'right' });
      } else if (u < 0.02) {
        plot.segment(center, [center[0] + rr, center[1]], { color: theme.series[2], width: 2.5 });
        plot.text(center[0] + rr / 2, center[1], 'r', { color: theme.series[2], size: 16, math: true, weight: 'bold', offset: [0, -12] });
      }
    }

    function areaFacts(u: number): void {
      const theme = ctx.theme;
      const rr = r();
      const value = !ctx.isHidden('value');
      const size = wide() ? 17 : 14;
      factCards([
        { title: ctx.t('cArea'), line: { parts: [{ t: 'A = π · r² ≈ ' }, { t: value ? `${fmt.num(Math.PI * rr * rr, 2)} cm²` : '?', c: theme.series[2] }], size, bold: true }, accent: theme.series[2]! },
        { title: 'Radius', line: { parts: [{ t: `r = ${fmt.num(rr, 2)} cm` }, ...(wide() ? [] : [{ t: `,  n = ${p.n}` }])], size, bold: true }, accent: theme.series[0]! },
        { title: ctx.t('cShape'), line: { parts: [{ t: ctx.t(u > 0.98 ? 'shapeDone' : 'shapeHint') }], size: wide() ? 15 : 13 }, accent: theme.series[1]! },
      ]);
    }

    /* ---------- Archimedes ---------- */
    function drawPolygons(): void {
      const theme = ctx.theme;
      const rr = r();
      const m = p.m;
      plot.circle(0, 0, rr, { stroke: theme.text, width: 2.5, fill: theme.text, alpha: 0.04 });
      plot.circle(0, 0, rr, { stroke: theme.text, width: 2.5 });
      const t = morph.value;
      // einbeschrieben (beim Verdoppeln wachsen die neuen Ecken aus den Seitenmitten)
      const inner: Point[] = [];
      const fresh = morph.running && m === prevM * 2;
      for (let k = 0; k < m; k++) {
        const a = Math.PI / 2 + (2 * Math.PI * k) / m;
        let rad = rr;
        if (fresh && k % 2 === 1) rad = rr * (Math.cos(Math.PI / prevM) + (1 - Math.cos(Math.PI / prevM)) * t);
        inner.push([rad * Math.cos(a), rad * Math.sin(a)]);
      }
      const outerR = rr / Math.cos(Math.PI / m);
      const outer: Point[] = Array.from({ length: m }, (_, k) => {
        const a = Math.PI / 2 + (2 * Math.PI * k) / m;
        return [outerR * Math.cos(a), outerR * Math.sin(a)];
      });
      plot.polygon(outer, { stroke: theme.series[1], width: 2.5, fill: theme.series[1], alpha: 0.08 });
      plot.polygon(outer, { stroke: theme.series[1], width: 2.5 });
      plot.polygon(inner, { stroke: theme.series[0], width: 2.5, fill: theme.series[0], alpha: 0.12 });
      plot.polygon(inner, { stroke: theme.series[0], width: 2.5 });
      plot.segment([0, 0], [0, rr], { color: theme.muted, width: 1.5, dash: [4, 4] });
      plot.text(0, rr / 2, 'r', { color: theme.muted, size: 14, math: true, offset: [8, 0], align: 'left' });
    }

    /** Intervall [untere; obere Schranke] auf der festen Skala 3 … 3,5. */
    function intervalBar(x: number, y: number, w: number, m: number, strong: boolean): void {
      const g = surface.g;
      const theme = ctx.theme;
      const b = polygonBounds(m);
      const X = (v: number) => x + ((Math.min(3.5, Math.max(3, v)) - 3) / 0.5) * w;
      g.fillStyle = withAlpha(theme.text, 0.1);
      g.fillRect(x, y - 1, w, 2);
      g.fillStyle = withAlpha(theme.series[5]!, strong ? 0.8 : 0.4);
      const h = strong ? 10 : 6;
      g.fillRect(X(b.lower), y - h / 2, Math.max(2, X(b.upper) - X(b.lower)), h);
      // Schranken außerhalb der Skala: Pfeil am Rand
      g.fillStyle = theme.series[1]!;
      if (b.upper > 3.5) {
        g.beginPath();
        g.moveTo(x + w + 7, y);
        g.lineTo(x + w, y - h / 2 - 1);
        g.lineTo(x + w, y + h / 2 + 1);
        g.fill();
      }
      if (b.lower < 2.999) {
        g.fillStyle = theme.series[0]!;
        g.beginPath();
        g.moveTo(x - 7, y);
        g.lineTo(x, y - h / 2 - 1);
        g.lineTo(x, y + h / 2 + 1);
        g.fill();
      }
      g.fillStyle = theme.text;
      g.fillRect(X(Math.PI) - 1, y - h / 2 - 3, 2, h + 6);
    }

    function boundsCards(): void {
      const g = surface.g;
      const theme = ctx.theme;
      const area = cardRect();
      const b = polygonBounds(p.m);
      const show = !ctx.isHidden('value');
      const lo = show ? fmt.num(b.lower, 5) : '?';
      const hi = show ? fmt.num(b.upper, 5) : '?';
      const lower: Line = { parts: [{ t: lo, c: theme.series[0] }, { t: ' < π < ' }, { t: hi, c: theme.series[1] }], size: wide() ? 22 : 17, bold: true };
      if (!wide()) {
        drawCard(g, area, theme, theme.series[5]!);
        drawLine(g, { parts: [{ t: tr('corners', { m: p.m }) }], size: 13, color: theme.muted }, area.x + 12, area.y + 16, area.w - 24, theme);
        drawLine(g, lower, area.x + 12, area.y + 42, area.w - 24, theme);
        if (show) intervalBar(area.x + 20, area.y + area.h - 22, area.w - 40, p.m, true);
        return;
      }
      const lines: Line[] = [
        { parts: [{ t: tr('corners', { m: p.m }) }], size: 14, color: theme.muted },
        lower,
        { parts: [{ t: `${ctx.t('lowerB')}: ` }, { t: lo, c: theme.series[0] }], size: 13 },
        { parts: [{ t: `${ctx.t('upperB')}: ` }, { t: hi, c: theme.series[1] }], size: 13 },
        { parts: [{ t: tr('gap', { v: show ? fmt.num(b.upper - b.lower, 4) : '?' }) }], size: 13 },
      ];
      const used = textCard(g, area, theme, ctx.t('cBounds'), lines, theme.series[5]!);
      if (!show) return;
      const top = area.y + used + 10;
      const rest = area.y + area.h - top;
      const rows = [...new Set([6, 12, 24, 48, 96, p.m])].sort((a, c) => a - c);
      const rh = Math.min(30, (rest - 62) / rows.length);
      if (rh < 14) return;
      const h = 34 + rows.length * rh + 28;
      drawCard(g, { x: area.x, y: top, w: area.w, h }, theme);
      drawLine(g, { parts: [{ t: ctx.t('cLadder') }], size: 12, bold: true, color: theme.muted }, area.x + 14, top + 20, area.w - 28, theme);
      const x = area.x + 56;
      const w = area.w - 76;
      rows.forEach((m, i) => {
        const y = top + 34 + rh * (i + 0.5);
        g.font = `${m === p.m ? '600 ' : ''}12px ${theme.font}`;
        g.fillStyle = m === p.m ? theme.text : theme.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(`m = ${m}`, x - 12, y);
        intervalBar(x, y, w, m, m === p.m);
      });
      const ay = top + 34 + rows.length * rh + 12;
      g.font = `12px ${theme.font}`;
      g.fillStyle = theme.muted;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText(fmt.num(3, 0), x, ay);
      g.fillText(fmt.num(3.5, 1), x + w, ay);
      g.fillStyle = theme.text;
      g.fillText('π', x + ((Math.PI - 3) / 0.5) * w, ay);
    }

    /* ---------- Messen im Alltag ---------- */

    /**
     * Fotos der Gegenstände: Der runde Rand liegt mittig im Bild; der Wert
     * ist sein Radius im Verhältnis zur halben Bildbreite (bei der Tasse
     * kleiner, weil der Henkel oben links mit im Bild ist).
     */
    const PHOTO_RIM: Record<ObjectId, number> = { knopf: 0.99, dose: 0.99, tasse: 0.885, cd: 0.991, teller: 0.992, uhr: 0.99 };

    /** Draufsicht eines Gegenstands (Mittelpunkt und Radius in Pixeln): Foto oder gezeichnete Ersatzgrafik. */
    function drawObject(id: ObjectId, cx: number, cy: number, rp: number): void {
      const g = surface.g;
      const theme = ctx.theme;
      const ink = theme.text;
      const disc = (rad: number, fill: string | null, stroke: string | null, width = 1.5) => {
        g.beginPath();
        g.arc(cx, cy, Math.max(0.5, rad), 0, Math.PI * 2);
        if (fill) {
          g.fillStyle = fill;
          g.fill();
        }
        if (stroke) {
          g.strokeStyle = stroke;
          g.lineWidth = width;
          g.stroke();
        }
      };
      const img = ctx.images.get(id);
      if (img) {
        const s = (2 * rp) / PHOTO_RIM[id];
        g.drawImage(scaledSprite(img, s, s, surface.dpr), cx - s / 2, cy - s / 2, s, s);
        return;
      }
      g.save();
      if (id === 'knopf') {
        disc(rp, withAlpha(theme.series[0]!, 0.55), theme.series[0]!, 2);
        disc(rp * 0.72, null, withAlpha(ink, 0.35), 1.2);
        for (let k = 0; k < 4; k++) {
          const a = Math.PI / 4 + (k * Math.PI) / 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * rp * 0.3, cy + Math.sin(a) * rp * 0.3, rp * 0.11, 0, Math.PI * 2);
          g.fillStyle = theme.bg;
          g.fill();
        }
      } else if (id === 'dose') {
        disc(rp, withAlpha(theme.muted, 0.35), withAlpha(ink, 0.7), 2);
        disc(rp * 0.9, withAlpha(theme.muted, 0.2), withAlpha(ink, 0.45), 1.2);
        disc(rp * 0.82, null, withAlpha(ink, 0.25), 1);
        // Aufreißlasche
        g.beginPath();
        g.ellipse(cx, cy - rp * 0.45, rp * 0.16, rp * 0.28, 0, 0, Math.PI * 2);
        g.strokeStyle = withAlpha(ink, 0.55);
        g.lineWidth = 1.5;
        g.stroke();
        disc(rp * 0.05, withAlpha(ink, 0.55), null);
      } else if (id === 'tasse') {
        // Henkel oben links, damit er das Maßband nicht stört
        g.beginPath();
        const a = (-3 * Math.PI) / 4;
        g.ellipse(cx + Math.cos(a) * rp * 1.05, cy + Math.sin(a) * rp * 1.05, rp * 0.32, rp * 0.18, a, 0, Math.PI * 2);
        g.strokeStyle = withAlpha(theme.series[4]!, 0.8);
        g.lineWidth = Math.max(3, rp * 0.1);
        g.stroke();
        disc(rp, withAlpha(theme.series[4]!, 0.25), theme.series[4]!, 2);
        disc(rp * 0.84, withAlpha(theme.series[3]!, 0.55), withAlpha(ink, 0.3), 1);
        disc(rp * 0.3, withAlpha(theme.bg, 0.25), null);
      } else if (id === 'cd') {
        disc(rp, withAlpha(theme.muted, 0.18), withAlpha(ink, 0.55), 1.5);
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          g.arc(cx, cy, rp * (0.4 + 0.1 * k), -0.6 + k * 0.5, 0.4 + k * 0.5);
          g.strokeStyle = withAlpha(theme.series[k % theme.series.length]!, 0.35);
          g.lineWidth = Math.max(2, rp * 0.06);
          g.stroke();
        }
        disc(rp * 0.3, withAlpha(theme.muted, 0.25), withAlpha(ink, 0.35), 1);
        disc(rp * 0.12, theme.bg, withAlpha(ink, 0.55), 1.2);
      } else if (id === 'teller') {
        disc(rp, theme.bg, withAlpha(ink, 0.6), 2);
        disc(rp * 0.66, withAlpha(theme.muted, 0.1), withAlpha(ink, 0.3), 1.2);
        disc(rp * 0.93, null, withAlpha(theme.series[5]!, 0.6), Math.max(2, rp * 0.03));
      } else {
        disc(rp, theme.bg, ink, Math.max(3, rp * 0.06));
        for (let k = 0; k < 12; k++) {
          const a = (k * Math.PI) / 6;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * rp * (k % 3 === 0 ? 0.74 : 0.8), cy + Math.sin(a) * rp * (k % 3 === 0 ? 0.74 : 0.8));
          g.lineTo(cx + Math.cos(a) * rp * 0.88, cy + Math.sin(a) * rp * 0.88);
          g.strokeStyle = ink;
          g.lineWidth = k % 3 === 0 ? 3 : 1.5;
          g.stroke();
        }
        g.lineCap = 'round';
        const hand = (a: number, len: number, w: number) => {
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(cx + Math.cos(a) * rp * len, cy + Math.sin(a) * rp * len);
          g.strokeStyle = ink;
          g.lineWidth = w;
          g.stroke();
        };
        hand(-Math.PI / 2 + (10.2 / 12) * 2 * Math.PI, 0.5, Math.max(3, rp * 0.06));
        hand(-Math.PI / 2 + (10 / 60) * 2 * Math.PI, 0.72, Math.max(2, rp * 0.04));
        disc(rp * 0.05, theme.series[1]!, null);
      }
      g.restore();
    }

    function drawMeasure(u: number): void {
      const g = surface.g;
      const theme = ctx.theme;
      const o = current();
      const rr = o.d / 2;
      const tape = theme.series[3]!;
      const [cx, cy] = plot.toPx(0, rr);
      const rp = rr * plot.scale.x;
      const band = Math.max(6, Math.min(12, rp * 0.14));
      g.save();
      softShadow(g, theme.dark, 14, 6);
      g.beginPath();
      g.arc(cx, cy, rp * 0.97, 0, Math.PI * 2);
      g.fillStyle = theme.bg;
      g.fill();
      g.restore();
      drawObject(o.id, cx, cy, rp);
      // Durchmesser
      plot.segment([-rr, rr], [rr, rr], { color: theme.series[0], width: 2.5 });
      // Beschriftung rechts neben dem Gegenstand, nicht auf dem Bild
      pill(g, `d = ${fmt.num(o.d, 1)} cm`, cx + rp + band + 8, cy, theme, theme.series[0]!);
      // noch aufgewickelter Teil des Maßbands (am Rand), abgewickelter Teil gerade nach rechts
      if (u < 1) {
        const rad = rr + band / 2 / plot.scale.x;
        const start = -Math.PI / 2 - 2 * Math.PI * (1 - u);
        plot.arc(0, rr, rad, start, -Math.PI / 2, { stroke: tape, width: band });
        plot.arc(0, rr, rad, start, -Math.PI / 2, { stroke: theme.bg, width: band - 4 });
      }
      const len = o.u * u;
      if (len > 0) {
        const y = plot.py(0) + band / 2;
        const x0 = plot.px(0);
        const x1 = plot.px(len);
        g.save();
        g.fillStyle = theme.bg;
        g.fillRect(x0, y - band / 2, x1 - x0, band);
        g.strokeStyle = tape;
        g.lineWidth = 2;
        g.strokeRect(x0, y - band / 2, x1 - x0, band);
        // Zentimeter-Striche, beschriftet alle 5 bzw. 10 cm
        const pxPerCm = plot.scale.x;
        const tick = pxPerCm >= 5 ? 1 : 5;
        const labelEvery = pxPerCm * 5 >= 26 ? 5 : 10;
        g.strokeStyle = withAlpha(theme.text, 0.6);
        g.fillStyle = theme.text;
        g.font = `600 11px ${theme.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        for (let c = tick; c <= len + 1e-9; c += tick) {
          const x = plot.px(c);
          const major = c % labelEvery === 0;
          g.lineWidth = major ? 1.5 : 1;
          g.beginPath();
          g.moveTo(x, y - band / 2);
          g.lineTo(x, y - band / 2 + band * (major ? 0.8 : 0.45));
          g.stroke();
          if (major) {
            g.lineWidth = 3;
            g.strokeStyle = withAlpha(theme.bg, 0.85);
            g.lineJoin = 'round';
            g.strokeText(fmt.num(c, 0), x, y + band / 2 + 3);
            g.fillText(fmt.num(c, 0), x, y + band / 2 + 3);
            g.strokeStyle = withAlpha(theme.text, 0.6);
          }
        }
        g.restore();
      }
      if (u > 0.999) {
        plot.point(o.u, 0, { color: theme.series[1], radius: 5 });
        pill(g, tr('measured', { u: ctx.isHidden('formula') ? '?' : fmt.num(o.u, 1) }), Math.min(plot.px(o.u) + 6, plot.rect.x + plot.rect.w - 8), plot.py(0) - 20, theme, theme.series[1]!, 'right');
      }
      // Name des Gegenstands
      const rect = plot.rect;
      pill(g, ctx.t(o.id), rect.x + rect.w - 10, rect.y + 20, theme, theme.text, 'right', 15);
    }

    /** Messtabelle: gemessene Gegenstände mit Werten, die übrigen nur als blasses Bild. */
    function measureTable(): void {
      const g = surface.g;
      const theme = ctx.theme;
      const st = stageRect(surface.width, surface.height);
      const area: Rect = { x: 6, y: st.y + st.h + 6, w: 298, h: surface.height - st.y - st.h - 12 };
      drawCard(g, area, theme);
      const done = measuredSoFar().length;
      const hideU = ctx.isHidden('formula');
      const cols = [area.x + 46, area.x + 160, area.x + 216, area.x + area.w - 12];
      const head = 22;
      const rh = Math.min(30, (area.h - head - 10) / OBJECTS.length);
      g.textBaseline = 'middle';
      g.font = `600 12px ${theme.font}`;
      g.fillStyle = theme.muted;
      g.textAlign = 'left';
      g.fillText(ctx.t('cTable'), area.x + 12, area.y + 14);
      g.textAlign = 'right';
      ['d', U_NAME, `${U_NAME} : d`].forEach((t, i) => g.fillText(t, cols[i + 1]!, area.y + 14));
      OBJECTS.forEach((o, i) => {
        const y = area.y + head + 4 + rh * (i + 0.5);
        const cur = o.id === current().id;
        const known = i < done;
        if (cur) {
          roundRect(g, area.x + 5, y - rh / 2, area.w - 10, rh, 6);
          g.fillStyle = withAlpha(theme.series[1]!, 0.12);
          g.fill();
        }
        g.save();
        g.globalAlpha = known ? 1 : 0.35;
        drawObject(o.id, area.x + 26, y, Math.min(12, rh / 2 - 2));
        g.restore();
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.font = `${cur ? '600 ' : ''}12px ${theme.font}`;
        g.fillStyle = known ? theme.text : withAlpha(theme.muted, 0.7);
        g.fillText(ctx.t(o.id), cols[0]!, y);
        if (!known) return;
        g.textAlign = 'right';
        g.fillStyle = theme.text;
        g.fillText(fmt.num(o.d, 1), cols[1]!, y);
        g.fillText(hideU ? '?' : fmt.num(o.u, 1), cols[2]!, y);
        g.fillText(hideU ? '?' : fmt.num(o.u / o.d, 2), cols[3]!, y);
      });
    }

    function drawChart(): void {
      const theme = ctx.theme;
      const pts = measuredSoFar();
      const o = current();
      chart.grid();
      chart.axes();
      if (pts.length === 1) {
        // Vorschau nur aus der ersten Messung, blass und gestrichelt
        const k = pts[0]!.u / pts[0]!.d;
        chart.segment([0, 0], [32, 32 * k], { color: withAlpha(theme.series[2]!, 0.45), width: 2, dash: [7, 6] });
        const label = ctx.t(wide() ? 'preview' : 'previewShort');
        chart.textPx(chart.rect.x + chart.rect.w - 10, chart.rect.y + 10, label, { color: theme.series[2], size: 12, align: 'right', baseline: 'top' });
      }
      if (pts.length > 1) {
        const k = slopeThroughOrigin(pts);
        chart.segment([0, 0], [33, 33 * k], { color: theme.series[2], width: 2.5 });
        chart.text(20, 20 * k, tr('fitLabel', { k: ctx.isHidden('formula') ? '?' : fmt.num(k, 2) }), { color: theme.series[2], size: 14, weight: 'bold', align: 'left', offset: [12, 14], halo: true });
      }
      for (const pt of pts) {
        const cur = pt.id === o.id;
        chart.point(pt.d, pt.u, { color: cur ? theme.series[1] : theme.series[0], radius: cur ? 7 : 5 });
      }
      const right = o.d > 20;
      chart.text(o.d, o.u, ctx.t(o.id), { color: theme.series[1], size: 13, weight: 'bold', align: right ? 'right' : 'left', offset: right ? [-12, 2] : [10, 10], halo: true });
    }

    /* ---------- Üben ---------- */

    const qName = (q: CircleQuantity) => (q === 'U' ? U_NAME : q);
    const unitOf = (q: CircleQuantity) => (q === 'A' ? 'cm²' : 'cm');

    function taskText(): string {
      const given = tr(`g${task.given}`, { v: fmt.num(task.value, 1) });
      return `${tr('qText', { q: p.q, given, find: ctx.t(`f${task.find}`) })} ${ctx.t('qRound')}`;
    }

    function feedback(): { text: string; color: string } | null {
      if (!taskState) return null;
      if (taskState.got === null) return { text: ctx.t('wait'), color: ctx.theme.muted };
      if (taskState.ok) return { text: tr('okMsg', { x: qName(task.find), v: `${fmt.num(task.answer, 2)} ${unitOf(task.find)}` }), color: ctx.theme.series[2]! };
      return { text: tr('noMsg', { hint: ctx.t(`h_${task.given}${task.find}`) }), color: ctx.theme.series[1]! };
    }

    function wrapText(textValue: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.font = font;
      const lines: string[] = [];
      let line = '';
      for (const w of textValue.split(' ')) {
        const next = line ? `${line} ${w}` : w;
        if (g.measureText(next).width > maxW && line) {
          lines.push(line);
          line = w;
        } else line = next;
      }
      if (line) lines.push(line);
      return lines;
    }

    /** Frage (und Rückmeldung) als Karte; `area.h` ist die verfügbare Höhe. */
    function drawTaskCard(area: Rect, big: boolean): number {
      const g = surface.g;
      const theme = ctx.theme;
      const fb = feedback();
      const font = (size: number) => `normal ${size}px ${theme.font}`;
      const layout = (size: number) => ({
        task: wrapText(taskText(), area.w - 28, font(size)),
        fb: fb ? wrapText(fb.text, area.w - 28, `600 ${size}px ${theme.font}`) : [],
      });
      const head = big ? 24 : 0;
      let size = big ? 17 : 15;
      let l = layout(size);
      const need = () => head + (l.task.length + l.fb.length) * size * 1.35 + 22;
      while (need() > area.h && size > 12) l = layout(--size);
      const h = big ? Math.min(area.h, need()) : area.h;
      drawCard(g, { ...area, h }, theme, theme.series[0]!);
      g.textAlign = 'left';
      g.textBaseline = 'top';
      let y = area.y + 11;
      if (big) {
        g.font = `600 12px ${theme.font}`;
        g.fillStyle = theme.muted;
        g.fillText(ctx.t('cTask'), area.x + 14, y);
        y += head;
      }
      const write = (rows: string[], f: string, color: string) => {
        g.font = f;
        g.fillStyle = color;
        for (const row of rows) {
          if (y + size > area.y + h - 4) return;
          g.fillText(row, area.x + 14, y);
          y += size * 1.35;
        }
      };
      write(l.task, font(size), theme.text);
      if (fb) write(l.fb, `600 ${size}px ${theme.font}`, fb.color);
      return h;
    }

    /** Rechenweg mit den Zahlen der Aufgabe (erst nach richtiger Lösung). */
    function solutionLines(): Line[] {
      const v = fmt.num(task.value, 1);
      const x = `${fmt.num(task.answer, 2)} ${unitOf(task.find)}`;
      const k = `${task.given}${task.find}`;
      const C = U_NAME;
      const steps: Record<string, string[]> = {
        dU: [`${C} = π · d`, `= π · ${v} cm`],
        rU: [`${C} = 2 · π · r`, `= 2 · π · ${v} cm`],
        rA: ['A = π · r²', `= π · (${v} cm)²`],
        dA: [`r = d : 2 = ${fmt.num(task.value / 2, 2)} cm`, `A = π · r² = π · (${fmt.num(task.value / 2, 2)} cm)²`],
        Ud: [`d = ${C} : π`, `= ${v} cm : π`],
        Ar: ['r = √(A : π)', `= √(${v} cm² : π)`],
      };
      return [...(steps[k] ?? []).map((t) => ({ parts: [{ t }], size: 16 })), { parts: [{ t: `≈ ${x}` }], size: 20, bold: true, color: ctx.theme.series[2] }];
    }

    /** Gegenstand zum Kreis: beim Vorwärtsrechnen nach der Größe, sonst immer die Pizza (verrät nichts). */
    function taskObject(): ObjectId | 'pizza' {
      if (task.given !== 'd' && task.given !== 'r') return 'pizza';
      const d = task.given === 'd' ? task.value : 2 * task.value;
      return d <= 3 ? 'knopf' : d <= 7 ? 'dose' : d <= 10 ? 'tasse' : d <= 15 ? 'cd' : d <= 27 ? 'teller' : 'uhr';
    }

    function drawQuiz(): void {
      const g = surface.g;
      const theme = ctx.theme;
      const solved = taskState?.ok === true;
      const known = (q: CircleQuantity) => q === task.given || solved;
      const value = (q: CircleQuantity) => (q === task.given ? fmt.num(task.value, 1) : fmt.num(task.answer, 2));
      const label = (q: CircleQuantity) => (known(q) ? `${qName(q)} ${q === task.given ? '=' : '≈'} ${value(q)} ${unitOf(q)}` : `${qName(q)} = ?`);
      const s = solved && pop.running ? 1 + 0.2 * Math.sin(Math.PI * Math.min(1, pop.value)) : 1;
      const show = (q: CircleQuantity) => q === task.given || q === task.find;
      const [cx, cy] = plot.toPx(0, 0);
      const rp = plot.scale.x;
      const id = taskObject();
      if (id === 'pizza') {
        const img = ctx.images.get('pizza');
        if (img) g.drawImage(img, cx - rp, cy - rp, rp * 2, rp * 2);
        else plot.circle(0, 0, 1, { fill: theme.series[3], alpha: 0.2 });
      } else drawObject(id, cx, cy, rp);
      if (theme.dark) {
        g.beginPath();
        g.arc(cx, cy, rp, 0, Math.PI * 2);
        g.fillStyle = withAlpha(theme.bg, 0.35);
        g.fill();
      }
      // Fläche und Umfang
      if (show('A')) plot.circle(0, 0, 1, { fill: theme.series[0], alpha: known('A') ? 0.34 : 0.2 });
      plot.circle(0, 0, 1, { stroke: theme.bg, width: show('U') ? 9 : 4 });
      plot.circle(0, 0, 1, {
        stroke: show('U') ? theme.series[1] : theme.text,
        width: show('U') ? 5 : 1.5,
        dash: show('U') && !known('U') ? [10, 7] : undefined,
      });
      const line = (to: [number, number], q: CircleQuantity, from: [number, number]) => {
        plot.segment(from, to, { color: theme.bg, width: 7 });
        plot.segment(from, to, { color: theme.series[2], width: 3.5, dash: known(q) ? undefined : [8, 6] });
      };
      const tag = (q: CircleQuantity, x: number, y: number, c: string, align: 'left' | 'right' | 'center') => {
        const size = Math.round(15 * s);
        g.font = `600 ${size}px ${theme.font}`;
        const w = g.measureText(label(q)).width + 14;
        // Schild immer ganz in der Bühne
        const off = align === 'left' ? 0 : align === 'right' ? w : w / 2;
        const left = Math.max(plot.rect.x + 4, Math.min(x - off, plot.rect.x + plot.rect.w - w - 4));
        pill(g, label(q), left, y, theme, c, 'left', size);
      };
      plot.point(0, 0, { color: theme.text, radius: 3 });
      const small = rp < 60; // kleiner Kreis (Handy): Schilder daneben statt darauf
      if (show('d')) {
        line([1, 0], 'd', [-1, 0]);
        if (small) tag('d', cx + rp + 10, cy - 14, theme.series[2]!, 'left');
        else tag('d', cx, cy - 18, theme.series[2]!, 'center');
      }
      if (show('r')) {
        line([Math.cos(-0.7), Math.sin(-0.7)], 'r', [0, 0]);
        const [mx, my] = plot.toPx(Math.cos(-0.7) / 2, Math.sin(-0.7) / 2);
        if (small) tag('r', cx + rp + 10, cy - 14, theme.series[2]!, 'left');
        else tag('r', mx + 8, my + 6, theme.series[2]!, 'left');
      }
      if (show('U')) {
        const [x, y] = plot.toPx(Math.cos(2.3), Math.sin(2.3));
        if (small) tag('U', cx - rp - 10, cy, theme.series[1]!, 'right');
        else tag('U', Math.max(plot.rect.x + 4, x - 70), y - 14, theme.series[1]!, 'left');
      }
      if (show('A')) {
        if (small) tag('A', cx + rp + 10, cy + 16, theme.series[0]!, 'left');
        else tag('A', cx, cy + rp * 0.45, theme.series[0]!, 'center');
      }
    }

    /** Karten beim Üben: Frage (schmal oben), Lösungsweg nach richtiger Antwort. */
    function quizCards(): void {
      const g = surface.g;
      if (!wide()) {
        drawTaskCard({ x: 8, y: 6, w: surface.width - 16, h: stripH(surface.width) - 6 }, false);
        if (!taskState?.ok) return;
        // zwei kurze Zeilen: Ansatz, dann Einsetzen und Ergebnis
        const lines = solutionLines().map((l) => l.parts[0]!.t);
        const result = lines.pop()!;
        const first = task.given === 'd' && task.find === 'A' ? lines.shift()! : null;
        const rows: Line[] = first ? [{ parts: [{ t: first }], size: 13 }] : [{ parts: [{ t: lines.shift()! }], size: 13 }];
        rows.push({ parts: [{ t: `${lines.join(' ')} ` }, { t: result, c: ctx.theme.series[2] }], size: 13, bold: true });
        const area = cardRect();
        drawCard(g, area, ctx.theme, ctx.theme.series[2]);
        rows.forEach((l, i) => drawLine(g, l, area.x + 12, area.y + 13 + i * 19, area.w - 24, ctx.theme));
        return;
      }
      const area = cardRect();
      const used = drawTaskCard(area, true) + 10;
      if (taskState?.ok) textCard(g, { x: area.x, y: area.y + used, w: area.w, h: area.h - used }, ctx.theme, ctx.t('cWay'), solutionLines(), ctx.theme.series[2]);
    }

    function newTask(): void {
      task = circleTask(p.q, seededRandom(p.q * 7919 + 17));
      taskState = null;
    }

    let lastWide = wide();

    return {
      update(changed, source) {
        if (changed.has('q') || source === 'init' || source === 'replace') newTask();
        if (changed.has('ans') && taskState && !taskState.ok) taskState = null;
        if (changed.has('mode') || changed.has('d') || changed.has('n') || changed.has('obj')) {
          from = 0;
          to = 0;
          tween.finish();
        }
        if (changed.has('m') && !morph.running) prevM = p.m;
        fit();
        syncActions();
        updateReadouts();
      },

      action(id) {
        if (id === 'check') {
          taskState = checkCircleAnswer(task, p.ans);
          pop.play();
          updateReadouts();
          const fb = feedback();
          if (fb) ctx.announce(fb.text);
          ctx.requestRender();
          return;
        }
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
          return;
        }
        if (id === 'next') {
          ctx.set({ obj: OBJECTS[(objIndex() + 1) % OBJECTS.length]!.id });
          return;
        }
        if (id === 'double') {
          if (p.m * 2 > 96) return;
          prevM = p.m;
          morph.play();
          ctx.set({ m: p.m * 2 });
          return;
        }
        from = progress();
        to = to > 0.5 ? 0 : 1;
        tween.play(id === 'roll' ? 3600 : id === 'wrap' ? 2400 : 3000);
        syncActions();
      },

      render() {
        if (wide() !== lastWide) {
          lastWide = wide();
          fit();
        }
        plot.resize();
        chart.resize();
        fit();
        const u = progress();
        const g = surface.begin();
        const stage = stageRect(surface.width, surface.height);
        // plot.begin() füllt seinen Bereich mit der Hintergrundfarbe: Karte bzw. Tisch davor (Rand
        // und Schatten) und noch einmal darin zeichnen
        const backdrop = () => (p.mode === 'messen' ? woodTable(g, stage, ctx.theme, ctx.images.get('holz') ?? null) : drawCard(g, stage, ctx.theme));
        backdrop();
        plot.begin();
        backdrop();
        if (p.mode === 'umfang') drawWheel(u);
        else if (p.mode === 'flaeche') drawSectors(u);
        else if (p.mode === 'messen') drawMeasure(u);
        else if (p.mode === 'ueben') drawQuiz();
        else drawPolygons();
        plot.end();
        if (p.mode === 'messen') {
          chart.begin();
          drawChart();
          chart.end();
          if (wide()) measureTable();
        }
        if (p.mode === 'umfang') wheelFacts(u);
        else if (p.mode === 'flaeche') areaFacts(u);
        else if (p.mode === 'archimedes') boundsCards();
        else if (p.mode === 'ueben') quizCards();
        if (tween.running || morph.running || pop.running) ctx.requestRender();
      },

      destroy: () => surface.destroy(),
    };
  },
});
