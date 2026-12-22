---
description: "ER-Modell und relationales Schema: aus einem Text ein Diagramm bauen, Kardinalitäten bestimmen, in Tabellen mit Schlüsseln überführen und üben."
---

## Vom Alltag zur Datenbank

Eine Schule will speichern, welche Kinder in welche Klasse gehen und welche Kurse sie belegen. Bevor du eine Datenbank anlegst, planst du sie. Dafür gibt es das **Entity-Relationship-Modell**, kurz **ER-Modell**. Es zeigt als Diagramm, welche Dinge es gibt, welche Eigenschaften sie haben und wie sie zusammenhängen.

Aus dem Diagramm entstehen danach nach festen Regeln Tabellen. Diese Liste der Tabellen heißt **relationales Schema**. Mit den Tabellen arbeitest du später in [SQL](../datenbanken-abfragen-mit-sql/).

[Vom Text zum Modell](?mode=text&m=schule) · [Kardinalitäten](?mode=karten&ck=klasse) · [Tabellen](?mode=tabellen&m=schule) · [Üben](?mode=ueben&qn=1)

## Die vier Ansichten

- **Vom Text zum Modell:** In einem kurzen Text sind elf Wörter markiert. Für das umrandete Wort tippst du an: Entitätstyp, Attribut, Beziehung oder einzelner Wert. Das Diagramm wächst mit jedem richtigen Wort. Mit „Nächstes Wort“ gehst du weiter.
- **Kardinalitäten:** Du liest eine Regel, verbindest Datensätze und wählst eine Kardinalität. Zum Verbinden tippst du erst links, dann rechts. Ein zweites Mal trennt die Verbindung wieder.
- **Tabellen:** „Nächster Schritt“ baut die Tabellen auf. Tippst du eine Raute an, wechselt ihre Kardinalität. Du kannst zwischen Schema und Beispieldaten umschalten.
- **Üben:** Zwölf Aufgabenarten auf zwei Niveaus. Du tippst eine Antwort an oder trägst eine Zahl ein, dann „Prüfen“.

## Grundbegriffe

### Entität und Entitätstyp

Eine **Entität** ist ein einzelnes Ding, etwa das Kind Ada. Ein **Entitätstyp** fasst alle gleichartigen Dinge zusammen, etwa alle Kinder. Im Diagramm steht nur der Typ, als **Rechteck**. Ada erscheint dort nicht. Sie wird später zu einer Zeile in der Tabelle.

### Attribut und Schlüssel

Ein **Attribut** ist eine Eigenschaft, etwa `name` oder `raum`. Es steht in einer **Ellipse**. Jede Entität hat dafür ihren eigenen Wert.

Ein **Schlüssel** ist ein Attribut (oder mehrere zusammen), das jede Entität eindeutig bestimmt. Sein Name ist im Diagramm **unterstrichen**. Namen eignen sich schlecht, denn zwei Kinder können gleich heißen. Deshalb bekommt jede Entität hier eine eigene Nummer, zum Beispiel `kind_id`.

### Beziehung

Eine **Beziehung** verbindet Entitätstypen. Sie steht in einer **Raute**, meist mit einem Verb: Eine Klasse **hat** Kinder. Kinder **belegen** Kurse. Auch eine Beziehung kann Attribute haben. Die Note gehört weder zum Kind allein noch zum Kurs allein. Es gibt sie nur für das Paar aus Kind und Kurs.

### Relation ist nicht Beziehung

Verwechsle die Wörter nicht. In der Datenbanktheorie heißt eine **Tabelle** auch **Relation**. Die Verbindung zwischen zwei Entitätstypen heißt **Beziehung** (englisch: relationship). Ein „relationales Schema“ ist also ein Schema aus Tabellen.

## Vom Text zum Modell

Meist beginnt alles mit einer Beschreibung in Sätzen. So gehst du vor.

1. **Hauptwörter prüfen.** Gibt es viele davon, jedes mit eigenen Eigenschaften? Dann ist es ein Entitätstyp, etwa Klasse, Kind oder Kurs.
2. **Eigenschaften suchen.** Was hat ein Entitätstyp? Das sind Attribute, etwa Raum, Alter oder Titel.
3. **Verben prüfen.** Verbindet das Verb zwei Entitätstypen, ist es eine Beziehung.
4. **Beispielwerte aussortieren.** Ada und Robotik stehen später in Zeilen. Im Diagramm kommen sie nicht vor.
5. **Fragen, was erst durch die Verbindung entsteht.** Das ist ein Attribut der Beziehung.

Die Regeln für Hauptwörter und Verben sind nur eine Faustregel. Raum ist ein Hauptwort und trotzdem ein Attribut. Wolltest du zu jedem Raum auch die Plätze und die Geräte speichern, wäre Raum ein Entitätstyp. Es kommt darauf an, was du speichern willst.

[Text zur Schule](?mode=text&m=schule) · [Bibliothek](?mode=text&m=bibliothek) · [Sportverein](?mode=text&m=verein) · [Zoo](?mode=text&m=zoo)

## Kardinalitäten

Die **Kardinalität** sagt, wie viele Partner eine Entität in einer Beziehung höchstens haben darf.

| Kardinalität | Bedeutung bei A : B | Beispiel |
|---|---|---|
| 1 : 1 | Jedes A hat höchstens ein B, jedes B höchstens ein A. | Person und Ausweis |
| 1 : n | Ein A darf viele B haben, jedes B höchstens ein A. | Klasse und Kind |
| n : 1 | Jedes A hat höchstens ein B, ein B darf viele A haben. | Tier und Gehege |
| n : m | Auf beiden Seiten sind viele Partner erlaubt. | Kind und Kurs |

Im Diagramm stehen die Zeichen 1, n und m an den Linien. n : 1 ist nichts Neues. Es ist 1 : n, nur von der anderen Seite gelesen.

### Immer in beide Richtungen lesen

Stelle zwei Fragen. Bei Klasse und Kind:

1. **Von einer Klasse aus:** Wie viele Kinder darf sie haben? Viele. Also steht **bei Kind** ein n.
2. **Von einem Kind aus:** In wie viele Klassen darf es gehen? In eine. Also steht **bei Klasse** eine 1.

Zusammen ergibt das Klasse : Kind = 1 : n. Das Zeichen steht also auf der Seite, deren Partner du gezählt hast.

### Die Regel entscheidet, nicht die Daten

Daten zeigen nur, was gerade vorkommt. Geht Ada in die 7a und Ben in die 7b, sieht das nach 1 : 1 aus. Trotzdem darf eine Klasse viele Kinder haben. Die Kardinalität folgt aus der Regel. Daten können eine Kardinalität nur widerlegen: Hat die 7a zwei Kinder, ist 1 : 1 sicher falsch.

[Daten passen, Regel nicht](?mode=karten&ck=klasse&cl=a1b2&cc=11) · [Kurse: n : m](?mode=karten&ck=kurs&cl=a1a2b2c3&cc=nm) · [Person und Ausweis](?mode=karten&ck=ausweis) · [Haus und Wohnung](?mode=karten&ck=wohnung) · [Buch und Leser](?mode=karten&ck=buch)

## Vom Diagramm zu Tabellen

### Die Regeln

1. **Jeder Entitätstyp** wird eine Tabelle. Attribute werden Spalten. Der Schlüssel wird **Primärschlüssel**.
2. **1 : n:** Die Tabelle auf der **n-Seite** bekommt den Primärschlüssel der anderen Seite als **Fremdschlüssel**.
3. **1 : 1:** Der Fremdschlüssel kommt in **eine der beiden** Tabellen. Kein Wert darf dort doppelt stehen (`UNIQUE`).
4. **n : m:** Es entsteht eine **eigene Tabelle** mit beiden Schlüsseln als Fremdschlüsseln. Zusammen bilden sie den **zusammengesetzten Primärschlüssel**.
5. **Attribute der Beziehung** wandern mit, also dorthin, wo der Fremdschlüssel oder die neue Tabelle steht.

Ein **Fremdschlüssel** speichert den Schlüsselwert einer Zeile in einer anderen Tabelle. In der Simulation erkennst du ihn am Pfeil ↑, den Primärschlüssel am Unterstrich.

### Warum der Fremdschlüssel auf die n-Seite gehört

Jedes Kind hat höchstens eine Klasse. In der Tabelle `Kind` reicht darum eine Spalte `klasse_id`. Umgekehrt müsste eine Klasse viele Kindernummern in ein Feld schreiben, oder die Zeile der Klasse stünde mehrmals da. Beides ist falsch: Ein Feld enthält genau einen Wert, und ein Primärschlüssel kommt nur einmal vor.

### Durchgerechnet: die Schule

Die Regeln lauten: Eine Klasse hat viele Kinder, jedes Kind geht in genau eine Klasse (1 : n). Kinder belegen mehrere Kurse, ein Kurs hat mehrere Kinder, jede Belegung hat eine Note (n : m).

- Drei Entitätstypen ergeben drei Tabellen: `Klasse`, `Kind`, `Kurs`.
- 1 : n: `Kind` bekommt den Fremdschlüssel `klasse_id`.
- n : m: Die neue Tabelle `Belegung` bekommt `kind_id`, `kurs_id` und `note`.

| Tabelle | Spalten | Primärschlüssel | Fremdschlüssel |
|---|---|---|---|
| Klasse | klasse_id, name, raum | klasse_id | – |
| Kind | kind_id, name, alter, klasse_id | kind_id | klasse_id |
| Kurs | kurs_id, titel, tag | kurs_id | – |
| Belegung | kind_id, kurs_id, note | (kind_id, kurs_id) | kind_id, kurs_id |

Zusammen sind es **4 Tabellen und 3 Fremdschlüssel**. [Schritt für Schritt](?mode=tabellen&m=schule&sl=schema&ss=0) · [Fertig mit Beispieldaten](?mode=tabellen&m=schule&sl=daten&ss=5)

In SQL kann das so aussehen. Die Spalte für das Alter heißt hier `alter_jahre`, weil `ALTER` in SQL ein Befehlswort ist.

```sql
CREATE TABLE klasse (
  klasse_id INTEGER PRIMARY KEY,
  name TEXT,
  raum TEXT
);
CREATE TABLE kind (
  kind_id INTEGER PRIMARY KEY,
  name TEXT,
  alter_jahre INTEGER,
  klasse_id INTEGER NOT NULL REFERENCES klasse(klasse_id)
);
CREATE TABLE kurs (
  kurs_id INTEGER PRIMARY KEY,
  titel TEXT,
  tag TEXT
);
CREATE TABLE belegung (
  kind_id INTEGER REFERENCES kind(kind_id),
  kurs_id INTEGER REFERENCES kurs(kurs_id),
  note INTEGER,
  PRIMARY KEY (kind_id, kurs_id)
);
```

### Die anderen Beispiele

- **Bibliothek:** 1 : n und n : m, also wieder 4 Tabellen und 3 Fremdschlüssel. [Ansehen](?mode=tabellen&m=bibliothek&sl=daten&ss=5)
- **Sportverein:** 1 : 1 und 1 : n. Es entstehen nur 3 Tabellen mit 2 Fremdschlüsseln. [Ansehen](?mode=tabellen&m=verein&ss=5)
- **Zoo:** 1 : n und n : m. [Ansehen](?mode=tabellen&m=zoo&ss=5)

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| Kardinalität an den Daten ablesen | Die Regel entscheidet. |
| Jedes Hauptwort wird ein Entitätstyp | Manche sind Attribute oder bloße Werte. |
| Fremdschlüssel auf die Seite mit der 1 | Er gehört auf die n-Seite. |
| Jede Beziehung wird eine Tabelle | Nötig ist sie bei n : m. |
| Mehrere Nummern in einem Feld, etwa „1, 2“ | Eine eigene Tabelle mit einer Zeile je Paar. |
| Spalten `kurs1`, `kurs2`, `kurs3` auf Vorrat | Beim vierten Kurs ist Schluss. Nimm eine eigene Tabelle. |
| Bei n : m ist nur `kind_id` Primärschlüssel | Erst `kind_id` und `kurs_id` zusammen sind eindeutig. |
| Ein Attribut der Beziehung steht bei einem Entitätstyp | Bei n : m gehört es in die Tabelle der Beziehung. |

## Vertiefung

### Freiwillig oder verpflichtend

Die 1 heißt in der Simulation „höchstens ein Partner“. Ob ein Partner da sein **muss**, sagt sie nicht. Man unterscheidet:

- **Verpflichtende Teilnahme:** Jedes Kind muss in einer Klasse sein. Der Fremdschlüssel bekommt `NOT NULL`.
- **Freiwillige Teilnahme:** Ein Tier darf noch ohne Gehege sein. Der Fremdschlüssel darf `NULL` enthalten, also „kein Wert“.

Bei 1 : 1 legst du den Fremdschlüssel am besten auf die Seite, die einen Partner haben muss. Dann bleiben keine Felder leer. Dass jede Klasse **mindestens** ein Kind hat, kann ein Fremdschlüssel allein nicht sicherstellen.

### Min-Max-Notation

Die Min-Max-Notation gibt für jede Seite ein Zahlenpaar an: wie oft eine Entität mindestens und höchstens an der Beziehung teilnimmt. Ein Stern steht für „beliebig viele“. Beispiel:

`Klasse (1, *) – hat – (1, 1) Kind`

Eine Klasse hat mindestens ein Kind und beliebig viele. Ein Kind hat genau eine Klasse. **Achtung:** Das Paar steht bei dem Typ, dessen Teilnahme es beschreibt. Darum wirken die Seiten gegenüber Klasse : Kind = 1 : n vertauscht.

### Schwache Entitätstypen

Manche Entitäten sind nur zusammen mit einer anderen eindeutig. Die Zimmernummer 12 kann es in jedem Haus geben. Ein solches Zimmer ist ein **schwacher Entitätstyp**, meist mit doppeltem Rechteck gezeichnet. Sein Schlüssel besteht aus dem Schlüssel des Hauses und der Zimmernummer.

### Andere Schreibweisen

Die Simulation verwendet die **Chen-Notation**. Daneben gibt es die **Krähenfuß-Notation** (drei Striche wie ein Fuß bedeuten „viele“) und Klassendiagramme in **UML** mit Angaben wie `0..*`. Die Aussage bleibt dieselbe, nur die Zeichen ändern sich.

### Referentielle Integrität

Ein Fremdschlüssel muss auf eine vorhandene Zeile zeigen oder `NULL` sein. Das heißt **referentielle Integrität**. Eine Datenbank kann darauf achten. Sie lehnt dann ein Kind in Klasse 9 ab, wenn es keine Klasse 9 gibt. Löscht jemand eine Klasse, muss festgelegt sein, was mit ihren Kindern geschieht: Löschen verbieten, Verweis leeren oder mitlöschen.

## Ausprobieren

1. [Zoo, schon halb fertig](?mode=text&m=zoo&ta=earea&ti=5): Ordne die restlichen Wörter ein.
2. [Kurse](?mode=karten&ck=kurs): Wähle 1 : n und lies die Meldung. Wähle dann n : m.
3. [Schule](?mode=tabellen&m=schule&ss=5): Tippe eine Raute mehrmals an und beobachte, wohin der Fremdschlüssel wandert.
4. Unter **Üben**: Löse sechs Aufgaben nacheinander.

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Einordnen.** Was ist im Modell der Schule `Klasse`, `Raum`, `hat`, `Ada` und `Note`? [Zum Text](?mode=text&m=schule&_hide=1)

<details><summary>Lösung</summary>

`Klasse` ist ein Entitätstyp, `Raum` ein Attribut, `hat` eine Beziehung, `Ada` ein einzelner Wert. `Note` ist ein Attribut der Beziehung `belegen`.

</details>

**2. Erst vorhersagen.** Ada ist mit der 7a verbunden, Ben mit der 7b. Zu welchen Kardinalitäten passen diese Daten? Und welche verlangt die Regel? [Zu den Daten](?mode=karten&ck=klasse&cl=a1b2&_hide=1)

<details><summary>Lösung</summary>

Die Daten passen zu **allen vier**, denn niemand hat mehr als einen Partner. Die Regel verlangt **Klasse : Kind = 1 : n**.

</details>

**3. Kardinalität bestimmen.** Jedes Tier wohnt in einem Gehege. In einem Gehege dürfen mehrere Tiere wohnen. Gib Tier : Gehege an. [Zur Kontrolle](?mode=karten&ck=gehege&_hide=1)

<details><summary>Lösung</summary>

**n : 1.** Ein Tier hat ein Gehege, ein Gehege viele Tiere.

</details>

**4. Wohin mit dem Schlüssel?** Ein Verlag veröffentlicht viele Bücher, jedes Buch erscheint bei einem Verlag. Welche Tabelle bekommt welchen Fremdschlüssel? [Zur Bibliothek](?mode=tabellen&m=bibliothek&ss=4&_hide=1)

<details><summary>Lösung</summary>

`Buch` bekommt `verlag_id`. Das Buch liegt auf der n-Seite.

</details>

**5. Erst vorhersagen.** Wie viele Tabellen und Fremdschlüssel entstehen beim Modell der Schule? [Zur Schule](?mode=tabellen&m=schule&ss=5&_hide=1)

<details><summary>Lösung</summary>

**4 Tabellen und 3 Fremdschlüssel:** `klasse_id` in `Kind` sowie `kind_id` und `kurs_id` in `Belegung`.

</details>

**6. Fehler finden.** In einer Tabelle `Kind` gibt es eine Spalte `kurse` mit Einträgen wie „1, 2“. Was ist daran schlecht, und wie machst du es besser? [Zur Aufgabe](?mode=ueben&qn=9&_hide=1)

<details><summary>Lösung</summary>

In einem Feld stehen mehrere Werte. Kind und Kurs stehen im Verhältnis n : m. Es braucht eine eigene Tabelle `Belegung(kind_id, kurs_id)` mit einer Zeile je Paar.

</details>

**Erhöhtes Niveau**

**7. Sportverein.** Ein Trainer trainiert genau eine Mannschaft, jede Mannschaft hat höchstens einen Trainer. Mitglieder spielen in einer Mannschaft und tragen dort eine Nummer. Schreibe das relationale Schema auf. [Zur Kontrolle](?mode=tabellen&m=verein&ss=5&_hide=1)

<details><summary>Lösung</summary>

`Trainer(trainer_id, name, seit)`, `Mannschaft(team_id, name, liga, ↑trainer_id)`, `Mitglied(mitglied_id, name, jahrgang, ↑team_id, nummer)`. Primärschlüssel ist jeweils die erste Spalte. `trainer_id` bekommt `UNIQUE`. Bei 1 : 1 wäre auch `team_id` in `Trainer` richtig. Hier ist das sogar günstiger: Jeder Trainer hat eine Mannschaft, das Feld bleibt also nie leer.

</details>

**8. Erst vorhersagen.** Im Zoo darf ein Tier jetzt zu mehreren Gehegen gehören. Beide Beziehungen sind also n : m. Wie viele Tabellen und Fremdschlüssel entstehen? [Zum geänderten Zoo](?mode=tabellen&m=zoo&sc=nmnm&ss=5&_hide=1)

<details><summary>Lösung</summary>

**5 Tabellen und 4 Fremdschlüssel.** Neben `Gehege`, `Tier` und `Pflegekraft` gibt es `Haltung(gehege_id, tier_id)` und `Pflege(tier_id, pflege_id, seit)`. `Tier` hat keine Spalte `gehege_id` mehr.

</details>

**9. Daten und Regel.** Ada ist mit Robotik und Chor verbunden, Ben mit Schach. Welches ist die engste Kardinalität Kind : Kurs, die zu den Daten passt? Welche folgt aus der Regel? [Zu den Kursen](?mode=karten&ck=kurs&_hide=1)

<details><summary>Lösung</summary>

Zu den Daten passt am engsten **1 : n**. Die Regel erlaubt mehrere Kurse je Kind und mehrere Kinder je Kurs, also **n : m**.

</details>

**10. Zweimal dasselbe Buch.** Eine Person darf dasselbe Buch zweimal ausleihen. Reichen `buch_id` und `leser_id` als Schlüssel der Tabelle `Ausleihe`? [Zur Aufgabe](?mode=ueben&qn=36&_hide=1)

<details><summary>Lösung</summary>

Nein. Dasselbe Paar käme zweimal vor. Zum Schlüssel gehört noch das Ausleihdatum, oder jede Ausleihe bekommt eine eigene Nummer. Auch das Datum reicht nur, wenn dasselbe Paar nicht zweimal am selben Tag vorkommt.

</details>

**11. Selbst modellieren.** Eine Musikschule speichert Lehrkräfte, Kinder und Leihinstrumente. Jedes Kind hat genau eine Lehrkraft, eine Lehrkraft unterrichtet viele Kinder. Ein Kind leiht höchstens ein Instrument, ein Instrument ist höchstens an ein Kind verliehen. Das Leihdatum soll gespeichert werden. Zeichne das ER-Diagramm und schreibe das Schema auf.

<details><summary>Lösung</summary>

Lehrkraft : Kind = 1 : n, Kind : Instrument = 1 : 1, `leihdatum` ist ein Attribut der zweiten Beziehung.

`Lehrkraft(lehrkraft_id, name)`, `Kind(kind_id, name, ↑lehrkraft_id)`, `Instrument(instrument_id, art, ↑kind_id, leihdatum)`. `kind_id` bekommt `UNIQUE` und darf `NULL` sein, denn nicht jedes Instrument ist verliehen.

</details>

**12. NULL oder nicht?** In der Schule soll ein neues Kind schon gespeichert werden, bevor seine Klasse feststeht. Was musst du am Schema ändern?

<details><summary>Lösung</summary>

`klasse_id` in `Kind` darf dann `NULL` enthalten, also entfällt `NOT NULL`. Die Regel lautet jetzt: Jedes Kind geht in **höchstens** eine Klasse.

</details>

## Wozu braucht man das?

Hinter vielen Programmen steckt eine Datenbank: in der Bücherei, im Sportverein, im Online-Laden oder im Stundenplan. Ein gutes Modell verhindert, dass Angaben doppelt gespeichert werden und sich widersprechen. Wer eine Datenbank plant, zeichnet oft zuerst ein ER-Diagramm und bespricht es mit den Leuten, die später damit arbeiten.

## Unplugged

**Karten und Fäden:** Jede Person schreibt eine Karte als Kind oder Kurs, mit einer eigenen Nummer. Fäden zeigen, wer was belegt. Haltet danach die Verbindungen ohne Fäden fest: Legt für jeden Faden einen Zettel mit beiden Nummern an. So entsteht die Tabelle `Belegung`.

## Grenzen des Modells

Die Simulation zeigt Ketten aus drei Entitätstypen mit zwei Beziehungen. Es kommen keine Beziehungen zwischen drei Typen vor, keine Beziehung eines Typs mit sich selbst und keine Vererbung (is-a). Verpflichtende Teilnahme, Min-Max-Angaben und schwache Entitätstypen stehen nur in diesem Text. Die Regeln zur Überführung sind die übliche Grundform. Andere Lösungen sind möglich, etwa eine eigene Tabelle auch bei 1 : n. Alle Namen und Daten sind erfunden.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 9 bis 13. Die Ansichten „Vom Text zum Modell“ und „Kardinalitäten“ brauchen kein Vorwissen. Für „Tabellen“ hilft es, Tabelle, Zeile und Schlüssel zu kennen.

**Verlauf:** Zum Einstieg der Text zur Schule. Dann „Daten passen, Regel nicht“ als Gesprächsanlass. In „Tabellen“ lassen Sie vor jedem Schritt vorhersagen, wohin der Schlüssel kommt. Zum Schluss Aufgabe 11 als eigene Modellierung.

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten mit den ersten beiden Ansichten und den Aufgaben 1 bis 3. Schnelle Gruppen bearbeiten die Vertiefung und entwerfen ein eigenes Modell.

**Fehlvorstellungen:** Die Tabelle „Typische Fehler“ nennt die häufigsten. Achten Sie besonders auf das Ablesen der Kardinalität an den Daten und auf den Fremdschlüssel auf der falschen Seite.

**Hinweise:** Lehrwerke zeichnen verschieden, und die Min-Max-Notation wird leicht mit der Chen-Notation vermischt. Vereinbaren Sie eine Schreibweise.

**Merksatz:** Erst die Regel, dann die Kardinalität. 1 : n heißt Fremdschlüssel beim n, n : m heißt eigene Tabelle.
