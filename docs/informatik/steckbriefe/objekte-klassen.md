# Objekte und Klassen (objekte-klassen) – Schwerpunkt

Klassenstufen: 6–13 · Länder: BY NT6 2.1, Inf9 3, Inf10 2; BW BF4, LF4; BE/BB 3.5, in-Z2, in-1, in-2; HB Q4; HH S1; HE Q1.1; MV Q3.1, Q3.2, Q3.3; NI S3.2, 12–13 LF1.2; NW EF1, Q1; RP GF5, LF6; SL H1; SH D3, AD3, SE2; SN 7.1, GK2, LK4; ST 10.1.1, K1.1, K1.2; TH 2.1.1, W7.1, Q4.3 (16) (aus `docs/INFORMATIK-PLAN.md`) · Thema: `objektorientierung` · Baut auf `pseudocode-werkstatt` (Nr. 3) auf, Einstieg ohne Vorwissen.

## Lernziele

1. Objekt, Attribut, Attributwert und Methode an einem Bild unterscheiden.
2. Eine Klasse als Bauplan lesen (Klassendiagramm und Programmtext) und daraus mehrere Objekte erzeugen.
3. Beziehungen zwischen Klassen mit Multiplizitäten deuten; Assoziation, Aggregation und Komposition unterscheiden.
4. Erklären, dass Variablen Verweise auf Objekte speichern, und die Folgen von `b = a` vorhersagen.
5. Vererbung, Überschreiben und Polymorphie an der Suche nach einer Methode erklären.

## Vereinbarungen

- Punktnotation der Lehrsprache: `objekt.methode(wert)`. Klassennamen groß, Objekte und Attribute klein.
- Klassenkarte mit eckigen Ecken (Name, Attribute mit Typ, Methoden), Objektkarte mit runden Ecken und unterstrichenem Namen `sonne: Kreis`.
- Bild: x nach rechts, y nach oben, Ursprung unten links. x und y meinen die Mitte der Figur.
- Methoden, die eine Figur aus dem Bild schieben oder zu groß machen würden, ändern nichts (Regel der Simulation, wird gemeldet).
- Multiplizität: Die Zahl am Ende bei B sagt, wie viele B zu einem A gehören. `*` heißt beliebig viele.
- Methodensuche: ab der Klasse des Objekts nach oben, die erste gefundene Methode läuft (einfache Vererbung).
- Klassentexte sind Python-nah mit `class`, `__init__` und `self`. Sie werden nur gezeigt; der Test führt sie aus und vergleicht mit der Simulation.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Klasse und Objekt sind dasselbe.“ | „Klassen“: Ohne „neues Objekt“ gibt es nur den Bauplan und keinen einzigen Wert. |
| „Eine Methode ändert alle Objekte der Klasse.“ | „Klassen“: `konto2.einzahlen(20)` ändert nur diesen Stand. |
| „b = a macht eine Kopie des Objekts.“ | „Referenzen“: Zwei Pfeile zeigen auf dieselbe Lampe, die Änderung über `b` sieht man über `a`. |
| „Gleiche Werte heißt dasselbe Objekt.“ | „Referenzen“: Zwei Kreise mit Radius 20, `a is b` ergibt `False`. |
| „Eine Unterklasse muss alles neu aufschreiben.“ | „Vererbung“: Quadrat hat keine eigene Methode, `inhalt()` kommt aus Rechteck. |
| „Haus und Dach gehören zusammen, also bewegen sie sich zusammen.“ | „Objekte“, Umzug: Jedes Objekt muss einzeln verschoben werden. |

## Ansichten (`mode`)

- `objekte` – **Objekte:** Bild aus fünf Figuren, Objektkarte, Methoden antippen, fünf Aufträge.
- `klassen` – **Klassen:** vier Klassen als Diagramm oder Programmtext, bis zu vier Objekte, Methodenaufrufe.
- `beziehungen` – **Beziehungen:** fünf Klassenpaare, Objekte verbinden, Multiplizitäten werden geprüft.
- `referenzen` – **Referenzen:** acht kurze Programme Schritt für Schritt mit Variablen, Pfeilen und Objekten.
- `vererbung` – **Vererbung:** drei Familien, Suche nach der Methode, derselbe Aufruf bei allen Klassen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- `konto2` mit Stand 20, `einzahlen(20)`: Stand 40, die anderen Konten bleiben gleich.
- Kreis mit Radius 10: `inhalt()` ≈ 314,2 (im Bild mit π); Klassentext „Kreis“ in der Vererbung mit 3.14: genau 314.
- Quadrat mit Seite 5: `inhalt()` läuft in Rechteck und gibt 25 zurück.
- `a = Lampe("rot")`, `b = a`, `b.setze_farbe("blau")`: `a.farbe` ist „blau“.

## Verwendete Kern-Bausteine

Code-Feld, `fill`, Tippflächen. Die Einfärbung im Code-Feld kennt jetzt auch `class`, `is` und `pass`.

## Bilder

21 Fotos: elf schon vorhanden und übernommen (sparschwein, lampe, hund, katze, fahrrad, auto, buecherregal, bausteine, lupe, puzzle, notizblock), zehn neue und das Titelbild bestellt: 11 Fotos aus anderen Simulationen übernommen, 10 neue und das Titelbild bestellt: Runde 53 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken. Bis dahin gezeichnete Ersatzgrafiken. Karten, Linien und Pfeile zeichnet die Simulation selbst.

## Modellgrenzen, die genannt werden

- Sichtbarkeit (privat, öffentlich), Klassenattribute, abstrakte Klassen und Mehrfachvererbung stehen nur im Lernmaterial.
- Python trennt Text und Zahl nicht so streng wie das Klassendiagramm; die Typen im Diagramm sind eine Absprache.
- Zahlen sind in Python genau genommen auch Objekte. Weil man sie nicht verändern kann, darf man sie sich als Werte in der Variablen vorstellen.
