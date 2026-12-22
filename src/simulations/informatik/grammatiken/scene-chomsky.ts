/**
 * Ansicht „Chomsky-Hierarchie“: Die vier Typen liegen ineinander, jede
 * Sprache sitzt im engsten Kreis. Daneben Grammatik (mit ihrem eigenen Typ),
 * erkennende Maschine, Begründung und ein Wort zum Testen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chipRow, heading, paragraph, t, text, wrap, type View } from './common';
import { LANGUAGES, MACHINE_OF, MACHINES, TYPE_NAMES, EPS_NOTE, type LanguageDef, type LanguageId } from './chomsky';
import { grammarType, type Grammar } from './model';
import { rulesText } from './tasks';
import { drawTile, type ImageKey } from './tiles';

export interface ChomskyState {
  lang: LanguageDef;
  /** Index der gezeigten Grammatik. */
  variant: number;
  word: string;
  hidden: boolean;
}

export const SHORT: Record<LanguageId, { de: string; en: string }> = {
  astarbstar: { de: 'a*b*', en: 'a*b*' },
  gerade: { de: 'gerade viele a', en: 'even a' },
  anbn: { de: 'aⁿbⁿ', en: 'aⁿbⁿ' },
  klammern: { de: '( )', en: '( )' },
  palindrom: { de: 'Palindrome', en: 'palindromes' },
  anbncn: { de: 'aⁿbⁿcⁿ', en: 'aⁿbⁿcⁿ' },
  ww: { de: 'ww', en: 'ww' },
  halt: { de: 'Halten', en: 'halting' },
};

const MACHINE_PICTURE: Record<string, ImageKey> = { dea: 'drehkreuz', keller: 'teller', lba: 'massband', turing: 'papierband' };

function rings(v: View, r: Rect, s: ChomskyState): void {
  const g = v.g;
  const th = v.th;
  const series = [th.series[5]!, th.series[4]!, th.series[3]!, th.series[2]!];
  const each = (r.h - 14) / 4;
  for (let type = 0; type <= 3; type++) {
    const inset = type * 10;
    const box: Rect = { x: r.x + inset, y: r.y + type * each, w: r.w - 2 * inset, h: r.h - type * each - type * 4 };
    const color = series[type]!;
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 14);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(color, s.lang.type === type ? (th.dark ? 0.22 : 0.13) : 0.05);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = s.lang.type === type ? 2.6 : 1.3;
    g.stroke();
    g.restore();
    text(v, TYPE_NAMES[type as 0 | 1 | 2 | 3][v.lang], box.x + 10, box.y + 17, { size: 12.5, weight: 700 });
    const chips = LANGUAGES.filter((l) => l.type === type);
    chipRow(
      v,
      { x: box.x + 8, y: box.y + 24, w: box.w - 16 },
      chips.map((l) => ({ id: `lang${l.id}`, label: SHORT[l.id][v.lang], active: l.id === s.lang.id, aria: t(v, `Sprache ${l.title.de}`, `language ${l.title.en}`) })),
      Math.min(30, each - 28),
      12.5,
    );
  }
}

/** Typ einer Grammatik, mit Namen. */
export function grammarTypeText(v: { lang: 'de' | 'en' }, g: Grammar): string {
  return TYPE_NAMES[grammarType(g)][v.lang];
}

export function testText(v: View, s: ChomskyState): { text: string; tone: 'ok' | 'no' | 'plain' } {
  const l = s.lang;
  if (!l.has) return { tone: 'plain', text: t(v, 'Ob ein Wort dazugehört, lässt sich hier nicht berechnen.', 'Membership cannot be computed here.') };
  const w = s.word || 'ε';
  if (s.hidden) return { tone: 'plain', text: t(v, `Gehört „${w}“ zur Sprache? Überlege selbst.`, `Is “${w}” in the language? Decide yourself.`) };
  return l.has(s.word) ? { tone: 'ok', text: t(v, `✓ „${w}“ gehört zur Sprache.`, `✓ “${w}” is in the language.`) } : { tone: 'no', text: t(v, `✗ „${w}“ gehört nicht zur Sprache.`, `✗ “${w}” is not in the language.`) };
}

export function drawChomsky(v: View, r: Rect, s: ChomskyState): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const ringW = wide ? Math.round(r.w * 0.34) : r.w - 2 * pad;
  const ringR: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: ringW, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: ringW, h: Math.min(250, r.h * 0.38) };
  rings(v, ringR, s);
  const main: Rect = wide
    ? { x: ringR.x + ringR.w + pad, y: r.y + pad, w: r.w - 3 * pad - ringW, h: r.h - 2 * pad }
    : { x: r.x + pad, y: ringR.y + ringR.h + pad, w: r.w - 2 * pad, h: r.y + r.h - pad - (ringR.y + ringR.h + pad) };
  card(v, main, v.th.series[0]);
  const l = s.lang;
  const x = main.x + 12;
  const w = main.w - 24;
  let y = main.y + 8;
  text(v, l.title[v.lang], x, y + 16, { size: wide ? 16 : 14, weight: 700, color: v.th.series[0] });
  y += 22;
  const picW = wide ? 130 : 84;
  const tileKey = MACHINE_PICTURE[MACHINE_OF[l.type]]!;
  drawTile(v, { x: x + w - picW, y: main.y + 8, w: picW, h: wide ? 100 : 70 }, tileKey);
  const tw = w - picW - 10;
  y += paragraph(v, l.set[v.lang], x, y, tw, { size: 13, mono: true, maxLines: 2 }) + 2;
  const m = MACHINES[MACHINE_OF[l.type]];
  y += paragraph(v, `${TYPE_NAMES[l.type][v.lang]} · ${t(v, 'Maschine', 'machine')}: ${m.name[v.lang]} (${m.memory[v.lang]})`, x, y, tw, { size: 12.5, weight: 600, maxLines: 3 }) + 6;
  y = Math.max(y, main.y + (wide ? 112 : 82));
  // Grammatik
  const gr = l.grammars.length ? l.grammars[s.variant % l.grammars.length]! : null;
  if (gr) {
    heading(v, t(v, `Grammatik: ${grammarTypeText(v, gr)}`, `Grammar: ${grammarTypeText(v, gr)}`), x, y + 12);
    y += 18;
    const rules = rulesText(gr).join('   ');
    y += paragraph(v, rules, x, y, w, { size: 13, mono: true, weight: 700, maxLines: 3 }) + 4;
    if (grammarType(gr) < l.type) {
      y += paragraph(v, t(v, 'Die Grammatik ist nur vom Typ 2, die Sprache ist trotzdem regulär: Eine andere Grammatik vom Typ 3 erzeugt sie auch.', 'The grammar is only of type 2, yet the language is regular: another type 3 grammar generates it too.'), x, y, w, { size: 12.5, color: v.th.series[3], weight: 600, maxLines: 3 }) + 4;
    }
    if (l.grammars.length > 1) y += chipRow(v, { x, y, w }, [{ id: 'variant', label: t(v, 'Andere Grammatik zeigen', 'Show another grammar') }], 30, 12.5) + 4;
  } else y += paragraph(v, t(v, 'Hier wird keine Grammatik gezeigt, sie wäre sehr lang.', 'No grammar is shown here, it would be very long.'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 4;
  // Begründung
  y += paragraph(v, l.why[v.lang], x, y, w, { size: 13, maxLines: wide ? 6 : 5 }) + 6;
  // Wort testen
  const res = testText(v, s);
  if (l.has && main.y + main.h - y > 70) {
    y += chipRow(
      v,
      { x, y, w },
      l.samples.map((word) => ({ id: `ex${word}`, label: word, mono: true, active: word === s.word, aria: t(v, `Wort ${word} prüfen`, `check word ${word}`) })),
      30,
      12.5,
    ) + 4;
  }
  if (main.y + main.h - y > 16) y += paragraph(v, res.text, x, y, w, { size: 13, weight: 600, color: res.tone === 'ok' ? v.th.series[2] : res.tone === 'no' ? v.th.series[1] : v.th.muted, maxLines: 2 }) + 4;
  const room = main.y + main.h - y - 8;
  const note = wrap(v, EPS_NOTE[v.lang], w, 12).length * 17;
  if (room > note) paragraph(v, EPS_NOTE[v.lang], x, main.y + main.h - note - 8, w, { size: 12, color: v.th.muted });
}
