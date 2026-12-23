/** Ordner, Pfade und Bäume: Pfade, Weg Schritt für Schritt, Verschieben, Verweise, Dateitypen, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import {
  absolutePath,
  addPart,
  below,
  byId,
  canMove,
  chain,
  childrenOf,
  copyId,
  count,
  depthOf,
  dropLast,
  endingOf,
  folderOf,
  nodeOr,
  relativePath,
  resolve,
  ROOT,
  route,
  transfer,
  treeOf,
  TREES,
  typeOf,
  TYPES,
  walk,
  type Tree,
} from '../src/simulations/informatik/dateisystem/fs';
import { PRESETS } from '../src/simulations/informatik/dateisystem/presets';
import { DOC, MOVABLE, moveMessage, moveView, PICTURE, TARGETS } from '../src/simulations/informatik/dateisystem/scene-move';
import { pathMessage, pathView, wayText } from '../src/simulations/informatik/dateisystem/scene-path';
import { contentText, openRows, treeMessage } from '../src/simulations/informatik/dateisystem/scene-tree';
import { FILES, nextOpen, readAnswers, setAnswer, typeAt, typeMessage, typeView } from '../src/simulations/informatik/dateisystem/scene-types';
import { QUESTS, walkButtons, walkMessage, walkView } from '../src/simulations/informatik/dateisystem/scene-walk';
import { STRINGS } from '../src/simulations/informatik/dateisystem/strings';
import { checkTask, findByName, makeTask, TASK_COUNT, treeLines } from '../src/simulations/informatik/dateisystem/tasks';
import { treeLayout } from '../src/simulations/informatik/dateisystem/tree-view';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const S: Tree = TREES.schule;
const ALL: Tree[] = [TREES.schule, TREES.spiel];

describe('dateisystem: Baum', () => {
  it('hat genau eine Wurzel, und jeder andere Eintrag liegt in genau einem Ordner', () => {
    for (const t of ALL) {
      expect(t.filter((n) => n.parent === null).map((n) => n.id)).toEqual([ROOT]);
      expect(new Set(t.map((n) => n.id)).size).toBe(t.length);
      for (const n of t) {
        expect(n.id).toHaveLength(1);
        expect(chain(t, n.id)[0]!.id).toBe(ROOT);
        if (n.parent !== null) expect(byId(t, n.parent)!.folder).toBe(true);
        if (n.folder) expect(childrenOf(t, n.id).length).toBeGreaterThan(0);
      }
      // Im selben Ordner kommt kein Name zweimal vor, weder deutsch noch englisch
      for (const l of LANGS) expect(new Set(t.map((n) => `${n.parent} ${n.name[l]}`)).size).toBe(t.length);
      // Namen ohne Leerzeichen, Umlaute und Schrägstriche
      for (const l of LANGS) for (const n of t.slice(1)) expect(n.name[l]).toMatch(/^[a-z]+(\.[a-z0-9]+)?$/);
    }
    expect(ALL.map((t) => t.length)).toEqual([19, 11]);
    expect(treeOf('unbekannt')).toBe(TREES.schule);
  });
  it('zählt Ordner und Dateien', () => {
    expect(count(below(S, ROOT))).toEqual({ folders: 8, files: 10 });
    expect(contentText(de, childrenOf(S, 'b'))).toBe('1 Ordner, 1 Datei');
    expect(contentText(de, childrenOf(S, 'i'))).toBe('2 Dateien');
    expect(contentText(tv('en'), childrenOf(S, 's'))).toBe('2 folders');
    expect(contentText(de, [])).toBe('nichts');
    expect(folderOf(S, 'h')).toBe('i');
    expect(folderOf(S, 'i')).toBe('i');
    expect(nodeOr(S, '?').id).toBe(ROOT);
  });
  it('öffnet nur die Ordner auf dem Weg', () => {
    expect(openRows(S, ROOT).map((r) => r.node.id)).toEqual([ROOT, 's', 'l', 'o']);
    expect(openRows(S, 'h').map((r) => r.node.id)).toEqual([ROOT, 's', 'm', 'b', 'v', 'i', 'h', 'k', 'l', 'o']);
    for (const t of ALL) for (const n of t) expect(openRows(t, n.id).some((r) => r.node.id === n.id)).toBe(true);
    // Auf dem Handy passen höchstens zehn Zeilen mit 44 px
    for (const t of ALL) for (const n of t) expect(openRows(t, n.id).length).toBeLessThanOrEqual(10);
  });
  it('legt jeden Eintrag rechts von seinem Ordner und auf eine eigene Zeile ab', () => {
    for (const t of ALL) {
      const pos = treeLayout(t, { x: 0, y: 0, w: 400, h: 300 }, () => 60);
      for (const n of t.slice(1)) expect(pos.get(n.id)!.x).toBeGreaterThan(pos.get(n.parent!)!.x);
      const seen = new Set(t.map((n) => `${pos.get(n.id)!.x} ${pos.get(n.id)!.y.toFixed(3)}`));
      expect(seen.size).toBe(t.length);
    }
  });
  it('meldet Wurzel, Ordner und Datei und verrät verdeckt nichts', () => {
    const say = (id: string, hidden = false) => treeMessage(de, { id: 'schule', tree: S, node: nodeOr(S, id), shape: 'liste', hidden }).text;
    expect(say(ROOT)).toContain('Wurzel');
    expect(say('b')).toBe('Ordner „bio“: 1 Ordner, 1 Datei direkt darin.');
    expect(say('h')).toBe('Datei „hund.jpg“ liegt im Ordner „bilder“.');
    expect(say('h', true)).not.toContain('bilder');
  });
});

describe('dateisystem: Pfade', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(absolutePath(S, 'h', 'de')).toBe('/schule/bio/bilder/hund.jpg');
    expect(depthOf(S, 'h')).toBe(4);
    expect(absolutePath(S, ROOT, 'de')).toBe('/');
    expect(relativePath(S, 'n', 'h', 'de')).toBe('../../schule/bio/bilder/hund.jpg');
    expect(relativePath(S, 'b', 'h', 'de')).toBe('bilder/hund.jpg');
    expect(relativePath(S, 'i', 'f', 'de')).toBe('../../mathe/formeln.pdf');
    expect(relativePath(S, 'i', 's', 'de')).toBe('../..');
    expect(relativePath(S, 'i', 'i', 'de')).toBe('.');
  });
  it('führt von jedem Ordner zu jedem Eintrag, auf dem kürzesten Weg', () => {
    for (const t of ALL)
      for (const l of LANGS)
        for (const from of t.filter((n) => n.folder))
          for (const to of t) {
            const p = relativePath(t, from.id, to.id, l);
            expect(resolve(t, from.id, p, l), p).toBe(to.id);
            expect(resolve(t, from.id, absolutePath(t, to.id, l), l)).toBe(to.id);
            const { up, down, top } = route(t, from.id, to.id);
            // Der Weg geht über den tiefsten gemeinsamen Ordner
            expect(up.length + down.length).toBe(depthOf(t, from.id) + depthOf(t, to.id) - 2 * depthOf(t, top.id));
          }
  });
  it('geht Schritt für Schritt und bleibt bei Fehlern stehen', () => {
    expect(walk(S, 'i', '/schule/../musik/./lied.mp3', 'de').map((s) => s.at)).toEqual([ROOT, 's', ROOT, 'l', 'l', 'a']);
    expect(resolve(S, ROOT, '../../..', 'de')).toBe(ROOT);
    expect(walk(S, 'b', 'bild/hund.jpg', 'de')).toEqual([{ part: 'bild', at: null, error: 'missing' }]);
    expect(walk(S, 'b', 'vortrag.html/x', 'de').at(-1)).toEqual({ part: 'x', at: null, error: 'file' });
    expect(walk(S, 'b', 'vortrag.html/..', 'de').at(-1)!.error).toBe('file');
    // Groß- und Kleinschreibung zählt, Schrägstriche am Ende und doppelte stören nicht
    expect(resolve(S, 'b', 'Bilder', 'de')).toBeNull();
    expect(resolve(S, 'b', ' bilder// ', 'de')).toBe('i');
    expect(walk(S, 'b', '   ', 'de')).toEqual([]);
    expect(resolve(S, 'h', '', 'de')).toBe('i');
  });
  it('hängt Teile an und nimmt sie wieder weg', () => {
    expect(addPart('', '..')).toBe('..');
    expect(addPart('/', 'schule')).toBe('/schule');
    expect(addPart('../bio', 'bilder')).toBe('../bio/bilder');
    expect(['../bio/bilder', '..', '/schule', '/', '', 'bio/'].map(dropLast)).toEqual(['../bio', '', '/', '', '', '']);
  });
  it('beschreibt den Weg in Worten', () => {
    const say = (a: string, b: string, hidden = false) => pathMessage(de, { ...pathView(S, a, b), hidden }).text;
    expect(say('n', 'h')).toBe('Erst 2-mal .. nach oben bis „/“, dann 4 Schritte nach unten.');
    expect(say('b', 'h')).toContain('nur abwärts');
    expect(say('i', 's')).toBe('2-mal .. führt nach oben zu „schule“.');
    expect(say('i', 'i')).toContain('Punkt');
    expect(say('n', 'h', true)).not.toContain('2-mal');
    expect(wayText(de, pathView(S, 'n', 'h'))).toBe('2 nach oben, 4 nach unten');
    // Eine Datei als Start gilt als ihr Ordner
    expect(pathView(S, 'h', 'v').from.id).toBe('i');
  });
});

describe('dateisystem: Selbst gehen', () => {
  const view = (n: number, path: string) => walkView(n, path, 'de');
  it('ist jeder Auftrag mit den Knöpfen auf dem kürzesten Weg lösbar', () => {
    for (const l of LANGS)
      QUESTS.forEach((q, i) => {
        const t = treeOf(q.tree);
        const best = q.kind === 'abs' ? absolutePath(t, q.to, l) : relativePath(t, q.from, q.to, l);
        let path = q.kind === 'abs' ? '/' : '';
        for (const part of best.split('/').filter(Boolean)) {
          const btn = walkButtons(tv(l), walkView(i + 1, path, l)).find((b) => b.id === `add:${part}`);
          expect(btn && !btn.off, `${i + 1} ${part}`).toBe(true);
          expect(walkView(i + 1, path, l).state).not.toBe('ok');
          path = addPart(path, part);
        }
        expect(path).toBe(best);
        expect(walkView(i + 1, path, l).state).toBe('ok');
        expect(byId(t, q.from)!.folder).toBe(true);
      });
    expect(QUESTS.filter((q) => q.kind === 'abs')).toHaveLength(1);
  });
  it('unterscheidet alle Fälle', () => {
    const say = (n: number, path: string, hidden = false) => walkMessage(de, { ...view(n, path), hidden });
    expect(view(5, '').state).toBe('empty');
    expect(say(5, '../bio').text).toBe('Du bist jetzt in „bio“. Geh weiter.');
    expect(say(5, '../chemie').text).toBe('In „schule“ gibt es kein „chemie“.');
    expect(say(5, 'formeln.pdf/x').text).toContain('ist eine Datei');
    expect(say(5, 'formeln.pdf').tone).toBe('no');
    expect(say(5, '../bio/bilder/katze.jpg').tone).toBe('ok');
    expect(say(5, '../../schule/bio/bilder/katze.jpg').text).toContain('kürzer');
    expect(say(5, '/schule/bio/bilder/katze.jpg').text).toContain('absolut');
    expect(say(6, '../../schule/bio/bilder/hund.jpg').text).toContain('relativ');
    expect(say(6, '/schule/bio/bilder/hund.jpg').tone).toBe('ok');
    expect(say(5, '../bio/bilder/katze.jpg', true).tone).toBe('info');
    expect(view(99, '').n).toBe(8);
  });
  it('bietet nach einem Fehler nur „Zurück“ an', () => {
    expect(
      walkButtons(de, view(5, '../chemie'))
        .filter((b) => !b.off)
        .map((b) => b.id),
    ).toEqual(['back']);
  });
});

describe('dateisystem: Verschieben', () => {
  it('erhält alle Einträge und ändert nur den Anfang der Pfade', () => {
    for (const id of MOVABLE)
      for (const to of TARGETS) {
        const t = transfer(S, id, to, false);
        expect(new Set(t.map((n) => n.id))).toEqual(new Set(S.map((n) => n.id)));
        const start = absolutePath(S, id, 'de');
        const next = absolutePath(t, id, 'de');
        for (const n of below(S, id)) expect(absolutePath(t, n.id, 'de')).toBe(next + absolutePath(S, n.id, 'de').slice(start.length));
        // Die Reihenfolge im Baum bleibt gültig: Ordner stehen vor ihrem Inhalt
        t.forEach((n, i) => n.parent !== null && expect(t.findIndex((x) => x.id === n.parent)).toBeLessThan(i));
        const c = transfer(S, id, to, true);
        expect(c).toHaveLength(S.length + 1 + below(S, id).length);
        expect(byId(c, id)).toEqual(byId(S, id));
        expect(byId(c, copyId(id))!.parent).toBe(to);
      }
  });
  it('lehnt unmögliche Umzüge ab', () => {
    expect(canMove(S, 'b', 'i')).toBe(false);
    expect(canMove(S, 'b', 'b')).toBe(false);
    expect(canMove(S, ROOT, 's')).toBe(false);
    expect(canMove(S, 'h', 'v')).toBe(false);
    expect(transfer(S, 'b', 'i', false)).toBe(S);
  });
  it('prüft den Verweis wie im Steckbrief', () => {
    const hit = (id: string, to: string, copy: boolean, rel: boolean) => moveView(id, to, copy, rel, 'de').hit;
    expect(hit('b', 'l', false, true)).toBe(PICTURE);
    expect(hit('b', 'l', false, false)).toBeNull();
    expect(hit('v', 'm', false, true)).toBeNull();
    expect(hit('v', 'm', false, false)).toBe(PICTURE);
    expect(hit('b', 'l', true, true)).toBe(copyId(PICTURE));
    expect(hit('b', 'l', true, false)).toBe(PICTURE);
    for (const id of MOVABLE)
      for (const to of TARGETS)
        for (const copy of [true, false])
          for (const rel of [true, false])
            for (const l of LANGS) {
              const s = moveView(id, to, copy, rel, l);
              // Der verbesserte Verweis stimmt immer
              const folder = byId(s.after, s.doc)!.parent!;
              expect(resolve(s.after, folder, s.repaired, l)).toMatch(/^h'?$/);
              // Kopieren lässt das Original stehen: Sein Verweis geht nie kaputt
              if (copy) expect(resolve(s.after, byId(s.after, DOC)!.parent!, s.link, l)).toBe(PICTURE);
              expect(moveMessage(tv(l), { ...s, hidden: false }).tone).toBe(s.hit === null ? 'no' : 'ok');
              expect(moveMessage(tv(l), { ...s, hidden: true }).tone).toBe('info');
            }
  });
  it('erklärt, warum der Verweis stimmt', () => {
    const say = (id: string, to: string, copy: boolean, rel: boolean) => moveMessage(de, { ...moveView(id, to, copy, rel, 'de'), hidden: false }).text;
    expect(say('b', 'l', false, true)).toContain('zusammen umgezogen');
    expect(say('b', 'l', true, true)).toContain('auf die Kopie');
    expect(say('b', 'l', true, false)).toContain('auf das alte');
    expect(say('h', 'o', true, true)).toBe('Der Verweis findet „hund.jpg“ noch.');
    expect(moveView('h', 'o', false, true, 'de').repaired).toBe('../../fotos/hund.jpg');
  });
});

describe('dateisystem: Dateitypen', () => {
  it('richtet sich nach der letzten Endung', () => {
    expect(['a.pdf.exe', 'B.JPG', 'ohne', '.versteckt', 'x.', 'archiv.tar.zip'].map(endingOf)).toEqual(['exe', 'jpg', '', '', '', 'zip']);
    expect(typeOf('a.pdf.exe')).toBe('prog');
    expect(typeOf('ohne')).toBeNull();
    // Jede Datei in den Bäumen hat eine bekannte Endung
    for (const t of ALL) for (const n of t) if (!n.folder) for (const l of LANGS) expect(typeOf(n.name[l])).not.toBeNull();
  });
  it('hat zwölf Karten, jede Art kommt vor, beide Sprachen passen zusammen', () => {
    expect(FILES).toHaveLength(12);
    expect(new Set(FILES.map((_, i) => typeAt(i)))).toEqual(new Set(TYPES));
    for (const f of FILES) expect(endingOf(f.de)).toBe(endingOf(f.en));
  });
  it('liest und setzt Antworten und verrät verdeckt nichts', () => {
    expect(readAnswers('dx-b').slice(0, 4)).toEqual(['doc', null, null, 'bild']);
    expect(setAnswer('', 2, 'ton')).toBe('--t');
    expect(setAnswer('d', 99, 'ton')).toBe('d');
    expect(nextOpen(readAnswers('dd-d'), 0)).toBe(3);
    expect(nextOpen(readAnswers('dddddddddddd'), 11)).toBe(1);
    FILES.forEach((_, i) => {
      const code = setAnswer('', i, typeAt(i));
      expect(typeView(code, i + 1)).toMatchObject({ i, done: 1, right: 1 });
      for (const l of LANGS) {
        expect(typeMessage(tv(l), { ...typeView(code, i + 1), hidden: false }).tone).toBe('ok');
        expect(typeMessage(tv(l), { ...typeView(code, i + 1), hidden: true }).tone).toBe('info');
        const wrong = setAnswer(
          '',
          i,
          TYPES.find((k) => k !== typeAt(i))!,
        );
        expect(typeMessage(tv(l), { ...typeView(wrong, i + 1), hidden: false }).tone).toBe('no');
      }
    });
  });
});

describe('dateisystem: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const paths = (s: string) => s.match(/\/[a-z0-9./]*[a-z0-9]|\/(?=[ .?]|$)/g) ?? [];
  /** Baum, in dem der Pfad vorkommt. */
  const home = (p: string) => ALL.find((t) => resolve(t, ROOT, p, 'de') !== null)!;
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, 'x')).toBe('invalid');
      if (!t.options) expect(Number.isInteger(t.answer) && t.answer > 0, `${t.n}`).toBe(true);
      else for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    }
  });
  it('zählt richtig', () => {
    for (const t of of(1)) {
      const lines = t.figure!.slice(1).map((x) => (x as { de: string }).de);
      const folders = lines.filter((x) => x.endsWith('/')).length;
      expect(t.answer).toBe(t.question.de.includes('Unterordner') ? folders : lines.length - folders);
    }
    for (const t of of(5)) expect(t.answer).toBe(paths(t.question.de)[0]!.split('/').length - 1);
    for (const t of of(11)) {
      const [, k, , d] = t.question.de.match(/liegen (\d+) Ordner.*liegen wieder (\d+).*Tiefe (\d+)/)!;
      const files = Number(t.question.de.match(/(\d+) Dateien?\. Wie/)?.[1] ?? 1);
      expect(t.answer).toBe(Number(k) ** Number(d) * files);
    }
  });
  it('hat bei Pfaden wirklich nur eine richtige Antwort', () => {
    for (const t of of(2)) {
      const file = t.question.de.match(/von (\S+\.\w+)\?/)![1]!;
      const good = t.options!.map((o) => ALL.some((tree) => findByName(tree, file) && absolutePath(tree, findByName(tree, file)!.id, 'de') === o.de));
      expect(good.map((g, i) => (g ? i : -1)).filter((i) => i >= 0)).toEqual([t.answer]);
    }
    for (const t of of(4)) {
      const from = paths(t.question.de)[0]!;
      const rel = t.question.de.match(/Pfad ([./]+)\?/)![1]!;
      const tree = home(from);
      expect(t.options![t.answer]!.de).toBe(absolutePath(tree, resolve(tree, resolve(tree, ROOT, from, 'de')!, rel, 'de')!, 'de'));
    }
    for (const t of of(7)) {
      const [from, to] = paths(t.question.de) as [string, string];
      const tree = home(to);
      const works = t.options!.map((o) => resolve(tree, resolve(tree, ROOT, from, 'de')!, o.de, 'de') === resolve(tree, ROOT, to, 'de'));
      expect(works.map((w, i) => (w ? i : -1)).filter((i) => i >= 0)).toEqual([t.answer]);
    }
    for (const t of of(9)) {
      const path = t.question.de.match(/für (\S+)\?/)![1]!;
      const tree = home(path);
      expect(resolve(tree, ROOT, t.options![t.answer]!.de, 'de')).toBe(resolve(tree, ROOT, path, 'de'));
      expect(t.options![t.answer]!.de).not.toContain('..');
    }
    for (const t of of(10)) expect(t.answer).toBe(t.solution.de.match(/\.\.(?=\/)/g)!.length);
  });
  it('erkennt den Dateityp an der letzten Endung', () => {
    const word = { doc: 'Dokument', bild: 'Bild', ton: 'Ton', video: 'Video', prog: 'Programm', archiv: 'Archiv' };
    for (const t of of(3)) expect(t.options![t.answer]!.de).toContain(word[typeOf(t.question.de.match(/ist (\S+) der/)![1]!)!]);
  });
  it('zeichnet den Baum als Text', () => {
    expect(treeLines(S, 'b', 'de')).toEqual(['/schule/bio', '├─ vortrag.html', '└─ bilder/', '   ├─ hund.jpg', '   └─ katze.jpg']);
  });
  it('hat gleiche Texte in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    for (const { values } of PRESETS) {
      const p = values as Record<string, string | number>;
      const t = treeOf(String(p.bt ?? 'schule'));
      for (const key of ['bs', 'ps', 'pz']) if (p[key] !== undefined) expect(byId(t, String(p[key]))).toBeDefined();
    }
  });
});
