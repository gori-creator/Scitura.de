/** Webseiten: HTML lesen, CSS berechnen, Pfade auflösen, Ansichten und Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import type { Lang } from '../src/simulations/informatik/html-css/common';
import { compute, matched, parseCss, winner, type Prop } from '../src/simulations/informatik/html-css/css';
import { DOC_IDS, docView, elementAt, FAULTS, FILES, MAX_ELEMENTS, PAGES, SHEET_IDS } from '../src/simulations/informatik/html-css/data';
import { childElements, depthOf, elementsOf, ownText, parse, textOf, titleOf, type ElementNode } from '../src/simulations/informatik/html-css/dom';
import { relativePath, resolveLink } from '../src/simulations/informatik/html-css/paths';
import { PRESETS } from '../src/simulations/informatik/html-css/presets';
import { linkMessage, linkView, pathTo, stepText } from '../src/simulations/informatik/html-css/scene-links';
import { badLines, structMessage } from '../src/simulations/informatik/html-css/scene-struct';
import { originText, styleMessage, styleView, TARGETS } from '../src/simulations/informatik/html-css/scene-style';
import { arrange, familyOf, treeMessage } from '../src/simulations/informatik/html-css/scene-tree';
import { GOALS, writeMessage, writeView } from '../src/simulations/informatik/html-css/scene-write';
import { STRINGS } from '../src/simulations/informatik/html-css/strings';
import { checkTask, makeTask, TASK_COUNT, type Task } from '../src/simulations/informatik/html-css/tasks';

const LANGS = ['de', 'en'] as const;
const tv = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = STRINGS[lang][key as keyof (typeof STRINGS)['de']];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});
const de = tv('de');
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|[{}|]/);
/** Baum als kurze Schreibweise: body(h1 p(strong)) */
const shape = (e: ElementNode): string => {
  const kids = childElements(e).map(shape);
  return e.tag + (kids.length ? `(${kids.join(' ')})` : '');
};
const tree = (s: string) => shape(parse(s).root);
const kinds = (s: string) => parse(s).problems.map((p) => `${p.kind} ${p.tag}`);
const find = (root: ElementNode, tag: string) => elementsOf(root).find((e) => e.tag === tag)!;

describe('html-css: HTML lesen', () => {
  it('baut den Elementbaum und liest Attribute', () => {
    expect(tree('<h1>A</h1><p>B <strong>C</strong></p>')).toBe('body(h1 p(strong))');
    const img = find(parse(`<IMG src='a.jpg' alt="ein Hund">`).root, 'img');
    expect(img.attrs).toMatchObject({ src: 'a.jpg', alt: 'ein Hund' });
    expect(tree('<img src="a.jpg"><p>x</p>')).toBe('body(img p)');
    expect(textOf(parse('<p>Ein <em>roter</em> Ball</p>').root)).toBe('Ein roter Ball');
    expect(titleOf(parse('<html><head><title>Radclub</title></head><body></body></html>').root)).toBe('Radclub');
    expect(ownText(find(parse('<p>Ein <em>roter</em> Ball</p>').root, 'p'))).toBe('Ein … Ball');
  });
  it('ergänzt fehlende End-Tags wie ein Browser', () => {
    expect(tree('<ul><li>A<li>B</ul>')).toBe('body(ul(li li))');
    expect(tree('<p>A<p>B')).toBe('body(p p)');
    expect(tree('<p>A<h2>B</h2>')).toBe('body(p h2)');
    expect(tree('<h1>A<p>B</p><h2>C</h2>')).toBe('body(h1(p) h2)');
    // Vergessene Hervorhebung gilt im nächsten Absatz weiter
    expect(tree('<p><strong>A</p><p>B</p>')).toBe('body(p(strong) p(strong))');
  });
  it('meldet die Art des Fehlers', () => {
    expect(kinds('<h1>A</h1>')).toEqual([]);
    expect(kinds('<ul><li>A</li><li>B</li></ul>')).toEqual([]);
    expect(kinds('<h1>A')).toEqual(['unclosed h1']);
    expect(kinds('<h1>A<h2>B</h2>')).toEqual(['unclosed h1']);
    expect(kinds('A</p>')).toEqual(['stray p']);
    expect(kinds('<titel>A</titel>')).toEqual(['unknown titel']);
    expect(kinds('<em><strong>A</em></strong>')).toEqual(['crossed strong']);
    expect(parse('<h1').problems[0]!.kind).toBe('broken');
    // Vergessene Blöcke werden dort gemeldet, wo sie beginnen
    expect(parse('<body>\n<h1>A\n<p>B</p>\n</body>').problems).toEqual([{ kind: 'unclosed', tag: 'h1', line: 1 }]);
    expect(textOf(parse('<!DOCTYPE html><!-- <p>x</p> --><h1>A</h1>').root)).toBe('A');
  });
  it('kommt mit leerem und sinnlosem Text zurecht', () => {
    for (const s of ['', ' ', '<', '<>', '</>', '</body>', '<<<p>>>', '<p class=>x', '<a href="x', '&<b>', '<html>', '<!-- x -->a', '\n\n<p>', '<img>'.repeat(20)]) {
      const d = parse(s);
      expect(elementsOf(d.root).length).toBeGreaterThan(0);
      for (const e of elementsOf(d.root)) for (const c of childElements(e)) expect(c.parent).toBe(e);
    }
    // Schnipsel in jeder Reihenfolge
    const bits = ['<p>', '</p>', '<strong>', '</strong>', '<li>', '</ul>', '<h1>', 'x', '</h1>', '<ul>'];
    for (let i = 0; i < 1000; i++) parse([i % 10, Math.floor(i / 10) % 10, Math.floor(i / 100)].map((k) => bits[k]).join(''));
  });
});

describe('html-css: Beispielseiten', () => {
  it('sind fehlerfrei und passen zum Regler „Element“', () => {
    for (const l of LANGS)
      for (const id of DOC_IDS) {
        const d = docView(id, 'ohne', 1, l);
        expect(d.dom.problems).toEqual([]);
        for (const f of FAULTS) expect(docView(id, f, 1, l).els.length).toBeLessThanOrEqual(MAX_ELEMENTS);
        d.lines.forEach((_, i) => expect(elementAt(d.els, i)).toBeLessThan(d.els.length));
      }
    expect(Math.max(...DOC_IDS.flatMap((id) => FAULTS.map((f) => docView(id, f, 1, 'de').els.length)))).toBe(MAX_ELEMENTS);
  });
  it('haben die Werte aus dem Steckbrief', () => {
    const d = docView('tier', 'ohne', 1, 'de');
    expect(shape(d.dom.root)).toBe('body(h1 img p(strong) h2 ul(li li))');
    expect([d.els.length, Math.max(...d.els.map(depthOf))]).toEqual([9, 2]);
    expect(d.els[8]!.parent!.tag).toBe('ul');
    const open = docView('tier', 'titel', 1, 'de');
    expect(shape(open.dom.root)).toBe('body(h1(img p(strong)) h2 ul(li li))');
    expect(Math.max(...open.els.map(depthOf))).toBe(3);
  });
  it('hat in jeder Fehlerfassung genau eine markierte Stelle', () => {
    for (const l of LANGS)
      for (const id of DOC_IDS)
        for (const f of FAULTS.slice(1)) {
          const d = docView(id, f, 1, l);
          expect(d.dom.problems.length, `${id} ${f}`).toBeGreaterThan(0);
          expect(badLines(d)).toHaveLength(1);
          clean(structMessage(tv(l), { ...d, hidden: false }).text);
        }
    expect(structMessage(de, { ...docView('tier', 'fett', 1, 'de'), hidden: false }).tone).toBe('no');
    const fault = (id: string) => structMessage(de, { ...docView(id, 'titel', 1, 'de'), hidden: false }).text;
    expect(fault('tier')).toContain('nächsten Überschrift');
    expect(fault('rezept')).not.toContain('nächsten Überschrift');
    // Verdeckt darf die Meldung den Fehler nicht nennen
    expect(structMessage(de, { ...docView('tier', 'fett', 1, 'de'), hidden: true })).toEqual({ text: STRINGS.de.sAskFault, tone: 'info' });
  });
  it('erklärt jedes Element in beiden Sprachen', () => {
    for (const l of LANGS) for (const id of DOC_IDS) for (let n = 0; n <= MAX_ELEMENTS + 2; n++) clean(structMessage(tv(l), { ...docView(id, 'ohne', n, l), hidden: false }).text);
  });
});

describe('html-css: Elementbaum', () => {
  it('nennt Eltern, Kinder und Geschwister', () => {
    const d = docView('tier', 'ohne', 7, 'de');
    const f = familyOf(d.els[d.sel]!);
    expect([d.els[d.sel]!.tag, f.parent!.tag, f.children.length, f.siblings.length]).toEqual(['ul', 'body', 2, 4]);
    expect(treeMessage(de, { ...d, hidden: false }).text).toBe('<ul>: Elternelement <body>, 2 Kinder, 4 Geschwister.');
    expect(familyOf(d.els[0]!).parent).toBeNull();
    for (const l of LANGS) for (const id of DOC_IDS) for (const fault of FAULTS) for (let n = 1; n <= MAX_ELEMENTS; n++) for (const hidden of [true, false]) clean(treeMessage(tv(l), { ...docView(id, fault, n, l), hidden }).text);
  });
  it('ordnet Eltern mittig über den Kindern an und nichts doppelt', () => {
    for (const id of DOC_IDS)
      for (const f of FAULTS) {
        const { spots, leaves } = arrange(docView(id, f, 1, 'de').dom.root);
        expect(new Set(spots.map((s) => `${s.depth} ${s.col}`)).size).toBe(spots.length);
        for (const s of spots) {
          const kids = spots.filter((q) => q.el.parent === s.el).map((q) => q.col);
          if (kids.length) expect(s.col).toBe((kids[0]! + kids.at(-1)!) / 2);
          expect(s.col).toBeLessThan(leaves);
        }
      }
  });
});

describe('html-css: CSS', () => {
  const page = parse('<h1>A</h1><p class="x neu">B <strong>C</strong></p><p>D</p><p><a href="i.html">E</a></p>').root;
  const val = (css: string, tag: string, prop: Prop = 'color') => {
    const v = compute(parseCss(css), find(page, tag), prop);
    return `${v.value} ${v.from}`;
  };
  it('liest Regeln und lässt falsche weg', () => {
    expect(parseCss('h1 { color: blue; }\np { background: moccasin; }')).toHaveLength(2);
    expect(parseCss('h1 { colour: blue; }\nh1 { color: blau; }\nh1 color: blue;')).toEqual([]);
  });
  it('trifft Tag-Namen und Klassen', () => {
    expect(matched('p', page)).toHaveLength(3);
    expect(matched('.x', page)).toHaveLength(1);
    expect(matched('.neu', page)).toHaveLength(1);
    expect(matched('.ne', page)).toHaveLength(0);
  });
  it('lässt die Klasse gewinnen, sonst die spätere Regel', () => {
    expect(val('.x { color: crimson; }\np { color: green; }', 'p')).toBe('crimson rule');
    expect(val('p { color: crimson; }\np { color: green; }', 'p')).toBe('green rule');
    const rules = parseCss('.x { color: crimson; }\np { background: moccasin; }');
    expect(winner(rules, find(page, 'p'), 'background')!.selector).toBe('p');
  });
  it('vererbt alles außer dem Hintergrund', () => {
    expect(val('body { color: green; }', 'strong')).toBe('green inherit');
    expect(val('body { text-align: center; }', 'strong', 'text-align')).toBe('center inherit');
    expect(val('body { background: moccasin; }', 'strong', 'background')).toBe('none default');
    // Eine eigene Regel wiegt mehr als alles Geerbte
    expect(val('p { color: blue; }\nbody { color: green; }', 'p')).toBe('blue rule');
    expect(val('body { color: green; }', 'a')).toBe('blue default');
  });
  it('rechnet Überschriften im Verhältnis zur Schriftgröße', () => {
    expect(val('', 'h1', 'font-size')).toBe('32px default');
    expect(val('body { font-size: 20px; }', 'h1', 'font-size')).toBe('40px default');
    expect(val('h1 { font-size: 18px; }', 'h1', 'font-size')).toBe('18px rule');
    const h2 = find(docView('tier', 'ohne', 1, 'de').dom.root, 'h2');
    expect(compute(parseCss('body { font-size: 20px; }'), h2, 'font-size').value).toBe('30px');
  });
});

describe('html-css: Gestaltung', () => {
  const style = (sheet: string, target: string, sel = 1, prop = 'color', value = 'green', lang: Lang = 'de') => styleView('tier', sheet, target, prop, value, sel, lang);
  it('meldet Treffer, Verlierer und Regeln ohne Ziel', () => {
    expect(styleMessage(de, { ...style('ohne', 'li'), hidden: false }).tone).toBe('ok');
    const lost = style('schlicht', 'li', 9);
    expect(lost.hits).toHaveLength(2);
    expect(lost.value).toMatchObject({ value: 'crimson', from: 'rule' });
    expect(styleMessage(de, { ...lost, hidden: false }).text).toContain('1 von 2');
    expect(styleMessage(de, { ...styleView('geruest', 'ohne', 'li', 'color', 'green', 1, 'de'), hidden: false }).tone).toBe('no');
    expect(originText(de, style('ohne', 'body', 5))).toContain('<body>');
  });
  it('hat in beiden Sprachen vollständige Texte und gültige Regeln', () => {
    for (const l of LANGS)
      for (const sheet of SHEET_IDS)
        for (const target of TARGETS)
          for (const id of DOC_IDS)
            for (let n = 1; n <= MAX_ELEMENTS; n++) {
              const s = styleView(id, sheet, target, 'color', 'green', n, l);
              expect(s.rules).toHaveLength(s.css.length);
              clean(originText(tv(l), s));
              for (const hidden of [true, false]) clean(styleMessage(tv(l), { ...s, hidden }).text.replace(/\{ .*? \}/g, ''));
            }
  });
});

describe('html-css: Links', () => {
  const go = (from: string, href: string) => resolveLink(from, href);
  it('löst Pfade vom Ordner der Seite aus auf', () => {
    expect(go('index.html', 'tiere/luna.html')).toMatchObject({ state: 'ok', file: { path: 'tiere/luna.html' } });
    expect(go('tiere/luna.html', 'momo.html').file!.path).toBe('tiere/momo.html');
    expect(go('tiere/luna.html', '../bilder/hund.jpg').steps.map((s) => s.kind)).toEqual(['up', 'into', 'file']);
    expect(go('tiere/luna.html', '/index.html').file!.path).toBe('index.html');
    expect(go('tiere/luna.html', './momo.html#oben').file!.path).toBe('tiere/momo.html');
  });
  it('unterscheidet die Gründe, warum ein Link nichts öffnet', () => {
    const state = (from: string, href: string) => go(from, href).state;
    expect(state('tiere/luna.html', 'bilder/hund.jpg')).toBe('missing');
    expect(state('tiere/luna.html', '../../index.html')).toBe('above');
    expect(state('index.html', 'Tiere/luna.html')).toBe('case');
    expect(state('index.html', 'tiere')).toBe('folder');
    expect(state('index.html', 'index.html/tiere')).toBe('missing');
    expect(state('index.html', 'index.html/')).toBe('missing');
    expect(state('index.html', 'https://www.example.org')).toBe('external');
    expect(state('index.html', '#oben')).toBe('anchor');
    expect(state('index.html', '  ')).toBe('empty');
  });
  it('findet mit dem kürzesten Pfad jede Datei wieder', () => {
    for (const from of PAGES)
      for (const f of FILES) {
        const res = go(from, relativePath(from, f.path));
        if (f.kind !== 'folder') expect(res.file).toBe(f);
      }
    for (const from of PAGES) for (let i = 1; i <= FILES.length; i++) expect(['ok', 'folder']).toContain(linkView(from, pathTo(from, i)).state);
  });
  it('beschreibt jeden Weg und verrät verdeckt nichts', () => {
    const asks = new Set<string>();
    for (const l of LANGS)
      for (const from of PAGES)
        for (const href of ['', '..', '../..', '.', '/', 'x', 'tiere', 'Tiere/luna.html', '../bilder/katze.jpg', '#a', 'mailto:a', 'momo.html', '////']) {
          const s = linkView(from, href);
          s.steps.forEach((_, i) => clean(stepText(tv(l), s, i)));
          clean(linkMessage(tv(l), { ...s, hidden: false }).text);
          if (href) asks.add(JSON.stringify(linkMessage(tv(l), { ...s, hidden: true })));
        }
    expect(asks.size).toBe(2);
  });
});

describe('html-css: Selbst schreiben', () => {
  it('ist am Anfang offen und mit der Lösung fertig', () => {
    GOALS.forEach((g, i) => {
      for (const l of LANGS) {
        const start = writeView(i + 1, g.start[l], l);
        const end = writeView(i + 1, g.solution[l], l);
        expect(start.done, g.id).toBe(false);
        expect(
          end.checks.filter((c) => !c.ok),
          g.id,
        ).toEqual([]);
        expect(writeMessage(tv(l), { ...end, hidden: false }).tone).toBe('ok');
        for (const s of [start, end, writeView(i + 1, '', l), writeView(i + 1, '<h1', l)])
          for (const hidden of [true, false]) {
            clean(writeMessage(tv(l), { ...s, hidden }).text);
            for (const c of s.checks) clean(tv(l).tr(c.key));
          }
        expect(end.source.length).toBeLessThanOrEqual(160);
      }
    });
  });
  it('erkennt halbe Lösungen', () => {
    expect(writeView(2, '<p><strong>Sie ist schwarz.</strong></p>', 'de').done).toBe(false);
    expect(writeView(4, '<a href="Index.html">Start</a>', 'de').done).toBe(false);
    expect(writeView(5, '<img src="katze.jpg" alt="">', 'de').done).toBe(false);
    expect(writeView(6, '<p>x <em>y</em></p><h1>Hallo</h1>', 'de').done).toBe(false);
    expect(writeView(99, '', 'de').no).toBe(GOALS.length);
  });
});

describe('html-css: Aufgaben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const chosen = (t: Task, l: Lang = 'de') => t.options![t.answer]![l];
  const lines = (t: Task, l: Lang = 'de') => t.figure!.map((s) => (typeof s === 'string' ? s : s[l]));
  it('haben genau eine richtige Antwort und vollständige Texte', () => {
    for (const t of tasks) {
      expect(t.kind).toBe(((t.n - 1) % TASK_COUNT) + 1);
      const n = t.options?.length ?? 60;
      const right = Array.from({ length: n + 1 }, (_, i) => i).filter((i) => checkTask(t, String(i)) === 'ok');
      expect(right).toEqual([t.options ? t.answer + 1 : t.answer]);
      for (const bad of ['', 'x', '-1', '1,5']) expect(checkTask(t, bad)).toBe('invalid');
      for (const l of LANGS) {
        for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      }
    }
  });
  it('erlaubt bei „richtig geschrieben“ und „richtig verschachtelt“ nur fehlerfreie Zeilen', () => {
    for (const t of [...of(2), ...of(8)]) for (const l of LANGS) t.options!.forEach((o, i) => i === t.answer && expect(kinds(o[l]), o[l]).toEqual([]));
  });
  it('zählt Listenpunkte und Treffer richtig', () => {
    for (const l of LANGS) {
      for (const t of of(3)) expect(lines(t, l).join('').split('<li>').length - 1).toBe(t.answer);
      for (const t of of(11)) {
        const sel = t.question[l].match(/ ([.\w]+) \{/)![1]!;
        expect(matched(sel, parse(lines(t, l).join('\n')).root), t.question[l]).toHaveLength(t.answer);
      }
    }
  });
  it('findet Elternelement und Farbe wie die Ansichten', () => {
    for (const t of of(7)) {
      const tag = t.question.de.match(/<(\w+)>\?/)![1]!;
      expect(find(parse(lines(t).join('\n')).root, tag).parent!.tag).toBe(chosen(t));
    }
    const color: Record<string, string> = { grau: 'gray', grün: 'green', blau: 'blue', lila: 'purple', rot: 'crimson' };
    for (const t of of(9)) {
      const css = lines(t).filter((s) => s.includes('{'));
      const html = lines(t)
        .filter((s) => s.startsWith('<'))
        .join('');
      const leaf = elementsOf(parse(html).root).at(-1)!;
      expect(compute(parseCss(css.join('\n')), leaf, 'color').value, `${t.n}`).toBe(color[chosen(t)]);
    }
  });
  it('nennt bei Pfaden den kürzesten relativen Pfad', () => {
    for (const t of of(10)) expect(chosen(t).startsWith('../')).toBe(true);
    for (const t of of(5)) expect(chosen(t)).not.toContain('..');
  });
});

describe('html-css: Texte und Beispiele', () => {
  it('haben gleiche Schlüssel in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigen in den Voreinstellungen, was sie versprechen', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number>;
    const link = (id: string) => linkView(String(get(id).lv), String(get(id).lz)).state;
    expect([link('link-in'), link('link-up'), link('link-dead')]).toEqual(['ok', 'ok', 'missing']);
    const style = (id: string) => {
      const p = get(id);
      return styleView(String(p.gd), String(p.gs), String(p.gw), String(p.ge), String(p.gf), Number(p.gn), 'de');
    };
    expect(style('inherit').value.from).toBe('inherit');
    expect(style('class').value.value).toBe('crimson');
    const tree = docView('tier', String(get('tree').bf), Number(get('tree').be), 'de');
    expect(tree.els[tree.sel]!.tag).toBe('ul');
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
  });
});
