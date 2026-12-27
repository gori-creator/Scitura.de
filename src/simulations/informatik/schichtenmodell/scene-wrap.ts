/**
 * Ansicht „Verpacken“: die Geräte mit ihren Schichten, der Rahmen mit seinen
 * Köpfen, die Felder des gewählten Teils und die Adressen je Abschnitt.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, banner, box, infoColor, layerColor, line, measure, paragraph, text, wrap, type View } from './common';
import { ETH_HEADER, ETH_TRAILER, fields, HEADER_IDS, HEADER_LAYER, IP_HEADER, LAYERS, path, sections, transportHeader, type HeaderId, type Packet, type WrapStep } from './model';
import { maybeTile, type ImageKey } from './tiles';

export interface WrapState {
  steps: readonly WrapStep[];
  /** 1-basiert. */
  step: number;
  routers: number;
  /** Gewählter Teil; leer: der gerade bearbeitete. */
  part: HeaderId | '';
  hidden: boolean;
  /** Verdeckt: „Weiter“ wurde versucht und ist gesperrt. */
  blocked?: boolean;
}

export const current = (s: WrapState): WrapStep => s.steps[s.step - 1]!;

export const shownPart = (s: WrapState): HeaderId => s.part || current(s).part || (current(s).packet.parts.has('l') ? 'l' : 'd');

/** Name eines Teils, z. B. „TCP-Kopf“. */
export function partName(v: Pick<View, 'tr'>, part: HeaderId, p: Packet): string {
  if (part === 'd') return v.tr('partData', { p: p.app.protocol });
  if (part === 't') return v.tr('partTransport', { p: p.app.transport.toUpperCase() });
  return v.tr(part === 'i' ? 'partIp' : part === 'l' ? 'partLink' : 'partFcs');
}

/** Satz zum aktuellen Schritt. */
export function wrapMessage(v: Pick<View, 'tr' | 'lang'>, s: WrapState): string {
  if (s.hidden && s.blocked) return v.tr('locked');
  if (s.hidden && s.step > 1) return v.tr('think');
  const step = current(s);
  const way = path(s.routers);
  const here = way[step.at]!.name[v.lang];
  const p = step.packet;
  const vars = { d: here, p: p.app.protocol, t: p.app.transport.toUpperCase(), port: p.app.port, k: step.section, n: way[Math.min(way.length - 1, step.at + 1)]!.name[v.lang] };
  if (step.kind === 'write') return v.tr('wWrite', vars);
  if (step.kind === 'add') return v.tr(step.part === 't' ? (p.app.transport === 'tcp' ? 'wAddTcp' : 'wAddUdp') : step.part === 'i' ? 'wAddIp' : 'wAddLink', vars);
  if (step.kind === 'send') return v.tr('wSend', vars);
  if (step.kind === 'check') return v.tr('wCheck', vars);
  if (step.kind === 'done') return v.tr('wDone', vars);
  if (step.part === 'i') return v.tr(step.at === way.length - 1 ? 'wIpEnd' : 'wIpRouter', vars);
  return v.tr('wPort', vars);
}

/** Segmentbreiten in Anteilen. */
const WEIGHT: Record<HeaderId, number> = { l: 1.25, i: 0.9, t: 0.9, d: 1.7, f: 0.75 };

function segmentLabel(v: View, id: HeaderId, p: Packet): [string, string] {
  if (id === 'd') return [p.app.protocol, `${new TextEncoder().encode(p.text).length} B`];
  if (id === 't') return [p.app.transport.toUpperCase(), `${transportHeader(p.app.transport)} B`];
  if (id === 'i') return ['IP', `${IP_HEADER} B`];
  if (id === 'l') return ['Ethernet', `${ETH_HEADER} B`];
  return [v.tr('fcsShort'), `${ETH_TRAILER} B`];
}

/** Rahmen als Kette von Teilen; fehlende Teile gestrichelt. */
function drawFrame(v: View, r: Rect, s: WrapState): void {
  const p = current(s).packet;
  const sum = HEADER_IDS.reduce((n, id) => n + WEIGHT[id], 0);
  const gap = 3;
  const unit = (r.w - gap * (HEADER_IDS.length - 1)) / sum;
  let x = r.x;
  const chosen = shownPart(s);
  for (const id of HEADER_IDS) {
    const w = WEIGHT[id] * unit;
    const seg: Rect = { x, y: r.y, w, h: r.h };
    x += w + gap;
    if (!p.parts.has(id)) {
      box(v, seg, { dash: [4, 4], fill: v.th.bg, alpha: 0 });
      continue;
    }
    const col = layerColor(v, HEADER_LAYER[id]);
    box(v, seg, { fill: col, alpha: id === chosen ? 0.42 : 0.16, stroke: col, width: id === chosen ? 3 : 1.2 });
    const [name, size] = segmentLabel(v, id, p);
    text(v, name, seg.x + seg.w / 2, seg.y + seg.h / 2 - 8, { size: 13, weight: 700, align: 'center', base: 'middle' });
    text(v, size, seg.x + seg.w / 2, seg.y + seg.h / 2 + 9, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    v.hit(`part-${id}`, seg, partName(v, id, p));
  }
}

/** Geräte mit ihren Schichten; gibt die Unterkante zurück. */
/** `tight`: wenig Höhe, deshalb flachere Schichten und einzeilige Abschnitte. */
function drawColumns(v: View, r: Rect, s: WrapState, tight: boolean): number {
  const way = path(s.routers);
  const step = current(s);
  const gap = v.compact ? 10 : 26;
  const colW = (r.w - gap * (way.length - 1)) / way.length;
  const rowH = tight ? 25 : v.compact ? 32 : 31;
  const top = r.y + 18;
  const sending = step.kind === 'send';
  way.forEach((d, i) => {
    const x = r.x + i * (colW + gap);
    text(v, d.name[v.lang], x + colW / 2, r.y + 12, { size: 12.5, weight: 700, align: 'center' });
    const router = i > 0 && i < way.length - 1;
    LAYERS.forEach((layer, k) => {
      if (router && k < 2) return;
      const rr: Rect = { x, y: top + k * (rowH + 4), w: colW, h: rowH };
      const active = !sending && i === step.at && k === step.layer;
      const col = layerColor(v, k);
      box(v, rr, { fill: col, alpha: active ? 0.45 : 0.08, stroke: active ? col : withAlpha(col, 0.55), width: active ? 3 : 1 });
      const name = measure(v, layer.name[v.lang], 12, 700) <= rr.w - 10 ? layer.name[v.lang] : layer.short[v.lang];
      text(v, name, rr.x + rr.w / 2, rr.y + rr.h / 2 + 0.5, { size: 12, weight: active ? 700 : 500, align: 'center', base: 'middle' });
    });
    if (router) {
      const note = v.tr('routerNote');
      const lines = wrap(v, note, colW - 4, 12);
      lines.slice(0, 4).forEach((ln, k) => text(v, ln, x + colW / 2, top + 16 + k * 15, { size: 12, align: 'center', color: v.th.muted }));
    }
  });
  const bottom = top + 4 * (rowH + 4) - 4;
  // Leitungen zwischen den Netzzugangsschichten, darunter die Abschnitte
  for (let i = 0; i + 1 < way.length; i++) {
    const x1 = r.x + i * (colW + gap) + colW / 2;
    const x2 = x1 + colW + gap;
    const y = bottom + 12;
    const on = sending && i === step.at;
    const col = on ? infoColor(v) : withAlpha(v.th.text, 0.35);
    line(v, x1, bottom, x1, y, col, on ? 3 : 1.5);
    line(v, x2, bottom, x2, y, col, on ? 3 : 1.5);
    if (on) arrow(v, x1, y, x2, y, col, 3);
    else line(v, x1, y, x2 - (i + 2 < way.length ? 6 : 0), y, col, 1.5);
    text(v, v.tr('section', { k: i + 1 }), (x1 + x2) / 2, y + 16, { size: 12, align: 'center', color: on ? v.th.text : v.th.muted, weight: on ? 700 : 400 });
  }
  return bottom + 34;
}

function drawDetails(v: View, x: number, y: number, w: number, s: WrapState): number {
  const p = current(s).packet;
  const part = shownPart(s);
  const y0 = y;
  const layer = HEADER_LAYER[part];
  y += paragraph(v, `${partName(v, part, p)} · ${v.tr('layerOf', { s: LAYERS[layer]!.name[v.lang] })}`, x, y, w, { size: 13.5, weight: 700 }) + 4;
  if (!p.parts.has(part)) return y - y0 + paragraph(v, v.tr('partGone'), x, y, w, { size: 13, color: v.th.muted });
  const list = fields(part, p, 1, s.hidden);
  const keyW = Math.min(w * 0.48, Math.max(...list.map((f) => measure(v, f.name[v.lang], 12.5))) + 12);
  for (const f of list) {
    text(v, f.name[v.lang], x, y + 13, { size: 12.5, color: v.th.muted });
    const mono = part === 'l' || part === 'i' || part === 't';
    const lines = wrap(v, f.value[v.lang], w - keyW, 12.5, 600, mono);
    lines.forEach((ln, k) => text(v, ln, x + keyW, y + 13 + k * 17, { size: 12.5, weight: 600, mono }));
    y += lines.length * 17 + 2;
  }
  return y - y0;
}

function sectionRows(v: View, x: number, y: number, w: number, s: WrapState, tight: boolean): number {
  const y0 = y;
  const way = path(s.routers);
  const now = current(s).section;
  y += paragraph(v, v.tr('addrTitle'), x, y, w, { size: 13.5, weight: 700 }) + 4;
  const first = sections(s.routers)[0]!;
  text(v, `IP ${s.hidden ? '?' : first.srcIp} → ${s.hidden ? '?' : first.dstIp}`, x, y + 12, { size: 12, mono: true, weight: 700 });
  y += 19;
  const q = (m: string) => (s.hidden ? '?' : m.slice(-8));
  for (const sec of sections(s.routers)) {
    const h = tight ? 22 : 40;
    const active = sec.section === now;
    box(v, { x, y, w, h }, { fill: active ? infoColor(v) : undefined, alpha: 0.12, stroke: active ? infoColor(v) : undefined, width: active ? 2 : 1 });
    const mac = `MAC ${q(sec.srcMac)} → ${q(sec.dstMac)}`;
    if (tight) {
      text(v, v.tr('section', { k: sec.section }), x + 6, y + 15.5, { size: 12, weight: 700 });
      text(v, mac, x + w - 5, y + 15.5, { size: 12, mono: true, align: 'right' });
    } else {
      text(v, v.tr('sectionFrom', { k: sec.section, a: way[sec.section - 1]!.name[v.lang], b: way[sec.section]!.name[v.lang] }), x + 8, y + 16, { size: 12.5, weight: 700 });
      text(v, mac, x + 8, y + 33, { size: 12, mono: true });
    }
    y += h + (tight ? 3 : 5);
  }
  return y - y0;
}

const TILE_FOR: Record<string, ImageKey> = { a: 'laptop', r1: 'router', r2: 'router', b: 'server' };

export function drawWrapView(v: View, r: Rect, s: WrapState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const step = current(s);
  text(v, v.tr(v.compact ? 'wTitleShort' : 'wTitle'), x, 22, { size: v.compact ? 14.5 : 16, weight: 700 });
  text(v, v.tr('stepShort', { i: s.step, n: s.steps.length }), r.w - pad, 22, { size: 12.5, color: v.th.muted, align: 'right' });
  const tileW = v.compact ? 0 : Math.min(200, w * 0.24);
  const colW = w - (tileW ? tileW + 16 : 0);
  const tight = r.h < (v.compact ? 660 : 500);
  let y = drawColumns(v, { x, y: 34, w: colW, h: 0 }, s, tight);
  const key = TILE_FOR[path(s.routers)[step.at]!.id]!;
  if (tileW) maybeTile(v, { x: x + colW + 16, y: 46, w: tileW, h: y - 62 }, key, v.tr(`cap_${key}`));
  y += 2;
  drawFrame(v, { x, y, w, h: tight ? 40 : 46 }, s);
  y += tight ? 45 : 54;
  y += banner(v, x, y, w, wrapMessage(v, s), step.kind === 'done' ? 'ok' : 'info') + (tight ? 6 : 10);
  if (v.compact) {
    y += drawDetails(v, x, y, w, s) + 10;
    y += sectionRows(v, x, y, w, s, tight) + 2;
    if (!s.hidden && r.h - y > 60) y += paragraph(v, v.tr('macShort'), x, y, w, { size: 12, color: v.th.muted }) + 8;
    maybeTile(v, { x, y, w, h: Math.min(130, r.h - y - 8) }, key, '', 70);
  } else {
    const half = (w - 18) / 2;
    const hd = drawDetails(v, x, y, half, s);
    sectionRows(v, x + half + 18, y, half, s, tight);
    if (tight) return;
    const note = s.hidden ? 0 : paragraph(v, v.tr('macShort'), x, y + hd + 6, half, { size: 12, color: v.th.muted }) + 8;
    maybeTile(v, { x, y: y + hd + 6 + note, w: half, h: Math.min(130, r.h - y - hd - note - 14) }, step.packet.parts.has('l') ? 'matroschka' : 'umschlag', '', 70);
  }
}

