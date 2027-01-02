/**
 * Ansicht „Ionen“: Atom und Ion nebeneinander, daneben das Edelgas mit derselben
 * Elektronenzahl. Elektronen abgeben oder aufnehmen, bis die äußerste Schale voll
 * ist; Ladung, Formel, Name und (vertieft) die Energie dafür.
 */

import { subText, withAlpha } from '../../../sim-core';
import { elementByZ } from '../../../sim-core/chem';
import { drawButton, drawLewis, drawShellAtom } from './atom';
import { groundShells, ionFormula, ionName, isNobleGasShell, numText, outerElectrons, periodAndGroup, roman, shellText, signed, ION_CHARGE_MAX, ION_CHARGE_MIN, type IonInfo } from './model';
import { arrow, card, drawLines, fitFont, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface IonSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  info: IonInfo;
  /** Elektron in Bewegung: +1 wird abgegeben, −1 aufgenommen; f 0 … 1 */
  moving: { dir: 1 | -1; f: number } | null;
  time: number;
  hide: boolean;
  adv: boolean;
}

export interface IonHits {
  buttons: { id: string; label: string; box: Box }[];
}

/** Edelgas zum Vergleich: gleiche Elektronenzahl, sonst das nächstgelegene (2, 10, 18, 36). */
export function compareNoble(electrons: number): number {
  let best = 2;
  for (const n of [2, 10, 18, 36]) if (Math.abs(n - electrons) < Math.abs(best - electrons)) best = n;
  return best;
}

export function drawIonScene(g: CanvasRenderingContext2D, o: IonSceneOptions): IonHits {
  const hits: IonHits = { buttons: [] };
  const b = o.box;
  if (o.narrow) {
    const th = b.h * 0.4;
    const w = (b.w - 10) / 2;
    drawAtomCard(g, { x: b.x, y: b.y, w, h: th }, o, 'atom');
    drawAtomCard(g, { x: b.x + w + 10, y: b.y, w, h: th }, o, 'ion', hits);
    drawInfo(g, { x: b.x, y: b.y + th + 10, w: b.w, h: b.h - th - 10 }, o);
  } else {
    const th = b.h * 0.6;
    const w = (b.w - 2 * 12) / 3;
    drawAtomCard(g, { x: b.x, y: b.y, w, h: th }, o, 'atom');
    drawAtomCard(g, { x: b.x + w + 12, y: b.y, w, h: th }, o, 'ion', hits);
    drawAtomCard(g, { x: b.x + 2 * (w + 12), y: b.y, w, h: th }, o, 'noble');
    // Pfeil zwischen Atom und Ion
    const rc = roleColors(o.theme);
    arrow(g, b.x + w - 18, b.y + th / 2, b.x + w + 30, b.y + th / 2, withAlpha(rc.accent, 0.85), 2.5, 9);
    drawInfo(g, { x: b.x, y: b.y + th + 10, w: b.w, h: b.h - th - 10 }, o);
  }
  return hits;
}

function drawAtomCard(g: CanvasRenderingContext2D, b: Box, o: IonSceneOptions, kind: 'atom' | 'ion' | 'noble', hits?: IonHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const i = o.info;
  const el = elementByZ(i.z)!;
  const nz = compareNoble(i.electrons);
  const noble = elementByZ(nz)!;
  const z = kind === 'noble' ? nz : i.z;
  const shells = kind === 'atom' ? groundShells(i.z) : kind === 'ion' ? i.shells : groundShells(nz);
  const charge = kind === 'ion' ? i.charge : 0;
  const full = isNobleGasShell(shells);
  const match = kind === 'noble' && i.noble !== null;
  card(g, t, b, kind === 'ion' ? (full ? rc.ok : rc.accent) : match ? rc.ok : undefined);
  let title =
    kind === 'atom'
      ? de
        ? `Atom ${el.symbol}`
        : `Atom ${el.symbol}`
      : kind === 'ion'
        ? i.charge === 0
          ? de
            ? 'Teilchen (noch neutral)'
            : 'Particle (still neutral)'
          : `${ionFormula(i.z, i.charge)}`
        : de
          ? `Edelgas ${noble.name.de}`
          : `Noble gas ${noble.name.en}`;
  const x0 = b.x + (kind === 'ion' || match ? 18 : 14);
  // Titel kürzen, wenn er sonst in die Schalenbesetzung rechts läuft
  g.save();
  g.font = `700 12px ${t.font}`;
  const shellW = g.measureText(shellText(shells)).width;
  g.restore();
  const room = b.x + b.w - 12 - shellW - 8 - x0;
  const titleSize = o.narrow ? 12.5 : 14;
  if (fitFont(g, title, room, titleSize, t.font) < titleSize && kind === 'ion' && i.charge === 0) title = de ? 'Teilchen' : 'Particle';
  subText(g, title, x0, b.y + 22, { size: o.narrow ? 12.5 : 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  subText(g, shellText(shells), b.x + b.w - 12, b.y + 22, { size: 12, family: t.font, weight: 700, color: full ? rc.ok : t.muted, align: 'right' });
  const btnH = kind === 'ion' ? (o.narrow ? 34 : 38) : 0;
  const foot = o.narrow ? 18 : 26;
  const area: Box = { x: b.x + 8, y: b.y + 32, w: b.w - 16, h: b.h - 32 - foot - (btnH ? btnH + 8 : 0) };
  const R = Math.max(24, Math.min(area.w, area.h) / 2 - 8);
  let leaving: { shell: number; f: number } | null = null;
  let arriving: { shell: number; f: number } | null = null;
  let drawShells = shells;
  if (kind === 'ion' && o.moving) {
    if (o.moving.dir === 1) {
      // vorher: ein Elektron mehr; das äußerste fliegt weg
      drawShells = groundShells(i.electrons + 1);
      leaving = {
        shell: Math.max(
          0,
          drawShells.reduce((a, v, k) => (v > 0 ? k : a), 0),
        ),
        f: o.moving.f,
      };
    } else {
      drawShells = groundShells(Math.max(0, i.electrons - 1));
      const target = i.shells.reduce((a, v, k) => (v > 0 ? k : a), 0);
      arriving = { shell: target, f: o.moving.f };
    }
  }
  drawShellAtom(g, {
    cx: area.x + area.w / 2,
    cy: area.y + area.h / 2,
    R,
    theme: t,
    z,
    symbol: kind === 'noble' ? noble.symbol : el.symbol,
    shells: drawShells,
    highlightOuter: true,
    labels: !o.narrow,
    leaving,
    arriving,
    time: o.time,
    faint: kind === 'atom' && i.charge !== 0,
    charge,
  });
  const footText =
    kind === 'noble'
      ? match
        ? de
          ? 'gleiche Elektronenverteilung'
          : 'same electron distribution'
        : de
          ? `${nz} Elektronen`
          : `${nz} electrons`
      : de
        ? `${z} Protonen, ${kind === 'atom' ? z : i.electrons} Elektronen`
        : `${z} protons, ${kind === 'atom' ? z : i.electrons} electrons`;
  subText(g, footText, b.x + b.w / 2, area.y + area.h + (o.narrow ? 12 : 16), { size: o.narrow ? 10.5 : 11.5, family: t.font, weight: 600, color: match ? rc.ok : t.muted });
  if (kind === 'ion' && hits) {
    const bw = (b.w - 30) / 2;
    const by = b.y + b.h - btnH - 8;
    const give: Box = { x: b.x + 10, y: by, w: bw, h: btnH };
    const take: Box = { x: b.x + 20 + bw, y: by, w: bw, h: btnH };
    drawButton(g, t, give, o.narrow ? '− e⁻' : de ? 'abgeben' : 'give off', rc.warn, i.charge < ION_CHARGE_MAX && i.electrons > 0);
    drawButton(g, t, take, o.narrow ? '+ e⁻' : de ? 'aufnehmen' : 'take up', rc.electron, i.charge > ION_CHARGE_MIN);
    hits.buttons.push({ id: 'give', label: de ? 'Elektron abgeben' : 'Give off an electron', box: give });
    hits.buttons.push({ id: 'take', label: de ? 'Elektron aufnehmen' : 'Take up an electron', box: take });
  }
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: IonSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const i = o.info;
  const el = elementByZ(i.z)!;
  const pg = periodAndGroup(i.z);
  const full = isNobleGasShell(i.shells);
  card(g, t, b, full && i.charge !== 0 ? rc.ok : rc.accent);
  const lines: CardLine[] = [];
  lines.push({
    text: `${ionFormula(i.z, i.charge)}: ${ionName(i.z, i.charge, o.lang)} – ${de ? 'Ladung' : 'charge'} ${signed(i.charge)} (${i.z} ${de ? 'Protonen' : 'protons'} − ${i.electrons} ${de ? 'Elektronen' : 'electrons'})`,
    bold: true,
  });
  if (pg.group)
    lines.push({
      text: de
        ? `${el.name.de}: Hauptgruppe ${roman(pg.group)}, ${pg.valence} Valenzelektron${pg.valence === 1 ? '' : 'en'}.`
        : `${el.name.en}: main group ${roman(pg.group)}, ${pg.valence} valence electron${pg.valence === 1 ? '' : 's'}.`,
      head: true,
    });
  if (i.noble && i.charge !== 0)
    lines.push({
      text: de
        ? `Gleiche Verteilung wie ${i.noble.name.de} (${shellText(i.shells)}), aber ${i.z} statt ${i.noble.z} Protonen im Kern – kein Edelgas, sondern ein Ion.`
        : `Same distribution as ${i.noble.name.en} (${shellText(i.shells)}), but ${i.z} instead of ${i.noble.z} protons in the nucleus – not a noble gas but an ion.`,
      color: rc.ok,
    });
  else if (i.target === null && el.category === 'noble-gas')
    lines.push({
      text: de ? 'Edelgas: Die äußerste Schale ist schon voll. Edelgase bilden praktisch keine Ionen.' : 'Noble gas: the outer shell is already full. Noble gases hardly form ions.',
      color: rc.ok,
    });
  else if (i.target === null)
    lines.push({
      text: de
        ? `${el.name.de} müsste 4 Elektronen abgeben oder aufnehmen – das passiert praktisch nicht. Hauptgruppe IV bildet Elektronenpaarbindungen.`
        : `${el.name.en} would have to give off or take up 4 electrons – this practically does not happen. Main group IV forms covalent bonds.`,
      color: rc.accent,
    });
  else if (!o.hide && i.z === 1 && i.charge !== i.target)
    lines.push({
      text: de ? 'Tipp: 1 Elektron abgeben – übrig bleibt nur der Kern, ein Proton (H⁺).' : 'Hint: give off 1 electron – only the nucleus is left, a proton (H⁺).',
    });
  else if (!o.hide && i.charge !== i.target)
    lines.push({
      text: de
        ? `Tipp: ${i.target > 0 ? `${i.target} Elektron${i.target === 1 ? '' : 'en'} abgeben` : `${-i.target} Elektron${i.target === -1 ? '' : 'en'} aufnehmen`} – der kürzere Weg zur vollen Schale.`
        : `Hint: ${i.target > 0 ? `give off ${i.target} electron${i.target === 1 ? '' : 's'}` : `take up ${-i.target} electron${i.target === -1 ? '' : 's'}`} – the shorter way to a full shell.`,
    });
  else if (o.hide && i.charge !== i.target) lines.push({ text: de ? 'Wie viele Elektronen fehlen bis zur vollen Schale?' : 'How many electrons are missing to a full shell?' });
  if (i.z === 1 && i.charge === -1)
    lines.push({
      text: de ? 'H⁻ (Hydrid) gibt es nur in Verbindungen mit sehr unedlen Metallen, z. B. NaH.' : 'H⁻ (hydride) exists only in compounds with very reactive metals, e.g. NaH.',
      head: true,
    });
  if (o.adv) {
    lines.push({ text: de ? 'Energie' : 'Energy', head: true });
    if (i.charge > 0 && i.cost !== null)
      lines.push({
        text: de
          ? `Abgabe von ${i.charge} Elektron${i.charge === 1 ? '' : 'en'} kostet ${o.hide ? '?' : numText(i.cost, 'de')} kJ/mol (Summe der Ionisierungsenergien). Das Atom „will“ das nicht von selbst – die Energie kommt aus der Anziehung der Ionen (Ionenbindung).`
          : `Giving off ${i.charge} electron${i.charge === 1 ? '' : 's'} costs ${o.hide ? '?' : numText(i.cost, 'en')} kJ/mol (sum of the ionisation energies). The atom does not “want” this by itself – the energy comes from the attraction of the ions (ionic bonding).`,
      });
    else if (i.charge > 0) lines.push({ text: de ? 'Für diese Ladung fehlt der Tabellenwert.' : 'No table value for this charge.' });
    else if (i.charge < 0 && i.affinity !== null)
      lines.push({
        text:
          i.affinity > 0
            ? de
              ? `Das erste Elektron setzt ${o.hide ? '?' : numText(i.affinity, 'de')} kJ/mol frei (Elektronenaffinität).${i.charge < -1 ? ' Jedes weitere kostet Energie: Es wird von der negativen Ladung abgestoßen.' : ''}`
              : `The first electron releases ${o.hide ? '?' : numText(i.affinity, 'en')} kJ/mol (electron affinity).${i.charge < -1 ? ' Each further one costs energy: it is repelled by the negative charge.' : ''}`
            : de
              ? 'Kein stabiles einfach geladenes Anion im Gas: Die Aufnahme setzt keine Energie frei.'
              : 'No stable singly charged anion in the gas: taking up an electron releases no energy.',
      });
    else lines.push({ text: de ? 'Neutrales Atom: noch keine Energie umgesetzt.' : 'Neutral atom: no energy converted yet.' });
  }
  const lw = o.narrow ? 0 : Math.min(170, b.w * 0.22);
  drawLines(g, t, { x: b.x + 18, y: b.y + 12, w: b.w - 34 - lw, h: b.h - 20 }, lines, o.narrow ? 12.5 : 13.5);
  if (lw) {
    subText(g, de ? 'Lewis-Schreibweise' : 'Lewis notation', b.x + b.w - lw / 2 - 10, b.y + 22, { size: 11.5, family: t.font, weight: 700, color: t.muted });
    drawLewis(g, t, b.x + b.w - lw / 2 - 14, b.y + Math.min(b.h * 0.58, 96), el.symbol, i.charge > 0 ? 0 : outerElectrons(i.shells), {
      size: Math.min(32, b.h * 0.2),
      helium: i.shells[1] === 0,
      charge: i.charge,
      bracket: i.charge !== 0,
    });
  }
}
