/** Ansicht „Selbst bauen“: Ast wählen, Frage wählen, bis alle Äste sortenrein sind. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { isPureNode, treeLeaves, treeNodeAt, treeQuestionCount, type DecisionNode } from '../../../sim-core/info';
import { chip, heading, measure, paragraph, text, wrap, type View } from './common';
import type { DataItem, DataSet } from './datasets';
import { countText, learn, MAX_DEPTH, offers, questionText, shortQuestion, type Offer } from './model';
import { drawPictures } from './tiles';
import { banner, countBar, drawTree, legend, mainColor, marker, titleRow, type Message, type TreeLook, type Tv } from './scene-parts';

export interface HandState {
  tree: DecisionNode;
  /** Gewählter Ast. */
  path: string;
  wishes: ReadonlyMap<number, number>;
  /** Aufteilung jeder Frage vorab zeigen? */
  preview: boolean;
}

export function handMessage(v: Tv, ds: DataSet, s: HandState): Message {
  const node = treeNodeAt(s.tree, s.path)!;
  const open = treeLeaves(s.tree).filter((n) => !isPureNode(n));
  const wrong = open.reduce((n, l) => n + l.rows.length - Math.max(...l.counts), 0);
  if (!open.length) {
    const n = treeQuestionCount(s.tree);
    if (ds.id === 'obst') return { text: v.tr('hDoneFree', { n }), tone: 'ok' };
    // Bei den kleinen Datensätzen kommt auch das Verfahren nicht mit weniger aus
    return { text: v.tr(n > treeQuestionCount(learn(ds, { maxDepth: MAX_DEPTH }).tree) ? 'hDoneMore' : 'hDone', { n }), tone: 'ok' };
  }
  const list = countText(ds, node.counts, v.lang);
  if (node.question) return { text: v.tr('hAsked', { list, q: questionText(ds, node.question, v.lang, v.fmt) }), tone: 'info' };
  if (isPureNode(node)) return { text: v.tr('hPure', { list, n: open.length }), tone: 'info' };
  if (node.path.length >= MAX_DEPTH) return { text: v.tr('hDeep', { n: MAX_DEPTH }), tone: 'no' };
  return { text: v.tr('hMixed', { list, w: wrong }), tone: 'info' };
}

export function drawHand(v: View, r: Rect, ds: DataSet, s: HandState): void {
  const node = treeNodeAt(s.tree, s.path)!;
  titleRow(v, v.tr('hTitle'), r.w, v.tr('hCount', { n: treeQuestionCount(s.tree) }));
  const m = handMessage(v, ds, s);
  if (!v.compact) {
    const pw = 300;
    const tx = r.w - pw - 8;
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const h = r.h - bh - 50;
    legend(v, ds, 8, 42);
    drawGrowing(v, { x: 8, y: 56, w: tx - 22, h: h - 24 }, ds, s, { selected: s.path, tap: true, open: true });
    drawPanel(v, { x: tx, y: 34, w: pw, h }, ds, node, s);
    return;
  }
  legend(v, ds, 8, 36);
  const rows = ds.features.length;
  const listH = rows * 50;
  const bh = banner(v, 8, r.h - 66, r.w - 16, m, 58);
  const listY = r.h - bh - 14 - listH;
  const navY = listY - 54;
  drawGrowing(v, { x: 6, y: 48, w: r.w - 12, h: navY - 56 }, ds, s, { selected: s.path, tap: true, open: true });
  drawNav(v, { x: 8, y: navY, w: r.w - 16, h: 46 }, s.tree, s.path);
  if (node.question) {
    drawRemove(v, { x: 8, y: listY, w: r.w - 16, h: 46 }, ds, node);
    if (listH > 140) drawPictures(v, { x: 8, y: listY + 56, w: r.w - 16, h: listH - 62 }, imagesOf(node.rows), 4);
  } else if (isPureNode(node)) {
    const h = paragraph(v, `${v.tr('hNames')} ${names(node.rows as readonly DataItem[], v)}`, 10, listY + 4, r.w - 20, { size: 13.5, maxLines: Math.floor(listH / 20) });
    if (listH - h > 90) drawPictures(v, { x: 8, y: listY + h + 14, w: r.w - 16, h: listH - h - 20 }, imagesOf(node.rows), 2);
  } else drawOffers(v, { x: 8, y: listY, w: r.w - 16, h: listH }, 50, ds, node, s);
}

/** Baum; solange noch keine Frage gestellt ist, liegen die Beispiele als Bilder darüber. */
export function drawGrowing(v: View, r: Rect, ds: DataSet, s: Pick<HandState, 'tree'>, look: TreeLook): void {
  if (s.tree.question || r.h < 130) {
    drawTree(v, r, ds, s.tree, look);
    return;
  }
  const low = v.compact ? 56 : 84;
  drawPictures(v, { ...r, h: r.h - low - 4 }, imagesOf(s.tree.rows), v.compact ? 6 : 4);
  drawTree(v, { ...r, y: r.y + r.h - low, h: low }, ds, s.tree, look);
}
const imagesOf = (rows: DecisionNode['rows']) => (rows as readonly DataItem[]).map((r) => r.image);

const names = (rows: readonly DataItem[], v: Tv): string => rows.map((r) => r.name[v.lang]).join(', ');

/** Knöpfe zum Wandern im Baum (wichtig, wenn die Äste auf dem Handy schmal werden). */
export function drawNav(v: View, r: Rect, tree: DecisionNode, path: string): void {
  const node = treeNodeAt(tree, path)!;
  const items: [string, string, boolean][] = [
    ['nav-up', v.tr('navUp'), path !== ''],
    ['nav-j', v.tr('navYes'), node.question !== null],
    ['nav-n', v.tr('navNo'), node.question !== null],
    ['nav-mixed', v.tr('navMixed'), true],
  ];
  const w = (r.w - 3 * 6) / 4;
  items.forEach(([id, label, on], i) => {
    const b: Rect = { x: r.x + i * (w + 6), y: r.y, w, h: r.h };
    chip(v, b, label, { disabled: !on, size: 12.5 });
    if (on) v.hit(id, b, label);
  });
}

function drawPanel(v: View, r: Rect, ds: DataSet, node: DecisionNode, s: HandState): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
  const x = r.x + 10;
  const w = r.w - 20;
  heading(v, v.tr('hBranch', { n: node.rows.length }), x, r.y + 18);
  let y = r.y + 25;
  // Bei vielen Beispielen reichen die Zahlen
  if (node.rows.length <= 12) y += drawNames(v, x, y, w, node.rows as readonly DataItem[]) + 6;
  else y += paragraph(v, countText(ds, node.counts, v.lang), x, y, w, { size: 13.5, weight: 600 }) + 6;
  if (node.question) {
    drawRemove(v, { x, y: y + 4, w, h: 44 }, ds, node);
    y += 62;
    drawPictures(v, { x, y, w, h: r.y + r.h - y - 10 }, imagesOf(node.rows), 3);
    return;
  }
  if (isPureNode(node)) {
    y += paragraph(v, v.tr('hPureNote'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 12;
    drawPictures(v, { x, y, w, h: r.y + r.h - y - 10 }, imagesOf(node.rows), 2);
    return;
  }
  const rowH = Math.min(56, (r.y + r.h - y - 22) / ds.features.length);
  heading(v, v.tr('hAskWhich'), x, y + 11);
  drawOffers(v, { x, y: y + 17, w, h: 0 }, rowH, ds, node, s);
  y += 17 + ds.features.length * rowH + 10;
  // Am Anfang stehen die Bilder schon über dem Baum
  if (node.path && r.y + r.h - y > 110) drawPictures(v, { x, y, w, h: r.y + r.h - y - 10 }, imagesOf(node.rows), 2);
}

/** Beispiele als Zeichen mit Namen, fließend umbrochen; gibt die Höhe zurück. */
export function drawNames(v: View, x: number, y: number, w: number, rows: readonly DataItem[]): number {
  let cx = x;
  let cy = y + 9;
  for (const row of rows) {
    const s = row.name[v.lang];
    const need = 14 + measure(v, s, 12) + 9;
    if (cx > x && cx + need > x + w) {
      cx = x;
      cy += 18;
    }
    marker(v, row.label, cx + 5, cy, 4);
    text(v, s, cx + 13, cy + 0.5, { size: 12, base: 'middle' });
    cx += need;
  }
  return cy + 9 - y;
}

function drawRemove(v: View, r: Rect, ds: DataSet, node: DecisionNode): void {
  chip(v, r, v.tr('hRemove', { q: shortQuestion(ds, node.question!, v.lang, v.fmt) }), { size: 13 });
  v.hit('cut', r, v.tr('hRemove', { q: questionText(ds, node.question!, v.lang, v.fmt) }));
}

/** Eine Zeile je Merkmal: Frage, bei Messwerten − und +, dazu die Aufteilung als zwei Balken. */
export function drawOffers(v: View, r: Rect, rowH: number, ds: DataSet, node: DecisionNode, s: Pick<HandState, 'wishes' | 'preview'>): void {
  offers(ds, node.rows as DataItem[], s.wishes).forEach((o, i) => drawOffer(v, { x: r.x, y: r.y + i * rowH, w: r.w, h: rowH - 4 }, ds, o, s.preview));
}

function drawOffer(v: View, r: Rect, ds: DataSet, o: Offer, preview: boolean): void {
  const g = v.g;
  const th = v.th;
  const f = o.question.feature;
  const step = o.limits.length > 1;
  const side = v.compact ? 46 : 32;
  const box: Rect = step ? { x: r.x + side + 4, y: r.y, w: r.w - 2 * side - 8, h: r.h } : r;
  if (step) {
    const at = o.limits.indexOf(o.question.limit!);
    for (const [id, label, x, on] of [
      ['less', '−', r.x, at > 0],
      ['more', '+', r.x + r.w - side, at < o.limits.length - 1],
    ] as const) {
      const b: Rect = { x, y: r.y, w: side, h: r.h };
      chip(v, b, label, { size: 18, disabled: !on });
      if (on) v.hit(`${id}-${f}`, b, v.tr(id === 'less' ? 'hLess' : 'hMore', { f: ds.features[f]!.ask[v.lang] }));
    }
  }
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 8);
  g.fillStyle = withAlpha(o.useful ? mainColor(v) : th.text, th.dark ? 0.12 : 0.05);
  g.fill();
  g.strokeStyle = o.useful ? withAlpha(mainColor(v), 0.6) : withAlpha(th.text, 0.18);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  const q = questionText(ds, o.question, v.lang, v.fmt);
  const size = measure(v, q, 13.5, 600) <= box.w - 16 ? 13.5 : 12;
  const split = preview && box.h >= 34;
  const ty = split ? box.y + box.h * 0.29 : box.y + box.h / 2;
  text(v, wrap(v, q, box.w - 12, size, 600)[0]!, box.x + 9, ty + 0.5, { size, weight: 600, base: 'middle', color: o.useful ? th.text : th.muted });
  if (split) {
    const y = box.y + box.h * 0.55;
    const h = Math.min(15, box.h * 0.36);
    if (!o.useful) text(v, v.tr('hSame'), box.x + 9, y + h / 2, { size: 11.5, base: 'middle', color: th.muted });
    else {
      drawSplit(v, { x: box.x + 9, y, w: box.w - 18, h }, o.rating.yes, o.rating.no);
    }
  }
  if (o.useful) v.hit(`ask-${f}`, box, `${q} ${preview ? `${v.tr('yes')}: ${countText(ds, o.rating.yes, v.lang)}; ${v.tr('no')}: ${countText(ds, o.rating.no, v.lang)}` : ''}`);
}

/** Aufteilung einer Frage: Balken für „ja“ und Balken für „nein“ nebeneinander. */
export function drawSplit(v: View, r: Rect, yes: readonly number[], no: readonly number[]): void {
  const lab = Math.max(measure(v, v.tr('yes'), 11.5, 700), measure(v, v.tr('no'), 11.5, 700)) + 5;
  const half = (r.w - 8) / 2;
  [yes, no].forEach((counts, k) => {
    const x = r.x + k * (half + 8);
    text(v, v.tr(k ? 'no' : 'yes'), x, r.y + r.h / 2 + 0.5, { size: 11.5, weight: 700, base: 'middle', color: v.th.muted });
    countBar(v, counts, { x: x + lab, y: r.y, w: half - lab, h: r.h });
  });
}
