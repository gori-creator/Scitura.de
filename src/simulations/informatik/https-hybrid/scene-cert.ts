/**
 * Ansicht „Zertifikat prüfen“: Zertifikatskarte, drei Prüfpunkte (antippbar)
 * und ein Browserfenster mit Schloss oder Warnung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, chip, drawLock, fitted, paragraph, paragraphHeight, text, title, type View } from './common';
import { checkCert, FAKE, SHOP, type CertInput } from './model';
import { drawTile, drawTiles } from './tiles';

export interface CertState {
  input: CertInput;
  fraud: boolean;
  hidden: boolean;
}

/** Erfundene Adresse in der Sprache der Seite. */
const hostName = (v: Pick<View, 'tr'>, host: string): string => (host === SHOP ? SHOP : v.tr(host === FAKE ? 'hostFake' : 'hostOld'));

export function certLines(v: Pick<View, 'tr'>, s: CertState): string[] {
  const res = checkCert(s.input, s.fraud);
  return [
    v.tr('cFor', { name: hostName(v, res.certName) }),
    v.tr('cUntil', { d: v.tr(s.input.valid ? 'dateLater' : 'dateOver') }),
    v.tr('cBy', { a: v.tr(s.input.issuer ? 'issuerKnown' : 'issuerUnknown') }),
    v.tr('cKey'),
  ];
}

export function warnLines(v: Pick<View, 'tr'>, s: CertState): string[] {
  const res = checkCert(s.input, s.fraud);
  return res.reasons.map((x) => v.tr(x === 'name' ? 'warnName' : x === 'expired' ? 'warnExpired' : 'warnIssuer', { name: hostName(v, res.certName) }));
}

export function certMessage(v: Pick<View, 'tr'>, s: CertState): string {
  if (s.hidden) return v.tr('cHidden');
  const res = checkCert(s.input, s.fraud);
  if (!res.ok) return `${v.tr('warnHead')}. ${warnLines(v, s).join(' ')}`;
  return `${v.tr('okHead')}. ${v.tr(s.fraud ? 'fraudNote' : 'okShop', { name: hostName(v, res.certName) })}`;
}

function browser(v: View, x: number, y: number, w: number, s: CertState): number {
  const res = checkCert(s.input, s.fraud);
  const known = !s.hidden;
  const col = !known ? v.th.muted : res.ok ? v.th.series[2]! : v.th.series[1]!;
  const size = v.compact ? 13 : 13.5;
  const inner = w - 24;
  const lines: { s: string; weight?: number; color?: string }[] = [];
  if (!known) lines.push({ s: v.tr('cHidden') });
  else if (res.ok) {
    lines.push({ s: v.tr('okHead'), weight: 700 });
    lines.push({ s: s.fraud ? v.tr('okFraud') : v.tr('okShop') });
    lines.push({ s: v.tr(s.fraud ? 'fraudNote' : 'safeNote', { name: hostName(v, res.certName) }), color: s.fraud ? undefined : v.th.muted });
  } else {
    lines.push({ s: v.tr('warnHead'), weight: 700 });
    for (const l of warnLines(v, s)) lines.push({ s: `✗ ${l}` });
    lines.push({ s: v.tr('warnAdvice'), weight: 600 });
  }
  const bodyH = lines.reduce((a, l) => a + paragraphHeight(v, l.s, inner, size, l.weight) + 4, 0);
  const h = 38 + bodyH + 8;
  box(v, { x, y, w, h }, { fill: withAlpha(col, v.th.dark ? 0.1 : 0.05), stroke: col, width: 2, radius: 10 });
  box(v, { x: x + 6, y: y + 6, w: w - 12, h: 26 }, { radius: 6 });
  if (known && res.ok) drawLock(v, x + 20, y + 21, 20, col, false);
  else text(v, known ? '⚠' : '?', x + 20, y + 19, { size: 14, weight: 700, color: col, align: 'center', base: 'middle' });
  fitted(v, `https://${hostName(v, res.asked)}`, x + 36, y + 19, w - 48, { size: 13, mono: true, weight: 700, base: 'middle' });
  let yy = y + 38;
  for (const l of lines) yy += paragraph(v, l.s, x + 12, yy, inner, { size, weight: l.weight, color: l.color }) + 4;
  return h;
}

export function drawCert(v: View, r: Rect, s: CertState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  let y = title(v, v.tr('cTitle'), x, w);
  const wide = w >= 560;
  const lw = wide ? Math.round(w * 0.44) : w;
  const res = checkCert(s.input, s.fraud);

  y += paragraph(v, `${v.tr('asked', { host: hostName(v, res.asked) })} · ${v.tr('today')}`, x, y - 4, w, { size: 12.5, color: v.th.muted }) + 4;
  const top = y;
  const lines = certLines(v, s);
  const h = 34 + lines.length * 20 + 6;
  card(v, { x, y, w: lw, h }, v.th.series[0]!);
  text(v, v.tr('cCert'), x + 12, y + 22, { size: 14, weight: 700 });
  drawTile(v, { x: x + lw - 66, y: y + 6, w: 58, h: 36 }, 'ausweis');
  lines.forEach((l, i) => fitted(v, l, x + 12, y + 44 + i * 20, lw - 20, { size: 13 }));
  y += h + 8;

  const checks: [string, boolean, string][] = [
    ['name', s.input.name, v.tr('chkName')],
    ['valid', s.input.valid, v.tr('chkDate')],
    ['issuer', s.input.issuer, v.tr('chkIssuer')],
  ];
  const rowH = v.compact ? 44 : 34;
  for (const [id, ok, label] of checks) {
    // Verdeckt: weder Zeichen noch Farbe verraten das Prüfergebnis
    const col = s.hidden ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]!;
    const mark = s.hidden ? '?' : ok ? '✓' : '✗';
    const rr = { x, y, w: lw, h: rowH };
    chip(v, rr, `${mark} ${label}`, { active: !ok && !s.hidden, accent: col, size: 13.5 });
    v.hit(`chk-${id}`, rr, `${label}: ${mark}`);
    y += rowH + 6;
  }
  if (wide) {
    const rx = x + lw + 12;
    const rw = w - lw - 12;
    let ry = top;
    ry += browser(v, rx, ry, rw, s) + 8;
    ry += paragraph(v, v.tr('cCheckMore'), rx, ry, rw, { size: 12.5, color: v.th.muted }) + 4;
    ry += paragraph(v, v.tr('cMore'), rx, ry, rw, { size: 12.5, color: v.th.muted }) + 8;
    const ty = Math.max(y, ry);
    drawTiles(v, { x, y: ty, w, h: bottom - ty }, ['siegel', 'ausweis', 'schloss', 'laptop'], 130);
  } else {
    y += browser(v, x, y, w, s) + 8;
    if (bottom - y > 34) y += paragraph(v, v.tr('cCheckMore'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['siegel', 'schloss'], 100);
  }
}
