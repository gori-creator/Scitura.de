---
description: "Turingmaschine: Band, Kopf und Regeltabelle Schritt für Schritt, Beispielmaschinen von binär plus 1 bis aⁿbⁿcⁿ, eigene Maschinen bauen und prüfen, Busy Beaver und Schrittgrenze, Übungsaufgaben."
---

## Worum geht es?

Was kann man **berechnen**? Um diese Frage genau zu stellen, braucht man eine genaue Vorstellung davon, was Rechnen ist. Alan Turing beschrieb dafür 1936 eine sehr einfache Maschine. Sie besteht aus vier Teilen:

- Ein **Band** aus Feldern, nach beiden Seiten unbegrenzt. In jedem Feld steht ein Zeichen. Ein leeres Feld zeigen wir als **□** (Leerzeichen).
- Ein **Schreib-Lese-Kopf**, der immer genau auf einem Feld steht.
- Ein **Zustand** aus einer endlichen Menge, zum Beispiel q0, q1, q2.
- Eine **Regeltabelle** (Überführungsfunktion): Zu Zustand und gelesenem Zeichen steht dort, was geschrieben wird, wohin der Kopf geht und welcher Zustand folgt.

Ein Schritt geht immer gleich: **lesen, schreiben, bewegen, Zustand wechseln**. Mehr kann die Maschine nicht. Eine Turingmaschine ist **kein Gerät**, das man kaufen kann, sondern ein **Rechenmodell**. Ein unbegrenztes Band kann niemand bauen.

## Die Regeltabelle lesen

Jede Zeile gehört zu einem Zustand, jede Spalte zu einem gelesenen Zeichen. Der Eintrag `0 L q1` bedeutet: Schreibe 0, gehe nach links (L), weiter in q1. **R** heißt rechts, **N** heißt stehen bleiben.

| Binär plus 1 | □ | 0 | 1 |
|---|---|---|---|
| q0 (nach rechts laufen) | □ L q1 | 0 R q0 | 1 R q0 |
| q1 (Übertrag) | 1 N q2 | 1 N q2 | 0 L q1 |
| q2 (Ende) | – | – | – |

Die Maschine läuft zuerst zum rechten Ende der Zahl. Dann macht sie aus jeder 1 von rechts eine 0, bis sie auf eine 0 oder ein leeres Feld trifft. Dort schreibt sie eine 1. Aus 1011 (elf) wird 1100 (zwölf). [Ansehen](?mode=lauf&m=inc&w=1011)

## Konventionen dieser Seite

- Der Kopf startet auf dem ersten Zeichen der Eingabe, die Maschine im Zustand q0.
- **Gibt es keine Regel, hält die Maschine.** In der Tabelle steht dann „–“.
- Sie **akzeptiert**, wenn sie in einem **Endzustand** hält (in der Tabelle mit * markiert). Sonst akzeptiert sie nicht.
- Gezählt wird jede angewandte Regel. Auch der Schritt in den Haltezustand zählt.
- Die Simulation bricht nach einer **Schrittgrenze** ab und meldet „angehalten nach N Schritten“. Das ist eine Grenze der Simulation und sagt nichts darüber, ob die Maschine später noch hält.

Andere Bücher legen manches anders fest, zum Beispiel ohne Richtung N, mit einem eigenen Haltezustand oder mit einem Band, das nur nach rechts unbegrenzt ist. Alle diese Varianten können dasselbe berechnen.

## Die Beispielmaschinen

| Maschine | Idee |
|---|---|
| Binär plus 1 | ans Ende laufen, Übertrag nach links |
| Bits umdrehen | ein Durchlauf, jedes Zeichen tauschen |
| Gerade Anzahl von Einsen | Der Zustand merkt sich gerade oder ungerade |
| Unär addieren | aus dem Plus eine 1 machen, eine 1 am Ende löschen |
| Einsen verdoppeln | jede 1 markieren und ein Y anhängen |
| Wort kopieren | Buchstaben im Zustand merken und ans Ende tragen |
| aⁿbⁿ | abwechselnd ein a und ein b streichen |
| aⁿbⁿcⁿ | je ein a, b und c streichen |
| Palindrom | ersten und letzten Buchstaben vergleichen und löschen |
| Pendel | läuft für manche Eingaben ohne Ende hin und her |

Zwei Ideen kommen immer wieder vor: **Marken setzen** (X, Y, Z), damit man weiß, was schon erledigt ist, und **im Zustand merken**, was man gerade gelesen hat.

### Mehr als ein endlicher Automat

Ein endlicher Automat kann nur lesen und hat nur seinen Zustand als Gedächtnis. Deshalb erkennt er aⁿbⁿ nicht. Ein Kellerautomat hat zusätzlich einen Stapel und schafft aⁿbⁿ, aber nicht aⁿbⁿcⁿ. Die Turingmaschine darf auf dem Band **hin- und herlaufen und überschreiben**. Damit erkennt sie auch aⁿbⁿcⁿ. [Ansehen](?mode=verstehen&m=abc&w=aabbcc)

## Zustände und Schritte

**Zustände** sagen, wie groß die Tabelle ist. **Schritte** sagen, wie lange der Lauf dauert. Das ist nicht dasselbe:

- [Verdoppeln mit 6 oder mit 9 Zuständen](?mode=vergleich&pr=double&cn=6): Die größere Maschine merkt sich eine zweite 1 und braucht deutlich weniger Schritte (63 statt 99 bei sechs Einsen).
- [Gerade Anzahl mit 2 oder 4 Zuständen](?mode=vergleich&pr=even&cn=6): Beide brauchen genau gleich viele Schritte.

Beim Verdoppeln wachsen die Schrittzahlen ungefähr quadratisch mit der Länge der Eingabe, weil der Kopf für jede 1 den ganzen Weg hin und zurück läuft.

## Busy Beaver: der fleißige Biber

Tibor Radó stellte 1962 eine Frage: Eine Maschine mit n Arbeitszuständen (dazu ein Haltezustand H) und den Zeichen □ und 1 startet auf leerem Band. Sie soll **halten**. Wie viele Schritte kann sie höchstens machen, und wie viele Einsen kann sie höchstens hinterlassen?

| Arbeitszustände | meiste Schritte S | meiste Einsen Σ |
|---|---|---|
| 2 | 6 | 4 |
| 3 | 21 | 6 |
| 4 | 107 | 13 |
| 5 | 47 176 870 | 4098 |

Bei 3 Zuständen halten **zwei verschiedene** Maschinen die Rekorde. Der Wert für 5 Zustände wurde erst 2024 vollständig bewiesen. Für 6 Zustände ist er unbekannt und unvorstellbar groß.

Die Funktionen S und Σ wachsen schneller als jede berechenbare Funktion. Es gibt also **kein Programm**, das für jedes n den richtigen Wert ausrechnet.

## Halten oder nicht?

[Biber mit 4 Zuständen, Grenze 50](?mode=biber&bm=4&k=50&lim=50): Die Simulation meldet „angehalten nach 50 Schritten“. Stellt man die Grenze höher, sieht man, dass die Maschine bei 107 Schritten [von selbst hält](?mode=biber&bm=4&k=107). Eine lange Laufzeit heißt also nicht, dass eine Maschine endlos läuft.

Manchmal kann man beweisen, dass sie endlos läuft. Beim [Pendel](?mode=lauf&m=pendel&w=0010&k=8&lim=200) wiederholt sich genau dieselbe Lage (Zustand, Kopfposition, Band). Dann wiederholt sich von dort an alles. Diese Probe findet aber nicht jede Endlosschleife: Ein Kopf, der immer weiter nach rechts läuft, wiederholt seine Lage nie.

Ob es ein Verfahren gibt, das **für jede** Maschine entscheidet, ob sie hält, ist das **Halteproblem**. Turing hat bewiesen: Ein solches Verfahren gibt es nicht. Das ist Thema einer eigenen Simulation.

## Bedeutung: die Church-Turing-These

Die **Church-Turing-These** sagt: Alles, was man überhaupt mit einem Verfahren berechnen kann, kann auch eine Turingmaschine berechnen. Das ist eine These und kein beweisbarer Satz, denn „mit einem Verfahren“ ist kein genau definierter Begriff. Bisher hat sich aber jedes vorgeschlagene Rechenmodell als nicht stärker erwiesen, auch Mehrbandmaschinen, Registermaschinen und übliche Programmiersprachen.

## Typische Fehlvorstellungen

| Vorstellung | Richtig ist | Zum Nachprüfen |
|---|---|---|
| „Eine Turingmaschine ist ein echtes Gerät.“ | Sie ist ein Modell mit unbegrenztem Band. | [Band läuft weiter](?mode=lauf&m=pendel&w=0000) |
| „Mehr Zustände machen sie langsamer.“ | Die Zahl der Zustände sagt nichts über die Schritte. | [Vergleich](?mode=vergleich&pr=double&cn=8) |
| „Lange Laufzeit heißt, sie hält nie.“ | Der Biber hält erst nach 107 Schritten. | [Biber 4](?mode=biber&bm=4&k=107) |
| „An der Grenze angehalten heißt Endlosschleife.“ | Die Grenze gehört zur Simulation. | [Grenze 50](?mode=biber&bm=4&k=50&lim=50) |
| „Am Ende des Worts hört sie auf.“ | Sie hält nur, wenn keine Regel passt. | [Binär plus 1](?mode=lauf&m=inc&w=111) |

## So benutzt du die Simulation

- **Maschine laufen lassen:** Beispiel und Wort wählen, mit „Schritt“ weitergehen oder abspielen. Die nächste Regel ist in der Tabelle hervorgehoben.
- **Beispiele verstehen:** Zustand antippen und seine Aufgabe lesen. Das Band-Zeit-Bild zeigt den ganzen Lauf: eine Zeile je Schritt.
- **Eigene Maschine:** Feld der Tabelle antippen, Zeichen, Richtung und Folgezustand wählen. Alle Wörter bis Länge 6 werden geprüft. Der Link enthält deine Maschine.
- **Vergleichen:** zwei Lösungen derselben Aufgabe im gleichen Takt.
- **Busy Beaver:** Rekordmaschinen oder deine eigene auf leerem Band.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Binär plus 1 mit 111](?mode=lauf&m=inc&w=111): Wo landet der letzte Übertrag?
2. [Bits umdrehen](?mode=lauf&m=flip&w=1001): Wie viele Schritte brauchst du für n Zeichen?
3. [Unär addieren](?mode=lauf&m=add&w=111%2B11): Warum wird am Ende eine 1 gelöscht?
4. [Einsen verdoppeln](?mode=verstehen&m=double&w=111): Wozu dienen X und Y?
5. [Wort kopieren](?mode=lauf&m=copy&w=abb): Wie merkt sich die Maschine den Buchstaben?
6. [aⁿbⁿ mit aab](?mode=lauf&m=anbn&w=aab): In welchem Zustand bleibt sie stecken?
7. [Palindrom](?mode=verstehen&m=pal&w=abba): Verfolge im Band-Zeit-Bild, wie das Wort von beiden Enden kürzer wird.
8. [Pendel](?mode=lauf&m=pendel&w=0010&lim=200): Probiere auch ein Wort ohne 1.
9. [Biber mit 3 Zuständen](?mode=biber&bm=3t&_hide=1): Sage die Zahl der Schritte vorher.
10. [Eigene Maschine: eine 1 anhängen](?mode=eigen&zl=append&w=111): Zwei Regeln genügen.

## Aufgaben

Schätze immer erst, dann prüfe mit der Simulation.

**Grundniveau**

**1. Ein Schritt.** Die Maschine „Binär plus 1“ ist in q1 und liest 1. Was geschieht? [Zur Kontrolle](?mode=lauf&m=inc&w=11&k=3&_hide=1)

<details>
<summary>Lösung</summary>

Sie schreibt **0**, geht nach **links** und bleibt in **q1**. Das ist der Übertrag.

</details>

**2. Nachfahren.** Führe „Bits umdrehen“ mit 10 von Hand aus. Wie viele Schritte sind es? [Zur Kontrolle](?mode=lauf&m=flip&w=10&_hide=1)

<details>
<summary>Lösung</summary>

Schritt 1: aus 1 wird 0, nach rechts. Schritt 2: aus 0 wird 1, nach rechts. Schritt 3: □ gelesen, weiter in q1. Danach gibt es keine Regel. Es sind **3 Schritte**, auf dem Band steht **01**.

</details>

**3. Akzeptiert?** Welche Wörter akzeptiert die Maschine für aⁿbⁿ: ab, aabb, aab, abab, das leere Wort? [Zur Kontrolle](?mode=lauf&m=anbn&w=abab&_hide=1)

<details>
<summary>Lösung</summary>

**ab**, **aabb** und das **leere Wort** (n = 0) werden akzeptiert. aab und abab nicht: Die Maschine hält dort in einem Zustand, der kein Endzustand ist.

</details>

**4. Größe der Tabelle.** Eine Maschine hat 4 Zustände und arbeitet mit □, a, b und X. Wie viele Felder hat die Tabelle? [Freier Entwurf](?mode=eigen&zl=frei&_hide=1)

<details>
<summary>Lösung</summary>

4 Zeilen und 4 Spalten, also **16 Felder**. Das Leerzeichen hat eine eigene Spalte. Leere Felder bedeuten Halt.

</details>

**5. Selbst bauen.** Baue eine Maschine, die an eine Einserreihe eine 1 anhängt. [Editor](?mode=eigen&zl=append&w=111&_hide=1)

<details>
<summary>Lösung</summary>

q0 liest 1: schreibe 1, R, q0. q0 liest □: schreibe 1, N, q1. q1 ist Endzustand ohne Regeln.

</details>

**6. Selbst bauen.** Baue eine Maschine, die genau die Wörter mit gerade vielen Einsen akzeptiert. [Editor](?mode=eigen&zl=even&w=111&_hide=1)

<details>
<summary>Lösung</summary>

Zwei Zustände: q0 liest 1: 1, R, q1. q1 liest 1: 1, R, q0. Nur **q0** ist Endzustand. Bei □ gibt es keine Regel, die Maschine hält.

</details>

**Erhöhtes Niveau**

**7. Idee erklären.** Erkläre, was die Zustände der Palindrom-Maschine tun. [Zur Kontrolle](?mode=verstehen&m=pal&w=aba&_hide=1)

<details>
<summary>Lösung</summary>

q0 löscht den ersten Buchstaben und merkt ihn sich: nach q1 bei a, nach q3 bei b. q1 und q3 laufen ans rechte Ende. q2 und q4 prüfen, ob dort derselbe Buchstabe steht, und löschen ihn. q5 läuft zurück. Ist das Band leer oder bleibt nur ein Buchstabe übrig, akzeptiert q6.

</details>

**8. Schrittzahl.** Wie viele Schritte braucht „gerade Anzahl“ für n Einsen, wie viele „Bits umdrehen“ für n Zeichen? [Zur Kontrolle](?mode=lauf&m=even&w=111&_hide=1)

<details>
<summary>Lösung</summary>

„Gerade Anzahl“: **n** Schritte. „Bits umdrehen“: **n + 1** Schritte, weil am Ende noch der Schritt in q1 folgt. Beide wachsen linear.

</details>

**9. Verdoppeln.** Warum braucht das Verdoppeln für die doppelte Eingabe viel mehr als doppelt so viele Schritte? [Zur Kontrolle](?mode=vergleich&pr=double&cn=4&_hide=1)

<details>
<summary>Lösung</summary>

Für jede der n Einsen läuft der Kopf ans Ende und zurück. Der Weg ist ebenfalls etwa proportional zu n. Zusammen wächst die Schrittzahl **quadratisch**.

</details>

**10. Fehlersuche.** Diese Maschine soll Bits umdrehen, tut es aber nicht. Finde das kürzeste Gegenbeispiel und repariere sie. [Fehlerhafte Maschine](?mode=eigen&zl=flip&tm=2.01.1.-2R02R0---&w=1010&_hide=1)

<details>
<summary>Lösung</summary>

Kürzestes Gegenbeispiel ist **1**. In q0 bei gelesener 1 wird wieder 1 geschrieben. Richtig ist **0 R q0**.

</details>

**11. Entwurf.** Baue die Maschine für binär plus 1 selbst, ohne nachzusehen. [Editor](?mode=eigen&zl=inc&w=1011&_hide=1)

<details>
<summary>Lösung</summary>

Drei Zustände wie in der Tabelle oben: q0 läuft nach rechts, bei □ nach links in q1. q1 macht aus 1 eine 0 und geht weiter nach links. Bei 0 oder □ schreibt q1 eine 1 und wechselt in den Endzustand q2.

</details>

**12. Grenze deuten.** Eine Maschine wurde nach 5000 Schritten angehalten. Ein Mitschüler sagt: „Sie hat eine Endlosschleife.“ Was antwortest du? [Beispiel](?mode=biber&bm=4&k=50&lim=50&_hide=1)

<details>
<summary>Lösung</summary>

Das folgt nicht. Man weiß nur, dass sie bis dahin nicht gehalten hat. Der Biber mit 5 Zuständen hält erst nach über 47 Millionen Schritten. Für eine Aussage braucht man ein Argument über die Regeln, zum Beispiel eine sich wiederholende Lage.

</details>

## Unplugged: ohne Rechner

**Becherband.** Legt eine Reihe Papierbecher als Band, ein Zettel im Becher ist das Zeichen. Eine Person ist der Kopf, eine zweite hält die Zustandskarte, eine dritte liest die Regel aus der Tabelle vor. Führt „Binär plus 1“ aus.

**Biber-Wettbewerb.** Jede Gruppe entwirft eine Maschine mit zwei Arbeitszuständen und führt sie auf kariertem Papier aus, eine Zeile je Schritt. Wer schafft die meisten Einsen und hält trotzdem?

## Für Lehrkräfte

**Einsatz:** theoretische Informatik in der Oberstufe, nach endlichen Automaten und gegebenenfalls Kellerautomaten, als Vorbereitung auf Berechenbarkeit und Halteproblem.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Modellieren von Berechnungen mit einem formalen Modell, Analysieren vorgegebener Überführungsfunktionen, Entwerfen und Testen eigener Maschinen, Argumentieren über Grenzen.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Aufbau, ein Schritt | Binär plus 1, Aufgaben 1 und 2 |
| Verstehen | Ideen von Maschinen | Beispiele, Aufgaben 3 und 7 |
| Entwerfen | eigene Tabellen | Aufgaben 4 bis 6, 10, 11 |
| Aufwand | Schritte zählen | Vergleich, Aufgaben 8 und 9 |
| Grenzen | Busy Beaver, Halten | Aufgabe 12 |

**Zur Konvention:** Verlangt das Lehrbuch einen eigenen Halte- oder Endzustand ohne Regeln, so entspricht das den Beispielmaschinen. Die 5-Tupel- oder 7-Tupel-Schreibweise unterscheidet sich je nach Buch.

**Differenzierung:** Die Aufgaben 1 bis 6 sind Grundniveau, 7 bis 12 erhöhtes Niveau. Alle Links tragen die Einstellungen und lassen sich direkt verteilen.
