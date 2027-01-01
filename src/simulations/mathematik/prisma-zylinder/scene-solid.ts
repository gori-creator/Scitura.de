/**
 * Volumen (Schichten stapeln) und Oberfläche (abrollen) in 3D, dazu die Karten
 * mit der Rechnung und das Alltagsfoto.
 */
import { drawImageFit, ease, mesh3d, mixColor, text, Tween, vec3, withAlpha, type Mesh3D, type Rect, type SimContext, type Surface, type Vec3, type View3D } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { circleBase, rollCircle, rollPolygon, slices, solid, type BaseShape, type Pt } from './model';

/** Abschnitte des Reglers „Abrollen“: bis 80 % rollt der Körper, danach klappen Grund- und Deckfläche herunter. */
export const ROLL_END = 0.8;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export interface SolidEnv {
  ctx: SimContext<any>;
  surface: Surface;
  view: View3D;
  tr: (key: string, vars?: Record<string, string | number>) => string;
  base: () => BaseShape;
  /** Rechnung zeigen? */
  show: () => boolean;
}

export function createSolidScene(env: SolidEnv) {
  const { ctx, surface, view, tr, show } = env;
  const p = ctx.params;
  const fmt = ctx.fmt;
  const cm = (v: number, d = 2) => `${fmt.num(v, d)} cm`;
  const cm2 = (v: number, d = 2) => `${fmt.num(v, d)} cm²`;
  const cm3 = (v: number, d = 2) => `${fmt.num(v, d)} cm³`;
  /** „=“ nur, wenn der Wert mit zwei Stellen genau ist. */
  const rel = (v: number) => fmt.rel(v, 2);
  const BASE = () => p.base as string;
  const RAD = () => p.r as number;
  const HEIGHT = () => p.h as number;
  const tint = (c: string) => (ctx.theme.dark ? c : mixColor(c, '#ffffff', 0.18));
  const edgeOf = (c: string) => mixColor(c, ctx.theme.dark ? '#000000' : '#0b1220', ctx.theme.dark ? 0.5 : 0.45);

  let base: BaseShape = env.base();
  /** Schichten, die gerade sichtbar sind (beim Stapeln wachsend). */
  let stack: { tween: Tween } | null = null;
  let stackAt = 0;
  let rollShown = (p.roll as number) / 100;
  let rollAnim: { tween: Tween; from: number; to: number } | null = null;

  /** Querschnitt zum Abrollen (u entlang des Bodens, w nach oben), Seite 0 unten. */
  function crossSection(): Pt[] {
    return base.points.map(([x1, x2]) => [x2, -x1] as Pt);
  }

  function baseRadius(): number {
    return Math.max(...base.points.map(([x, y]) => Math.hypot(x, y)));
  }

    function volumeFrame(): { target: Vec3; radius: number } {
      const R = Math.max(baseRadius(), (p.ghost as boolean) && BASE() === 'neck' ? RAD() : 0);
      return { target: [0, -0.35 * R, HEIGHT() * 0.45], radius: Math.hypot(R * 1.15, HEIGHT() / 2) * 1.12 + 0.4 };
    }

    function surfaceFrame(): { target: Vec3; radius: number } {
      const P = base.perimeter;
      const R = baseRadius();
      const narrow = surface.width < 560;
      return { target: [0, 0.12 * R, 0.3 * R], radius: 0.5 * Math.hypot(P + 2 * R, HEIGHT() + 4 * R) * (narrow ? 0.62 : 0.66) + 0.4 };
    }

    /* ---------- Volumen: Schichten ---------- */

    function prismMesh(z0: number, z1: number): Mesh3D {
      return mesh3d.prism(base.points, z0, z1);
    }

    function drawVolume(): void {
      const th = ctx.theme;
      const parts = slices(HEIGHT());
      const R = baseRadius();
      // Bodengitter und Schatten
      const G = Math.ceil(R + 2);
      view.grid({ min: [-G, -G], max: [G, G], step: 1, color: th.gridMinor });
      view.shadow(
        base.points.map(([x, y]) => [x, y, 0] as Vec3),
        { alpha: 0.2, blur: 22, spread: 1.05 },
      );
      // Schichten (beim Stapeln fallen sie nacheinander herunter)
      const t = stack ? (performance.now() - (stackAt ?? 0)) / 1000 : Infinity;
      const smoothEdges = BASE() === 'kreis';
      parts.forEach(([z0, z1], i) => {
        let dz = 0;
        let alpha = 1;
        if (stack) {
          const q = clamp01((t - i * 0.42) / 0.55);
          if (q <= 0) return;
          dz = (1 - ease.outCubic(q)) * 2.2;
          alpha = Math.min(1, q * 3);
        }
        const color = tint(i % 2 === 0 ? th.series[0]! : th.series[5]!);
        const top = i === parts.length - 1;
        view.mesh(prismMesh(z0 + dz, z1 + dz), {
          color,
          alpha,
          edgeColor: edgeOf(color),
          edgeWidth: 1.4,
          edgeAngle: smoothEdges ? 20 : 3,
          gloss: smoothEdges ? 0.3 : 0.16,
          face: (f) =>
            f === 1 && top && !stack && show()
              ? { label: { text: `G ${rel(base.area)} ${cm2(base.area, 2)}`, size: surface.width < 560 ? 11 : 13 } }
              : undefined,
        });
      });
      // verdeckte Kanten des ganzen Körpers
      // (bei vielen Ecken nur Unruhe – dann weglassen)
      if (!stack && base.points.length <= 16) view.mesh(prismMesh(0, HEIGHT()), { edges: false, hiddenEdges: true, edgeColor: edgeOf(tint(th.series[0]!)), edgeAngle: smoothEdges ? 20 : 3, face: () => null });
      // Vergleichszylinder
      if ((p.ghost as boolean) && BASE() === 'neck') {
        const cyl = mesh3d.cylinder(RAD(), HEIGHT(), 72);
        view.mesh(cyl, { color: th.series[4], alpha: 0.13, flat: true, edgeColor: th.series[4], edgeWidth: 1.6, edgeAngle: 20, cull: false });
      }
      drawHeight(parts.length);
    }

    /** Höhe h mit Zentimeter-Teilung an der rechten Kante. */
    function drawHeight(layers: number): void {
      const th = ctx.theme;
      // Ecke, die im Bild am weitesten rechts liegt
      let best = base.points[0]!;
      let bestX = -Infinity;
      for (const pt of base.points) {
        const x = view.toPx([pt[0], pt[1], 0])[0];
        if (x > bestX) {
          bestX = x;
          best = pt;
        }
      }
      const out = vec3.normalize([best[0], best[1], 0]);
      const off = 0.45;
      const a: Vec3 = [best[0] + out[0] * off, best[1] + out[1] * off, 0];
      const b: Vec3 = [a[0], a[1], HEIGHT()];
      view.segment(a, b, { color: th.muted, width: 1.6, layer: 'front' });
      for (let i = 0; i <= layers; i++) {
        const z = Math.min(HEIGHT(), i);
        const q: Vec3 = [a[0], a[1], z];
        view.custom(
          q,
          (g) => {
            const [x, y] = view.toPx(q);
            g.strokeStyle = th.muted;
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(x - 4, y);
            g.lineTo(x + 4, y);
            g.stroke();
          },
          'front',
        );
      }
      view.label([a[0], a[1], HEIGHT() / 2], `h = ${cm(HEIGHT(), 1)}`, { color: th.text, size: 13, weight: '700', align: 'left', baseline: 'middle', offset: [10, 0] });
    }

    /* ---------- Oberfläche: Abrollen ---------- */

    function drawSurface(): void {
      const th = ctx.theme;
      const s = rollShown;
      const H = HEIGHT() / 2;
      const P = base.perimeter;
      const R = baseRadius();
      const cylinder = BASE() === 'kreis';
      const theta = 2 * Math.PI * smooth(clamp01(s / ROLL_END));
      const fade = clamp01((s - ROLL_END) / 0.06);
      const fold = smooth(clamp01((s - ROLL_END - 0.03) / (1 - ROLL_END - 0.03)));
      const shift = -P / 2;
      const toWorld = (u: number, w: number, x1: number): Vec3 => [x1, u + shift, w];

      // Boden
      view.grid({ min: [-Math.ceil(H + 2 * R + 1), Math.floor(shift - 1)], max: [Math.ceil(H + 2 * R + 1), Math.ceil(-shift + 2 * R + 1)], step: 1, color: th.gridMinor });

      const mantle = tint(th.series[0]!);
      const startColor = tint(mixColor(th.series[0]!, th.series[1]!, 0.55));
      const baseColor = tint(th.series[3]!);

      // Abdrücke auf dem Boden
      let printed: number;
      let pose: Pt[];
      let faces = 0;
      if (cylinder) {
        const c = rollCircle(RAD(), theta);
        printed = c.printed;
        pose = base.points.map(([x1, x2]) => {
          // Kreis-Querschnitt um den Mittelpunkt gedreht (im Uhrzeigersinn)
          const u0 = x2;
          const w0 = -x1;
          const cs = Math.cos(-c.angle);
          const sn = Math.sin(-c.angle);
          return [c.center[0] + u0 * cs - w0 * sn, c.center[1] + u0 * sn + w0 * cs] as Pt;
        });
      } else {
        const r = rollPolygon(crossSection(), theta);
        printed = r.printed;
        pose = r.points;
        faces = r.faces;
      }
      const sides = base.sides;
      const printRect = (u0: number, u1: number, color: string, label?: string) =>
        view.face([toWorld(u0, 0, -H), toWorld(u1, 0, -H), toWorld(u1, 0, H), toWorld(u0, 0, H)], {
          color,
          flat: false,
          stroke: edgeOf(color),
          width: 1.2,
          layer: 'back',
          label: label ? { text: label, size: surface.width < 560 ? 11 : 13 } : undefined,
        });
      if (cylinder) {
        if (printed > 1e-6) {
          // Abdruck der markierten Startstreifen (zwei der 72 Mantelstreifen ab der Mitte des ersten)
          const seam = Math.min(printed, (3 * Math.PI * RAD()) / base.points.length);
          printRect(0, seam, startColor);
          printRect(seam, printed, mantle);
        }
      } else {
        let u = 0;
        for (let j = 0; j < Math.min(faces, sides.length); j++) {
          printRect(u, u + sides[j]!, j === 0 ? startColor : mantle);
          u += sides[j]!;
        }
      }
      const complete = printed >= P - 1e-6;
      if (complete && fold > 0.98 && show()) {
        view.label(toWorld(P / 2, 0, 0), `M ${rel(P * HEIGHT())} ${cm2(P * HEIGHT(), 2)}`, { color: th.text, size: 13, weight: '700', align: 'center', baseline: 'middle', background: th.dark ? 'rgba(15,20,30,0.78)' : 'rgba(255,255,255,0.85)' });
      }

      // rollender Körper (blendet am Ende aus)
      const alpha = 1 - fade;
      if (alpha > 0.01) {
        const m = mesh3d.prism(pose, -H, H);
        const mesh: Mesh3D = { vertices: m.vertices.map(([x, y, z]) => [z, x + shift, y] as Vec3), faces: m.faces };
        view.mesh(mesh, {
          color: mantle,
          alpha,
          edgeColor: edgeOf(mantle),
          edgeWidth: 1.5,
          edgeAngle: cylinder ? 20 : 3,
          gloss: cylinder ? 0.3 : 0.16,
          face: (f) => (f < 2 ? { color: baseColor } : f === 2 || (cylinder && f === 3) ? { color: startColor } : undefined),
        });
      }

      // Grund- und Deckfläche klappen an den Mantel
      if (complete && fade > 0) {
        const j = cylinder ? 0 : Math.floor(sides.length / 2);
        const at = cylinder ? P / 2 : sides.slice(0, j).reduce((a, b) => a + b, 0);
        // Querschnitt so legen, dass seine Seite j bei u = at auf dem Boden liegt
        let flat: Pt[];
        if (cylinder) {
          flat = crossSection().map(([u, w]) => [u + at, w + RAD()] as Pt);
        } else {
          const cs = crossSection();
          const n = cs.length;
          const a = cs[j]!;
          const b = cs[(j + 1) % n]!;
          const ang = -Math.atan2(b[1] - a[1], b[0] - a[0]);
          flat = cs.map(([u, w]) => {
            const x = u - a[0];
            const y = w - a[1];
            return [at + x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)] as Pt;
          });
        }
        const angle = fold * (Math.PI / 2);
        for (const side of [1, -1]) {
          const pts = flat.map(([u, w]) => toWorld(u, w * Math.cos(angle), side * (H + w * Math.sin(angle))));
          view.face(pts, {
            color: baseColor,
            alpha: Math.min(1, fade * 1.5),
            stroke: edgeOf(baseColor),
            width: 1.4,
            gloss: 0.15,
            label: fold > 0.98 && show() ? { text: `G ${rel(base.area)} ${cm2(base.area, 2)}`, size: surface.width < 560 ? 11 : 12 } : undefined,
          });
        }
      }

      // Maße am Abdruck: Länge (abgerollt bzw. u) und Höhe h
      if (printed > 0.2) {
        const label = complete ? (show() ? `u ${rel(P)} ${cm(P, 2)}` : 'u = ?') : show() ? `${ctx.t('rolled')}: ${cm(printed, 1)}` : `${ctx.t('rolled')}: ?`;
        const a = toWorld(0, 0, H + 0.35);
        const b = toWorld(printed, 0, H + 0.35);
        view.segment(a, b, { color: th.series[1], width: 2.2, layer: 'back' });
        // Beschriftung im linken Viertel, damit sie nicht unter der angeklappten Grundfläche liegt
        view.label(vec3.lerp(a, b, complete ? 0.22 : 0.5), label, { color: th.series[1], size: 13, weight: '700', align: 'center', baseline: 'top', offset: [0, 8] });
      }
      const ha = toWorld(0, 0, -H);
      const hb = toWorld(0, 0, H);
      view.label(vec3.lerp(ha, hb, 0.5), `h = ${cm(HEIGHT(), 1)}`, { color: th.text, size: 13, weight: '700', align: 'right', baseline: 'middle', offset: [-12, 0] });
    }

    /* ---------- Karten ---------- */

    function volumeCards(wide: boolean): Card[] {
      const th = ctx.theme;
      const sld = solid(base, HEIGHT());
      const parts = slices(HEIGHT());
      const t = stack && stackAt !== null ? (performance.now() - stackAt) / 1000 : Infinity;
      const shown = Math.min(parts.length, Math.max(0, Math.floor((t - 0.55) / 0.42) + 1));
      const count = stack ? shown : parts.length;
      const title = count === 1 ? ctx.t('layers1') : tr('layersN', { n: fmt.num(Math.min(count, HEIGHT()), 1) });
      const full = count >= parts.length;
      const layers: Row[] = [{ text: `${ctx.t('baseArea')} ${rel(base.area)} ${cm2(base.area)}`, dot: th.series[0]! }];
      if (count >= 1) layers.push({ text: `${ctx.t('oneLayer')} ${rel(base.area)} ${cm3(base.area)}`, dot: th.series[5]! });
      const volume: Row[] = [{ text: 'V = G · h', muted: true }];
      if (full) {
        volume.push({ text: `V ${rel(base.area)} ${cm2(base.area)} · ${cm(HEIGHT(), 1)}` });
        volume.push({ text: `V ${rel(sld.volume)} ${cm3(sld.volume)}`, big: true });
      }
      if ((p.ghost as boolean) && BASE() === 'neck') volume.push({ text: `${ctx.t('cylinder')} ≈ ${cm3(Math.PI * RAD() * RAD() * HEIGHT())}`, dot: th.series[4]!, gap: 4 });
      // Handy: eine Karte; die Schicht-Zeilen weichen der Rechnung, sobald alles gestapelt ist
      if (!wide) return [{ title, color: th.series[0]!, rows: full ? volume : layers }];
      return [
        { title, color: th.series[0]!, rows: layers },
        { title: ctx.t('volTitle'), color: th.series[5]!, rows: volume },
      ];
    }

    function surfaceCards(wide: boolean): Card[] {
      const th = ctx.theme;
      const sld = solid(base, HEIGHT());
      const theta = 2 * Math.PI * smooth(clamp01(rollShown / ROLL_END));
      const printed = BASE() === 'kreis' ? rollCircle(RAD(), theta).printed : rollPolygon(crossSection(), theta).printed;
      const complete = printed >= base.perimeter - 1e-6;
      const folded = rollShown >= 0.999;
      const title = folded ? ctx.t('net') : `${ctx.t('rolled')}: ${cm(rollShown > 0 ? printed : 0, 1)}`;
      const parts: Row[] = [];
      // Schmale Bühne: Erklärung der Formelzeichen weglassen (steht in den Ergebnissen)
      if (complete) parts.push({ text: `${ctx.t(wide ? 'mantle' : 'mantleShort')} ${rel(base.perimeter)} ${cm(base.perimeter)} · ${cm(HEIGHT(), 1)} ${rel(sld.mantle)} ${cm2(sld.mantle)}`, dot: th.series[0]! });
      if (folded) parts.push({ text: `${ctx.t('bases')} ${rel(2 * base.area)} ${cm2(2 * base.area)}`, dot: th.series[3]! });
      const total: Row[] = folded ? [{ text: `${ctx.t(wide ? 'surface' : 'surfaceShort')} ${rel(sld.surface)} ${cm2(sld.surface)}`, big: true }] : [];
      if (!wide) return [{ title, color: th.series[0]!, rows: [...parts, ...total] }];
      const cards: Card[] = [{ title, color: th.series[0]!, rows: parts }];
      if (total.length) cards.push({ title: ctx.t('surfTitle'), color: th.series[3]!, rows: total });
      return cards;
    }

    /** Foto als Alltagsbeispiel (Dose bzw. Zelt); die gezeichnete Form ersetzt es, wenn es fehlt. */
    function paintExample(r: Rect): void {
      const t = ctx.theme;
      const g = surface.g;
      const can = p.base === 'kreis';
      const image = ctx.images.get(can ? 'can' : 'tent');
      const pic = { x: r.x, y: r.y, w: r.w, h: r.h - 20 };
      if (image) {
        drawImageFit(g, image, pic);
        if (t.dark) {
          g.fillStyle = withAlpha(t.bg, 0.25);
          const s = Math.min(pic.w / image.width, pic.h / image.height);
          g.fillRect(pic.x + (pic.w - image.width * s) / 2, pic.y + (pic.h - image.height * s) / 2, image.width * s, image.height * s);
        }
      } else {
        const cx = pic.x + pic.w / 2;
        const h = pic.h - 8;
        const w = Math.min(pic.w * 0.6, h * (can ? 0.75 : 1.5));
        const top = pic.y + 4;
        g.save();
        g.fillStyle = mixColor(t.series[0]!, t.bg, 0.5);
        g.strokeStyle = t.series[0]!;
        g.lineWidth = 1.5;
        g.beginPath();
        if (can) {
          g.ellipse(cx, top + h - 8, w / 2, 8, 0, 0, Math.PI);
          g.lineTo(cx - w / 2, top + 8);
          g.ellipse(cx, top + 8, w / 2, 8, 0, Math.PI, 3 * Math.PI);
          g.lineTo(cx + w / 2, top + h - 8);
        } else {
          g.moveTo(cx - w / 2, top + h);
          g.lineTo(cx - w / 6, top);
          g.lineTo(cx + w / 6, top + h);
          g.closePath();
          g.moveTo(cx - w / 6, top);
          g.lineTo(cx + w / 3, top);
          g.lineTo(cx + w / 2, top + h);
          g.lineTo(cx + w / 6, top + h);
        }
        g.fill();
        g.stroke();
        g.restore();
      }
      text(g, ctx.t(can ? 'exampleCan' : 'exampleTent'), r.x + r.w / 2, r.y + r.h - 8, { font: `500 12.5px ${t.font}`, color: t.muted, align: 'center', baseline: 'middle' });
    }


  return {
    setBase(b: BaseShape) {
      base = b;
    },
    stopStack() {
      stack = null;
    },
    startStack() {
      stack = { tween: new Tween(slices(HEIGHT()).length * 420 + 600, ease.linear).play() };
      stackAt = performance.now();
      if (!stack.tween.running) stack = null;
    },
    startRoll() {
      const from = rollShown >= 1 ? 0 : rollShown;
      rollAnim = { tween: new Tween(6500 * Math.max(0.2, 1 - from), ease.linear).play(), from, to: 1 };
    },
    setRoll(percent: number) {
      rollAnim = null;
      rollShown = percent / 100;
    },
    rollLabel: () => ctx.t((rollAnim ? rollAnim.to : rollShown) >= 1 && !rollAnim ? 'again' : 'roll'),
    /** Animationen fortschreiben; gibt zurück, ob weiter gezeichnet werden muss und ob das Abrollen gerade endete. */
    step(): { animating: boolean; finished: boolean } {
      let animating = false;
      let finished = false;
      if (stack && !stack.tween.running) stack = null;
      if (rollAnim) {
        rollShown = rollAnim.from + (rollAnim.to - rollAnim.from) * rollAnim.tween.value;
        const percent = Math.round(rollShown * 100);
        if (percent !== p.roll) ctx.set({ roll: percent });
        if (!rollAnim.tween.running) {
          rollShown = rollAnim.to;
          rollAnim = null;
          finished = true;
        } else animating = true;
      }
      if (stack?.tween.running) animating = true;
      return { animating, finished };
    },
    volumeFrame,
    surfaceFrame,
    drawVolume,
    drawSurface,
    volumeCards,
    surfaceCards,
    paintExample,
  };
}
