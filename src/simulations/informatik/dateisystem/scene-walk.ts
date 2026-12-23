/** Ansicht „Selbst gehen“: Aufträge, bei denen der Pfad selbst eingegeben wird; jeder Teil wird geprüft. */
import type { Rect } from '../../../sim-core';
import { chip, measure, paragraph, text, type View } from './common';
import { absolutePath, childrenOf, nodeOr, relativePath, ROOT, treeOf, walk, type Lang, type Step, type Tree, type TreeId } from './fs';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { pathBox } from './scene-tree';
import { drawTile } from './tiles';
import { drawTree, type Mark } from './tree-view';

export interface Quest {
  tree: TreeId;
  from: string;
  to: string;
  kind: 'rel' | 'abs';
}
/** Aufträge, nach und nach schwerer. */
export const QUESTS: readonly Quest[] = [
  { tree: 'schule', from: ROOT, to: 'f', kind: 'rel' },
  { tree: 'schule', from: 'b', to: 'h', kind: 'rel' },
  { tree: 'schule', from: 'i', to: 'v', kind: 'rel' },
  { tree: 'spiel', from: 'd', to: 'h', kind: 'rel' },
  { tree: 'schule', from: 'm', to: 'k', kind: 'rel' },
  { tree: 'schule', from: 'e', to: 'h', kind: 'abs' },
  { tree: 'spiel', from: 'k', to: '2', kind: 'rel' },
  { tree: 'schule', from: 'n', to: 'g', kind: 'rel' },
];
export interface WalkView {
  n: number;
  quest: Quest;
  tree: Tree;
  path: string;
  steps: Step[];
  /** Ordner oder Datei, bei der man gerade steht. */
  at: string;
  state: 'empty' | 'way' | 'missing' | 'file' | 'kind' | 'long' | 'ok';
  hidden: boolean;
}
export function walkView(n: number, path: string, lang: Lang): Omit<WalkView, 'hidden'> {
  const quest = QUESTS[Math.min(QUESTS.length, Math.max(1, n)) - 1]!;
  const tree = treeOf(quest.tree);
  const steps = walk(tree, quest.from, path, lang);
  const last = steps.at(-1);
  const at = [...steps].reverse().find((s) => s.at !== null)?.at ?? quest.from;
  let state: WalkView['state'] = 'way';
  if (!last) state = 'empty';
  else if (last.error) state = last.error;
  else if (last.at === quest.to) {
    const isAbs = path.trim().startsWith('/');
    if (isAbs !== (quest.kind === 'abs')) state = 'kind';
    else {
      const best = isAbs ? absolutePath(tree, quest.to, lang) : relativePath(tree, quest.from, quest.to, lang);
      state = path.trim() === best ? 'ok' : 'long';
    }
  }
  return { n: QUESTS.indexOf(quest) + 1, quest, tree, path, steps, at, state };
}
export function walkMessage(tv: Tv, s: WalkView): Message {
  const { tr, lang } = tv;
  const here = nodeOr(s.tree, s.at);
  if (s.state === 'empty') return { text: tr('gEmpty'), tone: 'info' };
  if (s.hidden) return { text: tr('gNoted'), tone: 'info' };
  const part = s.steps.at(-1)!.part;
  switch (s.state) {
    case 'missing':
      return { text: tr('gMissing', { p: part, o: here.name[lang] }), tone: 'no' };
    case 'file':
      return { text: tr('gFile', { o: here.name[lang] }), tone: 'no' };
    case 'kind':
      return { text: tr(s.quest.kind === 'abs' ? 'gWantAbs' : 'gWantRel'), tone: 'no' };
    case 'long':
      return { text: tr('gLong'), tone: 'ok' };
    case 'ok':
      return { text: tr('gOk'), tone: 'ok' };
    default:
      return { text: tr(here.folder ? 'gWay' : 'gWrong', { o: here.name[lang] }), tone: here.folder ? 'info' : 'no' };
  }
}
export interface Button {
  /** `add:` + Teil des Pfads, `back` oder `root`. */
  id: string;
  label: string;
  off?: boolean;
}
/** Knöpfe zum Zusammensetzen: nach oben, Einträge im aktuellen Ordner, zurück. */
export function walkButtons(tv: Tv, s: Omit<WalkView, 'hidden'> & { hidden?: boolean }): Button[] {
  const here = nodeOr(s.tree, s.at);
  // Verdeckt bleiben die Knöpfe an, sonst verrieten sie den Fehler
  const stuck = !s.hidden && (s.state === 'missing' || s.state === 'file');
  const list: Button[] = [
    { id: 'back', label: tv.tr('gBack'), off: s.path === '' },
    { id: 'root', label: '/', off: s.path !== '' },
    { id: 'add:..', label: '..', off: stuck || (!here.folder && !s.hidden) },
  ];
  if (here.folder && !stuck) for (const n of childrenOf(s.tree, here.id)) list.push({ id: `add:${n.name[tv.lang]}`, label: n.name[tv.lang] });
  return list;
}
export function drawWalk(v: View, r: Rect, s: WalkView): void {
  const { tr, lang } = v;
  const wide = !v.compact;
  titleRow(v, tr('gTitle'), r.w, tr('gCount', { k: s.n, n: QUESTS.length }));
  const bottom = footer(v, r, walkMessage(v, s));
  const goal = tr(s.quest.kind === 'abs' ? 'gGoalAbs' : 'gGoalRel', { a: absolutePath(s.tree, s.quest.from, lang), b: nodeOr(s.tree, s.quest.to).name[lang] });
  const x = wide ? 480 : 8;
  const w = r.w - 8 - x;
  let y = 34;
  y += paragraph(v, goal, x, y, w, { size: wide ? 15 : 13.5, weight: 600, maxLines: 5 }) + 8;
  const btn = 46;
  const rows = 2;
  const area: Rect = wide ? { x: 12, y: 36, w: 450, h: bottom - 36 } : { x: 12, y, w: r.w - 20, h: Math.max(40, bottom - y - 42 - rows * (btn + 6) - 6) };
  const marks = new Map<string, Mark>([
    [s.quest.from, { color: warmColor(v), tag: `${tr('tagStart')} ` }],
    [s.quest.to, { color: okColor(v), tag: `${tr('tagGoal')} ` }],
  ]);
  const edges = new Map<string, string>();
  if (!s.hidden) {
    let from = s.quest.from;
    for (const step of s.steps) {
      if (step.at === null) break;
      // Aufwärts gehört die Linie zum alten Eintrag, abwärts zum neuen
      if (step.part === '..') edges.set(from, badColor(v));
      else if (step.part !== '/' && step.part !== '.') edges.set(step.at, mainColor(v));
      from = step.at;
    }
    if (s.at !== s.quest.from && s.at !== s.quest.to) marks.set(s.at, { color: mainColor(v), tag: `${tr('tagHere')} ` });
  }
  drawTree(v, s.tree, area, { marks, edges });
  if (!wide) y = area.y + area.h + 8;
  y += pathBox(v, x, y, w, s.path || '…', wide ? 15 : 13) + 8;
  const cols = 3;
  const bw = (w - 6 * (cols - 1)) / cols;
  walkButtons(v, s).forEach((b, i) => {
    const box: Rect = { x: x + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * (btn + 6), w: bw, h: btn };
    let size = 13;
    while (size > 11 && measure(v, b.label, size, 600) > bw - 8) size -= 0.5;
    chip(v, box, b.label, { size, disabled: b.off });
    if (!b.off) v.hit(b.id, box, b.id === 'back' ? tr('gBack') : tr('labPart', { p: b.label }));
  });
  if (!wide) return;
  y += rows * (btn + 6) + 8;
  if (s.steps.length && !s.hidden) y += drawSteps(v, { x, y, w, h: 0 }, s);
  if (bottom - y > 90) drawTile(v, { x, y, w, h: bottom - y }, 'karte', tr('picKarte'));
}
/** Schritte als Liste: Teil des Pfads und wo man danach steht. */
function drawSteps(v: View, r: Rect, s: WalkView): number {
  const list = s.steps.slice(-5);
  list.forEach((step, i) => {
    const y = r.y + i * 20 + 10;
    const bad = step.at === null;
    text(v, step.part, r.x, y, { size: 13, mono: true, weight: 700, base: 'middle' });
    text(v, bad ? '✗' : `→ ${nodeOr(s.tree, step.at!).name[v.lang]}`, r.x + r.w, y, { size: 13, align: 'right', base: 'middle', color: bad ? badColor(v) : v.th.muted });
  });
  return list.length * 20 + 10;
}
