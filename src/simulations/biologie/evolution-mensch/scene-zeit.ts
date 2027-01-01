/** Ansichten „Zeitstrahl“, „Schädel vergleichen“ und „Aufrecht gehen“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chip, fit, frame, label, loc, measure, meter, paragraph, photo, split, type BiText, type PanelView } from '../../../sim-core/bio';
import { GAIT, skull, type Walker } from './bones';
import { aliveAt, BRAIN, FINDS, PARTS, SKULLS, SPECIES, TRAITS, type Group, type Part, type SkullId, type Species } from './model';

export const NAMES: Record<Species, BiText> = {
  sahelanthropus: L('Sahelanthropus', 'Sahelanthropus'),
  ardipithecus: L('Ardipithecus', 'Ardipithecus'),
  afarensis: L('Australopithecus afarensis', 'Australopithecus afarensis'),
  africanus: L('Australopithecus africanus', 'Australopithecus africanus'),
  boisei: L('Paranthropus boisei', 'Paranthropus boisei'),
  habilis: L('Homo habilis', 'Homo habilis'),
  erectus: L('Homo erectus', 'Homo erectus'),
  heidelbergensis: L('Homo heidelbergensis', 'Homo heidelbergensis'),
  naledi: L('Homo naledi', 'Homo naledi'),
  neandertaler: L('Neandertaler', 'Neanderthal'),
  floresiensis: L('Homo floresiensis', 'Homo floresiensis'),
  sapiens: L('Homo sapiens', 'Homo sapiens'),
};
const SHORT: Partial<Record<Species, string>> = { afarensis: 'A. afarensis', africanus: 'A. africanus', boisei: 'P. boisei', heidelbergensis: 'H. heidelbergensis' };
const TEXT: Record<Species, BiText> = {
  sahelanthropus: L('Schädelfund aus dem Tschad. Ob er zur Linie des Menschen gehört, ist umstritten.', 'Skull found in Chad. Whether it belongs to the human line is disputed.'),
  ardipithecus: L('Konnte klettern und wohl auch auf zwei Beinen gehen. Der große Zeh stand ab.', 'Could climb and probably walk on two legs. The big toe stuck out.'),
  afarensis: L('„Lucy“ gehört zu dieser Art. Sie ging aufrecht, hatte aber ein kleines Gehirn.', '“Lucy” belongs to this species. It walked upright but had a small brain.'),
  africanus: L('Lebte im Süden Afrikas, ging aufrecht und kletterte noch gut.', 'Lived in southern Africa, walked upright and still climbed well.'),
  boisei: L('Ein Seitenzweig mit riesigen Backenzähnen. Er starb ohne Nachkommen aus.', 'A side branch with huge molars. It died out without descendants.'),
  habilis: L('Wird oft mit frühen Steinwerkzeugen in Verbindung gebracht.', 'Often linked to early stone tools.'),
  erectus: L('Lebte fast zwei Millionen Jahre lang und verließ als eine der ersten Arten Afrika.', 'Existed for almost two million years and was one of the first species to leave Africa.'),
  heidelbergensis: L('Benannt nach einem Unterkiefer. Die Einordnung der Funde ist umstritten.', 'Named after a lower jaw. How to classify the finds is disputed.'),
  naledi: L('Kleines Gehirn, obwohl zur selben Zeit schon Homo sapiens entstand.', 'A small brain, although Homo sapiens was already emerging at the same time.'),
  neandertaler: L('Lebte in Europa und Westasien. Viele heutige Menschen tragen etwas Neandertaler-DNA.', 'Lived in Europe and western Asia. Many people today carry some Neanderthal DNA.'),
  floresiensis: L('Nur etwa einen Meter groß, gefunden auf der Insel Flores.', 'Only about one metre tall, found on the island of Flores.'),
  sapiens: L('Entstand in Afrika. Wir sind die einzige Art, die heute noch lebt.', 'Emerged in Africa. We are the only species still alive today.'),
};
const gColor = (v: PanelView, k: Group): string => v.th.series[{ frueh: 4, austra: 2, para: 3, homo: 0 }[k]]!;

const ago = (v: PanelView, t: number): string => (t < 0.005 ? T(v, 'heute', 'today') : t < 1 ? T(v, `vor ${v.fmt.num(t * 1000, 0)} 000 Jahren`, `${v.fmt.num(t * 1000, 0)},000 years ago`) : T(v, `vor ${v.fmt.num(t, 2)} Mio. Jahren`, `${v.fmt.num(t, 2)} million years ago`));

export function drawTime(v: PanelView, r: Rect, t: number, pick: Species, zoom: boolean, set: (t: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.64);
  const acc = v.th.series[0]!;
  const warm = v.th.series[3]!;
  const max = zoom ? 0.5 : 7;
  const tt = Math.min(t, max);
  const now = aliveAt(tt);
  card(v, a, acc);
  const when = ago(v, tt);
  const up = when.charAt(0).toUpperCase() + when.slice(1);
  const y0 = cardTitle(v, a, v.hide ? `${up}: ?` : T(v, `${up}: ${now.length} ${now.length === 1 ? 'Art' : 'Arten'}`, `${up}: ${now.length} species`), acc);
  const list = SPECIES.filter((s) => FINDS[s].to < max);
  const x0 = a.x + 16;
  const x1 = a.x + a.w - 18;
  const X = (q: number) => x1 - (q / max) * (x1 - x0);
  const axisY = a.y + a.h - 42;
  const row = Math.min(44, (axisY - y0 - 4) / list.length);
  for (const q of zoom ? [0.5, 0.4, 0.3, 0.2, 0.1, 0] : [7, 6, 5, 4, 3, 2, 1, 0]) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(q), y0);
    g.lineTo(X(q), axisY);
    g.stroke();
    label(v, q === 0 ? T(v, 'heute', 'today') : zoom ? v.fmt.num(q * 1000, 0) : v.fmt.num(q, 0), X(q) + (q === 0 ? 6 : 0), axisY + 15, { size: 12, align: q === 0 ? 'right' : q === max ? 'left' : 'center', color: v.th.muted });
  }
  label(v, zoom ? T(v, 'Tausend Jahre vor heute', 'thousand years ago') : T(v, 'Millionen Jahre vor heute', 'million years ago'), x0, axisY + 32, { size: 12, color: v.th.muted });
  g.strokeStyle = warm;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(X(tt), y0);
  g.lineTo(X(tt), axisY);
  g.stroke();
  list.forEach((s, i) => {
    const d = FINDS[s];
    const y = y0 + i * row + row * 0.18;
    const h = row * 0.64;
    const xa = X(Math.min(max, d.from));
    const xb = Math.max(xa + 7, X(d.to));
    const on = !v.hide && now.includes(s);
    const c = gColor(v, d.group);
    roundRect(g, xa, y, xb - xa, h, Math.min(h / 2, 7));
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = withAlpha(c, on ? 0.95 : v.th.dark ? 0.42 : 0.34);
    g.fill();
    if (s === pick) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.stroke();
    }
    const n = f.narrow && SHORT[s] ? SHORT[s]! : loc(v, NAMES[s]);
    const size = f.narrow ? 12.5 : 13;
    const w = measure(v, n, size, 600);
    const left = xa - x0 > w + 12;
    // passt der Name auf keiner Seite, steht er im Balken
    const inside = !left && xb + 7 + w > a.x + a.w - 6;
    if (inside) label(v, n, xa + 10, y + h / 2 + 0.5, { size, weight: 700, color: on ? (v.th.dark ? '#0f1620' : '#ffffff') : v.th.text });
    else label(v, n, left ? xa - 7 : xb + 7, y + h / 2 + 0.5, { size, weight: on || s === pick ? 700 : 500, align: left ? 'right' : 'left', halo: true });
    const hx = left ? xa - w - 10 : xa - 4;
    v.hit(`art-${s}`, { x: hx, y: y - row * 0.16, w: (left ? xb : xb + w + 10) - hx + 4, h: row }, loc(v, NAMES[s]));
  });
  g.beginPath();
  g.arc(X(tt), axisY, 9, 0, Math.PI * 2);
  g.fillStyle = warm;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('t', { x: x0 - 10, y: y0, w: x1 - x0 + 24, h: axisY - y0 + 26 }, (q) => set(Math.max(0, Math.min(max, Math.round(((x1 - q) / (x1 - x0)) * max * 100) / 100))));

  const d = FINDS[pick];
  const c = gColor(v, d.group);
  card(v, b, c);
  const y1 = cardTitle(v, b, loc(v, NAMES[pick]), c, SHORT[pick]);
  // Gehirn als Kugel im Vergleich zu heute
  const R = f.narrow ? 24 : 42;
  const cy = y1 + R + 6;
  const ball = (x: number, ml: number, col: string) => {
    const q = R * Math.cbrt(ml / 1450);
    const gr = g.createRadialGradient(x - q * 0.35, cy + R - q - q * 0.35, q * 0.1, x, cy + R - q, q);
    gr.addColorStop(0, withAlpha('#ffffff', 0.85));
    gr.addColorStop(0.35, col);
    gr.addColorStop(1, col);
    g.beginPath();
    g.arc(x, cy + R - q, q, 0, Math.PI * 2);
    g.fillStyle = gr;
    g.fill();
  };
  const bx = b.x + 20 + R;
  const bx2 = f.narrow ? bx + R * 3.4 : b.x + b.w - 20 - R;
  ball(bx, v.hide ? FINDS.sapiens.brain : d.brain, c);
  ball(bx2, FINDS.sapiens.brain, v.th.muted);
  label(v, v.hide ? '? mL' : `${v.fmt.num(d.brain, 0)} mL`, bx, cy + R + 13, { size: 13.5, weight: 700, align: 'center' });
  label(v, T(v, 'wir heute', 'us today'), bx2, cy + R + 13, { size: 12.5, align: 'center', color: v.th.muted });
  const tx = f.narrow ? bx2 + R + 16 : b.x + 14;
  const ty = f.narrow ? y1 : cy + R + 30;
  const tw = b.x + b.w - 14 - tx;
  const used = paragraph(v, loc(v, TEXT[pick]), tx, ty, tw, { size: f.narrow ? 13 : 14, maxH: f.narrow ? b.y + b.h - ty - 8 : 120 });
  const nb = f.narrow ? Math.max(cy + R + 30, ty + used + 12) : b.y + b.h - 104;
  if (b.y + b.h - nb > 56) paragraph(v, T(v, 'Kein gerader Weg: Viele Arten lebten nebeneinander. Wer von wem abstammt, ist oft unsicher. Neue Funde verschieben die Grenzen.', 'Not a straight line: many species lived side by side. Who descended from whom is often uncertain. New finds shift the limits.'), b.x + 14, nb, b.w - 28, { size: 13, color: v.th.muted, maxH: b.y + b.h - nb - 6 });
}

/* ---------- Schädel ---------- */

export const S_NAMES: Record<SkullId, BiText> = { schimpanse: L('Schimpanse', 'Chimpanzee'), afarensis: L('Lucys Art', 'Lucy’s species'), erectus: L('Homo erectus', 'Homo erectus'), neandertaler: L('Neandertaler', 'Neanderthal'), sapiens: L('Mensch heute', 'Human today') };

export function drawSkulls(v: PanelView, r: Rect, ids: readonly [SkullId, SkullId]): void {
  const g = v.g;
  const f = frame(r);
  const chips = f.narrow ? 74 : 46;
  const W = r.w - 2 * f.pad;
  const top: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: W, h: chips };
  // oben die zweite Art wählen; die erste steht im Regler
  const cols = f.narrow ? 3 : 5;
  const cw = (W - (cols - 1) * 8) / cols;
  SKULLS.forEach((s, i) => {
    const c: Rect = { x: top.x + (i % cols) * (cw + 8), y: top.y + Math.floor(i / cols) * 37, w: cw, h: 31 };
    chip(v, c, loc(v, S_NAMES[s]), s === ids[1], v.th.series[3]!, 13);
    v.hit(`kopf-${s}`, c, loc(v, S_NAMES[s]));
  });
  const y = top.y + chips - (f.narrow ? 0 : 4);
  const H = r.y + r.h - f.pad - y;
  const w = (W - f.gap) / 2;
  ids.forEach((id, k) => {
    const col = v.th.series[k ? 3 : 0]!;
    const c: Rect = { x: top.x + k * (w + f.gap), y, w, h: H };
    card(v, c, col);
    const y0 = cardTitle(v, c, loc(v, S_NAMES[id]), col);
    const pic: Rect = { x: c.x + 8, y: y0 + 2, w: w - 16, h: Math.min(w * (f.narrow ? 1.15 : 0.95), H - (f.narrow ? 262 : 196)) };
    if (!photo(v, `schaedel-${id}`, pic)) skull(v, pic, id);
    let ty = pic.y + pic.h + 12;
    meter(v, c.x + 14, ty, w - 28, T(v, 'Gehirn', 'Brain'), `${v.fmt.num(BRAIN[id], 0)} mL`, v.hide ? null : BRAIN[id] / 1500, col);
    ty += 40;
    const t = TRAITS[id];
    const rows: [string, string][] = [
      [T(v, 'Überaugenwulst', 'Brow ridge'), [T(v, 'keiner', 'none'), T(v, 'mittel', 'medium'), T(v, 'stark', 'strong')][t.brow]!],
      [T(v, 'Kiefer', 'Jaw'), [T(v, 'flach', 'flat'), T(v, 'etwas vor', 'slightly forward'), T(v, 'weit vor', 'far forward')][t.snout]!],
      [T(v, 'Kinn', 'Chin'), t.chin ? T(v, 'ja', 'yes') : T(v, 'nein', 'no')],
      [T(v, 'Eckzähne', 'Canines'), t.canine ? T(v, 'lang', 'long') : T(v, 'kurz', 'short')],
    ];
    const rh = f.narrow ? Math.min(56, (c.y + c.h - ty - 6) / 4) : 24;
    for (const [n, val] of rows) {
      const s = v.hide ? '?' : val;
      if (f.narrow) {
        label(v, n, c.x + 14, ty + 7, { size: 12.5, color: v.th.muted });
        label(v, s, c.x + 14, ty + 23, { size: 13.5, weight: 650 });
      } else {
        label(v, n, c.x + 14, ty + 9, { size: 13.5, color: v.th.muted });
        label(v, s, c.x + w - 14, ty + 9, { size: fit(v, s, 13.5, w * 0.5, 650), weight: 650, align: 'right' });
      }
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(c.x + 14, ty + rh - 5);
      g.lineTo(c.x + w - 14, ty + rh - 5);
      g.stroke();
      ty += rh;
    }
  });
}

/* ---------- Aufrecht gehen ---------- */

export const PART_NAMES: Record<Part, BiText> = { kopf: L('Schädel', 'Skull'), wirbel: L('Wirbelsäule', 'Spine'), becken: L('Becken', 'Pelvis'), fuss: L('Fuß', 'Foot') };
export const GAIT_TEXT: Record<Part, Record<Walker, BiText>> = {
  kopf: {
    schimpanse: L('Loch weit hinten: Der Kopf hängt vor dem Rumpf.', 'Opening far back: the head hangs in front of the trunk.'),
    afarensis: L('Loch weiter vorn: Der Kopf sitzt schon auf der Wirbelsäule.', 'Opening further forward: the head already sits on the spine.'),
    sapiens: L('Loch in der Mitte: Der Kopf ist fast im Gleichgewicht.', 'Opening in the middle: the head is almost balanced.'),
  },
  wirbel: {
    schimpanse: L('Einfacher Bogen: Der Oberkörper neigt sich nach vorn.', 'A single curve: the upper body leans forward.'),
    afarensis: L('Schon doppelt gebogen: ein Zeichen für aufrechten Gang.', 'Already curved twice: a sign of walking upright.'),
    sapiens: L('Doppel-S: Es federt Stöße ab und hält den Rumpf über den Beinen.', 'Double S: it cushions shocks and keeps the trunk above the legs.'),
  },
  becken: {
    schimpanse: L('Lang und schmal: gut zum Klettern.', 'Long and narrow: good for climbing.'),
    afarensis: L('Kurz und breit: sehr ähnlich wie bei uns.', 'Short and broad: very similar to ours.'),
    sapiens: L('Wie eine Schüssel: Es trägt die Organe und Muskeln für den Gang.', 'Like a bowl: it carries the organs and the muscles for walking.'),
  },
  fuss: {
    schimpanse: L('Der große Zeh steht ab und kann greifen.', 'The big toe sticks out and can grasp.'),
    afarensis: L('Der große Zeh liegt fast an. Das zeigen auch 3,7 Millionen Jahre alte Fußspuren.', 'The big toe is almost in line. Footprints 3.7 million years old show this too.'),
    sapiens: L('Alle Zehen zeigen nach vorn, ein Gewölbe federt.', 'All toes point forward, an arch cushions each step.'),
  },
};
const WALKERS: readonly Walker[] = ['schimpanse', 'afarensis', 'sapiens'];

export function drawGait(v: PanelView, r: Rect, part: Part): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const cw = (W - 24) / 4;
  PARTS.forEach((p, i) => {
    const c: Rect = { x: r.x + f.pad + i * (cw + 8), y: r.y + f.pad, w: cw, h: 32 };
    chip(v, c, loc(v, PART_NAMES[p]), p === part, v.th.series[0]!, 13.5);
    v.hit(`teil-${p}`, c, loc(v, PART_NAMES[p]));
  });
  const y = r.y + f.pad + 32 + f.gap;
  const H = r.y + r.h - f.pad - y;
  WALKERS.forEach((id, i) => {
    const col = v.th.series[[2, 3, 0][i]!]!;
    const c: Rect = f.narrow ? { x: r.x + f.pad, y: y + i * ((H + f.gap) / 3), w: W, h: (H + f.gap) / 3 - f.gap } : { x: r.x + f.pad + i * ((W + f.gap) / 3), y, w: (W + f.gap) / 3 - f.gap, h: H };
    card(v, c, col);
    const y0 = cardTitle(v, c, loc(v, S_NAMES[id]), col);
    const text = v.hide ? T(v, 'Was verrät der Knochen über die Fortbewegung?', 'What does the bone tell about movement?') : loc(v, GAIT_TEXT[part][id]);
    if (f.narrow) {
      GAIT[part](v, { x: c.x + 8, y: y0 - 2, w: c.w * 0.46, h: c.y + c.h - y0 - 6 }, id);
      paragraph(v, text, c.x + c.w * 0.5 + 8, y0 + 6, c.w * 0.5 - 20, { size: 14, maxH: c.y + c.h - y0 - 14 });
    } else {
      GAIT[part](v, { x: c.x + 10, y: y0 + 4, w: c.w - 20, h: c.y + c.h - y0 - 96 }, id);
      paragraph(v, text, c.x + 14, c.y + c.h - 84, c.w - 28, { size: 14, maxH: 78 });
    }
  });
}
