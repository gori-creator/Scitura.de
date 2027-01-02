/**
 * Ansicht „Metall und Metalloxid“: Gemisch im Reagenzglas über dem Brenner,
 * Aufglühen nur, wenn das Metall unedler ist (Stoff); Sauerstoff wechselt
 * zum unedleren Metall (Teilchen); Gleichung, Teilgleichungen, Massen und
 * Reaktionsenthalpie (Symbol).
 */
import { drawLabStand, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGasBurner, drawSphere, drawSphereShadow, drawTestTube, mixColor, redoxRoleColors } from '../../../sim-core/chem';
import { HIDDEN_NOTE, bench, card, cardTitle, clipTo, label, loc, measure, paragraph, statusLine, type View } from './common';
import { superscript } from './format';
import { coef, electrons, hash, METAL, OXIDE, oxideBalance, oxideEquation, oxideProgress, oxideReaction, OX_END, OX_IGNITE, OX_T_MAX, sub, type MetalId, type OxideId, type OxMetalId } from './model';
import { atom, atomCol, cap, equations, facts, ladder, nameOf, tx, zoomCircle } from './parts';

export interface OxideView {
  m: OxMetalId;
  n: OxideId;
  /** Masse des Oxids (g) */
  mo: number;
  /** Sekunden seit Beginn des Erhitzens */
  t: number;
  zoom: boolean;
  numbers: boolean;
  simple: boolean;
}

export function drawOxideScene(v: View, r: Rect, s: OxideView): void {
  const pad = 12;
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.42);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.42) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawTube(v, left, s));
  clipTo(v, right, () => drawSymbols(v, right, s));
}

/** Ladung des Metall-Ions im Oxid M_xO_y */
const oxCharge = (id: OxMetalId) => (2 * OXIDE[id].y) / OXIDE[id].x;
const ionText = (id: OxMetalId) => `${METAL[id].symbol}${superscript(oxCharge(id))}⁺`;

export function oxideStatus(v: View, s: OxideView): string {
  const x = oxideReaction(s.m, s.n);
  if (s.t <= 0) return tx(v, '„Erhitzen“ hält das Gemisch in die Brennerflamme.', '"Heat" holds the mixture in the burner flame.');
  if (!x.ok) {
    if (s.t < OX_IGNITE) return tx(v, 'Das Gemisch wird heiß …', 'The mixture gets hot …');
    return s.m === s.n ? tx(v, 'Keine Reaktion: Metall und Oxid gehören zum selben Metall.', 'No reaction: metal and oxide belong to the same metal.') : tx(v, `Keine Reaktion: ${nameOf(v, s.m)} ist edler als ${nameOf(v, s.n)}.`, `No reaction: ${nameOf(v, s.m)} is nobler than ${nameOf(v, s.n)}.`);
  }
  if (s.t < OX_IGNITE) return tx(v, 'Das Gemisch wird heiß …', 'The mixture gets hot …');
  if (s.t < OX_END) return x.glow > 0.7 ? tx(v, 'Das Gemisch glüht hell auf, Funken sprühen!', 'The mixture glows brightly, sparks fly!') : x.glow > 0.35 ? tx(v, 'Das Gemisch glüht auf und glüht weiter, auch ohne Flamme.', 'The mixture flares up and keeps glowing even without the flame.') : tx(v, 'Das Gemisch glimmt schwach.', 'The mixture glows faintly.');
  return tx(v, `Fertig: ${loc(v, OXIDE[s.m].name)} und ${nameOf(v, s.n)} sind entstanden.`, `Done: ${loc(v, OXIDE[s.m].name)} and ${nameOf(v, s.n)} have formed.`);
}

function drawTube(v: View, r: Rect, s: OxideView): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const title = `${METAL[s.m].symbol} + ${sub(OXIDE[s.n].formula)}`;
  const y0 = cardTitle(v, r, title, v.th.series[1]);
  // Zeit neben dem Titel; passt sie dort nicht, steht sie rechts unter dem Titel
  const tText = `t = ${v.fmt.num(s.t, 1)} s`;
  const tBelow = measure(v, tText, 12.5, 650) + 16 > r.x + r.w - 14 - (r.x + 22 + measure(v, title, 14, 650));
  label(v, tText, r.x + r.w - 14, tBelow ? y0 + 6 : r.y + 21, { size: 12.5, align: 'right', color: v.th.muted, weight: 650 });
  const x = oxideReaction(s.m, s.n);
  const p = oxideProgress(x.ok, s.t);
  const status = oxideStatus(v, s);
  const bottom = r.y + r.h - 34 - (statusLine(v, r, status, v.th.muted, false) - 1) * 16;
  const avail = bottom - y0 - 10;
  const bh = Math.min(170, avail * 0.42);
  const th = Math.min(230, avail * 0.5);
  const cx = r.x + r.w * 0.44;
  const benchY = y0 + (tBelow ? 16 : 0);
  bench(v, { x: r.x + 8, y: benchY, w: r.w - 16, h: bottom + 10 - benchY }, bottom - 3);
  const heating = s.t > 0 && s.t < OX_T_MAX;
  const burner = drawGasBurner(g, { x: cx, y: bottom, h: bh, theme: v.th, air: 1, flame: heating ? bh * 0.55 : 0, time: v.still ? 0 : v.time, hose: -1, image: v.image('bunsenbrenner') });
  const tubeBottom = Math.min(burner.flameTop + bh * 0.25, burner.mouth.y - 8);
  const geo = drawTestTube(g, { x: cx, y: tubeBottom, h: th, theme: v.th, level: 0 });
  // Stativ mit Klammer um das Glas
  const armY = geo.top + th * 0.2;
  const rodX = Math.min(r.x + r.w - 56, cx + Math.max(56, th * 0.45));
  const stand = v.image('stand');
  const scale = Math.max(0.2, Math.min(0.55, (bottom - armY) / 420));
  if (!stand || !drawLabStand(g, stand, { rodX, armY, armTo: cx + geo.halfWidth, floorY: bottom, scale, dpr: v.dpr, dark: v.th.dark })) {
    g.save();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx + geo.halfWidth, armY);
    g.lineTo(rodX, armY);
    g.moveTo(rodX, armY - 20);
    g.lineTo(rodX, bottom - 3);
    g.moveTo(rodX - 24, bottom - 3);
    g.lineTo(rodX + 24, bottom - 3);
    g.stroke();
    g.restore();
  }
  g.fillStyle = mixColor(v.th.muted, v.th.text, 0.3);
  g.fillRect(cx - geo.halfWidth - 3, armY - 4, geo.halfWidth * 2 + 6, 8);
  // Gemisch: Metallpulver und Oxid, nach der Reaktion neues Oxid mit Metallkügelchen
  const before = mixColor(atomCol(v, s.m), OXIDE[s.n].color, 0.55);
  const after = mixColor(OXIDE[s.m].color, atomCol(v, s.n), 0.4);
  const ph = th * 0.16;
  const hw = geo.halfWidth;
  g.save();
  g.fillStyle = mixColor(before, after, p);
  g.beginPath();
  g.moveTo(cx - hw, tubeBottom - ph);
  g.lineTo(cx + hw, tubeBottom - ph);
  g.lineTo(cx + hw, tubeBottom - hw);
  g.arc(cx, tubeBottom - hw, hw, 0, Math.PI);
  g.closePath();
  g.fill();
  // Körnung
  for (let i = 0; i < 22; i++) {
    g.fillStyle = withAlpha(i % 2 ? atomCol(v, p > 0.5 ? s.n : s.m) : p > 0.5 ? OXIDE[s.m].color : OXIDE[s.n].color, 0.8);
    g.beginPath();
    g.arc(cx + (hash(i) - 0.5) * hw * 1.6, tubeBottom - hw * 0.4 - hash(i + 9) * (ph - hw * 0.6), 1.3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // Aufglühen
  if (x.ok && s.t > OX_IGNITE && s.t < OX_END + 2) {
    const fade = s.t < OX_END ? 1 : 1 - (s.t - OX_END) / 2;
    const flick = v.still ? 1 : 0.85 + 0.15 * Math.sin(v.time * 23);
    const R = (12 + 50 * x.glow) * flick * Math.min(1, th / 170);
    const gy = tubeBottom - ph * 0.5;
    const grad = g.createRadialGradient(cx, gy, 2, cx, gy, R);
    grad.addColorStop(0, withAlpha('#fffbe6', 0.95 * fade));
    grad.addColorStop(0.35, withAlpha('#ffc04d', 0.75 * fade * x.glow + 0.2 * fade));
    grad.addColorStop(1, withAlpha('#ff6a00', 0));
    g.save();
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, gy, R, 0, Math.PI * 2);
    g.fill();
    // Funken bei heftigen Reaktionen
    if (x.glow > 0.6 && fade > 0.3) {
      g.strokeStyle = withAlpha('#ffd166', 0.9 * fade);
      g.lineWidth = 1.4;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (hash(i * 3.7 + Math.floor(v.time * 8)) - 0.5) * 2.6;
        const l1 = R * 0.6;
        const l2 = R * (0.9 + 0.6 * hash(i + 4));
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * l1, gy + Math.sin(a) * l1);
        g.lineTo(cx + Math.cos(a) * l2 * 1.3, gy + Math.sin(a) * l2 * 1.3);
        g.stroke();
      }
    }
    g.restore();
  }
  statusLine(v, r, status, x.ok && s.t > OX_IGNITE ? v.th.series[1] : v.th.muted);
}

/** Teilchenbild: Sauerstoff wechselt vom Metall des Oxids zum unedleren Metall */
function drawZoom(v: View, cx: number, cy: number, rad: number, s: OxideView, p: number): void {
  zoomCircle(v, cx, cy, rad, (box) => {
    const ar = rad / 6;
    const o = v.colors.o;
    for (let k = 0; k < 3; k++) {
      const y = box.y + box.h * (0.2 + 0.24 * k);
      const xn = box.x + box.w * 0.27;
      const xm = box.x + box.w * 0.73;
      atom(v, xn, y, ar, s.n);
      atom(v, xm, y, ar, s.m);
      // O sitzt am Anfang rechts neben N, am Ende links neben M
      const q = Math.max(0, Math.min(1, p * 1.3 - k * 0.15));
      const ox = xn + ar * 1.25 + q * (xm - xn - 2.5 * ar);
      const oy = y - Math.sin(q * Math.PI) * ar * 1.4;
      drawSphereShadow(v.g, ox, oy, ar * 0.85, v.th.dark);
      drawSphere(v.g, ox, oy, ar * 0.85, o, { dark: v.th.dark });
    }
    label(v, METAL[s.n].symbol, box.x + box.w * 0.27, box.y + box.h * 0.86, { size: 11, align: 'center', weight: 700, color: v.th.muted });
    label(v, METAL[s.m].symbol, box.x + box.w * 0.73, box.y + box.h * 0.86, { size: 11, align: 'center', weight: 700, color: v.th.muted });
  });
}

function drawSymbols(v: View, r: Rect, s: OxideView): void {
  const rc = redoxRoleColors(v.th);
  card(v, r, v.th.series[4]);
  const y0 = cardTitle(v, r, tx(v, 'Sauerstoffübertragung', 'Oxygen transfer'), v.th.series[4]);
  const x = oxideReaction(s.m, s.n);
  const p = oxideProgress(x.ok, s.t);
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = y0 + 2;
  const zr = s.zoom ? Math.max(44, Math.min(80, w * 0.16, r.h * 0.19)) : 0;
  const lx = s.zoom ? x0 + 2 * zr + 18 : x0;
  if (s.zoom) drawZoom(v, x0 + zr, y + zr, zr, s, p);
  const mark: Partial<Record<MetalId, string>> = { [s.m]: rc.ox };
  if (s.n !== s.m) mark[s.n] = rc.red;
  const lh = ladder(v, lx, y + 4, r.x + r.w - 14 - lx, { mark, order: ['mg', 'al', 'zn', 'fe', 'cu'] });
  y += Math.max(2 * zr + 10, lh + 14);
  if (v.hide) {
    paragraph(v, loc(v, HIDDEN_NOTE), x0, y, w, { size: 13, color: v.th.muted });
    return;
  }
  if (!x.ok) {
    paragraph(v, s.m === s.n ? tx(v, 'Metall und Oxid desselben Metalls: Der Sauerstoff hat keinen Grund zu wechseln.', 'Metal and oxide of the same metal: the oxygen has no reason to move.') : tx(v, `${METAL[s.m].symbol} ist edler als ${METAL[s.n].symbol}: Es kann dem Oxid den Sauerstoff nicht entreißen. Umgekehrt klappt es: ${METAL[s.n].symbol} + ${sub(OXIDE[s.m].formula)}.`, `${METAL[s.m].symbol} is nobler than ${METAL[s.n].symbol}: it cannot take the oxygen from the oxide. The reverse works: ${METAL[s.n].symbol} + ${sub(OXIDE[s.m].formula)}.`), x0, y, w, { size: 13 });
    return;
  }
  const mName = cap(nameOf(v, s.m));
  if (s.simple) {
    y += equations(
      v,
      x0,
      y,
      w,
      [
        { tag: tx(v, 'Wortgleichung', 'Word equation'), text: `${mName} + ${loc(v, OXIDE[s.n].name)} → ${loc(v, OXIDE[s.m].name)} + ${nameOf(v, s.n)}`, color: v.th.series[4]! },
        { tag: tx(v, 'Oxidation', 'Oxidation'), text: tx(v, `${mName} nimmt Sauerstoff auf.`, `${mName} takes up oxygen.`), color: rc.ox },
        { tag: tx(v, 'Reduktion', 'Reduction'), text: tx(v, `${cap(loc(v, OXIDE[s.n].name))} gibt Sauerstoff ab.`, `${cap(loc(v, OXIDE[s.n].name))} gives up oxygen.`), color: rc.red },
      ],
      13,
    );
    paragraph(v, tx(v, `${mName} ist das Reduktionsmittel, ${loc(v, OXIDE[s.n].name)} das Oxidationsmittel. Je weiter die Metalle in der Reihe auseinanderstehen, desto heftiger glüht das Gemisch.`, `${mName} is the reducing agent, ${loc(v, OXIDE[s.n].name)} the oxidising agent. The further apart the metals are in the series, the more strongly the mixture glows.`), x0, y + 6, w, { size: 12.5, color: v.th.muted });
    return;
  }
  const e = x.q * oxCharge(s.m);
  y += equations(
    v,
    x0,
    y,
    w,
    [
      { tag: tx(v, 'Oxidation', 'Oxidation'), text: `${coef(x.q, METAL[s.m].symbol)} → ${coef(x.q, ionText(s.m))} + ${electrons(e)}`, color: rc.ox },
      { tag: tx(v, 'Reduktion', 'Reduction'), text: `${coef(x.s, ionText(s.n))} + ${electrons(e)} → ${coef(x.s, METAL[s.n].symbol)}`, color: rc.red },
      { tag: tx(v, 'Redox', 'Redox'), text: oxideEquation(s.m, s.n), color: v.th.series[4]! },
    ],
    13,
  );
  y += 4 + paragraph(v, tx(v, `Die Oxid-Ionen (O²⁻) bleiben, sie wechseln nur den Partner. ΔrH = ${v.fmt.num(x.dH, 1)} kJ/mol`, `The oxide ions (O²⁻) stay; they only change partner. ΔrH = ${v.fmt.num(x.dH, 1)} kJ/mol`), x0, y + 2, w, { size: 12.5, color: v.th.muted });
  if (s.numbers && y + 70 < r.y + r.h) {
    const b = oxideBalance(s.m, s.n, s.mo);
    const f = v.fmt;
    facts(v, x0, y + 6, w, [
      [`${sub(OXIDE[s.n].formula)}`, `${f.num(s.mo, 2)} g = ${f.num(b.nOx * 1000, 2)} mmol`],
      [tx(v, `${METAL[s.m].symbol} nötig`, `${METAL[s.m].symbol} needed`), `${f.fixed(b.metal, 2)} g`],
      [tx(v, `${METAL[s.n].symbol} entsteht`, `${METAL[s.n].symbol} formed`), `${f.fixed(b.product * p, 2)} g ${tx(v, 'von', 'of')} ${f.fixed(b.product, 2)} g`],
      [tx(v, 'Wärme', 'heat'), `${f.num(b.heat * p, 1)} kJ`],
    ], 12.5, r.y + r.h - 4);
  }
}
