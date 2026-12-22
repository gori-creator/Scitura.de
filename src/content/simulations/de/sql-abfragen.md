---
description: "Datenbanken mit SQL abfragen: Zeilen und Spalten auswählen, sortieren, Tabellen verbinden, gruppieren, Relationenalgebra und Aufgaben."
---

## Worum geht es?

Eine **Datenbank** speichert Daten in Tabellen. Mit einer **Abfrage** holst du genau das heraus, was du wissen willst. Die Sprache dafür heißt **SQL**. [Eine Tabelle zum Antippen](?mode=klick&tb=buch)

SQL sagt, **was** du sehen willst. Wie die Datenbank es findet, ist ihre Sache. `SELECT titel FROM buch WHERE art = 'Krimi'` heißt: Zeige die Titel aller Krimis. Es sind drei. [Ausführen](?mode=tippen&sq=SELECT%20titel%20FROM%20buch%20WHERE%20art%3D%27Krimi%27&st=4)

Zwei erfundene Datenbanken stehen bereit. Die **Schulbibliothek** hat die Tabellen `buch`, `leser` und `leihe`. Der **Zoo** hat `tier` und `gehege`.

| Begriff | Bedeutung |
|---|---|
| **Tabelle** | Daten in Zeilen und Spalten, zum Beispiel `buch` |
| **Datensatz** | eine Zeile, zum Beispiel ein Buch |
| **Attribut** | eine Spalte, zum Beispiel `titel` |
| **Primärschlüssel** | ein Attribut, das jede Zeile eindeutig macht, zum Beispiel `id` |
| **Fremdschlüssel** | ein Attribut, das auf den Schlüssel einer anderen Tabelle zeigt |
| **Abfrage** | ein Auftrag an die Datenbank, hier mit `SELECT` |
| **NULL** | „kein Wert“: Hier steht nichts, oder man weiß es nicht |
| **Ergebnis** | eine neue Tabelle mit der Antwort |

**Wichtig:** `SELECT` liest nur. Die gespeicherten Tabellen bleiben, wie sie sind.

## Schlüssel: Wie Tabellen zusammengehören

In `leihe` steht kein Name, nur die Nummer `leser_id`. Sie verweist auf die Spalte `id` in `leser`. So muss man jeden Namen nur einmal speichern. Ebenso zeigt `buch_id` auf `buch.id` und `gehege_id` (bei den Tieren) auf `gehege.id`. Ein Fremdschlüssel darf denselben Wert mehrfach haben: In `leihe` steht die `leser_id` 1 zweimal.

## Zeilen und Spalten auswählen

Eine einfache Abfrage hat drei Teile:

`SELECT spalten FROM tabelle WHERE bedingung`

- `SELECT` wählt die **Spalten**. Der Stern `*` heißt „alle Spalten“.
- `FROM` nennt die **Tabelle**.
- `WHERE` wählt die **Zeilen**. Nur Zeilen, für die die Bedingung wahr ist, bleiben.

[Nur titel und jahr](?mode=klick&tb=buch&sp=134): Alle 8 Zeilen bleiben. [Mehr als 240 Seiten](?mode=klick&tb=buch&bd=14&v1=g): Nur 3 Zeilen bleiben.

Für Vergleiche gibt es `=`, `<>` (ungleich), `<`, `<=`, `>` und `>=`. Text steht in **einfachen** Anführungszeichen: `'Krimi'`. Zahlen stehen ohne.

Groß und klein zählt beim Text. `art = 'krimi'` findet hier nichts.

Mit `LIKE` suchst du nach einem Muster. `%` steht für beliebig viele Zeichen, `_` für genau eines. `titel LIKE 'D%'` findet alle Titel, die mit „D“ beginnen. Es sind vier. [Titel mit „te“](?mode=tippen&bs=s4&st=3)

## AND, OR und NOT

Mit diesen Wörtern verknüpfst du Bedingungen.

| Wort | Eine Zeile bleibt, wenn | Beispiel und Ergebnis |
|---|---|---|
| `AND` | **beide** Bedingungen wahr sind | Krimi und nach 2008: 2 Zeilen |
| `OR` | **mindestens eine** wahr ist | Krimi oder Fantasy: 5 Zeilen |
| `NOT` | die Bedingung **falsch** ist | nicht Krimi: 5 Zeilen |

Vorsicht mit der Sprache. Du sagst: „alle Krimis **und** alle Fantasybücher“. In SQL brauchst du dafür `OR`. Kein Buch hat zwei Arten zugleich. `AND` liefert hier nichts. [Vergleiche AND und OR](?mode=klick&tb=buch&bd=1323&vk=oder)

**Klammern.** `AND` wird vor `OR` ausgewertet. Diese Bedingungen liefern Verschiedenes:

- `art = 'Krimi' OR art = 'Fantasy' AND jahr > 2015`
- `(art = 'Krimi' OR art = 'Fantasy') AND jahr > 2015`

Die erste liefert 4 Bücher, die zweite nur 2. Setze darum Klammern, wenn du `AND` und `OR` mischst.

## Sortieren, DISTINCT und LIMIT

`ORDER BY` sortiert das Ergebnis. Ohne Zusatz ist es aufsteigend (`ASC`), mit `DESC` absteigend. [Die drei dicksten Bücher](?mode=tippen&bs=s2&st=5)

Beispiel: `SELECT titel, seiten FROM buch ORDER BY seiten DESC LIMIT 3`. `LIMIT 3` behält nur die ersten drei Zeilen. Erst wird sortiert, dann abgeschnitten.

**Ohne `ORDER BY` ist die Reihenfolge nicht festgelegt.** Die Simulation lässt die Zeilen dann so wie in der Tabelle. Eine echte Datenbank darf anders ordnen. Sortiere also immer selbst, wenn dir die Reihenfolge wichtig ist.

`DISTINCT` entfernt doppelte Zeilen. In `leser` kommen Klassen mehrfach vor. [Welche Klassen gibt es?](?mode=tippen&bs=s3&st=4) Aus 6 Zeilen werden 4.

## NULL: kein Wert

Bei Lotte, dem Igel, ist kein Gehege eingetragen. Dort steht `NULL`. Das ist **nicht** die Zahl 0 und auch kein leerer Text. Es heißt: Hier gibt es keinen Wert.

Ein Vergleich mit `NULL` ist weder wahr noch falsch. Darum findet `gehege_id = NULL` nichts. Richtig ist `IS NULL`. [Tiere ohne Gehege](?mode=tippen&bs=s7&st=3)

## Verbund und Kreuzprodukt

Oft stehen die Angaben in zwei Tabellen. Du willst zu jedem Tier das Gehege sehen. Das nennt man **Verbund** (englisch: join).

`SELECT * FROM tier JOIN gehege ON gehege_id = gehege.id`

Hinter `ON` steht die Bedingung: Welche Zeilen gehören zusammen? Die Datenbank vergleicht jede Zeile links mit jeder Zeile rechts und behält die passenden Paare. [Schritt für Schritt vergleichen](?mode=verbund&vb=zoo&kp=on&st=2)

- Bei `tier` und `gehege` sind das 9 · 5 = **45 Paare**. **8 Paare** passen.
- Lotte fehlt, denn bei ihr steht `NULL`. Der Teich fehlt, denn dort wohnt kein Tier. [Das Ergebnis](?mode=verbund&vb=zoo&kp=on&st=11)

**Ohne Bedingung** wird jede Zeile mit jeder kombiniert. Das heißt **Kreuzprodukt**. Die meisten Zeilen sind sinnlos: Ein Elefant steht dann auch im Teich. [Kreuzprodukt ansehen](?mode=verbund&vb=zoo&kp=cross&st=11)

Ebenso bei `leihe`: mit `leser` 48 statt 8 Zeilen, mit `buch` 64 statt 8.

Du kannst mehrere Verbunde hintereinander schreiben. So siehst du, wer welches Buch wie lange hatte: [Drei Tabellen](?mode=tippen&bs=s5&st=5) Steht ein Name in beiden Tabellen, schreibst du die Tabelle davor: `gehege.id` oder `tier.name`.

## Gruppieren und Auswerten

Manchmal willst du keine einzelnen Zeilen, sondern Zusammenfassungen: Wie viele Bücher gibt es von jeder Art? `GROUP BY` bildet **Gruppen**. Eine **Aggregatfunktion** macht aus jeder Gruppe eine Zahl.

`SELECT art, COUNT(*) FROM buch GROUP BY art`

| Funktion | liefert |
|---|---|
| `COUNT(*)` | die Zahl der Zeilen |
| `COUNT(spalte)` | die Zahl der Zeilen mit einem Wert (ohne `NULL`) |
| `SUM(spalte)` | die Summe |
| `AVG(spalte)` | den Durchschnitt |
| `MIN(spalte)`, `MAX(spalte)` | den kleinsten und den größten Wert |

Bei den Büchern ([ansehen](?mode=gruppe&gp=art&fn=count&hv=0&gw=1)): Krimi 3 Stück mit zusammen 738 Seiten (im Schnitt 246), Fantasy 2 mit 930 (465), Sachbuch 3 mit 374 (etwa 124,7).

Über alle Tiere ist `COUNT(*)` gleich 9, `COUNT(gehege_id)` gleich 8. [Beide zählen](?mode=tippen&sq=SELECT%20COUNT%28*%29%2C%20COUNT%28gehege_id%29%20FROM%20tier&st=4)

In `SELECT` dürfen neben den Funktionen nur Spalten stehen, nach denen du gruppierst. `titel` wäre je Gruppe nicht eindeutig. [Fehlermeldung ansehen](?mode=tippen&sq=SELECT%20art%2C%20titel%20FROM%20buch%20GROUP%20BY%20art)

## WHERE oder HAVING? (Oberstufe und Leistungskurs)

Beide prüfen Bedingungen, aber zu verschiedenen Zeiten.

- `WHERE` prüft **einzelne Zeilen**, **vor** dem Gruppieren.
- `HAVING` prüft **fertige Gruppen**, **nach** dem Gruppieren.

```sql
SELECT art, COUNT(*) FROM buch
WHERE jahr > 2015
GROUP BY art
HAVING COUNT(*) >= 2
```

Zuerst fallen die alten Bücher weg (`WHERE`), 5 Zeilen bleiben. Daraus entstehen 3 Gruppen. Nur die Gruppe Sachbuch hat mindestens 2 Zeilen (`HAVING`). [Schritt für Schritt](?mode=tippen&sq=SELECT%20art%2C%20COUNT%28*%29%20FROM%20buch%20WHERE%20jahr%3E2015%20GROUP%20BY%20art%20HAVING%20COUNT%28*%29%3E%3D2&st=3)

`COUNT(*)` darf nicht in `WHERE` stehen, denn dort gibt es noch keine Gruppen. [Fehler mit WHERE](?mode=tippen&sq=SELECT%20art%20FROM%20buch%20WHERE%20COUNT%28*%29%3E1%20GROUP%20BY%20art)

[Nur Jahre mit mindestens zwei Büchern](?mode=gruppe&gp=jahr&fn=count&hv=2&gw=1) Von 6 Jahren bleiben 2 übrig: 2019 und 2021.

## Die Reihenfolge der Auswertung (Oberstufe und Leistungskurs)

Eine Abfrage wird **nicht** von oben nach unten ausgeführt. Die Datenbank geht so vor:

`FROM` und `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

Darum darf ein neuer Name aus `SELECT` (mit `AS`) erst bei `ORDER BY` benutzt werden. [Gewicht je Gehege, alle Schritte](?mode=tippen&bs=s8&st=6)

Die Reihenfolge ist ein **Denkmodell**. Echte Systeme dürfen Schritte umordnen, wenn das Ergebnis gleich bleibt.

## Relationenalgebra (Oberstufe und Leistungskurs)

Die **Relationenalgebra** beschreibt Abfragen mit Zeichen. Eine Tabelle heißt dort **Relation**.

| Zeichen | Name | Was es tut | in SQL |
|---|---|---|---|
| σ | Selektion | wählt Zeilen | `WHERE` |
| π | Projektion | wählt Spalten | `SELECT` |
| ⋈ | Verbund | kombiniert mit Bedingung | `JOIN … ON` |
| × | Kreuzprodukt | kombiniert alles | Komma in `FROM` |

Die Titel aller Krimis: `π[titel](σ[art = 'Krimi'](buch))`. Lies von innen nach außen. [Als Baum](?mode=algebra&al=a1&kn=w0)

In der Relationenalgebra gibt es **keine doppelten Zeilen**. SQL behält sie, außer du schreibst `DISTINCT`.

**Zwei Wege, ein Ergebnis.** Du kannst zuerst verbinden und dann filtern. Oder du filterst zuerst. Beim zweiten Weg sind weniger Paare zu vergleichen.

Bei den Pinguinen sind es 45 Vergleiche oder nur 15. Bei Adas Ausleihen sind es 48 oder nur 8.

[Erst verbinden](?mode=algebra&al=a2&rf=spaet&kn=w00) und [erst filtern](?mode=algebra&al=a2&rf=frueh&kn=w0) im Vergleich.

## Datenschutz: Verknüpfte Daten verraten mehr

Die Tabelle `leihe` allein sagt wenig: Nummer 1 hat Buch 2 für 14 Tage. Verbindest du sie mit `leser` und `buch`, steht da: Ada hat die Sternenkarte geliehen. Aus vielen solchen Zeilen kann man Interessen ablesen. Darum soll eine Bibliothek möglichst wenig speichern, und nur wer die Daten braucht, darf sie sehen. Alle Personen hier sind erfunden.

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „SELECT wählt die Zeilen aus.“ | `SELECT` wählt Spalten, `WHERE` wählt Zeilen. | [Nur Spalten](?mode=klick&tb=buch&sp=134) |
| „Eine Abfrage verändert die Tabelle.“ | Die Tabelle bleibt stehen, das Ergebnis ist eine neue Tabelle. | [Bedingung setzen](?mode=klick&tb=buch&bd=14&v1=g) |
| „Krimi AND Fantasy liefert beide Arten.“ | Das Ergebnis ist leer. Du brauchst `OR`. | [Leeres Ergebnis](?mode=klick&tb=buch&bd=1323) |
| „JOIN hängt zwei Tabellen einfach aneinander.“ | Jede Zeile wird mit jeder verglichen, nur passende Paare bleiben. | [Verbund](?mode=verbund&vb=leser&kp=on&st=2) |
| „COUNT zählt immer alle Zeilen.“ | `COUNT(spalte)` lässt `NULL` aus. | [9 oder 8](?mode=tippen&sq=SELECT%20COUNT%28gehege_id%29%20FROM%20tier&st=4) |
| „SQL läuft von oben nach unten ab.“ | `FROM` kommt zuerst, `SELECT` fast zum Schluss. | [Schritte](?mode=tippen&bs=s6&st=2) |
| „NULL ist dasselbe wie 0.“ | `NULL` heißt „kein Wert“ und wird mit `IS NULL` gesucht. | [Ohne Gehege](?mode=tippen&bs=s7&st=3) |

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema. Abläufe steuerst du mit „Nächster Schritt“ und „Zurück“ oder spielst sie ab.

- **Filtern per Klick:** Zelle antippen = Bedingung, Spaltenkopf antippen = Spalte weglassen.
- **SQL tippen:** Beispiel wählen oder selbst schreiben. Bei Fehlern wird die Stelle markiert.
- **Verbund und Gruppieren:** Zeile für Zeile vergleichen oder eine Gruppe antippen.
- **Relationenalgebra:** Kasten im Baum antippen, um die Zwischentabelle zu sehen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus, bei drei schreibst du SQL selbst.

## Ausprobieren

1. [Zwei Bedingungen](?mode=klick&tb=buch&bd=1345&v2=g): Wechsle von `AND` zu `OR`. Wie viele Zeilen bleiben?
2. [Eine Abfrage mit Fehler](?mode=tippen&sq=SELECT%20titel%20FORM%20buch): Lies die Meldung und verbessere den Tippfehler.
3. [Zoo gruppieren](?mode=gruppe&gp=tierart&fn=avg&hv=0&gw=3): Stelle `MIN`, `MAX` und `SUM` ein.
4. Unter **Üben**: Löse drei Aufgaben nacheinander.

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“. Bei den Schreibaufgaben siehst du sofort das Ergebnis deiner eigenen Abfrage.

**Grundniveau**

**1. Schlüssel.** Welche Spalten in `leihe` sind Fremdschlüssel, und worauf zeigen sie? Überlege mit dem Abschnitt über Schlüssel.

<details>
<summary>Lösung</summary>

`buch_id` zeigt auf `buch.id`, `leser_id` zeigt auf `leser.id`. Die Spalte `tage` ist kein Schlüssel.
</details>

**2. Erst vermuten, dann prüfen.** Wie viele Zeilen liefert die Suche nach Krimis, die nach 2008 erschienen sind? Gehört „Der stille Zug“ aus dem Jahr 2008 dazu? [Zur Kontrolle](?mode=klick&tb=buch&bd=1345&v2=g&_hide=1)

<details>
<summary>Lösung</summary>

**2 Zeilen:** „Nebel im Hafen“ (2015) und „Das rote Boot“ (2021). „Der stille Zug“ fehlt, denn 2008 ist nicht größer als 2008.
</details>

**3. Erst vermuten, dann prüfen.** Du fragst nach `art = 'Krimi' AND art = 'Fantasy'`. Wie viele Zeilen kommen heraus? Und mit `OR`? [Zur Kontrolle](?mode=klick&tb=buch&bd=1323&_hide=1)

<details>
<summary>Lösung</summary>

Mit `AND`: **0 Zeilen**, denn kein Buch hat zwei Arten. Mit `OR`: **5 Zeilen** (3 Krimis und 2 Fantasybücher).
</details>

**4. Schreib selbst.** Zeige `titel` und `jahr` aller Fantasybücher. [Zur Simulation](?mode=tippen&sq=SELECT%20*%20FROM%20buch)

<details>
<summary>Lösung</summary>

`SELECT titel, jahr FROM buch WHERE art = 'Fantasy'`

Ergebnis: „Die Sternenkarte“ (2019) und „Drachenwinter“ (2012).
</details>

**5. Schreib selbst.** Zeige `name` und `gewicht` aller Tiere, die schwerer als 100 kg sind (`gewicht` steht in kg), das schwerste zuerst. [Zur Simulation](?mode=tippen&sq=SELECT%20*%20FROM%20tier)

<details>
<summary>Lösung</summary>

`SELECT name, gewicht FROM tier WHERE gewicht > 100 ORDER BY gewicht DESC`

Ergebnis: Kito 4200, Suri 3800, Rani 185, Nala 130.
</details>

**6. NULL.** Warum findet `WHERE gehege_id = NULL` kein Tier? Wie schreibst du es richtig? [Zur Kontrolle](?mode=tippen&sq=SELECT%20name%20FROM%20tier%20WHERE%20gehege_id%3DNULL&_hide=1)

<details>
<summary>Lösung</summary>

Ein Vergleich mit `NULL` ist nie wahr, auch nicht `NULL = NULL`. Richtig ist `WHERE gehege_id IS NULL`. Es findet Lotte.
</details>

**7. Wer fehlt?** Du verbindest `tier` mit `gehege` über `gehege_id = gehege.id`. Welches Tier und welches Gehege fehlen im Ergebnis? [Die Tabellen](?mode=verbund&vb=zoo&_hide=1)

<details>
<summary>Lösung</summary>

**Lotte** fehlt, sie hat keinen Eintrag (`NULL`). Der **Teich** fehlt, dort wohnt kein Tier. Das Ergebnis hat 8 Zeilen.
</details>

**Erhöhtes Niveau**

**8. Erst vermuten, dann prüfen.** Wie viele Zeilen hat das Kreuzprodukt aus `leihe` und `leser`? Wie viele der Verbund? [Zur Kontrolle](?mode=verbund&vb=leser&kp=cross&_hide=1)

<details>
<summary>Lösung</summary>

Kreuzprodukt: 8 · 6 = **48 Zeilen**. Verbund: **8 Zeilen**, eine je Ausleihe.
</details>

**9. Schreib selbst.** Zeige `name` und `titel` zu allen Ausleihen, die länger als 10 Tage dauern. [Zur Simulation](?mode=tippen&sq=SELECT%20*%20FROM%20leihe)

<details>
<summary>Lösung</summary>

`SELECT name, titel FROM leihe JOIN buch ON buch_id = buch.id JOIN leser ON leser_id = leser.id WHERE tage > 10`

Vier Zeilen: Ada (Die Sternenkarte), Ada (Vulkane), Dilara (Drachenwinter), Emil (Planeten).
</details>

**10. Schreib selbst.** Welche Leser haben mindestens zweimal ausgeliehen? Zeige `name` und die Anzahl. [Zur Simulation](?mode=tippen&sq=SELECT%20*%20FROM%20leihe%20JOIN%20leser%20ON%20leser_id%3Dleser.id)

<details>
<summary>Lösung</summary>

`SELECT name, COUNT(*) FROM leihe JOIN leser ON leser_id = leser.id GROUP BY name HAVING COUNT(*) >= 2`

Ada, Ben und Dilara, jeweils 2. Gruppiert man nur nach dem Namen, müssen die Namen eindeutig sein. Sicherer ist `GROUP BY leser_id, name`.
</details>

**11. WHERE oder HAVING?** Eine Abfrage gruppiert die Bücher mit mehr als 140 Seiten nach Art und behält Gruppen mit mindestens zwei Büchern. Welche Arten bleiben? [Zur Kontrolle](?mode=tippen&sq=SELECT%20art%2C%20COUNT%28*%29%20FROM%20buch%20WHERE%20seiten%3E140%20GROUP%20BY%20art%20HAVING%20COUNT%28*%29%3E%3D2&_hide=1)

<details>
<summary>Lösung</summary>

`WHERE` lässt 6 Bücher übrig. Krimi hat 3, Fantasy 2, Sachbuch nur noch 1. Es bleiben **Krimi und Fantasy**.
</details>

**12. Relationenalgebra (Leistungskurs).** Die Simulation zeigt den Ausdruck für die Pinguine und ihr Gehege, bei dem zuletzt gefiltert wird. Forme ihn so um, dass so früh wie möglich gefiltert wird. Wie viele Paare werden dann verglichen? Stelle danach bei „Reihenfolge“ auf „erst filtern“. [Zur Simulation](?mode=algebra&al=a2&_hide=1)

<details>
<summary>Lösung</summary>

`π[tier.name, flaeche](σ[art = 'Pinguin'](tier) ⋈[gehege_id = gehege.id] gehege)`. Nur die 3 Pinguine werden mit 5 Gehegen verglichen: **15 Paare** statt 45. Im Ergebnis stehen Pippa, Frido und Flo, jeweils mit 800.
</details>

## Unplugged: Karteikarten

Jede Karte beschreibt ein Buch: Titel, Art, Seiten, Jahr. Für `WHERE` bleiben passende Karten liegen. Für `SELECT` liest man nur manche Angaben vor. Für `ORDER BY` legt man eine Reihe, für `GROUP BY` stapelt man nach Art und zählt. Für `JOIN` kommen Ausleihkarten mit der Buchnummer dazu: Jede sucht ihre Buchkarte.

## Grenzen des Modells

- Die Simulation kann nur lesen. Echte Datenbanksysteme ändern auch Daten (`INSERT`, `UPDATE`, `DELETE`).
- Es fehlen zum Beispiel Unterabfragen und `LEFT JOIN`. Echte Systeme unterscheiden sich in Einzelheiten, etwa beim Vergleich von Groß und Klein oder beim Sortieren von `NULL`.
- Die Reihenfolge der Auswertung ist ein Denkmodell. Echte Systeme dürfen Schritte umordnen.
- Ohne `ORDER BY` ist die Reihenfolge nicht festgelegt. Hier bleibt sie wie in der Tabelle.
- In der Relationenalgebra gibt es keine doppelten Zeilen, SQL behält sie ohne `DISTINCT`.
- Die Zahl der Vergleiche beim Verbund zeigt das einfachste Verfahren. Echte Systeme nutzen oft Hilfsstrukturen (Indexe).
- Die Tabellen sind klein und erfunden.

## Für Lehrkräfte

**Einsatz:** „Filtern per Klick“ und „SQL tippen“ eignen sich ab etwa Klasse 8, „Verbund“ und „Gruppieren“ danach. `HAVING`, die Reihenfolge der Auswertung und die Relationenalgebra passen in die Oberstufe, die Algebra eher in den Leistungskurs.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Modellieren mit Tabellen und Schlüsseln, das Formulieren und Testen von Abfragen, das Erklären von Ergebnissen und das Bewerten von Datenschutzfolgen.

**Verlauf:** Einstieg mit „Filtern per Klick“ (Aufgaben 1 bis 3). Danach selbst schreiben (4 bis 6). Dann Verbund und Gruppen (7 bis 10). Zum Schluss `HAVING` und Algebra (11 und 12) sowie „Üben“.

**Fehlvorstellungen:** Die Tabelle „Häufige Irrtümer“ nennt die wichtigsten mit einem Link. Lassen Sie jede Aussage vor dem Klick bewerten.

**Differenzierung:** Die Aufgaben 1 bis 7 sind Grundniveau, 8 bis 12 erhöhtes Niveau. Schwächere Gruppen erzeugen Abfragen zuerst per Klick und lesen den SQL-Text mit. Starke Gruppen finden zu einer Frage zwei verschiedene Abfragen und vergleichen sie. Die Links tragen die Einstellungen und lassen sich direkt verteilen.
