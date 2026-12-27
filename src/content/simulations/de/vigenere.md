---
description: "Vigenère-Verschlüsselung mit Schlüsselwort, Vigenère-Quadrat, Häufigkeiten im Vergleich mit Caesar, Kasiski-Test, Spaltenanalyse, Koinzidenzindex und Übungsaufgaben."
---

## Worum geht es?

Bei Caesar wird jeder Buchstabe um **dieselbe** Zahl verschoben. Deshalb lässt sich der Schlüssel durch Ausprobieren oder durch die Buchstabenhäufigkeit finden. Die Idee der **Vigenère-Verschlüsselung** ist: Verschiebe jeden Buchstaben um eine **andere** Zahl. Welche Zahl, sagt ein **Schlüsselwort**, das immer wieder über den Text gelegt wird.

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Klartext** | die lesbare Nachricht | ATTACK AT DAWN |
| **Schlüsselwort** | das geheime Wort | LEMON |
| **Geheimtext** | die verschlüsselte Nachricht | LXFOPV EF RNHR |
| **polyalphabetisch** | mehrere Geheimalphabete im Wechsel | je Schlüsselbuchstabe eines |

So legst du das Wort über den Text:

| Schlüssel | L | E | M | O | N | L | E | M | O | N | L | E |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Klartext | A | T | T | A | C | K | A | T | D | A | W | N |
| Geheimtext | L | X | F | O | P | V | E | F | R | N | H | R |

[Dieses Beispiel laden](?mode=text&kw=LEMON&t=ATTACK%20AT%20DAWN)

## Die Regeln dieser Simulation

- Buchstaben bekommen Nummern: **A = 0**, B = 1, … Z = 25.
- **Verschlüsseln:** (Nummer des Klartextbuchstabens + Nummer des Schlüsselbuchstabens) mod 26.
- **Entschlüsseln:** (Nummer des Geheimbuchstabens − Nummer des Schlüsselbuchstabens) mod 26.
- **Leerzeichen und Satzzeichen verbrauchen keinen Schlüsselbuchstaben.** Ziffern bleiben stehen.
- **Ä wird zu AE, Ö zu OE, Ü zu UE, ß zu SS.** Andere Akzente fallen weg.
- Das Schlüsselwort hat höchstens 12 Buchstaben.

„mod 26“ heißt: Es zählt nur der Rest beim Teilen durch 26.

Beispiel: E hat die Nummer 4, Z die Nummer 25. 4 + 25 = 29, 29 − 26 = 3. Das ist D.

Zurück: D (3) minus Z (25) ist −22, −22 + 26 = 4. Das ist wieder E.

## Das Vigenère-Quadrat

Das Quadrat hat 26 Zeilen. Jede Zeile ist ein Caesar-Alphabet: In Zeile A steht ABC…, in Zeile B steht BCD…, in Zeile Z steht ZAB….

- **Verschlüsseln:** Zeile = Schlüsselbuchstabe, Spalte = Klartextbuchstabe. An der Kreuzung steht der Geheimbuchstabe.
- **Entschlüsseln:** In der Schlüsselzeile den Geheimbuchstaben suchen und in der Kopfzeile darüber ablesen.

[Quadrat: Zeile Z, Spalte E](?mode=quadrat&sb=Z&bu=E) · [Rückwärts lesen](?mode=quadrat&sb=M&bu=H&di=ent)

Am Handy zeigt die Simulation nur den Ausschnitt um die Kreuzung. Mit den Pfeilen kannst du Zeile und Spalte verschieben.

## Die Scheibe nach Alberti

Leon Battista Alberti beschrieb um 1467 eine drehbare Scheibe, deren Stellung man beim Verschlüsseln ändert. Seine Scheibe hatte ein gemischtes Alphabet. Die Simulation zeigt die einfache Variante: Zu jedem Schlüsselbuchstaben dreht die Scheibe auf die passende Verschiebung.

## Geschichte

Ein Verfahren mit wiederholtem Schlüsselwort beschrieb **Giovan Battista Bellaso 1553**. Später wurde es **Blaise de Vigenère** zugeschrieben, der 1586 eine andere, stärkere Variante veröffentlichte. Lange galt es als „unentzifferbare Chiffre“. **Charles Babbage** löste schon um 1854 Vigenère-Texte, veröffentlichte seine Methode aber nicht. **Friedrich Kasiski** beschrieb 1863 in einem Buch den Test, der heute seinen Namen trägt. In den 1920er Jahren führte **William Friedman** den Koinzidenzindex ein.

## Warum hilft die Häufigkeit nicht sofort?

Im Klartext ist E am häufigsten. Bei Caesar wird E immer zu demselben Buchstaben, die Säulen wandern nur. Bei Vigenère wird E je nach Stelle zu verschiedenen Buchstaben. Die Säulen werden **flacher**.

- [Ein Buchstabe: wie Caesar](?mode=haeufig&kw=D&tx=1)
- [Drei Buchstaben: E wird dreifach](?mode=haeufig&kw=ROT&tx=1)
- [Sieben Buchstaben: fast flach](?mode=haeufig&kw=ZITRONE&tx=4)

Auch umgekehrt gilt: **Gleiche Geheimbuchstaben stehen nicht für gleiche Klartextbuchstaben.** [Markierung ansehen](?mode=text&kw=BAU&t=EINE%20KLEINE%20MAUS%20IM%20HAUS&hi=1)

## Der Kasiski-Test

**Idee:** Steht im Klartext zweimal dieselbe Folge (zum Beispiel DIE) und beginnt sie jeweils an derselben Stelle des Schlüsselworts, entsteht auch im Geheimtext dieselbe Folge. Dann ist der **Abstand** ein Vielfaches der Schlüssellänge.

1. **Suchen:** Folgen von mindestens drei Buchstaben, die mehrmals vorkommen. [Wiederholungen finden](?mode=kasiski&tx=1&ks=1)
2. **Abstände** messen, von Anfang zu Anfang, in Buchstaben. [Abstände](?mode=kasiski&tx=2&ks=2)
3. **Teiler zählen:** Welche Zahl teilt viele Abstände? [Teiler](?mode=kasiski&tx=4&ks=3)
4. **Spalten bilden:** Jeder k-te Buchstabe gehört zum selben Schlüsselbuchstaben. [Spalten](?mode=kasiski&tx=1&ks=4)
5. **Jede Spalte wie Caesar knacken.** [Schlüssel finden](?mode=kasiski&tx=3&ks=5)

**Zufall gehört dazu.** Manche Folgen wiederholen sich ohne Grund. Ihr Abstand passt dann nicht. Deshalb ist der größte gemeinsame Teiler **aller** Abstände oft 1. Die Simulation bewertet so: Für jede Länge k wird gezählt, welcher Anteil der Abstände durch k teilbar ist. Bei reinem Zufall wäre es etwa 1/k. Die Länge, die am meisten darüber liegt, gewinnt. Lange Folgen zählen stärker, weil sie seltener zufällig sind. Das ist eine Regel dieser Simulation, keine feste Vorschrift.

**Der größte Abstand ist nicht die Schlüssellänge.** Er ist meist ein großes Vielfaches.

**Wann versagt der Test?** Wenn der Text kurz ist oder der Schlüssel sehr lang. [Zu kurzer Text](?mode=kasiski&src=eigen&ot=Heute%20Abend%20um%20acht%20am%20Turm&kw=ZITRONE&ks=1)

## Vertiefung: Koinzidenzindex

Der Koinzidenzindex ist die Wahrscheinlichkeit, dass zwei zufällig gezogene Buchstaben eines Textes gleich sind:

$$I = \frac{\sum n_i (n_i - 1)}{N (N - 1)}$$

Dabei ist $n_i$ die Anzahl des $i$-ten Buchstabens und $N$ die Zahl aller Buchstaben. Normales Deutsch liegt bei etwa $0{,}076$, völlig gleich verteilte Buchstaben bei $1/26 \approx 0{,}038$. Teilst du den Geheimtext in die richtige Zahl von Spalten, ist jede Spalte ein Caesar-Text, und der Wert steigt wieder auf den Sprachwert. In Schritt 4 siehst du das als Gegenprobe.

## Schlechte Schlüssel

| Schlüssel | Wirkung |
|---|---|
| AAAA | verschiebt um 0, der Text bleibt lesbar |
| ABABAB | wirkt wie AB, nur zwei Alphabete |
| kurzes Wort | wenige Alphabete, leicht zu knacken |
| Wort, das im Text oft vorkommt | gibt Hinweise |

[AAAA ansehen](?mode=text&kw=AAAA&t=GEHEIM%20IST%20DAS%20NICHT) · [ABABAB ansehen](?mode=haeufig&kw=ABABAB&tx=3)

Ein Schlüssel, der **so lang wie der Text**, **zufällig** und **nur einmal benutzt** ist (One-Time-Pad), lässt sich nicht knacken. Er ist aber unbequem.

**Datenschutz:** Ein eigener Text steht **lesbar im geteilten Link**, auch das Schlüsselwort. Gib nichts Privates ein. Vigenère schützt heute keine echten Geheimnisse.

## So benutzt du die Simulation

- **Verschlüsseln:** Schlüsselwort und Text eingeben, mit „Nächster Buchstabe“ oder Abspielen verfolgen. „Gleiche Geheimbuchstaben markieren“ zeigt die Falle.
- **Vigenère-Quadrat:** Ein Feld antippen oder mit den Pfeilen wählen.
- **Häufigkeiten:** Buchstaben unter den Balken antippen, „Längerer Schlüssel“ ausprobieren.
- **Kasiski-Test:** die fünf Schritte durchgehen. Länge und Verschiebung kannst du selbst wählen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Lehrbuchbeispiel](?mode=text&kw=LEMON&t=ATTACK%20AT%20DAWN): Welcher Schlüsselbuchstabe gehört zum zweiten A?
2. [Zurück zum Klartext](?mode=text&kw=LEMON&t=LXFOPV%20EF%20RNHR&di=ent): Entschlüssele selbst und vergleiche.
3. [Quadrat](?mode=quadrat&sb=K&bu=S): Was steht an der Kreuzung?
4. [Häufigkeiten mit ROT](?mode=haeufig&kw=ROT&tx=1&bu=N): In wie viele Buchstaben wird N verwandelt?
5. [Falsche Länge](?mode=kasiski&tx=3&ks=4&kn=5): Woran erkennst du, dass 5 falsch ist?
6. [Eigener Text](?mode=kasiski&src=eigen&kw=GARTEN&ks=1): Schreibe mindestens 200 Buchstaben und probiere aus, ob der Test klappt.

## Aufgaben

**Grundniveau**

**1. Verschlüsseln.** Verschlüssele HUND mit dem Schlüsselwort AB. [Zur Kontrolle](?mode=text&kw=AB&t=HUND&_hide=1)

<details>
<summary>Lösung</summary>

H + A → H, U + B → V, N + A → N, D + B → E. Der Geheimtext ist **HVNE**.

</details>

**2. Entschlüsseln.** Der Geheimtext SOND wurde mit dem Schlüsselwort ROT erzeugt. [Zur Kontrolle](?mode=text&di=ent&kw=ROT&t=SOND&_hide=1)

<details>
<summary>Lösung</summary>

S − R → B, O − O → A, N − T → U, D − R → M. Der Klartext ist **BAUM**.

</details>

**3. Quadrat.** Lies den Geheimbuchstaben zu Schlüsselbuchstabe M und Klartextbuchstabe H ab. [Zur Kontrolle](?mode=quadrat&sb=M&bu=H&_hide=1)

<details>
<summary>Lösung</summary>

M ist Nr. 12, H ist Nr. 7. 12 + 7 = 19, das ist **T**.

</details>

**4. Periode.** Wie viele verschiedene Alphabete wirken beim Schlüsselwort CODECODE? [Zur Kontrolle](?mode=text&kw=CODECODE&t=HALLO&_hide=1)

<details>
<summary>Lösung</summary>

CODECODE ist CODE zweimal. Es wirken **4** Alphabete, nicht 8.

</details>

**5. Gleiche Buchstaben.** Im Text BANANE wird mit dem Schlüssel ABC verschlüsselt. Gib den Geheimtext an. Was passiert mit den zwei N? [Zur Kontrolle](?mode=text&kw=ABC&t=BANANE&hi=1&_hide=1)

<details>
<summary>Lösung</summary>

B→B, A→B, N→P, A→A, N→O, E→G: **BBPAOG**. Die beiden N werden zu P und zu O. Gleiche Klartextbuchstaben werden verschieden verschlüsselt. Und die beiden B stehen für B und A.

</details>

**Erhöhtes Niveau**

**6. Schlüssellänge.** Die Abstände der Wiederholungen sind 24, 36, 60 und 17. Welche Länge ist plausibel? [Teiler in der Simulation ansehen](?mode=kasiski&tx=3&ks=3&_hide=1)

<details>
<summary>Lösung</summary>

24, 36 und 60 haben den größten gemeinsamen Teiler **12** und auch die Teiler 2, 3, 4, 6. 17 passt zu keinem: wahrscheinlich Zufall. Länge 12 ist möglich, aber auch 6 oder 4 teilen die drei Abstände. Man prüft die Kandidaten mit den Spalten.

</details>

**7. Spalte.** Der Schlüssel hat 5 Buchstaben. In welcher Spalte liegt der 23. Buchstabe? [Spalten in der Simulation ansehen](?mode=kasiski&tx=2&ks=4&_hide=1)

<details>
<summary>Lösung</summary>

(23 − 1) mod 5 = 2. Dazu 1: **Spalte 3**.

</details>

**8. Spaltenanalyse.** In einer Spalte ist R der häufigste Buchstabe. Welcher Schlüsselbuchstabe gehört wahrscheinlich dazu? [Im Quadrat ausprobieren](?mode=quadrat&sb=A&bu=E)

<details>
<summary>Lösung</summary>

Steht R für E, ist die Verschiebung 17 − 4 = 13. Der Schlüsselbuchstabe ist **N**. Das ist eine Annahme: Bei kurzen Spalten kann sie falsch sein.

</details>

**9. Stärke.** Wie viele Schlüsselwörter mit 5 Buchstaben gibt es? [Ähnliche Aufgabe üben](?mode=ueben&qn=12&_hide=1)

<details>
<summary>Lösung</summary>

26⁵ = **11 881 376**. Trotzdem knackt der Kasiski-Test den Schlüssel, ohne alle zu probieren.

</details>

**10. Argumentieren.** Jemand sagt: „Ein Schlüsselwort mit 6 Buchstaben ist immer besser als eines mit 5.“ [Gegenbeispiel](?mode=haeufig&kw=ABABAB&tx=3&_hide=1)

<details>
<summary>Lösung</summary>

Nicht immer. ABABAB hat 6 Buchstaben, wirkt aber wie AB mit nur 2 Alphabeten. Ein Schlüssel aus 5 verschiedenen Buchstaben ist stärker. Entscheidend ist, wie viele Alphabete wirklich wirken.

</details>

## Unplugged: Vigenère mit Papier

**Material:** kariertes Papier, Stift.

1. Schreibt das Quadrat gemeinsam: jede Gruppe eine Zeile.
2. Paare wählen ein Schlüsselwort und verschlüsseln zwei Sätze.
3. Ein drittes Paar sucht Wiederholungen und misst die Abstände mit dem Lineal.
4. Vergleicht: Ab welcher Textlänge klappt es?

## Für Lehrkräfte

**Einsatz:** nach Caesar und Häufigkeitsanalyse. Der Kasiski-Test ist ein gutes Beispiel für systematisches Vorgehen: vermuten, prüfen, verwerfen.

**Verlauf:**

| Phase | Inhalt | Material |
|---|---|---|
| Einstieg | Warum ist Caesar schwach? | „Häufigkeiten“ |
| Erarbeitung 1 | Verschlüsseln mit Schlüsselwort und Quadrat | „Verschlüsseln“, „Vigenère-Quadrat“, Aufgaben 1 bis 4 |
| Erarbeitung 2 | Wiederholungen und Abstände | „Kasiski-Test“, Schritte 1 bis 3 |
| Vertiefung | Spalten und Koinzidenzindex | Schritte 4 und 5, Aufgaben 6 bis 9 |
| Sicherung | Beurteilen | Aufgabe 10, „Üben“ |

**Typische Fehlvorstellungen:**

| Fehlvorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Gleiche Geheimbuchstaben heißen gleiche Klartextbuchstaben.“ | Sie können aus verschiedenen Buchstaben entstehen. | [Markierung](?mode=text&kw=BAU&t=EINE%20KLEINE%20MAUS%20IM%20HAUS&hi=1) |
| „Vigenère ist unknackbar.“ | Kasiski und Spaltenanalyse finden den Schlüssel. | [Knacken](?mode=kasiski&tx=3&ks=5) |
| „Der größte Abstand ist die Schlüssellänge.“ | Es zählen die gemeinsamen Teiler. | [Abstände](?mode=kasiski&tx=2&ks=2) |
| „Jede Wiederholung zählt.“ | Manche sind Zufall. | [Teiler](?mode=kasiski&tx=4&ks=3) |
| „AAAA verschlüsselt auch.“ | A verschiebt um 0. | [AAAA](?mode=text&kw=AAAA&t=GEHEIM%20IST%20DAS%20NICHT) |
| „6 Buchstaben sind immer besser als 5.“ | ABABAB wirkt wie AB. | [ABABAB](?mode=haeufig&kw=ABABAB&tx=3) |

**Grenzen:** Die Spaltenanalyse setzt deutschen oder englischen Klartext voraus. Die Häufigkeitswerte sind Durchschnitte. Die Beispieltexte sind selbst geschrieben und enthalten absichtlich wiederkehrende Wörter, damit der Test klar wird. Bei beliebigen Texten kann er mehrdeutig sein.

**Differenzierung:** Aufgaben 1 bis 5 sind Grundniveau, 6 bis 10 erhöhtes Niveau. Stärkere Gruppen lassen das Schlüsselwort verlängern und beobachten, ab wann der Test versagt.
