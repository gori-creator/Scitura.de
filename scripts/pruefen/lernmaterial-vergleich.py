#!/usr/bin/env python3
"""Vergleicht jedes Lernmaterial de/<id>.md mit en/<id>.md.

Aufbau: Zahl der Abschnitte (##, ###), Lösungen (<details>), nummerierten Punkte unter
„Ausprobieren“, Punkte unter „Ideen für den Unterricht“ und Links in die Simulation.
Mit --zahlen zusätzlich: Zahlen, die nur in einer Sprache vorkommen (Komma/Punkt und
Tausendertrennung angeglichen) – Hinweis auf verkürzte Lösungswege oder Tippfehler.

Aufruf: python3 scripts/pruefen/lernmaterial-vergleich.py [--zahlen]
Abweichungen sind nicht immer Fehler (z. B. heißt „Ausprobieren“ im Englischen teils
„Explore“), aber jede Zeile ist einen Blick wert.
"""
import collections, glob, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'content', 'simulations')


def body(p):
    return re.split(r'^---\s*$', open(p, encoding='utf-8').read(), maxsplit=2, flags=re.M)[-1]


def stats(p):
    b = body(p)
    secs = re.split(r'^## ', b, flags=re.M)
    def count(prefixes, pat):
        return sum(len(re.findall(pat, s, flags=re.M)) for s in secs if s.startswith(prefixes))
    return {
        'abschnitte': len(re.findall(r'^##+ ', b, flags=re.M)),
        'loesungen': b.count('<details'),
        'ausprobieren': count(('Ausprobieren', 'Try it', 'Explore'), r'^\d+\. '),
        'ideen': count(('Ideen', 'Ideas'), r'^\s*- '),
        'links': len(re.findall(r'\]\(\?', b)),
    }


def numbers(p, lang):
    t = re.sub(r'\]\([^)]*\)', '', body(p)).replace('{,}', ',')
    t = re.sub(r'(?<=\d)(?:\\,|\\ |[   ])(?=\d{3}\b)', '', t)
    c = collections.Counter()
    for m in re.finditer(r'\d+(?:[.,]\d+)*', t):
        s = m.group(0)
        if lang == 'de':
            s = s.replace('.', '') if re.fullmatch(r'\d{1,3}(\.\d{3})+', s) else s.replace(',', '.')
        elif re.fullmatch(r'\d{1,3}(,\d{3})+', s):
            s = s.replace(',', '')
        c[s] += 1
    return c


def main():
    with_numbers = '--zahlen' in sys.argv
    for de in sorted(glob.glob(os.path.join(ROOT, 'de', '*.md'))):
        name = os.path.basename(de)[:-3]
        en = os.path.join(ROOT, 'en', name + '.md')
        if not os.path.exists(en):
            print(f'{name}: englischer Text fehlt')
            continue
        a, b = stats(de), stats(en)
        diff = [f'{k} {a[k]}/{b[k]}' for k in a if a[k] != b[k]]
        if diff:
            print(f'{name}: ' + ', '.join(diff) + '  (DE/EN)')
        if with_numbers:
            x, y = numbers(de, 'de'), numbers(en, 'en')
            only_de, only_en = sorted((x - y).elements()), sorted((y - x).elements())
            if only_de or only_en:
                print(f'  {name} Zahlen nur DE: {" ".join(only_de) or "–"} | nur EN: {" ".join(only_en) or "–"}')


if __name__ == '__main__':
    main()
