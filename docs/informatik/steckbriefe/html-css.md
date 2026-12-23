# Webseiten: Inhalt, Struktur und Gestaltung (html-css) – normal

Klassenstufen: 6–10 (im Lehrplan-Eintrag 6–13, weil mehrere Länder das Thema erst in der Oberstufe nennen) · Länder: BY NT7 2.1; BW 8.3; HH W3; HE T2.2, E.2; NW WP3; RP GF1; SH D3, N3; SN 7.1, 9.W, 10.2, LK12; TH W7.1, W2.1, E3.1 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Ordner und Dateien (`dateisystem`) für die Ansicht „Links“.

## Lernziele

1. Elemente, Tags und Attribute benennen und einfache HTML-Seiten lesen und schreiben.
2. Die Verschachtelung als Elementbaum darstellen: Elternelement, Kinder, Geschwister.
3. Inhalt und Struktur (HTML) von der Gestaltung (CSS) trennen und den Nutzen erklären.
4. Vorhersagen, welche Elemente eine CSS-Regel trifft und welcher Wert gewinnt.
5. Relative Pfade in Links Schritt für Schritt auflösen und tote Links erklären.

## Vereinbarungen

- Eigener kleiner HTML-Leser: html, head, title, body, h1, h2, p, ul, ol, li, strong, em, a, img. Es entsteht nie echtes HTML in der Seite, alles wird auf der Zeichenfläche gezeichnet.
- Steht kein `<html>` im Quelltext, ist `body` die Wurzel.
- Fehlende End-Tags ergänzt der Leser wie ein Browser in einfachen Fällen: `<p>` endet vor dem nächsten Block, `<li>` vor dem nächsten `<li>`, eine vergessene Hervorhebung gilt weiter.
- CSS: Selektoren für Tag-Name und Klasse; Eigenschaften `color`, `background`, `font-size` in px und `text-align`. Klasse gewinnt gegen Tag-Name, bei gleichem Gewicht die spätere Regel. Vererbt wird alles außer dem Hintergrund.
- CSS-Farbnamen werden mit den Farben des Farbschemas gezeichnet, damit die Seite auch dunkel lesbar bleibt.
- Zeilen im Quelltext und bei großen Bäumen auch die Knoten sind auf dem Handy niedriger als 44 px. Gleichwertig sind der Regler „Element“ und das Antippen auf der Seite.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Ein Tag legt fest, wie etwas aussieht. | Gestaltung: Dieselbe Überschrift sieht mit jeder Vorlage anders aus. |
| Mit einem Fehler im HTML bleibt die Seite leer. | Struktur, Fehler „</h1> fehlt“: Der Browser zeigt alles, nur zu groß. |
| Man kann Tags erfinden, der Browser versteht sie. | Fehler „erfundenes Tag“: Der Text erscheint ohne Gestaltung. |
| Die letzte CSS-Regel gewinnt immer. | Schlicht mit eigener Regel für li: Die Klasse bleibt stärker. |
| Ein Pfad in einem Link beginnt immer im Hauptordner. | Links von tiere/luna.html: `bilder/hund.jpg` ist ein toter Link. |
| Zeilenumbrüche im Quelltext erscheinen auf der Seite. | Struktur: Der Absatz im Grundgerüst läuft über zwei Quelltextzeilen, auf der Seite steht er in einer. |

## Ansichten

1. **Struktur** (`sd`, `sf`, `se`): Quelltext und Seite, Element gegenseitig markiert, drei Fehler.
2. **Elementbaum** (`bd`, `bf`, `be`): Eltern, Kinder und Geschwister eines Elements.
3. **Gestaltung** (`gd`, `gs`, `gw`, `ge`, `gf`, `gz`, `ga`, `gn`): vier Vorlagen und eine eigene Regel, Herkunft jedes Wertes.
4. **Links** (`lv`, `lz`): Pfad auflösen, 404, Groß- und Kleinschreibung, absolute Adresse.
5. **Selbst schreiben** (`wn`, `wt`): sechs Aufträge mit Prüfliste und Fehlermeldungen.
6. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Steckbrief: 9 Elemente mit body, größte Tiefe 2; `<li>` hat das Elternelement `<ul>`.
- Steckbrief ohne `</h1>`: Bild und Absatz stecken in h1, die Tiefe steigt auf 3. Die nächste Überschrift (`<h2>`) beendet h1 wie im Browser.
- `../bilder/hund.jpg` von `tiere/luna.html`: gefunden. `bilder/hund.jpg` von dort: nicht gefunden. `../../index.html`: Grenze des Hauptordners.
- `body { font-size: 20px; }`: h1 wird 40 px groß, h2 30 px.
- `.wichtig { color: crimson; }` vor `li { color: green; }`: Der Punkt mit der Klasse bleibt rot.

## Grenzen

Bilder erscheinen immer gleich groß. Kein `div`, keine Formulare, keine Skripte, keine Tabellen, keine IDs und keine zusammengesetzten Selektoren. Echte Browser haben sehr viele weitere Regeln, auch für fehlerhaftes HTML.

## Bilder

16 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 68 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
