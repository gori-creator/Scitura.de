/**
 * Ansicht „Kennzeichnung“: Etikett eines Stoffs mit den gewählten
 * Piktogrammen und dem Signalwort; die neun GHS-Piktogramme zum Antippen.
 * Nach „Auflösung zeigen“ steht die richtige Kennzeichnung mit den
 * Gefahrenhinweisen daneben. Einstufung: CLP-Verordnung, GESTIS.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGhsPictogram, GHS_CODES, GHS_INFO, type GhsCode } from '../../../sim-core/chem';
import { bigButton, card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { checkLabel, chosenCodes, PICTOGRAM_MEANING, SIGNAL_NAME, substance, type Signal, type SubstanceId } from './model';

export interface KennState {
  id: SubstanceId;
  chosen: boolean[];
  signal: Signal | 'open';
  solved: boolean;
}

const SIGNALS: Signal[] = ['none', 'warning', 'danger'];

/** Foto des Stoffs bzw. seines Gefäßes neben dem Etikett (nur wo eines passt) */
const PHOTO: Partial<Record<SubstanceId, string>> = {
  kochsalz: 'kochsalz',
  essig: 'essig',
  spiritus: 'ethanol',
  propan: 'propan',
  aceton: 'laborflasche',
  hcl37: 'laborflasche',
  'h2o2-3': 'tropfflasche',
  'h2o2-30': 'laborflasche',
  methanol: 'laborflasche',
};

export function drawKennView(v: View, r: Rect, s: KennState): void {
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const gap = 10;
  const sub = substance(s.id);
  const codes = chosenCodes(s.chosen);
  const check = s.solved ? checkLabel(s.id, codes, s.signal === 'open' ? 'none' : s.signal) : null;
  const leftRect: Rect = wide ? { x: r.x + gap, y: r.y + gap, w: Math.round(r.w * 0.46) - gap, h: r.h - 2 * gap } : { x: r.x + gap, y: r.y + gap, w: r.w - 2 * gap, h: Math.round(r.h * (s.solved ? 0.53 : 0.5)) - gap };
  const rightRect: Rect = wide ? { x: leftRect.x + leftRect.w + gap, y: r.y + gap, w: r.w - leftRect.w - 3 * gap, h: r.h - 2 * gap } : { x: r.x + gap, y: leftRect.y + leftRect.h + gap, w: r.w - 2 * gap, h: r.h - leftRect.h - 3 * gap };

  /* ---------------- Etikett ---------------- */
  card(v, leftRect, v.th.series[1]);
  let y = cardTitle(v, leftRect, loc(v, sub.name), v.th.series[1]);
  const lx = leftRect.x + 14;
  const lw = leftRect.w - 28;
  // schmal mit Auflösung: Platz für die H-Sätze statt „Zu finden“
  const narrow = !wide;
  if (!(narrow && s.solved)) {
    label(v, T(v, `Zu finden: ${loc(v, sub.where)}`, `Found in: ${loc(v, sub.where)}`), lx, y + 2, { size: 12, color: v.th.muted });
    y += 16;
  }
  // Texte unter dem Etikett vorab messen: das Etikett bekommt nur den Rest der Karte
  const lw0 = leftRect.w - 28;
  const rightText = check
    ? T(v, 'Piktogramme: ', 'Pictograms: ') +
      (sub.pictograms.length ? sub.pictograms.map((c) => loc(v, GHS_INFO[c].short)).join(', ') : T(v, 'keine', 'none')) +
      T(v, ` · Signalwort: ${loc(v, SIGNAL_NAME[sub.signal])}`, ` · signal word: ${loc(v, SIGNAL_NAME[sub.signal])}`)
    : '';
  // schmal: H-Nummern mit Kurztext, breit: ganze Sätze und Hinweis
  const hz = check
    ? narrow
      ? sub.hazards.map((h) => `${h.code} ${loc(v, h.short)}`).join(' · ')
      : sub.hazards.map((h) => `${h.code}: ${loc(v, h.text)}.`).join(' ') + (sub.note ? ` ${loc(v, sub.note)}` : '')
    : '';
  const hint = wide ? T(v, 'Wähle Piktogramme und Signalwort, dann „Auflösung zeigen“.', 'Choose pictograms and signal word, then “Show answer”.') : T(v, 'Dann „Auflösung zeigen“.', 'Then “Show answer”.');
  const needRight = rightText ? paragraph(v, rightText, 0, 0, lw0, { size: 12.5, weight: 600, draw: false }) : 0;
  const needHz = hz ? paragraph(v, hz, 0, 0, lw0, { size: 12, draw: false }) + 2 : 0;
  const needHint = paragraph(v, hint, 0, 0, lw0, { size: 12.5, draw: false });
  const tailNeed = s.solved && check ? 20 + needRight + needHz + 8 : needHint + 6;
  // Etikett-Fläche
  const sigH = narrow ? (s.solved ? 30 : 34) : 38;
  const labelH = Math.max(narrow && s.solved ? 48 : 64, leftRect.y + leftRect.h - y - 34 - tailNeed - sigH);
  // Foto links neben dem Etikett, wenn genug Höhe da ist
  const key = PHOTO[s.id];
  const photo = key && labelH >= 90 ? v.image(key) : null;
  const picW = photo && photo.width > 0 ? Math.min(Math.round(lw * 0.3), Math.round((labelH * photo.width) / photo.height)) : 0;
  if (photo && picW) {
    const k = Math.min(picW / photo.width, labelH / photo.height);
    const iw = photo.width * k;
    const ih = photo.height * k;
    v.g.drawImage(photo, lx + (picW - iw) / 2, y + 4 + labelH - ih - Math.max(0, (labelH - ih) / 2), iw, ih);
  }
  const lab: Rect = { x: lx + (picW ? picW + 10 : 0), y: y + 4, w: lw - (picW ? picW + 10 : 0), h: labelH };
  v.g.save();
  roundRect(v.g, lab.x, lab.y, lab.w, lab.h, 8);
  v.g.fillStyle = v.th.dark ? '#e8ecf2' : '#fbfcfe';
  v.g.fill();
  v.g.strokeStyle = withAlpha(v.th.text, 0.35);
  v.g.lineWidth = 1.5;
  v.g.stroke();
  v.g.restore();
  if (codes.length === 0) {
    const ph = s.solved ? T(v, 'Kein Piktogramm gewählt', 'No pictogram chosen') : wide ? T(v, 'Tippe rechts die passenden Piktogramme an', 'Tap the matching pictograms on the right') : T(v, 'Tippe unten die passenden Piktogramme an', 'Tap the matching pictograms below');
    const lines = paragraph(v, ph, lab.x + 12, lab.y + lab.h / 2 - 16, lab.w - 24, { size: 13, color: '#566074', draw: false });
    paragraph(v, ph, lab.x + 12, lab.y + (lab.h - lines) / 2, lab.w - 24, { size: 13, color: '#566074' });
  } else {
    const size = Math.max(36, Math.min(66, Math.floor((lab.w - 16 - (codes.length - 1) * 6) / Math.min(codes.length, narrow ? 4 : 4)), lab.h - 16));
    const perRow = Math.max(1, Math.floor((lab.w - 12) / (size * 0.82 + 6)));
    codes.forEach((c, i) => {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const inRow = Math.min(perRow, codes.length - row * perRow);
      const rowW = inRow * (size * 0.82 + 6) - 6;
      const cx = lab.x + lab.w / 2 - rowW / 2 + col * (size * 0.82 + 6) + (size * 0.82) / 2;
      const cy = lab.y + lab.h / 2 + (row - (Math.ceil(codes.length / perRow) - 1) / 2) * (size * 0.86);
      drawGhsPictogram(v.g, c, cx, cy, size);
      if (check) {
        const ok = check.hit.includes(c);
        v.g.save();
        v.g.fillStyle = ok ? v.th.series[2]! : v.th.series[1]!;
        v.g.beginPath();
        v.g.arc(cx + size * 0.36, cy - size * 0.36, 8, 0, Math.PI * 2);
        v.g.fill();
        v.g.restore();
        label(v, ok ? '✓' : '✗', cx + size * 0.36, cy - size * 0.36 + 0.5, { size: 11, weight: 700, color: '#ffffff', align: 'center' });
      }
      v.hit(`pic:${GHS_CODES.indexOf(c) + 1}`, { x: cx - size / 2, y: cy - size / 2, w: size, h: size }, `${loc(v, GHS_INFO[c].symbol)}: ${T(v, 'entfernen', 'remove')}`);
    });
  }
  label(v, T(v, 'Signalwort auf dem Etikett:', 'Signal word on the label:'), lx, lab.y + lab.h + 14, { size: 12, color: v.th.muted });
  // Signalwort-Knöpfe
  const sy = lab.y + lab.h + 22;
  const sw = (lw - 12) / 3;
  SIGNALS.forEach((sg, i) => {
    const state = s.solved && s.signal === sg ? (sg === sub.signal ? 2 : 3) : s.signal === sg ? 1 : 0;
    bigButton(v, { x: lx + i * (sw + 6), y: sy, w: sw, h: sigH }, loc(v, SIGNAL_NAME[sg]), `sig:${sg}`, state as 0 | 1 | 2 | 3, v.th.series[1]!);
  });
  let ty = sy + sigH + 8;
  const room = leftRect.y + leftRect.h - 8 - ty;
  if (s.solved && check) {
    const fb = check.perfect
      ? T(v, 'Alles richtig!', 'All correct!')
      : T(v, `${check.hit.length} richtig, ${check.wrong.length} falsch, ${check.missed.length} ${check.missed.length === 1 ? 'fehlt' : 'fehlen'}${check.signalOk ? '' : '; Signalwort falsch'}`, `${check.hit.length} right, ${check.wrong.length} wrong, ${check.missed.length} missing${check.signalOk ? '' : '; signal word wrong'}`);
    const fbSize = Math.max(11, 13.5 * Math.min(1, lw / measure(v, fb, 13.5, 700)));
    label(v, fb, lx, ty + 8, { size: fbSize, weight: 700, color: check.perfect ? v.th.series[2] : v.th.series[1] });
    ty += 20;
    ty += paragraph(v, rightText, lx, ty, lw, { size: 12.5, weight: 600, maxH: Math.max(needRight, 0) > room - 20 ? Math.max(30, (room - 20) * 0.4) : needRight });
    if (hz) paragraph(v, hz, lx, ty + 2, lw, { size: 12, color: v.th.muted, maxH: Math.max(18, leftRect.y + leftRect.h - 8 - ty - 2) });
  } else {
    paragraph(v, hint, lx, ty, lw, { size: 12.5, color: v.th.muted, maxH: Math.max(18, room) });
  }

  /* ---------------- Piktogramme ---------------- */
  card(v, rightRect, v.th.series[0]);
  let gy = cardTitle(v, rightRect, T(v, 'Die neun GHS-Piktogramme', 'The nine GHS pictograms'), v.th.series[0]);
  if (check) {
    // Legende in eigener Zeile unter der Überschrift (überlappt sie so nie)
    const lg = T(v, 'grün: richtig · rot: falsch · orange gestrichelt: fehlt', 'green: right · red: wrong · orange dashed: missing');
    paragraph(v, lg, rightRect.x + 22, gy - 8, rightRect.w - 34, { size: 11, color: v.th.muted, maxH: 14 });
    gy += 10;
  }
  const gx = rightRect.x + 10;
  const gw = rightRect.w - 20;
  const gh = rightRect.y + rightRect.h - gy - 8;
  const cw = gw / 3;
  const ch = gh / 3;
  GHS_CODES.forEach((c: GhsCode, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tile: Rect = { x: gx + col * cw + 3, y: gy + row * ch + 3, w: cw - 6, h: ch - 6 };
    const on = !!s.chosen[i];
    const need = sub.pictograms.includes(c);
    let tone: string | null = on ? v.th.series[0]! : null;
    if (check) tone = on ? (need ? v.th.series[2]! : v.th.series[1]!) : need ? v.th.series[3]! : null;
    v.g.save();
    roundRect(v.g, tile.x, tile.y, tile.w, tile.h, 10);
    v.g.fillStyle = tone ? withAlpha(tone, v.th.dark ? 0.22 : 0.11) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    v.g.fill();
    v.g.strokeStyle = tone ?? withAlpha(v.th.text, 0.18);
    v.g.lineWidth = tone ? 2.2 : 1;
    if (check && !on && need) v.g.setLineDash([5, 4]);
    v.g.stroke();
    v.g.restore();
    // Platz für zwei Zeilen Beschriftung (schmal: Kurzname, breit: Bedeutung)
    const capH = wide ? Math.min(46, tile.h * 0.42) : 29;
    const ps = Math.max(wide ? 34 : 24, Math.min(tile.w - 20, tile.h - capH - 12, 84));
    drawGhsPictogram(v.g, c, tile.x + tile.w / 2, tile.y + 6 + ps / 2, ps);
    const info = PICTOGRAM_MEANING[c];
    paragraph(v, loc(v, wide ? info.meaning : GHS_INFO[c].short), tile.x + 6, tile.y + 8 + ps, tile.w - 12, { size: 11, lineHeight: 12.5, weight: 600, maxH: tile.h - ps - 10 });
    v.hit(`pic:${i + 1}`, tile, `${loc(v, GHS_INFO[c].symbol)}: ${loc(v, info.meaning)}`);
  });
}
