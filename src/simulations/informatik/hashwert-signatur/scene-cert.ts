/**
 * Ansicht „Zertifikat“: Kette von der Wurzel bis zur Webseite. Geprüft wird von
 * unten nach oben, jeder Punkt sichtbar mit ✓, ✗ oder „–“.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, banner, card, measure, paragraph, text, title, type Tone, type View } from './common';
import { checkChain, ROOT_NAME, TODAY, visit, type Cert, type CertFault, type Check, type LinkResult } from './model';
import { drawTile } from './tiles';

/** Schritt 1 bis 3: je ein Glied von unten, Schritt 4: Ergebnis. */
export const CERT_STEPS = 4;

export interface CertState {
  fault: CertFault;
  step: number;
  hidden: boolean;
}

/** Name der Stelle in der Sprache der Oberfläche (unterschrieben ist der deutsche Name). */
export const certName = (name: string, lang: 'de' | 'en'): string => (lang === 'de' ? name : name.replace('Wurzelstelle', 'Root authority').replace('Zwischenstelle', 'Intermediate authority'));

export const dateText = (iso: string, lang: 'de' | 'en'): string => (lang === 'de' ? iso.split('-').reverse().join('.') : iso);

export function certMessage(v: Pick<View, 'tr' | 'lang'>, s: CertState): { text: string; tone: Tone } {
  const vis = visit(s.fault);
  const res = checkChain(vis);
  if (s.step < CERT_STEPS) return { text: v.tr(`zStep${s.step}`, { h: vis.host }), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (res.cause) return { text: v.tr(`zBad_${res.cause}`, { h: vis.host, t: dateText(TODAY, v.lang) }), tone: 'no' };
  return { text: v.tr(s.fault === 'phishing' ? 'zPhish' : 'zOk', { h: vis.host }), tone: s.fault === 'phishing' ? 'no' : 'ok' };
}

const NAMES: Record<Check, string> = { name: 'zcName', datum: 'zcDate', aussteller: 'zcIssuer', signatur: 'zcSig', wurzel: 'zcRoot' };

/** Prüfpunkte als kleine Marken nebeneinander, mit Umbruch; gibt die Höhe zurück. */
function marks(v: View, x: number, y: number, w: number, checks: LinkResult['checks'] | null, names: Check[], hidden: boolean): number {
  let cx = x;
  let cy = y;
  for (const c of names) {
    const found = checks?.find((k) => k.check === c);
    const state = !checks || hidden ? undefined : found?.ok;
    const label = `${state === true ? '✓' : state === false ? '✗' : state === null ? '–' : '?'} ${v.tr(NAMES[c])}`;
    const cw = measure(v, label, 12.5, 700) + 14;
    if (cx + cw > x + w && cx > x) {
      cx = x;
      cy += 24;
    }
    const col = state === true ? v.th.series[2]! : state === false ? v.th.series[1]! : v.th.muted;
    const g = v.g;
    g.save();
    roundRect(g, cx, cy, cw, 20, 5);
    g.fillStyle = withAlpha(col, state === false ? 0.22 : 0.1);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = state === false ? 2 : 1;
    g.stroke();
    g.restore();
    text(v, label, cx + 7, cy + 14.5, { size: 12.5, weight: 700 });
    cx += cw + 6;
  }
  return cy - y + 24;
}

export function drawCert(v: View, r: Rect, s: CertState): void {
  const vis = visit(s.fault);
  const res = checkChain(vis);
  const msg = certMessage(v, s);
  const wide = !v.compact;
  const side = wide ? 240 : 0;
  const x = 8;
  const w = r.w - 16 - (side ? side + 14 : 0);
  let y = title(v, r, v.tr('zTitle'), v.tr('stepShort', { i: s.step, n: CERT_STEPS }));

  // Adresszeile mit Schloss
  const end = s.step === CERT_STEPS && !s.hidden;
  const good = end && !res.cause;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, 30, 15);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = end ? (res.cause ? v.th.series[1]! : v.th.series[2]!) : withAlpha(v.th.text, 0.25);
  g.lineWidth = end ? 2 : 1;
  g.stroke();
  g.translate(x + 16, y + 15);
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, -3, 4.5, Math.PI, good || !end ? 0 : -0.6);
  g.stroke();
  g.fillStyle = end ? (res.cause ? v.th.series[1]! : v.th.series[2]!) : v.th.muted;
  g.fillRect(-7, -3, 14, 10);
  g.restore();
  text(v, `https://${vis.host}`, x + 32, y + 20, { size: 13.5, mono: true, weight: 700 });
  y += 36;

  // Kette: Wurzel oben, Zwischenstelle, Webseite unten
  const site = vis.chain[0]!;
  const mid: Cert | null = vis.chain.length === 3 ? vis.chain[1]! : null;
  const root = vis.chain[vis.chain.length - 1]!;
  const slots: { cert: Cert | null; role: string; order: number; result: LinkResult | null; names: Check[] }[] = [
    { cert: root, role: 'zRoot', order: 3, result: res.links[res.links.length - 1]!, names: ['datum', 'signatur', 'wurzel'] },
    { cert: mid, role: 'zMid', order: 2, result: mid ? res.links[1]! : null, names: ['datum', 'aussteller', 'signatur'] },
    { cert: site, role: 'zSite', order: 1, result: res.links[0]!, names: ['name', 'datum', 'aussteller', 'signatur'] },
  ];
  const gap = 20;
  slots.forEach((slot, i) => {
    const active = s.step >= slot.order;
    const need = slot.names.reduce((sum, n) => sum + measure(v, `✓ ${v.tr(NAMES[n])}`, 12.5, 700) + 20, -6);
    const chips = slot.cert ? (need > w - 24 ? 48 : 24) : 0;
    const h = slot.cert ? 46 + chips : 46;
    const rr: Rect = { x, y, w, h };
    if (slot.cert) {
      card(v, rr, active ? v.th.series[0] : undefined);
      text(v, `${v.tr(slot.role)}: ${certName(slot.cert.subject, v.lang)}`, x + 12, y + 20, { size: 13.5, weight: 700 });
      paragraph(v, v.tr('zMeta', { i: certName(slot.cert.issuer, v.lang), d: dateText(slot.cert.to, v.lang) }), x + 12, y + 24, w - 24, { size: 12, color: v.th.muted, maxLines: 1 });
      marks(v, x + 12, y + 44, w - 24, active ? slot.result!.checks : null, slot.names, s.hidden);
    } else {
      g.save();
      roundRect(g, x + 1, y + 1, w - 2, h - 2, 12);
      g.setLineDash([6, 5]);
      g.strokeStyle = active ? v.th.series[1]! : withAlpha(v.th.text, 0.3);
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      text(v, v.tr(active && !s.hidden ? 'zMissing' : 'zMidUnknown'), x + w / 2, y + h / 2 + 5, { size: 13.5, weight: 700, align: 'center', color: active && !s.hidden ? v.th.series[1]! : v.th.muted });
    }
    y += h;
    if (i < 2) {
      arrow(v, x + 30, y + 1, x + 30, y + gap - 1, v.th.muted, { width: 2 });
      text(v, v.tr('zSigns'), x + 44, y + 15, { size: 12, color: v.th.muted });
      y += gap;
    }
  });
  y += 8;
  y += banner(v, x, y, w, msg.text, msg.tone, wide ? 110 : 130) + 8;
  const trusted = v.tr('zTrusted', { r: certName(ROOT_NAME, v.lang), t: dateText(TODAY, v.lang) });
  if (wide) {
    drawTile(v, { x: r.w - 8 - side, y: 40, w: side, h: 190 }, 'urkunde', v.tr('tileCert'));
    drawTile(v, { x: r.w - 8 - side, y: 236, w: side, h: Math.max(80, r.h - 300) }, 'ausweis', v.tr('tileId'));
    paragraph(v, trusted, r.w - 8 - side, r.h - 56, side, { size: 12, color: v.th.muted, maxLines: 3 });
  } else {
    if (r.h - y > 30) y += paragraph(v, trusted, x, y, w, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
    if (r.h - y > 80) {
      const th = Math.min(150, r.h - y - 4);
      drawTile(v, { x, y, w: (w - 8) / 2, h: th }, 'urkunde', v.tr('tileCert'));
      drawTile(v, { x: x + (w + 8) / 2, y, w: (w - 8) / 2, h: th }, 'ausweis', v.tr('tileId'));
    }
  }
}
