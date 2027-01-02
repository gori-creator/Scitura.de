/** Ansichten „Kinder auslosen“ (Kombinationsquadrat, Familien) und „X-Chromosom“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { chromosome, markColor, symbol } from './draw';
import { afterAffected, binomial, distribution, drawFamilies, KIDS, pAffected, square, xChildren, type Geno, type XFather } from './model';

function squareCard(v: PanelView, r: Rect, vg: Geno, mg: Geno): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Kombinationsquadrat', 'Punnett square'), accent, T(v, 'Quadrat', 'Square'));
  const cells = square(vg, mg);
  const size = Math.min((r.w - 60) / 3, (r.y + r.h - y0 - 34) / 3, 66);
  const ox = r.x + (r.w - size * 3) / 2 + size * 0.1;
  const oy = y0 + 4;
  label(v, T(v, `Vater ${vg}`, `Father ${vg}`), ox + size * 2, oy + size * 0.25, { size: 12.5, align: 'center', color: v.th.muted });
  label(v, T(v, 'Mutter', 'Mother'), ox + size * 0.5, oy + size * 0.72, { size: 12.5, align: 'center', color: v.th.muted });
  label(v, mg, ox + size * 0.5, oy + size * 0.95, { size: 12.5, align: 'center', color: v.th.muted });
  const g = v.g;
  [...vg].forEach((a, i) => label(v, a, ox + size * (1.5 + i), oy + size * 0.75, { size: 17, weight: 700, align: 'center' }));
  [...mg].forEach((a, j) => label(v, a, ox + size * 0.75, oy + size * (1.5 + j), { size: 17, weight: 700, align: 'right' }));
  cells.forEach((row, j) =>
    row.forEach((geno, i) => {
      const x = ox + size * (1 + i);
      const y = oy + size * (1 + j);
      const aff = !v.hide && geno === 'aa';
      roundRect(g, x + 2, y + 2, size - 4, size - 4, 8);
      g.fillStyle = aff ? withAlpha(markColor(v), 0.38) : withAlpha(v.th.text, 0.07);
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      g.lineWidth = 1;
      g.stroke();
      label(v, v.hide ? '?' : geno, x + size / 2, y + size / 2 + 1, { size: Math.min(19, size * 0.4), weight: 700, align: 'center' });
    }),
  );
  const share = pAffected(vg, mg);
  const t = v.hide ? T(v, 'Wie groß ist der Anteil aa?', 'What is the share of aa?') : T(v, `Je Kind betroffen (aa): ${v.fmt.num(share * 100, 0)} %`, `Each child affected (aa): ${v.fmt.num(share * 100, 0)} %`);
  label(v, t, r.x + r.w / 2, Math.min(oy + size * 3 + 14, r.y + r.h - 12), { size: fit(v, t, 13.5, r.w - 20, 650), weight: 650, align: 'center' });
}

export function drawKids(v: PanelView, r: Rect, vg: Geno, mg: Geno, n: number, seed: number): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.42, 0.4);
  squareCard(v, left, vg, mg);
  const accent = markColor(v);
  card(v, right, accent);
  const title = n === 1 ? T(v, '1 Familie mit 4 Kindern', '1 family with 4 children') : T(v, `${v.fmt.num(n, 0)} Familien mit 4 Kindern`, `${v.fmt.num(n, 0)} families with 4 children`);
  let y = cardTitle(v, right, title, accent, T(v, `${n} Familien`, `${n} families`)) + 2;
  const fams = drawFamilies(vg, mg, n, seed);
  // einige Familien zeigen
  const x = right.x + 12;
  const w = right.w - 24;
  const cols = Math.max(2, Math.floor(w / 104));
  const rows = f.narrow ? 2 : 3;
  const fw = w / cols;
  const s = Math.min(18, fw / 6);
  const shown = Math.min(n, cols * rows);
  for (let i = 0; i < shown; i++) {
    const cx = x + (i % cols) * fw;
    const cy = y + Math.floor(i / cols) * (s + 9) + s / 2 + 2;
    roundRect(v.g, cx + 2, cy - s / 2 - 3, fw - 4, s + 6, 7);
    v.g.fillStyle = withAlpha(v.th.text, 0.05);
    v.g.fill();
    for (let k = 0; k < KIDS; k++) symbol(v, k % 2 ? 'f' : 'm', fams[i]![k]!, cx + fw / 2 + (k - 1.5) * s * 1.25, cy, s * 0.82);
  }
  y += Math.ceil(shown / cols) * (s + 9) + 8;
  label(v, T(v, 'betroffene Kinder je Familie', 'affected children per family'), x, y + 2, { size: 12, color: v.th.muted });
  y += 12;
  const p = pAffected(vg, mg);
  const dist = distribution(fams);
  const theory = Array.from({ length: KIDS + 1 }, (_, k) => binomial(KIDS, k, p));
  const noteH = 48;
  const bottom = right.y + right.h - noteH - 30;
  const chartH = Math.max(50, bottom - y - 16);
  const max = Math.max(0.5, ...theory, ...dist.map((d) => d / n));
  const slot = w / (KIDS + 1);
  const base = y + 16 + chartH;
  const g = v.g;
  for (let k = 0; k <= KIDS; k++) {
    const cx = x + slot * (k + 0.5);
    const bw = Math.min(42, slot * 0.6);
    const h = (dist[k]! / n / max) * chartH;
    const grad = g.createLinearGradient(0, base - h, 0, base);
    grad.addColorStop(0, mixColor(accent, '#ffffff', 0.35));
    grad.addColorStop(1, accent);
    roundRect(g, cx - bw / 2, base - h, bw, Math.max(1, h), 4);
    g.fillStyle = grad;
    g.fill();
    if (!v.hide) {
      const ty = base - (theory[k]! / max) * chartH;
      g.strokeStyle = v.th.text;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cx - bw / 2 - 3, ty);
      g.lineTo(cx + bw / 2 + 3, ty);
      g.stroke();
    }
    const pct = `${v.fmt.num((dist[k]! / n) * 100, 0)} %`;
    const lift = v.hide ? h : Math.max(h, Math.abs((theory[k]! / max) * chartH - h) < 16 ? (theory[k]! / max) * chartH : h);
    label(v, pct, cx, base - lift - 10, { size: 12, weight: 650, align: 'center', halo: true });
    label(v, String(k), cx, base + 11, { size: 13, weight: 700, align: 'center' });
  }
  const lg = v.hide
    ? T(v, 'Balken: ausgelost. Rechne die Erwartung selbst aus.', 'Bars: drawn at random. Work out the expectation yourself.')
    : T(v, 'Balken: ausgelost · Strich: berechnet', 'Bars: drawn · line: calculated');
  label(v, lg, x + w / 2, base + 28, { size: fit(v, lg, 12, w), align: 'center', color: v.th.muted });
  const a = afterAffected(fams);
  const note = v.hide
    ? T(v, 'Jedes Kind wird neu ausgelost.', 'Each child is drawn anew.')
    : a.of
      ? T(v, `Erstes Kind betroffen: zweites auch in ${a.hits} von ${a.of} Familien (${v.fmt.num((a.hits / a.of) * 100, 0)} %).`, `First child affected: second too in ${a.hits} of ${a.of} families (${v.fmt.num((a.hits / a.of) * 100, 0)} %).`)
      : T(v, 'Noch kein erstes Kind betroffen. Jedes Kind wird neu ausgelost.', 'No affected first child yet. Each child is drawn anew.');
  paragraph(v, note, x, base + 38, w, { size: 12.5, maxH: right.y + right.h - base - 44 });
}

/* ---------------- X-Chromosom ---------------- */

export function drawX(v: PanelView, r: Rect, father: XFather, mother: Geno, time: number): void {
  const f = frame(r);
  const accent = v.th.series[0]!;
  const box = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  card(v, box, accent);
  const top = cardTitle(v, box, T(v, 'Weitergabe von X und Y', 'How X and Y are passed on'), accent, T(v, 'X und Y', 'X and Y'));
  const g = v.g;
  const noteH = f.narrow ? 74 : 46;
  const H = box.y + box.h - top - noteH - 8;
  const chrW = Math.max(10, Math.min(18, box.w / 40));
  const chrLen = Math.min(H * 0.17, 70);
  const xLen = chrLen;
  const yLen = chrLen * 0.45;
  const color = (a: string) => (a === 'a' ? markColor(v) : v.th.series[0]!);
  const yColor = v.th.series[3]!;
  const parentY = top + 22 + chrLen / 2;
  const fx = box.x + box.w * 0.25;
  const mx = box.x + box.w * 0.75;
  const gap = chrW * 2.4;
  const fxs = [fx - gap / 2, fx + gap / 2];
  const mxs = [mx - gap / 2, mx + gap / 2];
  symbol(v, 'm', father === 'a', fx - gap * 1.7, parentY, Math.min(30, chrLen * 0.5));
  symbol(v, 'f', mother === 'aa', mx + gap * 1.7, parentY, Math.min(30, chrLen * 0.5), { carrier: mother === 'Aa' });
  label(v, T(v, 'Vater', 'Father'), fx, top + 8, { size: 13, weight: 650, align: 'center' });
  label(v, T(v, 'Mutter', 'Mother'), mx, top + 8, { size: 13, weight: 650, align: 'center' });
  const alleleAt = (x: number, y: number, a: string) => {
    roundRect(g, x - 11, y - 9, 22, 18, 5);
    g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.92);
    g.fill();
    label(v, a === 'a' ? 'Xᵃ' : 'Xᴬ', x, y + 0.5, { size: 12.5, weight: 700, align: 'center' });
  };
  chromosome(v, fxs[0]!, parentY, chrW, xLen, 0.39, 22, color(father));
  alleleAt(fxs[0]!, parentY + chrLen / 2 + 12, father);
  chromosome(v, fxs[1]!, parentY + (xLen - yLen) / 2, chrW, yLen, 0.22, 23, yColor);
  label(v, 'Y', fxs[1]!, parentY + chrLen / 2 + 12, { size: 12.5, weight: 700, align: 'center' });
  [...mother].forEach((a, i) => {
    chromosome(v, mxs[i]!, parentY, chrW, xLen, 0.39, 22, color(a));
    alleleAt(mxs[i]!, parentY + chrLen / 2 + 12, a);
  });

  const kids = xChildren(father, mother);
  const cols = f.narrow ? 2 : 4;
  const rows = Math.ceil(kids.length / cols);
  const kTop = parentY + chrLen / 2 + 38;
  const kBottom = box.y + box.h - noteH - 4;
  const kw = (box.w - 16) / cols;
  const kh = (kBottom - kTop) / rows;
  const cycle = v.still ? 1 : Math.min(1, (time % 3.2) / 1.6);
  kids.forEach((k, i) => {
    const rr = { x: box.x + 8 + (i % cols) * kw + 3, y: kTop + Math.floor(i / cols) * kh + 3, w: kw - 6, h: kh - 6 };
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 10);
    g.fillStyle = withAlpha(!v.hide && k.aff ? markColor(v) : v.th.text, !v.hide && k.aff ? 0.16 : 0.05);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.14);
    g.lineWidth = 1;
    g.stroke();
    const who = k.sex === 'f' ? T(v, 'Tochter', 'Daughter') : T(v, 'Sohn', 'Son');
    label(v, who, rr.x + rr.w / 2, rr.y + 12, { size: fit(v, who, 13, rr.w - 8, 650), weight: 650, align: 'center' });
    const ksize = Math.min(40, rr.h * 0.22, rr.w * 0.22);
    const cw = Math.min(chrW * 1.15, rr.w * 0.12, 18);
    const len = Math.max(20, Math.min(112, rr.h - 66));
    const cy = rr.y + 22 + (rr.h - 58) / 2;
    const cx = rr.x + rr.w * 0.62;
    const a = cw * 1.25;
    const fromF = k.sex === 'f' ? { x: fxs[0]!, y: parentY, a: father as string, c: color(father), l: len, cen: 0.39 } : { x: fxs[1]!, y: parentY, a: 'Y', c: yColor, l: len * 0.45, cen: 0.22 };
    const fromM = { x: mxs[k.mx]!, y: parentY, a: mother[k.mx]!, c: color(mother[k.mx]!), l: len, cen: 0.39 };
    const e = cycle * cycle * (3 - 2 * cycle);
    [fromM, fromF].forEach((s, j) => {
      const tx = cx + (j ? a : -a) * 0.9;
      const ty = cy + (len - s.l) / 2;
      // bei der Bewegung nur die Zielkarte der laufenden Runde anzeigen
      const moving = !v.still && cycle < 1 && Math.floor(time / 3.2) % kids.length === i;
      const px = moving ? s.x + (tx - s.x) * e : tx;
      const py = moving ? s.y + (ty - s.y) * e : ty;
      chromosome(v, px, py, cw, s.l, s.cen, s.a === 'Y' ? 23 : 22, s.c);
    });
    if (ksize > 10) symbol(v, k.sex, !v.hide && k.aff, rr.x + rr.w * 0.22, cy, ksize, { carrier: !v.hide && k.carrier, unknown: v.hide });
    const geno = k.sex === 'f' ? `X${k.geno[0] === 'A' ? 'ᴬ' : 'ᵃ'}X${k.geno[1] === 'A' ? 'ᴬ' : 'ᵃ'}` : `X${k.geno === 'A' ? 'ᴬ' : 'ᵃ'}Y`;
    const state = v.hide ? '?' : k.aff ? T(v, 'betroffen', 'affected') : k.carrier ? T(v, 'Überträgerin', 'carrier') : T(v, 'nicht betroffen', 'not affected');
    const line = rr.y + rr.h - 26;
    label(v, v.hide ? '?' : geno, rr.x + rr.w / 2, line, { size: 13.5, weight: 700, align: 'center' });
    label(v, state, rr.x + rr.w / 2, line + 16, { size: fit(v, state, 12.5, rr.w - 8), align: 'center', color: v.th.muted });
  });
  const count = (sex: 'm' | 'f') => kids.filter((k) => k.sex === sex && k.aff).length * 50;
  const note = v.hide
    ? T(v, 'Gib an: Wie oft sind Töchter und Söhne betroffen? Der Vater gibt sein X nur an die Töchter weiter.', 'State it: how often are daughters and sons affected? The father passes his X only to daughters.')
    : T(
        v,
        `Beispiel Rot-Grün-Sehschwäche: Töchter betroffen ${count('f')} %, Söhne ${count('m')} %. Söhne bekommen ihr X von der Mutter, vom Vater das Y. Punkt im Kreis: Überträgerin.`,
        `Example red-green colour blindness: daughters affected ${count('f')} %, sons ${count('m')} %. Sons get their X from the mother and the Y from the father. Dot in the circle: carrier.`,
      );
  paragraph(v, note, box.x + 14, box.y + box.h - noteH + 2, box.w - 28, { size: 13, maxH: noteH - 6 });
}
