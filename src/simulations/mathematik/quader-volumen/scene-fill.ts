/**
 * Die beiden 3D-Ansichten: Ein Glaskasten füllt sich mit Einheitswürfeln, und
 * die Oberfläche klappt als Netz daneben auf.
 */
import { drawImageFit, ease, mesh3d, mixColor, prefersReducedMotion, roundRect, Surface, text, vec3, View3D, type Rect, type SimContext, type Vec3 } from '../../../sim-core';
import { drawCards, splitLayout, type Card, type Row } from '../../../sim-core/math';
import { convertVolume, cubeCell, fillPlan, planDuration, stageCount, stageOf, surfaceArea, volume, type DropItem, type Stage, type UnitId } from './model';

const MAX = 10;
/** Richtungen der sechs Würfelflächen: Normale und Nachbarzelle (Spalte, Reihe, Schicht). */
const FACES: { n: Vec3; d: [number, number, number] }[] = [
  { n: [1, 0, 0], d: [0, -1, 0] }, // vorn (+x₁): Reihe davor
  { n: [-1, 0, 0], d: [0, 1, 0] },
  { n: [0, 1, 0], d: [1, 0, 0] }, // rechts (+x₂)
  { n: [0, -1, 0], d: [-1, 0, 0] },
  { n: [0, 0, 1], d: [0, 0, 1] }, // oben
  { n: [0, 0, -1], d: [0, 0, -1] },
];

/** Ecken einer Würfelfläche (Einheitswürfel mit Ecke p) in Richtung der Normalen n. */
function cubeFace(p: Vec3, n: Vec3): Vec3[] {
  const [x, y, z] = p;
  if (n[0] !== 0) {
    const X = n[0] > 0 ? x + 1 : x;
    return [
      [X, y, z],
      [X, y + 1, z],
      [X, y + 1, z + 1],
      [X, y, z + 1],
    ];
  }
  if (n[1] !== 0) {
    const Y = n[1] > 0 ? y + 1 : y;
    return [
      [x, Y, z],
      [x + 1, Y, z],
      [x + 1, Y, z + 1],
      [x, Y, z + 1],
    ];
  }
  const Z = n[2] > 0 ? z + 1 : z;
  return [
    [x, y, Z],
    [x + 1, y, Z],
    [x + 1, y + 1, Z],
    [x, y + 1, Z],
  ];
}

export interface FillValues {
  mode: string;
  a: number;
  b: number;
  c: number;
  unit: string;
  fill: string;
  count: boolean;
  dims: boolean;
}

export function createFillScene(ctx: SimContext<FillValues>, surface: Surface, tr: (key: string, vars?: Record<string, string | number>) => string, big: (v: number, d?: number) => string) {
  const p = ctx.params;
  const is3d = () => p.mode === 'fill' || p.mode === 'surface';
  const A = () => p.a;
  const B = () => p.b;
  const C = () => p.c;
  const unit = () => p.unit as UnitId;
  /** Lösung verdeckt: Zählhilfe aus oder Aufgabenmodus. */
  const veiled = () => !p.count || ctx.hidden;
  /** Karten rechts bzw. unten: beim Füllen (mit Zählhilfe). */
  const hasCards = () => p.mode === 'fill' && p.count;
  const layoutFor = (w: number, h: number) => splitLayout(w, h, 0.62);
  const stageRect = (w: number, h: number): Rect => (!is3d() ? { x: -10, y: -10, w: 1, h: 1 } : hasCards() ? layoutFor(w, h).plot : { x: 0, y: 0, w, h });
  const view: View3D = new View3D(surface, { azimuth: 32, elevation: 28, elevationLimits: [-10, 85], region: stageRect });

  /** Fertig eingefüllte Würfel (ohne laufende Animation). */
  let count = stageCount(p.fill as Stage, A(), B(), C());
  let anim: { items: DropItem[]; start: number; from: number; to: number; duration: number } | null = null;
  let lastHandle = -Infinity;
  // weich nachgeführter Bildausschnitt
  let frame: { target: Vec3; radius: number } | null = null;
  let lastTime = performance.now();

  const total = () => volume(A(), B(), C());

    /* ---------- Griffe: Kanten direkt ziehen ---------- */
    const editable = () => !ctx.locked && is3d();
    const grab = () => (lastHandle = performance.now());
    view.addHandle({
      get: () => [B(), A(), 0],
      set: (q) => {
        grab();
        ctx.set({ a: Math.max(1, Math.min(MAX, Math.round(q[1]))) });
      },
      axis: [0, 1, 0],
      enabled: editable,
      color: () => ctx.theme.series[3]!,
    });
    view.addHandle({
      get: () => [B(), 0, 0],
      set: (q) => {
        grab();
        ctx.set({ b: Math.max(1, Math.min(MAX, Math.round(q[0]))) });
      },
      axis: [1, 0, 0],
      enabled: editable,
      color: () => ctx.theme.series[3]!,
    });
    view.addHandle({
      get: () => [B(), A(), C()],
      set: (q) => {
        grab();
        ctx.set({ c: Math.max(1, Math.min(MAX, Math.round(q[2]))) });
      },
      axis: [0, 0, 1],
      enabled: editable,
      color: () => ctx.theme.series[3]!,
    });

    /* ---------- Animation ---------- */

    function animateTo(to: number, from = currentCount()): void {
      const reduced = prefersReducedMotion();
      if (reduced || to === from) {
        anim = null;
        count = to;
        syncStage();
        return;
      }
      if (to > from) {
        const items = fillPlan(A(), B(), C(), from, to);
        anim = { items, start: performance.now(), from, to, duration: planDuration(items) };
      } else {
        // Würfel heben sich ab und verschwinden
        anim = { items: [{ from: to, to: from, kind: 'layer', start: 0, duration: 0.45 }], start: performance.now(), from, to, duration: 0.45 };
      }
      count = Math.min(from, to);
      ctx.requestRender();
    }

    /** Wie viele Würfel sitzen gerade fest an ihrem Platz? */
    function currentCount(): number {
      if (!anim) return count;
      if (anim.to < anim.from) return anim.to;
      const t = (performance.now() - anim.start) / 1000;
      let n = anim.from;
      for (const item of anim.items) if (t >= item.start + item.duration) n = Math.max(n, item.to);
      return n;
    }

    /**
     * Füllstand-Regler an die eingefüllten Würfel anpassen. Während einer
     * Animation nur nach oben (sonst spränge die Auswahl zurück).
     */
    function syncStage(): void {
      const stage = stageOf(currentCount(), A(), B(), C());
      const upward = stage && stageCount(stage, A(), B(), C()) > stageCount(p.fill as Stage, A(), B(), C());
      if (stage && stage !== p.fill && (!anim || upward)) ctx.set({ fill: stage });
      if (p.mode === 'fill') ctx.setAction('fill', { label: ctx.t(currentCount() >= total() && !anim ? 'refill' : 'fill') });
    }

  /* ---------- Ergebnisse ---------- */

  function updateReadouts(): void {
    const v = (x: string) => `<var>${x}</var>`;
    const u = unit();
    if (p.mode === 'surface') {
      const a = A(), b = B(), c = C();
      ctx.readout('surface', tr('surfText', { ab: a * b, ac: a * c, bc: b * c, o: big(surfaceArea(a, b, c)), u }));
    }
    const n = currentCount();
    const stage = stageOf(n, A(), B(), C());
    if (p.mode === 'fill') ctx.readout('count', `${tr(n === 1 ? 'countText1' : 'countText', { n })}${stage ? ` (${ctx.t(`stage_${stage}`)})` : ''}`);
    const V = total();
    ctx.readout('volume', {
      html: `${v('V')} = ${v('a')} · ${v('b')} · ${v('c')} = ${A()}&nbsp;${u} · ${B()}&nbsp;${u} · ${C()}&nbsp;${u} = <strong>${big(V)}&nbsp;${u}³</strong>`,
    });
    const c = convertVolume(V, u);
    // Einzahl nur bei genau 1 (EN „1 litre“, aber „0.5 litres“)
    const l = ctx.t(c.l === 1 ? 'litre1' : 'litre');
    const parts =
      u === 'cm'
        ? [`${big(V)} cm³`, `${big(c.dm3)} dm³`, `${big(c.l)} ${l}`, `${big(c.ml)} ml`]
        : u === 'dm'
          ? [`${big(V)} dm³`, `${big(c.l)} ${l}`, `${big(c.cm3)} cm³`, `${big(c.m3)} m³`]
          : [`${big(V)} m³`, `${big(c.dm3)} dm³`, `${big(c.l)} ${l}`];
    ctx.readout('units', parts.join(' = '));
  }

  /* ---------- Zeichnen ---------- */

    /**
     * Holzmaserung: Der Einheitswürfel ist naturbelassen, die gezählten Würfel
     * bleiben bunt (Foto mit der Würfelfarbe multipliziert). Ohne Foto einfarbig.
     */
    function woodTexture(painted = true) {
      const image = ctx.images.get('wood');
      if (!image) return undefined;
      return painted ? { image, size: 4, alpha: 0.3, blend: 'multiply' as const } : { image, size: 4 };
    }

    function cubeColor(k: number): string {
      const s = ctx.theme.series;
      const ab = A() * B();
      let color: string;
      if (k < A()) color = s[3]!;
      else if (k < ab) color = s[0]!;
      else color = Math.floor(k / ab) % 2 === 1 ? s[5]! : s[0]!;
      return ctx.theme.dark ? color : mixColor(color, '#ffffff', 0.18);
    }

    function render(): void {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const a = A(), b = B(), c = C();
      const theme = ctx.theme;
      const u = unit();
      const region = stageRect(surface.width, surface.height);
      const narrow = surface.width < 560;

      // laufende Animation: Stand bestimmen, Füllstand mitführen
      let t = 0;
      if (anim) {
        t = (now - anim.start) / 1000;
        if (t >= anim.duration) {
          count = anim.to;
          anim = null;
          syncStage();
          updateReadouts();
        } else {
          syncStage();
          updateReadouts();
        }
      }

      // Bildausschnitt (beim Ziehen an den Kanten eingefroren, sonst weich nachgeführt)
      const goal = { target: [b / 2, (a - 2.6) / 2, c / 2.1] as Vec3, radius: 0.5 * Math.hypot(a + 2.6, b, c) * (narrow ? 1.12 : 1.0) + 0.6 };
      if (!frame) frame = goal;
      let moving = false;
      if (now - lastHandle <= 350) moving = true;
      // reduzierte Bewegung: Bildausschnitt springt sofort
      else if (prefersReducedMotion()) frame = goal;
      else {
        const k = 1 - Math.exp(-dt / 0.18);
        const next = { target: vec3.lerp(frame.target, goal.target, k), radius: frame.radius + (goal.radius - frame.radius) * k };
        moving = vec3.distance(next.target, goal.target) > 0.01 || Math.abs(next.radius - goal.radius) > 0.01;
        frame = moving ? next : goal;
      }
      const surfaceMode = p.mode === 'surface';
      const anchor: [number, number] = surfaceMode ? (narrow ? [0.5, 0.36] : [0.29, 0.56]) : [narrow ? 0.5 : 0.51, 0.55];
      if (view.camera.rect.w !== region.w || view.camera.rect.h !== region.h) view.resize();
      view.setScene({ target: frame.target, radius: frame.radius * (surfaceMode && narrow ? 1.25 : surfaceMode ? 1.1 : hasCards() && !narrow ? 1.06 : 1), anchor });

      surface.begin();
      view.begin();
      const cam = view.camera.position;
      const facing = (n: Vec3, pt: Vec3) => vec3.dot(n, vec3.sub(cam, pt)) > 0;

      // Boden
      view.grid({ min: [-2, -4], max: [b + 2, a + 2], step: 1, color: theme.gridMinor, fade: true });
      view.shadow(
        [
          [0, 0, 0],
          [b, 0, 0],
          [b, a, 0],
          [0, a, 0],
        ],
        { alpha: 0.16, blur: 20, spread: 1.04 },
      );

      // Glaswände: hintere Wände mit Einheitenraster hinter allem, vordere Wände darüber
      const box = mesh3d.box([0, 0, 0], [b, a, c]);
      const glass = theme.dark ? mixColor(theme.series[0]!, theme.bg, 0.55) : mixColor(theme.series[0]!, '#ffffff', 0.6);
      const glassEdge = mixColor(theme.series[0]!, theme.dark ? '#ffffff' : '#0b1220', theme.dark ? 0.25 : 0.35);
      const frontWalls: Vec3[][] = [];
      for (const face of box.faces) {
        const pts = face.map((i) => box.vertices[i]!);
        const n = vec3.normal(pts);
        const center = vec3.centroid(pts);
        if (facing(n, center)) {
          frontWalls.push(pts);
          continue;
        }
        view.face(pts, { color: glass, alpha: theme.dark ? 0.35 : 0.45, flat: true, layer: 'back' });
        drawWallGrid(pts, n);
      }

      // Würfel (nur beim Füllen)
      if (p.mode === 'fill') drawCubes(t);

      if (surfaceMode) drawColoredFaces(frontWalls);
      else for (const pts of frontWalls) view.face(pts, { color: glass, alpha: 0.1, flat: true, layer: 'front' });
      drawBoxEdges(glassEdge);
      if (p.dims) drawDimensions(u);
      if (p.mode === 'fill') drawUnitCube(u);
      view.end();
      if (surfaceMode) drawNet(u, narrow);
      else if (hasCards()) drawSideCards(u);
      if (anim || moving) ctx.requestRender();
    }

    /** Einheitenraster auf einer (hinteren) Glaswand bzw. dem Boden. */
    function drawWallGrid(pts: Vec3[], n: Vec3): void {
      const a = A(), b = B(), c = C();
      const color = mixColor(ctx.theme.series[0]!, ctx.theme.bg, 0.45);
      const lines: [Vec3, Vec3][] = [];
      const x = pts[0]![0];
      const y = pts[0]![1];
      const z = pts[0]![2];
      if (n[2] !== 0) {
        for (let i = 1; i < b; i++) lines.push([[i, 0, z], [i, a, z]]);
        for (let j = 1; j < a; j++) lines.push([[0, j, z], [b, j, z]]);
      } else if (n[0] !== 0) {
        for (let j = 1; j < a; j++) lines.push([[x, j, 0], [x, j, c]]);
        for (let k = 1; k < c; k++) lines.push([[x, 0, k], [x, a, k]]);
      } else {
        for (let i = 1; i < b; i++) lines.push([[i, y, 0], [i, y, c]]);
        for (let k = 1; k < c; k++) lines.push([[0, y, k], [b, y, k]]);
      }
      for (const [p0, p1] of lines) view.segment(p0, p1, { color, width: 1, alpha: 0.7, layer: 'back' });
    }

    function drawBoxEdges(color: string): void {
      // alle zwölf Kanten des Glaskastens: hintere dünn (hinter den Würfeln), vordere kräftig
      const a = A(), b = B(), c = C();
      const cam = view.camera.position;
      const box = mesh3d.box([0, 0, 0], [b, a, c]);
      const center: Vec3 = [b / 2, a / 2, c / 2];
      const front = box.faces.map((face) => {
        const pts = face.map((i) => box.vertices[i]!);
        const fc = vec3.centroid(pts);
        return vec3.dot(vec3.sub(fc, center), vec3.sub(cam, fc)) > 0;
      });
      const edges = new Map<string, number[]>();
      box.faces.forEach((face, f) => {
        for (let i = 0; i < 4; i++) {
          const x = face[i]!;
          const y = face[(i + 1) % 4]!;
          const key = x < y ? `${x}-${y}` : `${y}-${x}`;
          edges.set(key, [...(edges.get(key) ?? []), f]);
        }
      });
      for (const [key, fs] of edges) {
        const [i, j] = key.split('-').map(Number) as [number, number];
        const visible = fs.some((f) => front[f]);
        view.segment(box.vertices[i]!, box.vertices[j]!, visible ? { color, width: 2, layer: 'front' } : { color, width: 1.2, alpha: 0.6, layer: 'back' });
      }
    }

    function drawCubes(t: number): void {
      const a = A(), b = B(), c = C();
      const n = a * b * c;
      const cam = view.camera.position;
      // Gruppe je Würfel: 0 = fest, i + 1 = fällt mit Abschnitt i, −1 = nicht da
      const group = new Int16Array(n).fill(-1);
      const offset = new Float32Array(n);
      const alpha = new Float32Array(n).fill(1);
      const settled = anim ? Math.min(anim.from, anim.to) : count;
      for (let k = 0; k < Math.min(settled, n); k++) group[k] = 0;
      if (anim) {
        anim.items.forEach((item, i) => {
          const q = Math.max(0, Math.min(1, (t - item.start) / item.duration));
          if (anim!.to > anim!.from && q <= 0) return;
          for (let k = item.from; k < Math.min(item.to, n); k++) {
            if (anim!.to > anim!.from) {
              group[k] = q >= 1 ? 0 : i + 1;
              offset[k] = (1 - ease.outCubic(q)) * (item.kind === 'cube' ? 2.2 : 1.8);
              alpha[k] = Math.min(1, q * 3.5);
            } else {
              group[k] = 1;
              offset[k] = ease.inCubic(q) * 1.6;
              alpha[k] = 1 - q;
            }
          }
        });
      }
      const wood = woodTexture();
      const index = (col: number, row: number, layer: number) => (col < 0 || row < 0 || layer < 0 || col >= a || row >= b || layer >= c ? -1 : layer * a * b + row * a + col);
      for (let k = 0; k < n; k++) {
        const g = group[k]!;
        if (g < 0 || alpha[k]! <= 0.01) continue;
        const { col, row, layer } = cubeCell(k, a, b);
        const corner: Vec3 = [b - 1 - row, col, layer + offset[k]!];
        const color = cubeColor(k);
        const stroke = mixColor(color, ctx.theme.dark ? '#000000' : '#0b1220', ctx.theme.dark ? 0.5 : 0.42);
        for (const { n: normal, d } of FACES) {
          const nb = index(col + d[0], row + d[1], layer + d[2]);
          if (nb >= 0 && group[nb] === g && offset[nb] === offset[k]) continue;
          const pts = cubeFace(corner, normal);
          const center = vec3.centroid(pts);
          if (vec3.dot(normal, vec3.sub(cam, center)) <= 0) continue;
          view.face(pts, { color, alpha: alpha[k]!, stroke, width: 1, gloss: 0.12, texture: wood });
        }
      }
    }

    /** Kantenlängen mit Teilstrichen an den drei sichtbaren Kanten. */
    function drawDimensions(u: string): void {
      const a = A(), b = B(), c = C();
      const th = ctx.theme;
      const center = view.toPx([b / 2, a / 2, c / 2]);
      const edge = (from: Vec3, to: Vec3, steps: number, text: string) => {
        const [ax, ay] = view.toPx(from);
        const [bx, by] = view.toPx(to);
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        let dx = mx - center[0];
        let dy = my - center[1];
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        // Teilstriche nach außen
        for (let i = 0; i <= steps; i++) {
          const q = vec3.lerp(from, to, i / steps);
          view.custom(
            q,
            (g) => {
              const [x, y] = view.toPx(q);
              g.strokeStyle = th.muted;
              g.lineWidth = 1.4;
              g.beginPath();
              g.moveTo(x + dx * 3, y + dy * 3);
              g.lineTo(x + dx * 9, y + dy * 9);
              g.stroke();
            },
            'front',
          );
        }
        const along = Math.abs((bx - ax) * dy - (by - ay) * dx) / (Math.hypot(bx - ax, by - ay) || 1);
        const dist = 22 + (1 - along) * 26;
        view.label(vec3.lerp(from, to, 0.5), text, { color: th.text, size: 13, weight: '700', align: 'center', baseline: 'middle', offset: [dx * dist, dy * dist] });
      };
      edge([b, 0, 0], [b, a, 0], a, `a = ${a} ${u}`);
      edge([b, a, 0], [0, a, 0], b, `b = ${b} ${u}`);
      // Höhe an der hinteren rechten Kante (rechter Umriss), damit die Zahl neben dem Quader steht
      edge([0, a, 0], [0, a, c], c, `c = ${c} ${u}`);
    }

    /** Einheitswürfel zum Vergleich links neben dem Quader. */
    function drawUnitCube(u: string): void {
      const th = ctx.theme;
      const x1 = B() - 1;
      const x2 = -2.3;
      const cube = mesh3d.box([x1, x2, 0], [x1 + 1, x2 + 1, 1]);
      const color = th.dark ? th.series[3]! : mixColor(th.series[3]!, '#ffffff', 0.18);
      view.mesh(cube, { color, texture: woodTexture(false), edgeColor: mixColor(color, th.dark ? '#000000' : '#0b1220', 0.45), edgeWidth: 1.4 });
      view.label([x1, x2 + 0.5, 1], `1 ${u}³`, { color: th.text, size: 13, weight: '700', align: 'center', baseline: 'bottom', offset: [0, -9] });
      view.label([x1 + 1, x2 + 0.5, 0], `1 ${u}`, { color: th.muted, size: 11, weight: '600', align: 'center', baseline: 'top', offset: [0, 8] });
    }

    /** Farbe der Flächenpaare: oben/unten, vorn/hinten, links/rechts. */
    function pairColor(n: Vec3): string {
      const th = ctx.theme;
      if (Math.abs(n[2]) > 0.5) return th.series[0]!;
      if (Math.abs(n[0]) > 0.5) return th.series[3]!;
      return th.series[5]!;
    }

    function drawColoredFaces(front: Vec3[][]): void {
      const th = ctx.theme;
      const a = A(), b = B(), c = C();
      for (const pts of front) {
        const n = vec3.normal(pts);
        view.face(pts, { color: pairColor(n), alpha: th.dark ? 0.7 : 0.6, flat: true, layer: 'front' });
        const area = Math.abs(n[2]) > 0.5 ? a * b : Math.abs(n[0]) > 0.5 ? a * c : b * c;
        // schmale Flächen bleiben ohne Zahl (sie steht im Netz)
      const xs = pts.map((q) => view.toPx(q)[0]);
      if (Math.max(...xs) - Math.min(...xs) < 70) continue;
      view.label(vec3.centroid(pts), veiled() ? '?' : `${area} ${unit()}²`, { color: th.text, size: 13, weight: '800', align: 'center', baseline: 'middle' });
      }
    }

    /** Aufgeklapptes Netz: Kreuzform mit allen sechs Flächen. */
    function drawNet(u: string, narrow: boolean): void {
      const th = ctx.theme;
      const g = surface.g;
      const a = A(), b = B(), c = C();
      const W = surface.width;
      const H = surface.height;
      // rechts bzw. unten, frei von den Zoom-Knöpfen (oben rechts) und dem Hinweis „Zum Drehen ziehen“ (unten links)
      const box = narrow ? { x: 10, y: H * 0.6, w: W - 20, h: H * 0.4 - 40 } : { x: W * 0.56, y: 14, w: W * 0.44 - 72, h: H - 28 };
      g.save();
      g.fillStyle = th.dark ? 'rgba(15,20,30,0.84)' : 'rgba(255,255,255,0.9)';
      roundRect(g, box.x, box.y, box.w, box.h, 12);
      g.fill();
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = th.text;
      g.font = `700 13px ${th.font}`;
      g.fillText(ctx.t('net'), box.x + box.w / 2, box.y + 20);
      // Netz: Reihe [b×c][a×c][b×c][a×c], darüber und darunter a×b über der zweiten Fläche
      const netW = 2 * a + 2 * b;
      const netH = c + 2 * b;
      const textH = 44;
      const s = Math.min((box.w - 24) / netW, (box.h - 34 - textH) / netH);
      const x0 = box.x + (box.w - netW * s) / 2;
      const y0 = box.y + 30 + (box.h - 34 - textH - netH * s) / 2;
      const rect = (x: number, y: number, w: number, h: number, color: string, label: string) => {
        g.fillStyle = mixColor(color, th.bg, 0.45);
        g.fillRect(x0 + x * s, y0 + y * s, w * s, h * s);
        g.strokeStyle = color;
        g.lineWidth = 1.5;
        g.strokeRect(x0 + x * s, y0 + y * s, w * s, h * s);
        if (w * s > 22 && h * s > 14) {
          g.fillStyle = th.text;
          g.font = `700 ${Math.max(9, Math.min(12, s * 0.9))}px ${th.font}`;
          g.textBaseline = 'middle';
          g.fillText(label, x0 + (x + w / 2) * s, y0 + (y + h / 2) * s);
        }
      };
      const cA = th.series[0]!;
      const cF = th.series[3]!;
      const cS = th.series[5]!;
      const q = (x: number) => (veiled() ? '?' : `${x}`);
    rect(0, b, b, c, cS, q(b * c));
      rect(b, b, a, c, cF, q(a * c));
      rect(b + a, b, b, c, cS, q(b * c));
      rect(2 * b + a, b, a, c, cF, q(a * c));
      rect(b, 0, a, b, cA, q(a * b));
      rect(b, b + c, a, b, cA, q(a * b));
      g.textBaseline = 'alphabetic';
      g.fillStyle = th.text;
      g.font = `800 ${narrow ? 12 : 14}px ${th.font}`;
      g.fillText(veiled() ? `${ctx.lang === 'de' ? 'O' : 'S'} = ? ${u}²` : tr('surfText', { ab: a * b, ac: a * c, bc: b * c, o: big(surfaceArea(a, b, c)), u }), box.x + box.w / 2, box.y + box.h - 22);
      g.font = `600 11px ${th.font}`;
      g.fillStyle = th.muted;
      g.fillText(`${ctx.t('faceAB')}: ${a}·${b} · ${ctx.t('faceAC')}: ${a}·${c} · ${ctx.t('faceBC')}: ${b}·${c}`, box.x + box.w / 2, box.y + box.h - 6);
      g.restore();
    }

    /* ---------- Karten ---------- */

    /** Foto eines Pakets, sonst eine gezeichnete Schachtel. */
    function paintParcel(r: Rect): void {
      const th = ctx.theme;
      const g = surface.g;
      const image = ctx.images.get('parcel');
      const pic = { x: r.x, y: r.y, w: r.w, h: r.h - 20 };
      if (image) {
        drawImageFit(g, image, pic);
      } else {
        const w = Math.min(110, pic.w * 0.5);
        const h = pic.h * 0.55;
        const d = h * 0.35;
        const x = pic.x + (pic.w - w - d) / 2;
        const y = pic.y + d + 2;
        g.save();
        g.fillStyle = mixColor(th.series[1]!, th.bg, 0.45);
        g.strokeStyle = th.series[1]!;
        g.lineWidth = 1.5;
        g.fillRect(x, y, w, h);
        g.strokeRect(x, y, w, h);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + d, y - d);
        g.lineTo(x + w + d, y - d);
        g.lineTo(x + w + d, y + h - d);
        g.lineTo(x + w, y + h);
        g.moveTo(x + w, y);
        g.lineTo(x + w + d, y - d);
        g.stroke();
        g.restore();
      }
      text(g, ctx.t('parcelText'), r.x + r.w / 2, r.y + r.h - 8, { font: `500 12.5px ${th.font}`, color: th.muted, align: 'center', baseline: 'middle' });
    }

    /** Zählhilfe: Reihe → Schicht → alle Schichten. */
    function countRows(): Row[] {
      const th = ctx.theme;
      const a = A(), b = B(), c = C();
      const n = currentCount();
      const ab = a * b;
      const rows: Row[] = [];
      if (n === 0) rows.push({ text: ctx.t('question'), muted: true });
      if (n >= a && b > 1) rows.push({ text: tr('row', { a }), dot: th.series[3]! });
      if (n >= ab) rows.push({ text: b > 1 ? tr('layer', { a, b, ab }) : tr('row', { a }), dot: th.series[0]! });
      if (n >= ab * c && c > 1) rows.push({ text: tr('layers', { c, ab, abc: ab * c }), dot: th.series[5]! });
      return rows;
    }

    /** Rechnung V = a · b · c; die Zahlen erscheinen erst, wenn der Quader voll ist. */
    function volumeRows(u: string): Row[] {
      const a = A(), b = B(), c = C();
      const abc = a * b * c;
      const rows: Row[] = [{ text: ctx.t('hV'), muted: true }];
      if (currentCount() >= abc) {
        rows.push({ text: `V = ${a} ${u} · ${b} ${u} · ${c} ${u}` });
        rows.push({ text: `V = ${big(abc)} ${u}³`, big: true });
        if (u === 'dm') rows.push({ text: `= ${big(abc)} ${ctx.t(abc === 1 ? 'litre1' : 'litre')}` });
      }
      return rows;
    }

    function drawSideCards(u: string): void {
      const th = ctx.theme;
      const { wide, col } = layoutFor(surface.width, surface.height);
      const n = currentCount();
      const hide = veiled();
      const title = hide ? ctx.t('cubesTitle') : `${n} ${ctx.t(n === 1 ? 'cube1' : 'cubes')}`;
      const cards: Card[] = [];
      if (hide) {
        cards.push({ title, color: th.series[0]!, rows: [{ text: ctx.t('question'), muted: true }] });
      } else if (wide) {
        cards.push({ title, color: th.series[0]!, rows: countRows() });
        cards.push({ title: ctx.t('volTitle'), color: th.series[5]!, rows: volumeRows(u) });
        cards.push({
          title: ctx.t('parcel'),
          color: th.series[1]!,
          optional: true,
          figure: { height: (w) => Math.min(150, Math.round(w * 0.55)), paint: paintParcel },
        });
      } else {
        // Handy: eine Karte; die Zählzeilen weichen der Rechnung, sobald der Quader voll ist
        cards.push({ title, color: th.series[0]!, rows: n >= total() ? volumeRows(u).slice(1) : countRows() });
      }
      drawCards(surface.g, th, col, cards);
    }

  return {
    /** Parameter geändert (auch in anderen Ansichten, damit der Stand stimmt). */
    update(changed: ReadonlySet<string>, source: string): void {
      const size = changed.has('a') || changed.has('b') || changed.has('c');
      if (changed.has('fill') && source !== 'sim') {
        const target = stageCount(p.fill as Stage, A(), B(), C());
        if (source === 'input') animateTo(target);
        else {
          anim = null;
          count = target;
        }
      } else if (size) {
        // neue Maße: Füllstand bleibt (z. B. „1 Schicht“), Würfel passen sich an
        anim = null;
        count = stageCount(p.fill as Stage, A(), B(), C());
      }
      syncStage();
    },
    updateReadouts,
    fill(): void {
      const from = currentCount() >= total() ? 0 : currentCount();
      if (from === 0) ctx.set({ fill: 'leer' });
      animateTo(total(), from);
      syncStage();
      updateReadouts();
    },
    resetView: () => view.resetView(false),
    render,
  };
}
