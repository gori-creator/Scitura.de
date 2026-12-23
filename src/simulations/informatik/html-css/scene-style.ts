/** Ansicht „Gestaltung“: dieselbe Seite mit austauschbaren CSS-Regeln. */
import type { Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { drawCode } from './code';
import { compute, matched, parseCss, PROPS, type Prop, type Rule, type Value } from './css';
import { CLASS_NAME, DOCS, docView, SHEETS, sheetId, type DocView, type SheetId } from './data';
import { titleOf } from './dom';
import type { Lang } from './common';
import { drawPage, frameElement, tapPage } from './page';
import { footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { tagText } from './scene-struct';
import { drawTile } from './tiles';

export const TARGETS = ['aus', 'body', 'h1', 'p', 'li', 'strong', 'klasse'] as const;
export interface StyleView extends DocView {
  sheet: SheetId;
  css: string[];
  rules: Rule[];
  /** Zeile der eigenen Regel oder −1. */
  own: number;
  ownRule: Rule | null;
  /** Von der eigenen Regel getroffene Elemente (Nummern ab 0). */
  hits: number[];
  prop: Prop;
  value: Value;
}
export interface StyleState extends StyleView {
  hidden: boolean;
}
export const propId = (s: string): Prop => PROPS.find((p) => p === s) ?? 'color';
/** Wert der eigenen Regel aus den drei Reglern. */
export const ownValue = (prop: Prop, color: string, size: number, align: string): string => (prop === 'font-size' ? `${Math.round(size)}px` : prop === 'text-align' ? align : color);

export function styleView(doc: string, sheet: string, target: string, prop: string, value: string, sel: number, lang: Lang): StyleView {
  const d = docView(doc, 'ohne', sel, lang);
  const id = sheetId(sheet);
  const p = propId(prop);
  const css = SHEETS[id].map((s) => s.replace('.wichtig', `.${CLASS_NAME[lang]}`));
  let own = -1;
  if (target !== 'aus' && (TARGETS as readonly string[]).includes(target)) {
    own = css.length;
    css.push(`${target === 'klasse' ? `.${CLASS_NAME[lang]}` : target} { ${p}: ${value}; }`);
  }
  const rules = parseCss(css.join('\n'));
  const ownRule = rules.find((r) => r.line === own) ?? null;
  return { ...d, sheet: id, css, rules, own, ownRule, hits: ownRule ? matched(ownRule.selector, d.dom.root).map((e) => d.els.indexOf(e)) : [], prop: p, value: compute(rules, d.els[d.sel]!, p) };
}
export function originText(v: Tv, s: StyleView): string {
  const { from, rule, source } = s.value;
  if (from === 'inherit') return v.tr('gInherit', { t: tagText(source) });
  return from === 'rule' ? v.tr('gRule', { n: rule!.line + 1 }) : v.tr('gDefault');
}
export function styleMessage(v: Tv, s: StyleState): Message {
  if (s.hidden) return { text: s.ownRule ? v.tr('gAsk', { n: s.own + 1 }) : v.tr('gAskAll'), tone: 'info' };
  if (s.ownRule) {
    if (!s.hits.length) return { text: v.tr('gNone', { x: s.ownRule.selector }), tone: 'no' };
    const lost = s.hits.filter((i) => compute(s.rules, s.els[i]!, s.ownRule!.prop).rule !== s.ownRule).length;
    if (lost) return { text: v.tr('gLost', { n: s.own + 1, k: lost, a: s.hits.length }), tone: 'no' };
    return { text: v.tr('gHits', { n: s.own + 1, k: s.hits.length }), tone: 'ok' };
  }
  return { text: v.tr(s.css.length ? 'gSheet' : 'gBare'), tone: 'info' };
}
export function drawStyle(v: View, r: Rect, s: StyleState): void {
  titleRow(v, v.tr('gTitle'), r.w, DOCS[s.id].name[v.lang]);
  const end = footer(v, r, styleMessage(v, s));
  const wide = !v.compact;
  const y = wide ? 58 : 46;
  const cw = wide ? 330 : r.w - 16;
  const e = s.els[s.sel]!;
  text(v, 'CSS', 8, y - 6, { size: 12.5, weight: 700, color: v.th.muted });
  const lines = s.css.length ? s.css : [v.tr('gEmpty')];
  const used = s.hidden ? null : s.value.rule;
  let q = drawCode(v, { x: 8, y, w: cw, h: 0 }, wide ? 32 : 23, { lines, kind: 'css', from: used ? used.line : undefined }) + 6;
  // Was gilt für das gewählte Element?
  const rows: [string, string][] = [
    [v.tr('gElement'), tagText(e)],
    [v.tr(`p_${s.prop}`), s.hidden ? '?' : s.value.value === 'none' ? v.tr('gNoBack') : s.value.value],
  ];
  if (wide) {
    q += valueRows(v, { x: 12, y: q, w: cw - 8, h: 0 }, rows, 24) + 2;
    if (!s.hidden) paragraph(v, originText(v, s), 12, q, cw - 8, { size: 13, color: v.th.muted, maxLines: 2 });
    q += 28;
    if (end - q > 90) drawTile(v, { x: 8, y: q, w: cw, h: Math.min(190, end - q) }, 'farbeimer', v.tr('cap_farbeimer'));
  } else {
    const line = `${rows[0]![1]} · ${rows[1]![0]}: ${rows[1]![1]}${s.hidden ? '' : ` · ${originText(v, s)}`}`;
    q += paragraph(v, line, 10, q - 4, cw - 4, { size: 12.5, weight: 600, maxLines: 2 });
  }
  const box: Rect = wide ? { x: 354, y, w: r.w - 362, h: end - y } : { x: 8, y: q + 2, w: r.w - 16, h: end - q - 2 };
  // Verdeckt: Die Seite erscheint ohne eigene Regel, damit die Wirkung offen bleibt
  const shown = s.hidden ? (s.ownRule ? s.rules.filter((x) => x !== s.ownRule) : []) : s.rules;
  const d = drawPage(v, box, s.dom.root, shown, { title: titleOf(s.dom.root), address: DOCS[s.id].address });
  if (!s.hidden) for (const i of s.hits) if (s.els[i]!.parent && i !== s.sel) frameElement(v, d, s.els[i]!, warmColor(v), { dash: true });
  if (e.parent) frameElement(v, d, e, mainColor(v));
  tapPage(v, d, s.els, (x, i) => v.tr('labElement', { n: i + 1, t: tagText(x) }));
}
