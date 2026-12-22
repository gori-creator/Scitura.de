/** Fünf Ansichten desselben Zustands. Eine feste Kamera umfasst alle
 * Schlüsselbilder. Nur die Projektion und die Zeichenkonventionen wechseln. */
import { withAlpha } from '../../draw';
import { showPath, highlightDisc, popScale, enter, move, span, STROKE, DASH, type P2 } from '../../motion';
import type { Rect } from '../../surface';
import { labelColorOn, ionChargeLabel, type ChemTheme } from '../draw/atoms';
import { atomColor, mixColor, type AtomColors } from '../draw/colors';
import { ballRadius, spaceFillRadius, drawDelta } from '../draw/molecule-draw';
import { drawTransitionBrackets } from '../draw/mechanism';
import { drawGrowingArrow } from '../draw/mech-anim';
import { blitSprite, cachedSprite, spriteScale } from '../draw/sprite-cache';
import { projectPose } from './layout';
import type { MovingAtom, ReactionState } from './timeline';
import type { ReactionSpec, ReactionView } from './types';

type G = CanvasRenderingContext2D;
interface Paint {
  g: G;
  theme: ChemTheme;
  colors: AtomColors;
  view: ReactionView;
  rotation: number;
  partial: boolean;
}
const circle = (g: G, p: P2, r: number) => {
  g.beginPath();
  g.arc(p.x, p.y, r, 0, Math.PI * 2);
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Der Kern zeichnet die Linien einzeln, damit auch Bruchteile einer
 * Mehrfachbindung wachsen oder sich nach beiden Seiten zurückziehen können. */
function bondLines(
  g: G,
  a: P2,
  b: P2,
  order: number,
  before: number,
  after: number,
  width: number,
  unit: number,
  ink: string,
  accent: string,
) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy) || 1;
  const gap = Math.max(3, unit * 0.095);
  const line = (start: number, end: number, offset: number, w: number, color: string, alpha: number, dashed = false) => {
    if (alpha < 0.002 || end <= start) return;
    g.save();
    g.globalAlpha *= alpha;
    g.lineWidth = w;
    g.strokeStyle = color;
    g.lineCap = 'round';
    if (dashed) g.setLineDash([...DASH]);
    g.beginPath();
    g.moveTo(a.x + dx * start - (dy / len) * offset, a.y + dy * start + (dx / len) * offset);
    g.lineTo(a.x + dx * end - (dy / len) * offset, a.y + dy * end + (dx / len) * offset);
    g.stroke();
    g.restore();
  };
  for (let i = 0; i < Math.ceil(order); i++) {
    const k = clamp(order - i),
      offset = (i - (order - 1) * 0.5) * gap;
    const partial = 1 - Math.abs(2 * k - 1);
    const full = 1 - partial;
    if (before === after || k === 1) line(0, 1, offset, width, ink, full);
    else if (after > before) line(0, k, offset, width, ink, k * full);
    else {
      const w = width * (0.45 + 0.55 * k);
      line(0, k / 2, offset, w, ink, k * full);
      line(1 - k / 2, 1, offset, w, ink, k * full);
    }
    line(0, 1, offset, STROKE.normal, accent, partial, true);
  }
}
function dots(g: G, p: P2, n: number, r: number, t: ChemTheme, alpha = 1) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;
  for (let i = 0; i < n; i++) {
    circle(g, { x: p.x, y: p.y + (i - (n - 1) / 2) * r * 2.7 }, r);
    g.strokeStyle = t.bg;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = t.series[0]!;
    g.fill();
  }
  g.restore();
}

interface SymbolStyle {
  radius: number;
  flat: boolean;
  density?: boolean;
}
const styles: Record<ReactionView, (p: MovingAtom, u: number) => SymbolStyle> = {
  lewis: (p, u) => ({ flat: true, radius: Math.max(p.el === 'Br' ? 11 : 8, Math.min(19, u * 0.21)) }),
  skeletal: (p, u) => ({ flat: true, radius: p.el === 'C' ? 0 : Math.max(p.el === 'Br' ? 11 : 8, Math.min(19, u * 0.21)) }),
  ballstick: (p, u) => ({ flat: false, radius: Math.max(p.el === 'H' ? 8 : 11, u * ballRadius(p.el)) }),
  spacefill: (p, u) => ({ flat: false, radius: spaceFillRadius(p.el) * u * 0.8 }),
  density: (p, u) => ({ flat: false, density: true, radius: spaceFillRadius(p.el) * u * 0.7 }),
};

function symbol(env: Paint, atom: MovingAtom, point: P2, style: SymbolStyle) {
  const { g, theme: t, colors } = env;
  const { radius: r, flat, density } = style;
  if (!r) return;
  const el = atom.el,
    fill = atomColor(colors, el);
  const paint = (h: G) => {
    const center = { x: 0, y: 0 };
    circle(h, center, r);
    h.fillStyle = flat ? t.bg : fill;
    if (density) {
      const q = Math.max(-1, Math.min(1, atom.charge + atom.delta * 0.55));
      const gradient = h.createLinearGradient(-r, 0, r, 0);
      const tone = q < 0 ? t.series[4]! : t.series[0]!;
      gradient.addColorStop(0, mixColor(t.bg, tone, 0.12 + Math.abs(q) * 0.48));
      gradient.addColorStop(1, mixColor(t.bg, tone, 0.12 + Math.abs(q) * 0.12));
      h.fillStyle = gradient;
    }
    h.fill();
    if (!flat) {
      h.lineWidth = 1.1;
      h.strokeStyle = density ? t.muted : mixColor(fill, t.text, 0.38);
      h.stroke();
    }
    h.textAlign = 'center';
    h.textBaseline = 'middle';
    h.font = '600 ' + Math.max(12, Math.min(27, r * (flat ? 1.32 : 0.91))) + 'px ' + t.font;
    h.fillStyle = flat ? (el === 'H' || el === 'C' ? t.text : mixColor(fill, t.text, 0.2)) : density ? t.text : labelColorOn(fill, t);
    h.fillText(el, 0, 0.05 * r);
  };
  const scale = spriteScale(g);
  const sprite =
    !density && scale
      ? cachedSprite(['reaction', el, r, flat, fill, t.text, t.bg, t.font].join('|'), Math.ceil(r + 3), scale, paint)
      : null;
  if (sprite) blitSprite(g, sprite, point.x, point.y);
  else {
    g.save();
    g.translate(point.x, point.y);
    paint(g);
    g.restore();
  }
}

export function drawReaction(env: Paint, box: Rect, spec: ReactionSpec, state: ReactionState) {
  const { g, theme: t, view } = env;
  const accent = t.series[0]!,
    skeletal = view === 'skeletal';
  const hidden = new Set<string>();
  if (skeletal)
    for (const b of state.bonds) {
      const a = state.atoms[b.a]!,
        c = state.atoms[b.b]!;
      if (a.el === 'C' && c.el === 'H') hidden.add(c.id);
      if (a.el === 'H' && c.el === 'C') hidden.add(a.id);
    }
  const ext = spec.frames.flatMap((f) =>
    Object.entries(f.atoms)
      .filter(([id]) => !hidden.has(id))
      .map(([, p]) => projectPose(p, skeletal, skeletal ? 0 : env.rotation)),
  );
  const xs = ext.map((p) => p.x),
    ys = ext.map((p) => p.y);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  const u = Math.min((box.w - 16) / (right - left + 1.65), (box.h - 12) / (bottom - top + 1.56), 125);
  const px = (p: P2) => ({ x: box.x + box.w / 2 + (p.x - (left + right) / 2) * u, y: box.y + box.h / 2 + (p.y - (top + bottom) / 2) * u });
  const atoms = Object.values(state.atoms)
    .filter((a) => !hidden.has(a.id))
    .sort((a, b) => a.z - b.z);
  const shape = (a: MovingAtom) => styles[view](a, u);
  g.save();
  for (const a of atoms) highlightDisc(g, px(a).x, px(a).y, Math.max(shape(a).radius + 6, u * 0.55), accent, a.highlight);
  for (const p of state.paths) showPath(g, px(p.from), px(p.control), px(p.to), p.draw, accent, p.alpha);
  for (const b of state.bonds) {
    if (!b.order || hidden.has(b.a) || hidden.has(b.b)) continue;
    const a = state.atoms[b.a]!,
      c = state.atoms[b.b]!;
    const hi = Math.min(a.highlight, c.highlight);
    const width = view === 'ballstick' ? Math.max(2, u * 0.082) : STROKE.normal;
    bondLines(
      g,
      px(a),
      px(c),
      b.order,
      b.before,
      b.after,
      width + hi,
      u,
      mixColor(view === 'ballstick' ? t.muted : t.text, accent, hi),
      accent,
    );
  }
  for (const a of atoms) {
    const p = px(a),
      style = shape(a);
    symbol(env, a, p, style);
    if (a.highlight > 0) {
      g.strokeStyle = withAlpha(accent, a.highlight);
      g.lineWidth = STROKE.normal;
      circle(g, p, Math.max(style.radius + 2.6, 0.15 * u));
      g.stroke();
    }
  }
  const showPairs = view === 'lewis' || skeletal;
  const dot = Math.max(1.65, Math.min(3.1, u * 0.04));
  for (const a of atoms) {
    const p = px(a),
      r = shape(a).radius;
    const def = spec.atoms[a.id]!;
    const around = (angle: number, d: number) => ({
      x: p.x + Math.cos((angle * Math.PI) / 180) * d,
      y: p.y + Math.sin((angle * Math.PI) / 180) * d,
    });
    const moving = state.arrows.find((e) => e.from === a.id || e.to === a.id);
    if (showPairs) {
      // Vom Zeichnen bis zum Absetzen gehört genau ein Paar zum Pfeil.
      let count = a.pairs;
      if (moving?.kind === 'pair') {
        const k = move(span(state.t, ...moving.change));
        count = Math.round(count - (moving.from === a.id ? 1 - k : k));
      }
      for (let i = 0; i < Math.ceil(count); i++) {
        const angle = (a.before.directions ?? def.directions)?.[i] ?? i * 90;
        dots(g, around(angle, Math.max(u * 0.39, r + 3)), 2, dot, t, clamp(count - i));
      }
    }
    if (a.radical > 0) dots(g, around(-90, r + 6), 1, dot, t, a.radical);
    const badge = around(def.badgeAngle ?? -45, Math.max(r + 10, u * 0.58));
    const tag = (q: number, alpha: number, scale: number) => {
      if (!q || alpha < 0.002 || !Number.isInteger(q)) return;
      g.save();
      g.globalAlpha *= alpha;
      g.translate(badge.x, badge.y);
      g.scale(scale, scale);
      const rad = Math.max(8, Math.min(12, u * 0.16));
      circle(g, { x: 0, y: 0 }, rad);
      g.fillStyle = accent;
      g.fill();
      g.fillStyle = labelColorOn(accent, t);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 ' + rad * 1.35 + 'px ' + t.font;
      g.fillText(ionChargeLabel(q), 0, 0, rad * 1.8);
      g.restore();
    };
    const old = a.before.charge ?? 0,
      now = a.after.charge ?? 0;
    if (old === now) tag(now, 1, 1);
    else {
      tag(old, 1 - enter(a.change), 1);
      tag(now, enter(a.change), popScale(a.change));
    }
    if (env.partial && a.delta) {
      g.save();
      g.globalAlpha *= Math.abs(a.delta);
      g.translate(badge.x, badge.y);
      const scale = popScale(Math.abs(a.delta));
      g.scale(scale, scale);
      drawDelta(g, 0, 0, a.delta, Math.max(12, Math.min(17, u * 0.25)), t);
      g.restore();
    }
  }
  for (const e of state.arrows) {
    const from = px(e.start),
      to = px(e.end);
    drawGrowingArrow(g, {
      from,
      to,
      kind: e.kind,
      grow: e.draw,
      bend: e.bend,
      alpha: e.alpha,
      color: accent,
      head: Math.min(10, u * 0.18),
      lineWidth: STROKE.thin + 0.3,
    });
    const startAlpha = showPairs && typeof e.from === 'string' ? 1 : enter(span(e.draw, 0, 0.4));
    const endAlpha = showPairs && typeof e.to === 'string' ? 1 : e.alpha;
    dots(g, px(e.position), e.kind === 'pair' ? 2 : 1, dot * 1.25, t, startAlpha * endAlpha);
  }
  if (state.transition !== undefined) {
    const { charge, ids } = state.transition;
    const ps = atoms.filter((a) => ids.includes(a.id)).map((a) => px(a));
    const l = Math.min(...ps.map((p) => p.x)) - 0.72 * u,
      h = Math.min(...ps.map((p) => p.y)) - 0.54 * u;
    // Das Doppelkreuz allein braucht weniger Platz als mit Ladungszeichen.
    // Auf schmalen Bühnen bleibt so auch das abgelöste Bromid in der Klammer.
    const margin = charge ? 24 : 6;
    const end = Math.min(box.x + box.w - margin, Math.max(...ps.map((p) => p.x)) + 1.04 * u);
    g.globalAlpha *= state.bracketAlpha;
    drawTransitionBrackets(
      g,
      { x: l, y: h, w: end - l, h: Math.max(...ps.map((p) => p.y)) + 0.54 * u - h },
      { theme: t, charge },
    );
  }
  g.restore();
}
