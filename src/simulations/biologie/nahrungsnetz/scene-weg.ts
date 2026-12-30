/** Ansicht „Eine Art fehlt“: Folgen im Netz als Tendenzen mit Begründung. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { card, clipTo, fit, frame, label, measure, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { speciesName } from './common';
import { goneTitle, isPlural } from './strings';
import { cascade, trace, WEBS, type Cause, type Effect, type Habitat, type SpeciesId, type Tendency } from './model';
import { scenery } from './bg';
import { habitatTabs } from './scene-netz';
import { decomposers, drawNodes, layoutWeb, linkArrow, nodeRect } from './web';

export interface GoneState {
  ort: Habitat;
  gone: SpeciesId;
  /** Fortschritt 0 … 1: die Kette läuft Schritt für Schritt */
  z: number;
  /** Art, deren Kette hervorgehoben ist */
  sel: SpeciesId | null;
}

export const stepsOf = (e: readonly Effect[]): number => e.reduce((m, x) => Math.max(m, x.step), 0);
/** sichtbare Schritte beim Fortschritt z */
export const shownSteps = (z: number, max: number): number => (z >= 1 ? max : Math.floor(z * (max + 0.6)));

export const tendencyColor = (v: PanelView, t: Tendency): string => v.th.series[t === 'mehr' ? 2 : t === 'weniger' ? 1 : 3]!;
export const tendencyWord = (v: PanelView, t: Tendency): string => v.tr(t === 'mehr' ? 'gMore' : t === 'weniger' ? 'gLess' : 'gOpen');

/** Rundes Zeichen: Pfeil hoch, Pfeil runter oder Fragezeichen */
export function badge(v: PanelView, x: number, y: number, r: number, t: Tendency): void {
  const g = v.g;
  const c = tendencyColor(v, t);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.stroke();
  const ink = textOn(c, v.th);
  if (t === 'unklar') {
    label(v, '?', x, y + 0.5, { size: Math.max(12, r * 1.4), weight: 800, align: 'center', color: ink });
    return;
  }
  const d = t === 'mehr' ? -1 : 1;
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(x, y + d * r * 0.66);
  g.lineTo(x + r * 0.58, y + d * r * 0.02);
  g.lineTo(x + r * 0.22, y + d * r * 0.02);
  g.lineTo(x + r * 0.22, y - d * r * 0.62);
  g.lineTo(x - r * 0.22, y - d * r * 0.62);
  g.lineTo(x - r * 0.22, y + d * r * 0.02);
  g.lineTo(x - r * 0.58, y + d * r * 0.02);
  g.closePath();
  g.fill();
}

/** Begründung in kurzen Sätzen */
export function reason(v: PanelView, e: Effect): string {
  const list = (ids: readonly SpeciesId[]) => ids.map((i) => speciesName(v, i)).join(v.lang === 'de' ? ' und ' : ' and ');
  const text = (c: Cause) => {
    let t = v.tr(`c_${c.kind}_${c.state}`, { x: speciesName(v, c.via) });
    if (c.rare) t += ` ${v.tr('c_rare')}`;
    else if (c.other.length && c.weak) t += ` ${v.tr(c.kind === 'nahrung' ? 'c_other_n' : 'c_other_f', { x: list(c.other) })}`;
    return t;
  };
  const strong = e.causes.filter((c) => !c.weak);
  const use = strong.length ? strong : e.causes;
  let t = use.map(text).join(' ');
  if (new Set(strong.map((c) => c.dir)).size > 1) t += ` ${v.tr('c_conflict')}`;
  return t;
}

/** „Sperber fehlt → Blaumeise ↑ → Raupe ↓“ */
export function chainText(v: PanelView, all: readonly Effect[], id: SpeciesId): string {
  return trace(all, id)
    .map((s, i) => {
      if (!i) return `${speciesName(v, s)} ${v.lang === 'de' && isPlural(s) ? 'fehlen' : v.tr('gGone')}`;
      const t = all.find((e) => e.id === s)!.tendency;
      return `${speciesName(v, s)} ${t === 'mehr' ? '↑' : t === 'weniger' ? '↓' : '?'}`;
    })
    .join(' → ');
}

function list(v: PanelView, r: Rect, s: GoneState, all: readonly Effect[], seen: readonly Effect[], inner: number): void {
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    const title = goneTitle(s.gone, v.lang);
    let y = r.y + 14;
    const tw = r.w - 2 * inner;
    for (const line of wrap(v, title, tw, 15, 700).slice(0, 2)) {
      label(v, line, r.x + inner, y + 8, { size: 15, weight: 700 });
      y += 19;
    }
    y += 4;
    const bottom = r.y + r.h - 8;
    if (v.hide) {
      paragraph(v, v.tr('gPick'), r.x + inner, y, tw, { size: 13.5, maxH: bottom - y });
      return;
    }
    if (!all.length) y += paragraph(v, v.tr('gNone'), r.x + inner, y, tw, { size: 13.5 }) + 4;
    const sel = seen.find((e) => e.id === s.sel) ?? [...seen].sort((a, b) => b.step - a.step).find((e) => e.tendency !== 'unklar');
    const chain = sel && all.length ? `${v.tr('gChain')}: ${chainText(v, all, sel.id)}` : '';
    const chainH = chain ? paragraph(v, chain, 0, 0, tw, { size: 13, weight: 650, draw: false }) + 4 : 0;
    // Zeilen so setzen, dass alle Folgen Platz haben
    const textW = tw - 28;
    let size = 13;
    const height = (sz: number) => seen.reduce((sum, e) => sum + Math.max(24, (wrap(v, reason(v, e), textW, sz).length + 1) * sz * 1.25 + 5), 0);
    while (size > 11.5 && height(size) > bottom - y - chainH) size -= 0.5;
    const compact = height(size) > bottom - y - chainH;
    if (compact) {
      // wenig Platz: alle Folgen als kurze Zeilen, darunter die Begründung der gewählten
      const cols = tw >= 270 ? 2 : 1;
      const colW = tw / cols;
      seen.forEach((e, i) => {
        const x = r.x + inner + (i % cols) * colW;
        const yy = y + Math.floor(i / cols) * 25;
        const head = `${speciesName(v, e.id)}: ${tendencyWord(v, e.tendency)}`;
        if (e.id === sel?.id) {
          roundRect(v.g, x - 4, yy - 3, colW, 24, 8);
          v.g.fillStyle = withAlpha(tendencyColor(v, e.tendency), v.th.dark ? 0.24 : 0.13);
          v.g.fill();
        }
        badge(v, x + 8, yy + 9, 8.5, e.tendency);
        label(v, head, x + 21, yy + 9, { size: fit(v, head, 12.5, colW - 24, 650), weight: 650 });
        v.hit(`eff_${e.id}`, { x: x - 4, y: yy - 3, w: colW, h: 24 }, head);
      });
      y += Math.ceil(seen.length / cols) * 25 + 4;
      if (sel) paragraph(v, `${speciesName(v, sel.id)}: ${reason(v, sel)}`, r.x + inner, y, tw, { size: 12.5, maxH: bottom - chainH - y });
    } else for (const e of seen) {
      const lines = wrap(v, reason(v, e), textW, size);
      const h = Math.max(24, (lines.length + 1) * size * 1.25 + 5);
      if (y + h > bottom - chainH + 4) break;
      if (e.id === sel?.id) {
        roundRect(v.g, r.x + inner - 6, y - 2, tw + 12, h - 2, 8);
        v.g.fillStyle = withAlpha(tendencyColor(v, e.tendency), v.th.dark ? 0.2 : 0.11);
        v.g.fill();
      }
      badge(v, r.x + inner + 9, y + 9, 9.5, e.tendency);
      const head = `${speciesName(v, e.id)}: ${tendencyWord(v, e.tendency)}`;
      label(v, head, r.x + inner + 26, y + 9, { size, weight: 750 });
      lines.forEach((l, i) => label(v, l, r.x + inner + 26, y + 9 + (i + 1) * size * 1.25, { size }));
      v.hit(`eff_${e.id}`, { x: r.x + inner - 6, y: y - 2, w: tw + 12, h: h - 2 }, head);
      y += h;
    }
    if (chain && sel) paragraph(v, chain, r.x + inner, bottom - chainH + 4, tw, { size: 13, weight: 650, maxH: chainH });
  });
}

export function drawGone(v: PanelView, r: Rect, s: GoneState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const side = narrow ? 0 : Math.min(286, r.w * 0.38);
  const tabH = 34;
  const panelH = narrow ? Math.round(r.h * 0.34) : 0;
  const webBox: Rect = narrow
    ? { x: pad, y: pad + tabH + gap, w: r.w - 2 * pad, h: r.h - 2 * pad - tabH - panelH - 2 * gap }
    : { x: pad, y: pad, w: r.w - 2 * pad - side - gap, h: r.h - 2 * pad };
  const tabBox: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: tabH } : { x: webBox.x + webBox.w + gap, y: pad, w: side, h: tabH };
  habitatTabs(v, tabBox, s.ort);
  scenery(v, webBox, s.ort);
  const w = layoutWeb(webBox, s.ort);
  const all = cascade(s.ort, s.gone);
  const max = stepsOf(all);
  const steps = v.hide ? 0 : v.still ? max : shownSteps(s.z, max);
  const seen = all.filter((e) => e.step <= steps);
  const byId = new Map(seen.map((e) => [e.id, e]));
  const chosen = s.sel && byId.has(s.sel) ? trace(all, s.sel) : [];
  for (const l of WEBS[s.ort].links) {
    const gone = l.from === s.gone || l.to === s.gone;
    let color = withAlpha(v.th.muted, gone ? 0.5 : 0.75);
    let width = 1.8;
    let flow = !gone;
    for (const e of seen) {
      for (const c of e.causes) {
        if ((l.from === c.via && l.to === e.id) || (l.to === c.via && l.from === e.id)) {
          if (c.via === s.gone || byId.has(c.via)) {
            color = tendencyColor(v, e.tendency);
            width = chosen.includes(e.id) && chosen.includes(c.via) ? 4.6 : 2.8;
            flow = false;
          }
        }
      }
    }
    linkArrow(v, w, l.from, l.to, { color, width, flow, dash: gone ? [4, 5] : l.rare ? [3, 5] : undefined });
  }
  drawNodes(v, w, s.ort, (id) => {
    const e = byId.get(id);
    if (id === s.gone) return { alpha: 0.22, dashed: true, color: v.th.muted };
    return { color: e ? tendencyColor(v, e.tendency) : undefined };
  });
  for (const n of w.nodes.values()) {
    v.hit(`n_${n.id}`, nodeRect(n), speciesName(v, n.id));
    const e = byId.get(n.id);
    if (e) badge(v, n.x + n.s * 0.42, n.y - n.s * 0.34, Math.max(10, n.s * 0.15), e.tendency);
    if (n.id === s.gone) {
      const t = v.tr('gGone');
      const bw = measure(v, t, 13, 750) + 16;
      roundRect(g, n.x - bw / 2, n.y - 11, bw, 22, 9);
      g.fillStyle = v.th.series[1]!;
      g.fill();
      label(v, t, n.x, n.y + 0.5, { size: 13, weight: 750, align: 'center', color: textOn(v.th.series[1]!, v.th) });
    }
  }
  const panel: Rect = narrow
    ? { x: pad, y: r.h - pad - panelH, w: r.w - 2 * pad, h: panelH }
    : { x: tabBox.x, y: tabBox.y + tabH + gap, w: side, h: r.h - 2 * pad - tabH - gap };
  if (!narrow) {
    const decoH = 46;
    decomposers(v, { x: panel.x, y: panel.y + panel.h - decoH, w: side, h: decoH }, s.ort);
    panel.h -= decoH + gap;
  }
  list(v, panel, s, all, seen, inner);
}
