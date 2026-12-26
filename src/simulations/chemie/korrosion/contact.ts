/**
 * Kontaktkorrosion: zwei Metallstreifen in Salzwasser, über ein
 * Strommessgerät verbunden. Das unedlere Metall wird zur Anode und löst sich,
 * am edleren wird Sauerstoff reduziert. Daneben die Reihe der Metalle nach
 * dem Standardpotenzial.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawBeaker, drawCable, drawElectrode, drawNeedleMeter, drawSphere, drawSphereShadow, formulaText, labelColorOn, liquidColor, mixColor } from '../../../sim-core/chem';
import { CORROSION_METALS, corrosionMetal, metalColor, type ContactState } from './model';
import { alongPath, arrow, card, fitFont, pill, pillWidth, roleColors, type Box, type Lang, type Pt, type Theme, plate } from './util';

type Img = HTMLImageElement | null | undefined;

export interface ContactSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  /** Linker und rechter Streifen. */
  left: string;
  right: string;
  state: ContactState;
  /** Zeit in s seit Start (für Elektronen und Ionen). */
  time: number;
  /** Aufgelöster Anteil der Anode 0 … 1 (Zeitraffer). */
  wear: number;
  roles: boolean;
  /** Strom und Spannung verbergen. */
  hide: boolean;
  meter: Img;
  fmt: (v: number, d: number) => string;
}

export interface ContactLayout {
  left: Box;
  right: Box;
}

export function drawContactScene(g: CanvasRenderingContext2D, o: ContactSceneOptions): ContactLayout {
  const t = o.theme;
  const r = o.box;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const st = o.state;
  // Messgerät oben; die Elektroden enden darunter
  const mSize = Math.min(r.h * 0.3, r.w * 0.34, 150);
  const beakerH = Math.min(r.h * 0.52, r.w * 0.6, (r.h - 34 - 6 - mSize - 30) / 1.12);
  const bx = r.x + r.w / 2;
  const by = r.y + r.h - 34;
  drawBeaker(g, { x: bx, y: by, h: beakerH, theme: t, level: 0.86, liquid: mixColor(liquidColor(t, 0), t.bg, 0.1), marks: false });
  plate(g, t, [de ? 'Salzwasser' : 'salt water'], bx, by - 9, { weight: 600 });
  const bw = beakerH * 0.78;
  const gap = bw * 0.48;
  const stripW = Math.max(12, bw * 0.1);
  const top = by - beakerH - beakerH * 0.12;
  const bottom = by - beakerH * 0.14;
  const xl = bx - gap / 2;
  const xr = bx + gap / 2;
  const anodeLeft = st.anode.id === corrosionMetal(o.left).id;
  const wearL = !st.same && anodeLeft ? o.wear : 0;
  const wearR = !st.same && !anodeLeft ? o.wear : 0;
  const strip = (x: number, id: string, wear: number) => {
    drawElectrode(g, { x, top, bottom, w: stripW, color: metalColor(id), theme: t });
    // Fraß unter Wasser: Kerben am Rand
    if (wear > 0.01) {
      g.save();
      g.fillStyle = mixColor(liquidColor(t, 0), t.bg, 0.3);
      const surface = by - beakerH * 0.8 * 0.86;
      const n = 6;
      for (let k = 0; k < n; k++) {
        const y = surface + ((bottom - surface) * (k + 0.5)) / n;
        const d = stripW * 0.45 * wear * (0.6 + 0.4 * Math.sin(k * 2.7) ** 2);
        g.beginPath();
        g.ellipse(x - stripW / 2, y, d, 4, 0, 0, Math.PI * 2);
        g.ellipse(x + stripW / 2, y + 5, d * 0.8, 3.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    subText(g, corrosionMetal(id).symbol, x, bottom - (bottom - top) * 0.3, { size: Math.max(11, Math.min(15, stripW)), family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 4 });
  };
  strip(xl, o.left, wearL);
  strip(xr, o.right, wearR);

  const mBox: Box = { x: bx - mSize / 2, y: r.y + 6, w: mSize, h: mSize };
  const mA = st.current * 1000;
  const poles = drawNeedleMeter(g, { ...mBox, theme: t, image: o.meter, value: o.hide ? null : mA, max: 25, unit: 'mA', lang: o.lang, hideValue: o.hide });
  // Kabel
  const cableColor = withAlpha(t.text, 0.75);
  drawCable(g, poles.minus.x, poles.minus.y, xl, top - 6, cableColor, 26);
  drawCable(g, poles.plus.x, poles.plus.y, xr, top - 6, cableColor, 26);

  // Elektronen entlang der Kabel von der Anode zur Kathode
  if (!st.same && st.current > 0) {
    const from = anodeLeft ? { x: xl, y: top - 6 } : { x: xr, y: top - 6 };
    const to = anodeLeft ? { x: xr, y: top - 6 } : { x: xl, y: top - 6 };
    const mid1 = anodeLeft ? poles.minus : poles.plus;
    const mid2 = anodeLeft ? poles.plus : poles.minus;
    const path: Pt[] = [from, { x: from.x, y: mid1.y + 20 }, mid1, mid2, { x: to.x, y: mid2.y + 20 }, to];
    const n = 7;
    const speed = Math.min(0.6, 0.12 + st.current * 25);
    for (let k = 0; k < n; k++) {
      const f = (o.time * speed + k / n) % 1;
      const p = alongPath(path, f);
      drawSphere(g, p.x, p.y, 4.4, rc.electron, { dark: t.dark });
    }
    // Metall-Ionen verlassen die Anode
    const ax = anodeLeft ? xl : xr;
    const ion = formulaText(st.anode.ion);
    // Schmales Glas: kleine Ionen ohne Aufschrift außen neben der Anode, der Name steht neben dem Glas
    const small = bw < 130;
    const ionR = small ? 7 : 12;
    const dir = (anodeLeft ? 1 : -1) * (small ? -1 : 1);
    for (let k = 0; k < 3; k++) {
      const f = (o.time * 0.25 + k / 3) % 1;
      // Ionen steigen über dem Metallsymbol auf (nicht darauf)
      const x = ax + dir * (stripW / 2 + (small ? ionR + 2 + f * 4 : 14 + f * gap * 0.3));
      const y = bottom - (bottom - top) * (0.5 + 0.14 * k);
      const al = 1 - f * 0.7;
      drawSphereShadow(g, x, y, ionR, t.dark, al);
      drawSphere(g, x, y, ionR, rc.cation, { dark: t.dark, alpha: al });
      if (small) continue;
      g.save();
      g.globalAlpha = al;
      subText(g, ion, x, y + 0.5, { size: 11, family: t.font, weight: 700, color: labelColorOn(rc.cation, t) });
      g.restore();
    }
    if (small) plate(g, t, [ion], bx + (anodeLeft ? -1 : 1) * (bw / 2 + 24), bottom - (bottom - top) * 0.62, { color: rc.cation });
    // Rollen
    if (o.roles) {
      const yl = by + 18;
      const wa = pillWidth(g, t, de ? 'Anode (−)' : 'anode (−)', 11.5);
      const wc = pillWidth(g, t, de ? 'Kathode (+)' : 'cathode (+)', 11.5);
      const shift = Math.max(0, (wa + wc) / 2 + 8 - gap) / 2;
      pill(g, t, de ? 'Anode (−)' : 'anode (−)', ax + (anodeLeft ? -shift : shift), yl, rc.ox, 11.5);
      pill(g, t, de ? 'Kathode (+)' : 'cathode (+)', (anodeLeft ? xr : xl) + (anodeLeft ? shift : -shift), yl, rc.red, 11.5);
    }
  } else if (st.same) {
    plate(g, t, [de ? 'gleiches Metall: keine Spannung' : 'same metal: no voltage'], bx, by - beakerH * 0.45, { size: 12, color: t.muted });
  }
  return {
    left: { x: xl - stripW * 1.5, y: top - 10, w: stripW * 3, h: bottom - top + 10 },
    right: { x: xr - stripW * 1.5, y: top - 10, w: stripW * 3, h: bottom - top + 10 },
  };
}

/**
 * Leiter der Metalle nach dem Standardpotenzial (unedel unten). Die beiden
 * gewählten Metalle sind markiert, die Spannung als Pfeil dazwischen.
 * Gibt die Tippflächen der Sprossen zurück.
 */
export function drawSeriesLadder(
  g: CanvasRenderingContext2D,
  o: { box: Box; theme: Theme; lang: Lang; left: string; right: string; state: ContactState; hide: boolean; fmt: (v: number, d: number) => string },
): { id: string; box: Box }[] {
  const t = o.theme;
  const r = o.box;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  card(g, t, r);
  subText(g, de ? 'Reihe der Metalle' : 'Series of metals', r.x + 12, r.y + 18, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const list = [...CORROSION_METALS].reverse(); // edel oben
  const top = r.y + 36;
  const rowH = Math.min(30, (r.h - 60) / list.length);
  const xBar = r.x + 14;
  const hits: { id: string; box: Box }[] = [];
  const yOf = new Map<string, number>();
  list.forEach((m, i) => {
    const y = top + i * rowH;
    yOf.set(m.id, y + rowH / 2);
    const chosen = m.id === corrosionMetal(o.left).id || m.id === corrosionMetal(o.right).id;
    const isAnode = !o.state.same && m.id === o.state.anode.id;
    const isCathode = !o.state.same && m.id === o.state.cathode.id;
    g.save();
    g.fillStyle = chosen ? withAlpha(isAnode ? rc.ox : isCathode ? rc.red : t.muted, t.dark ? 0.24 : 0.13) : 'transparent';
    roundRect(g, xBar, y + 2, r.w - 28, rowH - 4, 5);
    g.fill();
    g.restore();
    drawSphere(g, xBar + 12, y + rowH / 2, Math.min(8, rowH * 0.3), metalColor(m.id), { dark: t.dark });
    const name = `${m.symbol} · ${m.name[o.lang]}`;
    const size = fitFont(g, name, r.w * 0.5, 12, t.font, chosen ? 700 : 500, 8) || 8;
    subText(g, name, xBar + 26, y + rowH / 2, { size, family: t.font, weight: chosen ? 700 : 500, color: t.text, align: 'left' });
    const e0 = `${m.E0 >= 0 ? '+' : '−'}${o.fmt(Math.abs(m.E0), 2)} V`;
    subText(g, e0, r.x + r.w - 16, y + rowH / 2, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'right' });
    hits.push({ id: m.id, box: { x: xBar, y: y + 2, w: r.w - 28, h: rowH - 4 } });
  });
  // Pfeil der Spannung
  let footU = '';
  if (!o.state.same) {
    const ya = yOf.get(o.state.anode.id)!;
    const yc = yOf.get(o.state.cathode.id)!;
    // Pfeil in die Lücke zwischen Namen und Potenzialen; die Spannung daneben, wenn sie hineinpasst,
    // sonst in der Fußzeile (statt die Zahlen der Reihe zu verdecken)
    g.save();
    g.font = `700 12px ${t.font}`;
    const nameEnd = xBar + 26 + Math.max(...list.map((m) => g.measureText(`${m.symbol} · ${m.name[o.lang]}`).width));
    g.font = `600 11.5px ${t.font}`;
    const valStart = r.x + r.w - 16 - Math.max(...list.map((m) => g.measureText(`−${o.fmt(Math.abs(m.E0), 2)} V`).width));
    g.font = `800 11.5px ${t.font}`;
    const label = `${o.fmt(o.state.voltage, 2)} V`;
    const lw = g.measureText(label).width;
    g.restore();
    const fits = valStart - nameEnd >= lw + 26;
    const x = fits ? nameEnd + 8 : Math.min(r.x + r.w * 0.66, (nameEnd + valStart) / 2);
    arrow(g, x, ya, x, yc, rc.electron, 2, 8);
    if (!o.hide && fits) subText(g, label, x + 6, (ya + yc) / 2, { size: 11.5, family: t.font, weight: 800, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
    footU = !o.hide && !fits ? `U = ${label} · ` : '';
  }
  const foot = footU + (de ? 'oben edel, unten unedel' : 'noble at the top, base at the bottom');
  subText(g, foot, r.x + 14, r.y + r.h - 12, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left' });
  return hits;
}
