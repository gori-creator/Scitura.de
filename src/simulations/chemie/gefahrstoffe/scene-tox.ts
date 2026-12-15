/**
 * Ansicht „Giftigkeit (LD50)“: LD50 (oral, Ratte) auf die gewählte Körpermasse
 * hochrechnen und alle Stoffe auf einer logarithmischen Skala vergleichen.
 * Der Hinweis „Tierversuchswert, nicht auf Menschen übertragbar“ steht immer da.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { amountUnit, CLP_ORAL_LIMITS, clpOralCategory, everydayCount, logPosition, scaledDoseMg, sortedByToxicity, tox, type ToxId } from './model';

export interface ToxState {
  id: ToxId;
  kg: number;
}

const LO = 1;
const HI = 1e5;

/** Stoffe mit Foto: Vitamin C (Pulver) und die beiden Tabletten-Wirkstoffe (dasselbe Tablettenbild). */
const TOX_PHOTO: Partial<Record<ToxId, { key: string; de: string; en: string }>> = {
  vitc: { key: 'vitc', de: 'Pulver', en: 'powder' },
  paracetamol: { key: 'tabletten', de: 'Tabletten (Beispiel)', en: 'Tablets (example)' },
  aspirin: { key: 'tabletten', de: 'Tabletten (Beispiel)', en: 'Tablets (example)' },
};

export function drawToxView(v: View, r: Rect, s: ToxState): void {
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const gap = 10;
  const t = tox(s.id);
  const left: Rect = wide ? { x: r.x + gap, y: r.y + gap, w: Math.round(r.w * 0.4) - gap, h: r.h - 2 * gap } : { x: r.x + gap, y: r.y + gap, w: r.w - 2 * gap, h: Math.round(r.h * 0.52) - gap };
  const right: Rect = wide ? { x: left.x + left.w + gap, y: r.y + gap, w: r.w - left.w - 3 * gap, h: r.h - 2 * gap } : { x: r.x + gap, y: left.y + left.h + gap, w: r.w - 2 * gap, h: r.h - left.h - 3 * gap };

  /* ---------------- Rechnung ---------------- */
  card(v, left, v.th.series[3]);
  let y = cardTitle(v, left, loc(v, t.name), v.th.series[3]);
  const x0 = left.x + 14;
  const w = left.w - 28;
  const dose = scaledDoseMg(t.ld50, s.kg);
  const a = amountUnit(dose);
  const f = v.fmt;
  const ldText = t.range ? `${f.num(t.range[0], 0)} … ${f.num(t.range[1], 0)}` : f.num(t.ld50, 0);
  label(v, T(v, `LD50 (Ratte, oral): ${ldText} mg/kg`, `LD50 (rat, oral): ${ldText} mg/kg`), x0, y + 2, { size: 14, weight: 700 });
  y += 22;
  const calc = T(v, `${f.num(t.ld50, 0)} mg/kg · ${f.num(s.kg, 0)} kg = ${f.num(dose, 0)} mg`, `${f.num(t.ld50, 0)} mg/kg · ${f.num(s.kg, 0)} kg = ${f.num(dose, 0)} mg`);
  y += paragraph(v, calc, x0, y, w, { size: 13.5 }) + 2;
  const hochText = T(v, 'Hochgerechnet für diese Körpermasse:', 'Scaled up to this body mass:');
  const big = `≈ ${f.sig(a.value, 3)} ${a.unit}`;
  label(v, hochText, x0, y + 8, { size: 12, color: v.th.muted });
  y += 24;
  label(v, big, x0, y + 8, { size: 26, weight: 800, color: v.th.series[3] });
  y += 36;
  const ev = everydayCount(t, dose);
  if (t.unit && ev !== null) {
    const each = t.unit.mg >= 1000 ? `${f.num(t.unit.mg / 1000, 0)} g` : `${f.num(t.unit.mg, 0)} mg`;
    const txt = T(v, `Zum Vergleich: ${f.sig(ev, 3)} ${t.unit.many.de} (je ${each})`, `For comparison: ${f.sig(ev, 3)} ${t.unit.many.en} (${each} each)`);
    y += paragraph(v, txt, x0, y, w, { size: 12.5, color: v.th.muted }) + 2;
  }
  const cat = clpOralCategory(t.ld50);
  const catText = cat ? T(v, `Nach den Grenzen der Einstufung: akute Toxizität Kategorie ${cat}.`, `By the classification limits: acute toxicity category ${cat}.`) : T(v, 'Nach den Grenzen der Einstufung: nicht als akut giftig eingestuft.', 'By the classification limits: not classified as acutely toxic.');
  const labelText = t.labelCat && t.labelCat !== cat ? T(v, ` Auf Etiketten steht Kategorie ${t.labelCat}: Die Einstufung stützt sich auf mehrere Studien.`, ` Labels show category ${t.labelCat}: the classification is based on several studies.`) : '';
  y += paragraph(v, catText + labelText, x0, y, w, { size: 12, color: v.th.muted, maxH: labelText ? 52 : 36 }) + 6;
  // Warnkasten
  // Kleines Stoffbild (nur Anschauung) unter dem Warnkasten, wenn in der Karte Platz bleibt; sonst füllt der Kasten den Rest
  const photo = TOX_PHOTO[s.id];
  const img = photo ? v.image(photo.key) : null;
  const room = left.y + left.h - 10 - y;
  const warnH = wide ? 84 : 78;
  const withPhoto = !!(photo && img && room >= warnH + 14 + 70);
  // Der Kasten hat immer seine natürliche Texthöhe; freie Fläche bleibt leer
  const wh = Math.min(warnH, Math.max(wide ? 60 : 48, room));
  const wr: Rect = { x: x0 - 4, y: Math.min(y, left.y + left.h - 10 - wh), w: w + 8, h: wh };
  v.g.save();
  roundRect(v.g, wr.x, wr.y, wr.w, wr.h, 8);
  v.g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.2 : 0.1);
  v.g.fill();
  v.g.strokeStyle = v.th.series[1]!;
  v.g.lineWidth = 1.6;
  v.g.stroke();
  v.g.restore();
  paragraph(
    v,
    T(
      v,
      'Tierversuchswert: gilt für Ratten und nicht für Menschen. Er dient nur dem Vergleich der Größenordnung. Die Dosis macht das Gift.',
      'Animal test value: it applies to rats and not to humans. It only serves to compare orders of magnitude. The dose makes the poison.',
    ),
    wr.x + 10,
    wr.y + 6,
    wr.w - 20,
    { size: 12.5, weight: 650, maxH: wr.h - 10 },
  );
  if (withPhoto && photo && img) {
    const top = wr.y + wr.h + 10;
    const bottom = left.y + left.h - 14 - 16;
    drawImageFit(v.g, img, { x: x0, y: top, w, h: Math.min(bottom - top, 120) });
    const ih = Math.min(bottom - top, 120);
    label(v, T(v, photo.de, photo.en), x0 + w / 2, top + ih + 9, { size: 11, color: v.th.muted, align: 'center', weight: 500 });
  }

  /* ---------------- Skala ---------------- */
  card(v, right, v.th.series[0]);
  const top = cardTitle(v, right, T(v, 'LD50 auf einer Log-Skala (mg je kg, Ratte)', 'LD50 on a log scale (mg per kg, rat)'), v.th.series[0], T(v, 'LD50, Log-Skala (mg/kg)', 'LD50, log scale (mg/kg)'));
  const rows = sortedByToxicity();
  const nameW = Math.min(wide ? 150 : 104, right.w * 0.36);
  const axX0 = right.x + 12 + nameW;
  const axX1 = right.x + right.w - 14;
  const axY0 = top + 18;
  const axY1 = right.y + right.h - 40;
  const rowH = (axY1 - axY0) / rows.length;
  // Einstufungsgrenzen
  CLP_ORAL_LIMITS.forEach((c) => {
    const x = axX0 + logPosition(c.limit, LO, HI) * (axX1 - axX0);
    v.g.save();
    v.g.setLineDash([3, 4]);
    v.g.strokeStyle = withAlpha(v.th.muted, 0.7);
    v.g.lineWidth = 1;
    v.g.beginPath();
    v.g.moveTo(x, axY0 - 6);
    v.g.lineTo(x, axY1);
    v.g.stroke();
    v.g.restore();
    label(v, `${c.cat}`, x, axY0 - 12, { size: 11, color: v.th.muted, align: 'center' });
  });
  label(v, T(v, 'Kategorie (CLP):', 'Category (CLP):'), axX0 - 6, axY0 - 12, { size: 11, color: v.th.muted, align: 'right' });
  rows.forEach((row, i) => {
    const cy = axY0 + i * rowH + rowH / 2;
    const sel = row.id === s.id;
    const barH = Math.max(10, Math.min(20, rowH - 8));
    const bw = Math.max(3, logPosition(row.ld50, LO, HI) * (axX1 - axX0));
    if (sel) {
      v.g.save();
      roundRect(v.g, right.x + 6, cy - rowH / 2 + 1, right.w - 12, rowH - 2, 6);
      v.g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.1);
      v.g.fill();
      v.g.restore();
    }
    v.g.save();
    roundRect(v.g, axX0, cy - barH / 2, bw, barH, 4);
    v.g.fillStyle = sel ? v.th.series[3]! : withAlpha(v.th.series[0]!, 0.65);
    v.g.fill();
    v.g.restore();
    const nm = loc(v, row.name).replace(/ \(.*\)$/, '');
    let size = 12.5;
    while (size > 11 && measure(v, nm, size, sel ? 700 : 500) > nameW - 4) size -= 0.5;
    paragraph(v, nm, right.x + 12, cy - 8, nameW - 4, { size, weight: sel ? 700 : 500, maxH: 30, lineHeight: size * 1.15 });
    const val = f.num(row.ld50, 0);
    const vw = measure(v, val, 11.5, 650);
    const inside = bw > vw + 12;
    label(v, val, inside ? axX0 + bw - 6 : axX0 + bw + 5, cy, { size: 11.5, weight: 650, align: inside ? 'right' : 'left', color: inside ? '#ffffff' : v.th.text });
    v.hit(`tox:${row.id}`, { x: right.x + 6, y: cy - rowH / 2, w: right.w - 12, h: rowH }, `${loc(v, row.name)}: LD50 ${f.num(row.ld50, 0)} mg/kg`);
  });
  // Achse
  v.g.save();
  v.g.strokeStyle = v.th.muted;
  v.g.lineWidth = 1;
  v.g.beginPath();
  v.g.moveTo(axX0, axY1);
  v.g.lineTo(axX1, axY1);
  v.g.stroke();
  v.g.restore();
  for (let e = 0; e <= 5; e++) {
    const x = axX0 + (e / 5) * (axX1 - axX0);
    v.g.save();
    v.g.strokeStyle = v.th.muted;
    v.g.beginPath();
    v.g.moveTo(x, axY1);
    v.g.lineTo(x, axY1 + 4);
    v.g.stroke();
    v.g.restore();
    // Zwischenmarken nur beschriften, wenn die Zahlen nebeneinander Platz haben
    if (e % 2 === 1 && (axX1 - axX0) / 5 < measure(v, f.num(1e5, 0), 11) * 1.5 + 10) continue;
    label(v, f.num(10 ** e, 0), x, axY1 + 14, { size: 11, color: v.th.muted, align: e === 0 ? 'left' : e === 5 ? 'right' : 'center' });
  }
  label(v, T(v, '← giftiger', '← more toxic'), axX0, axY1 + 30, { size: 11.5, color: v.th.muted, weight: 600 });
  label(v, T(v, 'weniger giftig →', 'less toxic →'), axX1, axY1 + 30, { size: 11.5, color: v.th.muted, align: 'right', weight: 600 });
}
