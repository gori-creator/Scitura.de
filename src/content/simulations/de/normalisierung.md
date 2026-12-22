---
description: "Redundanz, Anomalien und Normalformen: Fehler in einer großen Tabelle erleben, funktionale Abhängigkeiten bestimmen, bis zur 3. Normalform zerlegen und mit dem Verbund prüfen."
---

## Eine Liste für alles

Eine Schule führt eine einzige Liste über ihre Kurse. Jede Zeile sagt, welches Kind welchen Kurs belegt, wer ihn leitet, wo die Leitung ihr Büro hat und welche Note es gab.

| kind_id | kurs_id | name | titel | leitung | büro | note |
|---|---|---|---|---|---|---|
| 1 | 1 | Ada | Robotik | Kra | B12 | 2 |
| 1 | 2 | Ada | Chor | Nov | B7 | 1 |
| 2 | 1 | Ben | Robotik | Kra | B12 | 3 |
| 2 | 3 | Ben | Schach | Kra | B12 | 2 |
| 3 | 2 | Cem | Chor | Nov | B7 | 2 |
| 4 | 4 | Dana | Theater | Sol | B7 | 1 |

Schau genau hin. „Kra, B12“ steht dreimal da, „Ada“ und „Robotik“ je zweimal. Zieht Kra um, musst du mehrere Zeilen ändern. Meldet sich Dana ab, weiß danach niemand mehr, wer Theater leitet. Solche Probleme entstehen, weil eine Tabelle Angaben über verschiedene Dinge mischt. Das **Normalisieren** verteilt sie auf passende Tabellen. Mit den Tabellen arbeitest du später in [SQL](../datenbanken-abfragen-mit-sql/). Wie du Tabellen von Anfang an planst, zeigt das [ER-Modell](../er-modell/).

[Anomalien](?mode=anomalien&e=kurse) · [Abhängigkeiten](?mode=abhaengig&e=kurse) · [Zerlegen](?mode=zerlegen&e=kurse) · [Verbund](?mode=verbund&e=kurse) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Anomalien:** Wähle unter „Auftrag“ zwischen „Ändern“, „Einfügen“ und „Löschen“ und unter „Tabellen“ zwischen „Eine Tabelle“ und „Zerlegt“. Beim Ändern tippst du jede betroffene Zeile an. Einfügen und Löschen startest du mit „Ausführen“.
- **Abhängigkeiten:** Für die markierte Spalte tippst du an, wovon sie direkt abhängt. Mit „Nächste Spalte“ und „Vorige Spalte“ wechselst du.
- **Zerlegen:** „Nächster Schritt“ führt von der Ausgangsliste über die 1. und 2. zur 3. Normalform. Daneben gibt es „Zurück“ und „Bis zum Ende“.
- **Verbund:** Die Tabellen werden Zeile für Zeile wieder zusammengesetzt. Unter „Zerlegung“ wählst du „Richtig“ oder „Schlecht“.
- **Üben:** Zwölf Aufgabenarten auf zwei Niveaus. Du tippst eine Antwort an oder trägst eine Zahl ein, dann „Prüfen“. Mit „Nächste Aufgabe“ geht es weiter.

Unter „Beispiel“ gibt es drei Datensätze: **Kurse**, **Schulladen** und **Sportfest**. „Von vorn“ setzt die Ansicht zurück.

## Redundanz und Anomalien

**Redundanz** heißt: Dieselbe Angabe ist mehrmals gespeichert. Das kostet Platz. Schlimmer ist, dass sich die Kopien widersprechen können. Daraus entstehen drei Arten von Fehlern, die **Anomalien**.

### Änderungsanomalie

Kra zieht in das Büro B20. In der Kursliste steht Kras Büro in den Zeilen 1, 3 und 4. Du musst **3 Zeilen** ändern. Vergisst du eine, sagt die Liste zweierlei über Kra. Nach dem Zerlegen steht das Büro nur einmal in der Tabelle `Leitung`. Dann genügt **1 Zeile**.

[Eine Tabelle: alle Zeilen geändert](?mode=anomalien&e=kurse&op=aendern&fm=eine&ur=0.2.3) · [Zerlegt: eine Zeile](?mode=anomalien&e=kurse&op=aendern&fm=zerlegt&ur=0)

### Einfügeanomalie

Es gibt den neuen Kurs Tanz bei Nov. Noch hat ihn niemand belegt. In der Kursliste fehlt dann die `kind_id`. Sie ist Teil des Primärschlüssels, und ein Schlüsselteil darf nie leer sein. **Der Kurs lässt sich nicht speichern.** Zerlegt genügt eine neue Zeile in `Kurs`.

[Eine Tabelle: nicht möglich](?mode=anomalien&e=kurse&op=einfuegen&fm=eine&dn=1) · [Zerlegt: neue Zeile](?mode=anomalien&e=kurse&op=einfuegen&fm=zerlegt&dn=1)

### Löschanomalie

Dana meldet sich vom Kurs Theater ab. Du löschst ihre Zeile. Sie war die einzige Zeile mit Dana, Theater und Sol. Also verschwinden auch **Dana, Theater, Sol und die Angabe, dass Sol in B7 sitzt**. B7 kommt zwar noch vor, aber nur bei Nov. Zerlegt verschwindet nur die Zeile in `Belegung`. Alles andere bleibt.

[Eine Tabelle: zu viel weg](?mode=anomalien&e=kurse&op=loeschen&fm=eine&dn=1) · [Zerlegt: nur die Belegung](?mode=anomalien&e=kurse&op=loeschen&fm=zerlegt&dn=1)

## Funktionale Abhängigkeiten

Wir schreiben **X → Y** und sagen: Y hängt von X ab. Das bedeutet: Zu jedem Wert von X gehört genau ein Wert von Y. In der Kursliste gilt zum Beispiel `kurs_id → titel`.

Die **Richtung** zählt. `kurs_id → titel` sagt, dass jeder Kurs genau einen Titel hat. Es sagt nicht, dass jeder Titel nur zu einem Kurs gehört. Zwei Kurse dürften beide „Chor“ heißen.

Der Schlüssel der Kursliste ist (`kind_id`, `kurs_id`). Erst beide zusammen bestimmen eine Zeile. Nun schaut man bei jeder anderen Spalte, wovon sie direkt abhängt.

| Art | Beispiel | Was es bedeutet |
|---|---|---|
| vom ganzen Schlüssel | `kind_id, kurs_id → note` | Die Note gibt es nur für das Paar. |
| von einem Teil des Schlüssels | `kind_id → name` | Der Name hängt nicht vom Kurs ab. |
| von einem Teil des Schlüssels | `kurs_id → titel`, `kurs_id → leitung` | Titel und Leitung hängen nicht vom Kind ab. |
| über eine andere Spalte | `leitung → büro` | Das Büro hängt am Kurs nur auf dem Umweg über die Leitung. |

### Die Regel entscheidet, nicht die Daten

Daten können eine Abhängigkeit **widerlegen**, aber nie beweisen. In Zeile 1 und in Zeile 4 ist die Leitung Kra, der Titel aber einmal Robotik und einmal Schach. Also gilt `leitung → titel` nicht. Ebenso widerlegen die Zeilen 2 und 6 `büro → leitung`: In B7 sitzen Nov und Sol.

Andersherum geht es nicht. In den Daten gehört zu jedem Namen nur eine `kind_id`. Trotzdem gilt `name → kind_id` nicht, denn die Regel sagt nur, dass jedes Kind einen Namen hat. Zwei Kinder dürfen gleich heißen.

[Wovon hängt das Büro ab?](?mode=abhaengig&e=kurse&fa=abb&fi=3) · [Alle fünf Spalten gelöst](?mode=abhaengig&e=kurse&fa=abbvg&fi=4) · [Schulladen](?mode=abhaengig&e=laden) · [Sportfest](?mode=abhaengig&e=sport)

## Die Normalformen

Eine **Normalform** ist eine Stufe mit festen Regeln. Jede Stufe setzt die vorige voraus. Nicht-Schlüssel-Spalten sind alle Spalten, die nicht zum Schlüssel gehören. Nur um sie geht es bei der 2. und 3. Normalform.

### 1. Normalform: ein Wert je Feld

**Regel:** In jedem Feld steht genau ein Wert.

Am Anfang steht oft eine Liste mit einer Zeile je Kind. In manchen Feldern stehen dann mehrere Werte.

| kind_id | kurs_id | name | titel | leitung | büro | note |
|---|---|---|---|---|---|---|
| 1 | 1, 2 | Ada | Robotik, Chor | Kra, Nov | B12, B7 | 2, 1 |
| 2 | 1, 3 | Ben | Robotik, Schach | Kra, Kra | B12, B12 | 3, 2 |
| 3 | 2 | Cem | Chor | Nov | B7 | 2 |
| 4 | 4 | Dana | Theater | Sol | B7 | 1 |

Nach solchen Listen kann man schlecht suchen. **Schritt:** Jeder Wert bekommt eine eigene Zeile. Das ergibt die Kursliste mit 6 Zeilen von oben. Der Schlüssel ist jetzt (`kind_id`, `kurs_id`). Dafür stehen nun **9 Angaben doppelt** da: 2 bei `name`, 2 bei `titel`, 2 bei `leitung` und 3 bei `büro`. Gezählt wird, was schon aus einer früheren Zeile folgt.

[Ausgangsliste](?mode=zerlegen&e=kurse&zs=0) · [1. Normalform](?mode=zerlegen&e=kurse&zs=1)

### 2. Normalform: vom ganzen Schlüssel

**Regel:** Die Tabelle ist in 1. Normalform, und keine Nicht-Schlüssel-Spalte hängt nur von einem Teil des Schlüssels ab.

`name` hängt nur von `kind_id` ab, `titel`, `leitung` und `büro` hängen nur von `kurs_id` ab. **Schritt:** Jeder Schlüsselteil bekommt eine eigene Tabelle mit seinen Spalten. Was beide Teile braucht, bleibt beim Paar.

`Kind` (Schlüssel `kind_id`) enthält 1 Ada, 2 Ben, 3 Cem und 4 Dana.

`Kurs` (Schlüssel `kurs_id`):

| kurs_id | titel | leitung | büro |
|---|---|---|---|
| 1 | Robotik | Kra | B12 |
| 2 | Chor | Nov | B7 |
| 3 | Schach | Kra | B12 |
| 4 | Theater | Sol | B7 |

`Belegung` (Schlüssel (`kind_id`, `kurs_id`), beide sind Fremdschlüssel ↑) behält zu jedem der 6 Paare die `note`.

Jetzt steht nur noch **1 Angabe doppelt**: Kras Büro B12 kommt in `Kurs` zweimal vor. Ein **Sonderfall** ist leicht zu merken: Besteht jeder mögliche Schlüssel nur aus einer Spalte, gibt es keine Teile. Dann ist eine Tabelle in 1. Normalform automatisch in 2. Normalform.

[2. Normalform](?mode=zerlegen&e=kurse&zs=2)

### 3. Normalform: nur vom Schlüssel

**Regel:** Die Tabelle ist in 2. Normalform, und keine Nicht-Schlüssel-Spalte hängt über eine andere Nicht-Schlüssel-Spalte vom Schlüssel ab.

In `Kurs` gilt `kurs_id → leitung → büro`. Das Büro gehört zur Leitung, nicht zum Kurs. **Schritt:** `leitung` und `büro` kommen in eine eigene Tabelle. In `Kurs` bleibt `leitung` als Fremdschlüssel.

`Kurs` (Schlüssel `kurs_id`):

| kurs_id | titel | ↑leitung |
|---|---|---|
| 1 | Robotik | Kra |
| 2 | Chor | Nov |
| 3 | Schach | Kra |
| 4 | Theater | Sol |

`Leitung` (Schlüssel `leitung`):

| leitung | büro |
|---|---|
| Kra | B12 |
| Nov | B7 |
| Sol | B7 |

`Kind` und `Belegung` bleiben. Zusammen sind es **4 Tabellen**, und **0 Angaben** stehen doppelt da. B7 kommt zweimal vor, aber das sind zwei verschiedene Angaben: Nov sitzt dort und Sol sitzt dort. Auch dass Fremdschlüssel sich wiederholen, ist keine Redundanz. Sie sind nur Verweise.

[3. Normalform](?mode=zerlegen&e=kurse&zs=3)

**Merksatz:** Jede Nicht-Schlüssel-Spalte hängt **vom Schlüssel, vom ganzen Schlüssel und nur vom Schlüssel** ab.

### Die anderen Beispiele

Auch bei Schulladen und Sportfest stehen in der 1. Normalform 9 Angaben doppelt, in der 2. noch 1 und in der 3. keine. Der Schulladen endet bei `Bestellung`, `Artikel`, `Kunde` und `Position` ([ansehen](?mode=zerlegen&e=laden&zs=3)). Das Sportfest endet bei `Kind`, `Sportart`, `Klasse` und `Ergebnis` ([ansehen](?mode=zerlegen&e=sport&zs=3)).

## Der Verbund: Geht etwas verloren?

Zerlegen ist nur dann gut, wenn man die alte Tabelle zurückbekommt. Der **Verbund** (Join) setzt Zeilen mit gleichen Werten in den gemeinsamen Spalten wieder zusammen. Bei der guten Zerlegung liefert er genau die 6 Zeilen der Kursliste. [Richtig zerlegt, Zeile für Zeile](?mode=verbund&e=kurse&vc=gut&vs=0)

Bei der schlechten Zerlegung entstehen zwei Teile, die nur `leitung` gemeinsam haben: (`kind_id`, `name`, `leitung`, `note`) und (`kurs_id`, `titel`, `leitung`, `büro`). Der Verbund liefert **9 statt 6 Zeilen, 3 davon sind falsch**. Ada bei Kra passt zum Beispiel zu Robotik und zu Schach, obwohl sie Schach nie belegt hat. [Schlecht zerlegt ansehen](?mode=verbund&e=kurse&vc=schlecht&vs=6)

Der Grund: Bei zwei Teilen müssen die gemeinsamen Spalten **in einem Teil ein Schlüssel** sein. Kra steht im ersten Teil in drei Zeilen und im zweiten in zwei. In keinem Teil bestimmt `leitung` eine Zeile.

### In SQL

Die vier Tabellen und der Verbund sehen so aus. Die Spalte heißt hier `buero`, weil Umlaute in Spaltennamen in manchen Programmen Ärger machen.

```sql
CREATE TABLE kind (kind_id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE leitung (leitung TEXT PRIMARY KEY, buero TEXT);
CREATE TABLE kurs (kurs_id INTEGER PRIMARY KEY, titel TEXT, leitung TEXT REFERENCES leitung(leitung));
CREATE TABLE belegung (
  kind_id INTEGER REFERENCES kind(kind_id), kurs_id INTEGER REFERENCES kurs(kurs_id),
  note INTEGER, PRIMARY KEY (kind_id, kurs_id)
);

INSERT INTO kind VALUES (1, 'Ada'), (2, 'Ben'), (3, 'Cem'), (4, 'Dana');
INSERT INTO leitung VALUES ('Kra', 'B12'), ('Nov', 'B7'), ('Sol', 'B7');
INSERT INTO kurs VALUES (1, 'Robotik', 'Kra'), (2, 'Chor', 'Nov'),
  (3, 'Schach', 'Kra'), (4, 'Theater', 'Sol');
INSERT INTO belegung VALUES (1, 1, 2), (1, 2, 1), (2, 1, 3),
  (2, 3, 2), (3, 2, 2), (4, 4, 1);

SELECT b.kind_id, b.kurs_id, k.name, c.titel, c.leitung, l.buero, b.note
FROM belegung b
JOIN kind k ON k.kind_id = b.kind_id
JOIN kurs c ON c.kurs_id = b.kurs_id
JOIN leitung l ON l.leitung = c.leitung
ORDER BY b.kind_id, b.kurs_id;
```

Die Abfrage liefert genau die 6 Zeilen der Kursliste.

## Grenzen und Vertiefung

- **Mehrere Schlüsselkandidaten:** Manchmal gibt es mehrere Spalten oder Spaltengruppen, die eine Zeile eindeutig bestimmen. Dann wählt man eine als Primärschlüssel. Die Regeln der Normalformen gelten dann für alle Kandidaten.
- **Boyce-Codd-Normalform (BCNF):** Ausblick. Sie verlangt, dass links in jeder Abhängigkeit, die nicht selbstverständlich ist, ein ganzer Schlüssel steht. Sie ist strenger als die 3. Normalform.
- **4. Normalform:** Ausblick. Sie trennt unabhängige Listen, etwa die Hobbys und die Instrumente eines Kindes, die nichts miteinander zu tun haben.
- **Bewusste Redundanz:** Für schnelle Auswertungen speichert man manchmal doppelt. Dann muss ein Programm alle Kopien aktuell halten.
- **Preis zum Bestellzeitpunkt:** Steht in einer Bestellposition der Preis, ist das oft kein Fehler. Der damalige Preis ist eine eigene Angabe und hängt von Bestellung und Artikel ab. Der heutige Preis beim Artikel darf sich ändern.

Die Simulation arbeitet mit drei kleinen Beispielen. Jede Ausgangstabelle hat genau einen Schlüssel aus zwei Spalten. Mehrere Schlüsselkandidaten, BCNF und 4. Normalform stehen nur in diesem Text. Zerlegt wird immer auf dem gleichen Weg. Alle Namen und Daten sind erfunden.

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| Abhängigkeiten an den Daten ablesen | Die Regel entscheidet. Daten können nur widerlegen. |
| `X → Y` und `Y → X` verwechseln | Die Richtung zählt. |
| Eine große Tabelle ist übersichtlicher | Sie führt zu Anomalien. |
| Mehrere Werte in ein Feld schreiben | Je Wert eine Zeile (1. Normalform). |
| Beim Schlüssel aus zwei Spalten nur an eine denken | Erst beide zusammen bestimmen die Zeile. |
| Den Fremdschlüssel beim Zerlegen weglassen | Ohne ihn lässt sich der Verbund nicht bilden. |
| Irgendwie in zwei Teile schneiden | Die gemeinsame Spalte muss in einem Teil Schlüssel sein. |
| Wiederholte Fremdschlüssel für Redundanz halten | Sie sind nur Verweise. |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Zählen.** Kra zieht um. In wie vielen Zeilen der Kursliste musst du das Büro ändern? [Zum Auftrag](?mode=anomalien&e=kurse&op=aendern&_hide=1)

<details><summary>Lösung</summary>

In **3 Zeilen**: Zeile 1, 3 und 4.

</details>

**2. Erst vorhersagen.** Dana meldet sich vom Kurs Theater ab. Was geht verloren, wenn du ihre Zeile in der Kursliste löschst? [Zum Auftrag](?mode=anomalien&e=kurse&op=loeschen&_hide=1)

<details><summary>Lösung</summary>

Der Name **Dana**, der Titel **Theater**, die Leitung **Sol** und Sols Büro **B7**. Das ist eine Löschanomalie.

</details>

**3. Einfügen.** Im Schulladen soll der neue Artikel Kleber gespeichert werden. Noch hat ihn niemand bestellt. Geht das in der Bestellliste? [Zum Auftrag](?mode=anomalien&e=laden&op=einfuegen&_hide=1)

<details><summary>Lösung</summary>

Nein. `bestell_nr` fehlt, und sie ist Teil des Primärschlüssels. Zerlegt kommt eine neue Zeile in `Artikel`.

</details>

**4. Richtung beachten.** In der Bestellliste gilt `kunde_id → kunde`. Gilt auch `kunde → kunde_id`? [Zu den Abhängigkeiten](?mode=abhaengig&e=laden&_hide=1)

<details><summary>Lösung</summary>

Nein. „Ida“ hat die Kundennummer 5 und auch 7. Namen können doppelt vorkommen.

</details>

**5. 1. Normalform.** Welche Spalten der Ausgangsliste im Sportfest enthalten mehrere Werte in einem Feld? [Zur Liste](?mode=zerlegen&e=sport&zs=0&_hide=1)

<details><summary>Lösung</summary>

`sport_id`, `sportart` und `platz`. Jedes Kind hat nur einen Namen, eine Klasse und damit eine Lehrkraft.

</details>

**6. Welche Stufe?** Eine Tabelle `Bestellung(bestell_nr, kunde_id, kunde)` hat den Schlüssel `bestell_nr`. Welche Normalform verletzt sie? [Zur Aufgabe](?mode=ueben&qn=3)

<details><summary>Lösung</summary>

Die **3. Normalform**. `kunde` hängt von `kunde_id` ab, und das ist kein Schlüssel.

</details>

**Erhöhtes Niveau**

**7. Schulladen zerlegen.** Bringe die Bestellliste in die 3. Normalform. Schreibe alle Tabellen mit Schlüsseln auf. [Zur Liste](?mode=zerlegen&e=laden&zs=0&_hide=1)

<details><summary>Lösung</summary>

`Bestellung(bestell_nr, ↑kunde_id)`, `Artikel(artikel_nr, artikel, preis)`, `Kunde(kunde_id, kunde)`, `Position(↑bestell_nr, ↑artikel_nr, menge)`. Primärschlüssel sind jeweils die ersten Spalten, in `Position` beide Nummern zusammen.

</details>

**8. Erst vorhersagen.** Das Sportfest wird schlecht zerlegt: Die beiden Teile haben nur `klasse` gemeinsam. Wie viele Zeilen liefert der Verbund, und wie viele sind falsch? [Zum Verbund](?mode=verbund&e=sport&vc=schlecht&_hide=1)

<details><summary>Lösung</summary>

**9 Zeilen, davon 3 falsch.** In der 7a sind Ada und Dana. Ada bekommt Danas Ergebnis dazu und Dana die beiden von Ada.

</details>

**9. Selbst zerlegen.** Eine Bücherei speichert `Ausleihe(leser_id, buch_id, lesername, titel, verlag, verlagsort, datum)` mit dem Schlüssel (`leser_id`, `buch_id`). Jedes Buch hat einen Verlag, jeder Verlag einen Ort. Jede Person leiht dasselbe Buch höchstens einmal. Bringe die Tabelle in die 3. Normalform.

<details><summary>Lösung</summary>

`Leser(leser_id, lesername)`, `Buch(buch_id, titel, ↑verlag)`, `Verlag(verlag, verlagsort)`, `Ausleihe(↑leser_id, ↑buch_id, datum)`. Erst fallen `lesername`, `titel`, `verlag` und `verlagsort` wegen der 2. Normalform heraus. Dann trennt die 3. Normalform den Ort vom Buch.

</details>

**10. Automatisch gut?** Die Tabelle `Kurs(kurs_id, titel, leitung, büro)` hat einen Schlüssel aus einer Spalte. Ist sie damit in 3. Normalform?

<details><summary>Lösung</summary>

Nein. Sie ist in 2. Normalform, weil es keine Teile des Schlüssels gibt. `büro` hängt aber über `leitung` vom Schlüssel ab. Das verletzt die 3. Normalform.

</details>

## Wozu braucht man das?

Datenbanken stecken hinter Bücherei, Sportverein, Online-Laden und Stundenplan. Stimmt der Aufbau nicht, stehen dort bald zwei Adressen zu einer Person oder zwei Preise zu einem Artikel. Wer normalisiert, speichert jede Angabe an einer Stelle und ändert sie auch nur dort.

## Unplugged

**Zettelkasten:** Schreibt jede Zeile der Kursliste auf eine Karte. Eine Gruppe ändert Kras Büro, ohne alle Karten zu sehen. Die andere sucht Widersprüche. Zerschneidet danach die Angaben: eine Karte je Kind, je Kurs, je Leitung und je Belegung. Ändert Kras Büro noch einmal.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 9 bis 13. Vorher sollten Tabelle, Zeile, Primärschlüssel und Fremdschlüssel bekannt sein, etwa aus dem ER-Modell oder aus SQL.

**Verlauf:** Zum Einstieg die Kursliste und die drei Aufträge unter „Anomalien“. Danach die Abhängigkeiten, die Zerlegung und zum Schluss der Verbund. Lassen Sie vor jedem Schritt vorhersagen, was passiert. Aufgabe 9 eignet sich als Transfer.

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten mit „Anomalien“ und den Aufgaben 1 bis 4. Schnelle Gruppen bearbeiten die Vertiefung und entwerfen eine eigene Beispieltabelle.

**Fehlvorstellungen:** Häufig sind „eine große Tabelle ist am übersichtlichsten“, „Löschen entfernt nur, was ich meine“, „mehr Tabellen heißt mehr doppelte Daten“, „beim Zerlegen gehen Daten verloren“, „man kann beliebig zerschneiden“ und „Abhängigkeiten liest man aus den Daten ab“. Die Ansichten widerlegen jede davon.
