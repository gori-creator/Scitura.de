/** Ansicht „Bauen“: Bausteine antippen, sie landen an der Marke im Struktogramm; Testfälle prüfen das Ergebnis. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { readTree, runTests, spotsOf, treeParts, usedBlocks, type Job, type Spot, type TestResult } from './build';
import { heading, paragraph, text, type View } from './common';
import { drawNassi, monoMeasure, nassiLayout, type NassiLayout } from './nassi';
import { badColor, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn } from './programs';
import { rowFor } from './draw';
import { drawTile, type ImageKey } from './tiles';

/** Bild zum Auftrag, in der Reihenfolge der Aufträge. */
const JOB_TILES: readonly ImageKey[] = ['zollstock', 'fahrkarten', 'weiche', 'abakus', 'bausteine', 'lupe', 'eierkarton', 'fliesen'];
const jobTile = (no: number): ImageKey => JOB_TILES[(no - 1) % JOB_TILES.length]!;

export interface BuildView {
  no: number;
  job: Job;
  raw: string;
  /** Marke: Nummer der Einfügestelle. */
  at: number;
  /** Ergebnis nach „Testen“, sonst `null`. */
  results: TestResult[] | null;
}
export function buildView(no: number, job: Job, raw: string, at: number, tested: boolean): BuildView {
  const spots = spotsOf(job, readTree(job, raw));
  return { no, job, raw, at: Math.min(Math.max(0, at), spots.length - 1), results: tested ? runTests(job, raw) : null };
}
export const showValue = (out: readonly string[]): string => out.join(', ').replace(/-/g, '−') || '–';

export function buildMessage(v: Tv, s: BuildView): Message {
  const left = s.job.blocks.length - usedBlocks(readTree(s.job, s.raw)).length;
  if (s.results) {
    const ok = s.results.filter((t) => t.ok).length;
    const n = s.results.length;
    if (ok === n) return { text: v.tr('bAll', { n }), tone: 'ok' };
    const bad = s.results.find((t) => !t.ok)!;
    if (bad.fault === 'endless') return { text: v.tr('bEndless'), tone: 'no' };
    if (bad.fault) return { text: v.tr('bName'), tone: 'no' };
    if (!bad.got!.length) return { text: v.tr('bNothing'), tone: 'no' };
    return { text: v.tr('bSome', { k: ok, n, i: showValue(bad.input.map(String)), g: showValue(bad.got!), w: showValue(bad.want) }), tone: 'no' };
  }
  if (!s.raw) return { text: v.tr('bStart'), tone: 'info' };
  return { text: v.tr(!left ? 'bFull' : usedBlocks(readTree(s.job, s.job.solution)).length < s.job.blocks.length ? 'bGoExtra' : 'bGo', { k: left }), tone: 'info' };
}

/** Lage der Marke: waagrechter Strich zwischen zwei Blöcken oder leeres Feld. */
function markAt(layout: NassiLayout, spot: Spot, r: Rect): Rect {
  const box = (b: number) => layout.boxes.find((q) => q.kind !== 'empty' && q.id === b + 1)!;
  if (spot.index > 0) {
    const f = box(spot.list[spot.index - 1]!.b).full;
    return { x: f.x, y: f.y + f.h, w: f.w, h: 0 };
  }
  if (spot.list.length) {
    const f = box(spot.list[0]!.b).full;
    return { x: f.x, y: f.y, w: f.w, h: 0 };
  }
  const slot = layout.boxes.find((q) => q.kind === 'empty' && q.id === (spot.owner ? spot.owner.b + 1 : 0) && q.branch === spot.branch);
  return slot?.head ?? r;
}

export function drawBuild(v: View, r: Rect, s: BuildView): void {
  const wide = !v.compact;
  const { job } = s;
  titleRow(v, v.tr('bTitle', { n: s.no, x: job.name[v.lang] }), r.w, wide ? v.tr('bInputs', { l: codeIn(job.inputs.join(', '), v.lang) }) : '');
  const bottom = footer(v, r, buildMessage(v, s));
  const goalH = paragraph(v, job.goal[v.lang], 8, 28, r.w - 16, { size: wide ? 14 : 12.5, maxLines: 3 });
  const top = 34 + goalH;
  const tree = readTree(job, s.raw);
  const parts = treeParts(job, tree, v.lang);
  const used = new Set(usedBlocks(tree));
  const free = job.blocks.map((_, b) => b).filter((b) => !used.has(b));
  const testsH = 22 * (job.tests.length + 1) + 4;
  const area: Rect = wide ? { x: 8, y: top + 18, w: 350, h: bottom - top - 18 } : { x: 8, y: top, w: r.w - 16, h: 0 };
  if (wide) heading(v, v.tr('fNassi'), 8, top + 11);

  /* Struktogramm mit Marke */
  const spots = spotsOf(job, tree);
  const spot = spots[s.at]!;
  const rowH = wide ? rowFor(v, parts, area.w, area.h, 46) : 46;
  const layout = nassiLayout(parts, area.x, area.y, area.w, { measure: monoMeasure(v), rowH, max: 14 });
  drawNassi(v, layout, { active: 0 });
  for (const b of layout.boxes) {
    if (b.kind === 'empty') v.hit(`e-${b.id}-${b.branch}`, b.head, v.tr('bSlot'));
    else v.hit(`n-${b.id - 1}`, b.head, v.tr('bPlaced', { t: b.text }));
  }
  const m = markAt(layout, spot, area);
  const g = v.g;
  const col = warmColor(v);
  g.save();
  g.strokeStyle = col;
  g.fillStyle = col;
  if (m.h) {
    g.fillStyle = withAlpha(col, 0.2);
    g.fillRect(m.x + 2, m.y + 2, m.w - 4, m.h - 4);
    g.setLineDash([6, 4]);
    g.lineWidth = 2;
    g.strokeRect(m.x + 3, m.y + 3, m.w - 6, m.h - 6);
  } else {
    g.fillRect(m.x, m.y - 2.5, m.w, 5);
    g.beginPath();
    g.moveTo(m.x + 1, m.y - 8);
    g.lineTo(m.x + 12, m.y);
    g.lineTo(m.x + 1, m.y + 8);
    g.fill();
  }
  g.restore();
  if (m.h) text(v, v.tr('bHere'), m.x + m.w / 2, m.y + m.h / 2, { size: m.w < 90 ? 11 : 12.5, weight: 700, align: 'center', base: 'middle' });

  // Solange das Struktogramm klein ist, bleibt unten Platz für das Bild zum Auftrag
  const pic = Math.min(190, bottom - area.y - layout.h - 16);
  if (wide && pic > 90) drawTile(v, { x: area.x, y: bottom - pic, w: area.w, h: pic }, jobTile(s.no));

  /* Vorrat an Bausteinen */
  const tx = wide ? 376 : 8;
  const tw = r.w - tx - 8;
  let ty = wide ? top + 18 : area.y + layout.h + 30;
  heading(v, v.tr('bStock'), tx, ty - 7);
  const cols = 2;
  const cw = (tw - 6 * (cols - 1)) / cols;
  free.forEach((b, i) => {
    const block = job.blocks[b]!;
    const box: Rect = { x: tx + (i % cols) * (cw + 6), y: ty + Math.floor(i / cols) * 50, w: cw, h: 46 };
    const label = codeIn(block.text, v.lang);
    const ctl = block.kind !== 'act' && block.kind !== 'io';
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 6);
    g.fillStyle = withAlpha(ctl ? v.th.series[block.kind.startsWith('if') ? 3 : 2]! : v.th.series[0]!, v.th.dark ? 0.22 : 0.1);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.stroke();
    g.restore();
    const mono = monoMeasure(v);
    let size = 13.5;
    while (size > 11 && mono(label, size) > cw - 10) size -= 0.5;
    const two = mono(label, size) > cw - 10;
    // Lange Schleifenköpfe brechen vor „in“ um
    const lines = block.kind === 'ifelse' ? [label, v.tr('bElse')] : two ? label.split(/ (?=in )/) : [label];
    lines.forEach((ln, k) =>
      text(v, ln, box.x + box.w / 2, box.y + box.h / 2 + (k - (lines.length - 1) / 2) * 17, {
        size: k && block.kind === 'ifelse' ? 11.5 : size,
        mono: !(k && block.kind === 'ifelse'),
        align: 'center',
        base: 'middle',
        weight: k ? 400 : 600,
      }),
    );
    v.hit(`b-${b}`, box, v.tr('bTake', { t: label }));
  });
  if (!free.length) text(v, v.tr('bEmpty'), tx, ty + 16, { size: 12.5, color: v.th.muted });
  ty += Math.max(24, Math.ceil(free.length / cols) * 50) + 6;

  /* Testfälle */
  const y0 = wide ? Math.max(ty, bottom - testsH) : bottom - testsH;
  if (y0 < ty - 8) return;
  drawTests(v, { x: tx, y: y0, w: tw, h: testsH }, s);
}

function drawTests(v: View, r: Rect, s: BuildView): void {
  const { job } = s;
  const cx = [0.02, 0.36, 0.62, 0.97].map((k) => r.x + r.w * k);
  const head = { size: 12, weight: 700, color: v.th.muted } as const;
  text(v, v.tr('bIn', { l: codeIn(job.inputs.join(', '), v.lang) }), cx[0]!, r.y + 14, head);
  text(v, v.tr('bWant'), cx[1]!, r.y + 14, head);
  text(v, v.tr('bGot'), cx[2]!, r.y + 14, head);
  const want = runTests(job, job.solution);
  job.tests.forEach((input, i) => {
    const y = r.y + 22 * (i + 1);
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, i % 2 ? 0.02 : 0.05);
    v.g.fillRect(r.x, y, r.w, 21);
    v.g.restore();
    const mid = y + 11;
    const o = { size: 13, mono: true, base: 'middle' as const };
    text(v, input.map((x) => v.fmt.num(x, 0)).join(', '), cx[0]!, mid, o);
    text(v, showValue(want[i]!.want), cx[1]!, mid, o);
    const t = s.results?.[i];
    if (!t) return;
    const got = t.got ? showValue(t.got) : v.tr('bFault');
    text(v, got.length > 12 ? `${got.slice(0, 11)}…` : got, cx[2]!, mid, { ...o, weight: 700 });
    text(v, t.ok ? '✓' : '✗', cx[3]!, mid, { size: 15, weight: 700, align: 'right', base: 'middle', color: t.ok ? okColor(v) : badColor(v) });
  });
}
