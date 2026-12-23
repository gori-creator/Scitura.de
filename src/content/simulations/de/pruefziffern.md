---
description: "Prüfziffern von EAN, ISBN-13 und ISBN-10 berechnen, Tippfehler erkennen, Strichcode und QR-Code verstehen: Welche Fehler werden bemerkt und welche behoben?"
---

## Eine Ziffer, die auf die anderen aufpasst

Unter jedem Strichcode steht eine lange Nummer. Die letzte Ziffer ist besonders. Sie wird aus den anderen Ziffern berechnet und heißt **Prüfziffer**. Tippt jemand die Nummer falsch ab, passt sie oft nicht mehr. Dann merkt die Kasse, dass etwas nicht stimmt.

Die Prüfziffer kann einen Fehler nur **erkennen**. Ein **QR-Code** kann mehr: Er kann manche Fehler auch **beheben**. Du brauchst hier Malnehmen, Plusrechnen und das Teilen mit Rest. Mehr zu Zeichen und Bytes findest du bei [Zeichencodierung](../zeichencodierung/) und [Datenmengen](../datenmengen/).

[Prüfziffer](?mode=ziffer&nr=401234567890) · [Tippfehler](?mode=fehler&nr=401234567890) · [Strichcode](?mode=strich&nr=401234567890&si=3) · [QR-Code](?mode=qr&qt=Schule&ql=M) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Prüfziffer:** Wähle die „Art der Nummer“ und trage die Ziffern ohne Prüfziffer ein. Du kannst auch Ziffern antippen, dann ändern sie sich. Unter „Welche Prüfziffer fehlt?“ tippst du deine Antwort an. „Andere Nummer“ gibt dir ein neues Beispiel.
- **Tippfehler:** Wähle bei „Fehler“ entweder „Ziffer ändern“ oder „Nachbarn tauschen“. Tippe dann Ziffern an. Die Balken zeigen, wie viele Fehler bei dieser Nummer bemerkt werden. „Fehler, den niemand bemerkt“ baut ein Gegenbeispiel. „Zurücksetzen“ stellt die richtige Nummer wieder her.
- **Strichcode:** Tippe eine Ziffer an. Du siehst ihre sieben Streifen groß. Du kannst einzelne Streifen umschalten. Darunter steht die Tabelle aller Muster.
- **QR-Code:** Gib bei „Text“ höchstens 7 Zeichen ein und wähle die „Fehlerkorrektur“. Tippe auf den Code, um Flecken zu setzen. „Fleck dazu“ setzt einen, „Flecken weg“ entfernt alle. „Daten und Korrektur färben“ zeigt, wo was steht.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Die Prüfziffer im Strichcode (EAN-13)

**EAN-13** ist eine Nummer mit 13 Ziffern auf vielen Waren. So rechnest du die letzte Ziffer aus:

1. Nimm die ersten 12 Ziffern.
2. Multipliziere sie von links abwechselnd mit 1, 3, 1, 3 und so weiter. Diese Zahlen heißen **Gewichte**.
3. Zähle alle Produkte zusammen.
4. Die Prüfziffer ergänzt die Summe zum nächsten **Vielfachen von 10**.

Beispiel: 401234567890

| Ziffer | 4 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Gewicht | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 |
| Produkt | 4 | 0 | 1 | 6 | 3 | 12 | 5 | 18 | 7 | 24 | 9 | 0 |

Die Summe ist 89. Bis 90 fehlt **1**. Die ganze Nummer heißt 4012345678901. [Dieses Beispiel ansehen](?mode=ziffer&nr=401234567890)

Auch neue Bücher haben so eine Nummer. Die **ISBN-13** ist eine EAN-13, die mit 978 oder 979 beginnt. Bei 978316148410 ist die Summe 100. Sie ist schon ein Vielfaches von 10, also ist die Prüfziffer 0. [Buchnummer ansehen](?mode=ziffer&nr=978316148410)

Ist genau eine Ziffer verwischt, kannst du sie zurückrechnen. Die Summe mit Prüfziffer muss ja ein Vielfaches von 10 sein. Dafür musst du aber wissen, welche Stelle fehlt. Sehr kleine Packungen tragen oft nur 8 Ziffern. Dann beginnen die Gewichte mit 3.

## Die alte Buchnummer (ISBN-10)

Ältere Bücher haben eine **ISBN-10** mit 10 Ziffern. Die Gewichte sind 10, 9, 8 und so weiter bis 2. Die Prüfziffer bekommt das Gewicht 1. Die ganze Summe muss ein **Vielfaches von 11** sein. Fehlen dafür 10, schreibt man ein **X**, denn die Stelle hat nur Platz für ein Zeichen.

316148410: 3 · 10 + 1 · 9 + 6 · 8 + 1 · 7 + 4 · 6 + 8 · 5 + 4 · 4 + 1 · 3 + 0 · 2 = 177. Bis 187 = 17 · 11 fehlen 10. Die Nummer heißt 316148410X. [Buch mit X ansehen](?mode=ziffer&nk=isbn&ni=316148410)

Auch die **IBAN** auf Konten hat Prüfziffern. Dort rechnet man mit dem Rest beim Teilen durch 97.

## Welche Fehler werden bemerkt?

**Eine Ziffer falsch.** Ändert sich eine Ziffer um d (1 bis 9), ändert sich die Summe um d oder um 3 · d. Beides ist nie ein Vielfaches von 10. Denn 3 · d ist 3, 6, 9, 12, 15, 18, 21, 24 oder 27. Darum wird **jede** einzelne falsche Ziffer bemerkt. [Eine Ziffer falsch getippt](?mode=fehler&nr=401234567890&fd=4012845678901)

**Zwei Nachbarn vertauscht.** Aus a · 1 + b · 3 wird b · 1 + a · 3. Die Summe ändert sich um das Doppelte des Unterschieds von a und b. Das ist nur dann ein Vielfaches von 10, wenn der Unterschied **5** ist. Dann bleibt der Dreher unbemerkt, zum Beispiel bei 1 und 6. [Vertauscht und nicht bemerkt](?mode=fehler&nr=400161234567&fa=tauschen&fd=4006112345677)

**Alte Buchnummer.** Mit 11 statt 10 fällt jeder Tausch von Nachbarn auf. Die Gewichte sind 1 auseinander, also ändert sich die Summe um den Unterschied selbst. Der ist höchstens 10 und nie 11. [ISBN-10 tauschen](?mode=fehler&nk=isbn&ni=316148410&fa=tauschen)

**Zwei Fehler** können sich gegenseitig ausgleichen. Dann passt die Prüfziffer wieder, obwohl die Nummer falsch ist. [Zwei Fehler gleichen sich aus](?mode=fehler&nr=401234567890&fd=5015345678901)

Drei Dinge leistet die Prüfziffer **nicht**:

- Sie sagt nicht, **welche** Stelle falsch ist.
- Sie nennt nicht die richtige Ziffer.
- Sie schützt nicht vor Fälschung. Jeder kann sie selbst ausrechnen.

## Der Strichcode

Ein EAN-13-Strichcode besteht aus **95 gleich breiten Streifen**. Jeder ist hell oder dunkel. Breite Striche sind mehrere dunkle Streifen nebeneinander.

| Teil | Randzeichen | 6 Ziffern links | Mitte | 6 Ziffern rechts | Randzeichen |
|---|---|---|---|---|---|
| Streifen | 3 | 6 · 7 = 42 | 5 | 6 · 7 = 42 | 3 |

3 + 42 + 5 + 42 + 3 = 95. Jede Ziffer hat **7 Streifen**. Es gibt drei Muster-Sätze: **A** und **B** links, **C** rechts. Satz C ist Satz A mit vertauschtem Hell und Dunkel. Satz B ist Satz C rückwärts gelesen. Die 0 heißt in A 0001101, in B 0100111 und in C 1110010 (1 = dunkel).

13 Ziffern, aber nur 12 Muster: Die **erste Ziffer** hat keine eigenen Striche. Sie steckt darin, in welcher **Reihenfolge** die linken Ziffern die Sätze A und B benutzen. Bei der 4 ist die Reihenfolge ABAABB. [Die versteckte erste Ziffer](?mode=strich&nr=401234567890&si=0) · [Eine Ziffer in Strichen](?mode=strich&nr=401234567890&si=3)

Im Strichcode steht **kein Preis**, sondern eine Nummer. Die Kasse sucht zu dieser Nummer den Preis in ihrer Liste.

## Der QR-Code

Der QR-Code in dieser Ansicht ist der kleinste: **Version 1** mit 21 × 21 Feldern. Die drei großen Quadrate in den Ecken sind die **Suchmuster**. An ihnen findet das Handy den Code und erkennt, wie er gedreht ist.

Die Daten stehen in **26 Codewörtern** zu je 8 Feldern. Ein Teil trägt den Text. Der Rest ist Zusatz zum Korrigieren. Wie viel, legt die **Stufe** fest:

| Stufe | Codewörter für Daten | Codewörter zur Korrektur | höchstens korrigierbar |
|---|---|---|---|
| L | 19 | 7 | 2 |
| M | 16 | 10 | 4 |
| Q | 13 | 13 | 6 |
| H | 9 | 17 | 8 |

Ist nur ein Feld eines Codeworts falsch, gilt das ganze Codewort als falsch. Ein Fleck kann also mehrere Codewörter treffen. [Zwei Flecken](?mode=qr&qt=Schule&ql=M&qp=Zb) · [Zu viele Flecken](?mode=qr&qt=Schule&ql=L&qp=Zbu) · [Mehr Korrektur](?mode=qr&qt=Schule&ql=H&qp=Zbu) · [Wo steckt der Text?](?mode=qr&qt=Schule&ql=H&qc=1)

Hier gibt es einen **Zielkonflikt**. Stufe H hält mehr aus, lässt aber nur wenig Platz für Text. Stufe L hat viel Platz, verträgt aber wenig.

**Erkennen oder korrigieren?** Die Prüfziffer meldet nur, dass etwas nicht stimmt. Du musst dann neu scannen. Der QR-Code hat so viel Zusatz, dass er die richtigen Daten selbst wiederherstellt.

## Grenzen und Vertiefung

Echte Lesegeräte messen Helligkeiten und raten manchmal. Hier ist jedes Feld eindeutig hell oder dunkel. Flecken auf den Taktlinien und der Formatangabe zählen nicht. Die Formatangabe steht in echten Codes doppelt und ist eigens geschützt. Sind die Suchmuster verdeckt, finden viele Apps den Code gar nicht. Der QR-Code hier ist eine kleine Version mit kurzem Text. Bei abgewogener Ware baut ein Geschäft manchmal Preis oder Gewicht in seine eigene Nummer ein.

### In der mod-Schreibweise

**a mod m** ist der Rest beim Teilen von a durch m. So ist 89 mod 10 = 9. Für die Summe S der ersten zwölf Produkte gilt bei EAN-13:

p = (10 − (S mod 10)) mod 10

Die äußere Rechnung mit mod 10 sorgt dafür, dass bei Rest 0 auch die Prüfziffer 0 herauskommt. Eine Nummer z₁ bis z₁₃ ist gültig, wenn (z₁ + 3z₂ + z₃ + 3z₄ + … + z₁₃) mod 10 = 0 ist. Bei der ISBN-10 gilt (10z₁ + 9z₂ + … + 2z₉ + z₁₀) mod 11 = 0, mit z₁₀ = 10 für X.

Warum nimmt man 3 und nicht 2? Mit Gewicht 2 ergäben 0 und 5 dieselbe Endziffer, denn 2 · 5 = 10. Die 3 und die 10 haben außer 1 keinen gemeinsamen Teiler. Und 11 ist eine Primzahl. Deshalb erkennt die ISBN-10 jede einzelne falsche Ziffer und jeden Tausch zweier Stellen.

### In Python nachprüfen

`i % 2` ist 1 an jeder zweiten Stelle. Dort gilt das Gewicht 3. Die letzte Schleife sucht Nachbarn, deren Tausch unbemerkt bleibt.

```python
def summe(ziffern):
    return sum(int(z) * (3 if i % 2 else 1) for i, z in enumerate(ziffern))

def pruefziffer(nummer):               # 12 Ziffern ohne Prüfziffer
    return (10 - summe(nummer) % 10) % 10

def isbn10(nummer):                    # 9 Ziffern ohne Prüfziffer
    s = sum(int(z) * (10 - i) for i, z in enumerate(nummer))
    p = (11 - s % 11) % 11
    return "X" if p == 10 else str(p)

print(pruefziffer("401234567890"))
print(pruefziffer("978316148410"))
print(isbn10("316148410"))

richtig = "4006382751949"
for i in range(12):
    a, b = richtig[i], richtig[i + 1]
    falsch = richtig[:i] + b + a + richtig[i + 2:]
    if a != b and summe(falsch) % 10 == 0:
        print("nicht bemerkt:", a, b)
```

```text
1
0
X
nicht bemerkt: 3 8
nicht bemerkt: 2 7
nicht bemerkt: 9 4
nicht bemerkt: 4 9
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Die Prüfziffer findet jeden Fehler.“ | Manche Dreher und zwei Fehler zusammen bleiben unbemerkt. |
| „Die Prüfziffer zeigt, welche Ziffer falsch ist.“ | Sie meldet nur, dass etwas nicht stimmt. |
| Gewichte von rechts statt von links zählen | Bei EAN-13 beginnt links das Gewicht 1. |
| Die Prüfziffer in die Summe der 12 Ziffern mitrechnen | Erst die 12 Produkte, dann ergänzen. |
| „Im Strichcode steht der Preis.“ | Er enthält eine Nummer. |
| „Die erste Ziffer hat eigene Striche.“ | Sie steckt in der Reihenfolge der Sätze. |
| „Ein Fleck macht den QR-Code unlesbar.“ | Bis zur Grenze der Stufe bleibt er lesbar. |
| „Fehler erkennen heißt Fehler beheben.“ | Zum Beheben braucht man mehr Zusatzdaten. |

## Aufgaben

Überlege oder rechne zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Prüfziffer berechnen.** Welche Prüfziffer gehört zu 400512873621? Tippe deine Ziffer an und decke dann auf. [Zur Aufgabe](?mode=ziffer&nr=400512873621&_hide=1)

<details><summary>Lösung</summary>

Gewichte 1 und 3: 4 + 0 + 0 + 15 + 1 + 6 + 8 + 21 + 3 + 18 + 2 + 3 = 81. Bis 90 fehlen **9**.

</details>

**2. Erst vorhersagen.** Die Buchnummer 978347291065 bekommt eine Prüfziffer. Ist sie eher klein (0 bis 4) oder groß (5 bis 9)? Rechne dann. [Zur Aufgabe](?mode=ziffer&nr=978347291065&_hide=1)

<details><summary>Lösung</summary>

Die Summe ist 9 + 21 + 8 + 9 + 4 + 21 + 2 + 27 + 1 + 0 + 6 + 15 = 123. Bis 130 fehlen **7**, also groß.

</details>

**3. Erst vorhersagen.** In einer Nummer ist eine Ziffer falsch getippt. Die falsche Stelle ist markiert. Wird die Kasse das bemerken? Berechne die Änderung der Summe. [Zur Aufgabe](?mode=fehler&nr=428193650247&fd=4281931502479&_hide=1)

<details><summary>Lösung</summary>

**Ja.** An der Stelle mit Gewicht 1 steht 1 statt 6. Die Summe ändert sich um −5: aus 100 wird 95. Das ist kein Vielfaches von 10.

</details>

**4. Striche lesen.** Welche Ziffer steht an der letzten Stelle? Vergleiche die sieben Streifen mit Satz C in der Tabelle. [Zur Aufgabe](?mode=strich&nr=403927461852&si=12&_hide=1)

<details><summary>Lösung</summary>

Das Muster 1001110 ist in Satz C die **5**. Du kannst auch nachrechnen: Die Summe der ersten zwölf Produkte ist 115.

</details>

**5. Erst vorhersagen.** Auf einem QR-Code der Stufe M liegen zwei Flecken. Bleibt er lesbar? Schätze, wie viele Codewörter falsch sind. [Zur Aufgabe](?mode=qr&qt=Hallo&ql=M&qp=Yb&_hide=1)

<details><summary>Lösung</summary>

**Ja.** 4 Codewörter sind falsch. Stufe M korrigiert höchstens 4. Ein weiterer Fehler wäre zu viel.

</details>

**6. Erst vorhersagen.** Zwei Nachbarn wurden vertauscht. Bemerkt die Prüfziffer das? [Zur Aufgabe](?mode=fehler&nr=400638275194&fa=tauschen&fd=4006328751949&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Vertauscht sind 8 und 2 mit Unterschied 6. Die Summe ändert sich um 12, von 110 auf 98.

</details>

**Erhöhtes Niveau**

**7. Alte Buchnummer.** Welche Prüfziffer fehlt bei 412703856 (ISBN-10)? [Zur Aufgabe](?mode=ziffer&nk=isbn&ni=412703856&_hide=1)

<details><summary>Lösung</summary>

40 + 9 + 16 + 49 + 0 + 15 + 32 + 15 + 12 = 188. Bis 198 = 18 · 11 fehlen 10, also **X**.

</details>

**8. Erst vorhersagen.** Wieder wurden zwei Nachbarn vertauscht. Wird es diesmal bemerkt? [Zur Aufgabe](?mode=fehler&nr=400638275194&fa=tauschen&fd=4006832751949&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Vertauscht sind 3 und 8 mit Unterschied 5. Die Summe ändert sich um 10, von 110 auf 100. Das ist wieder ein Vielfaches von 10.

</details>

**9. Zwei Fehler.** In dieser Nummer sind zwei Ziffern falsch. Berechne die Änderung der Summe. Wird der Fehler bemerkt? [Zur Aufgabe](?mode=fehler&nr=426017350842&fd=4460573508420&_hide=1)

<details><summary>Lösung</summary>

(4 − 2) · 3 = 6 und (5 − 1) · 1 = 4, zusammen 10. Aus 90 wird 100. **Nicht bemerkt**, die beiden Fehler gleichen sich in der Prüfung aus.

</details>

**10. Erst vorhersagen.** Ein QR-Code der Stufe L und einer der Stufe H tragen dieselben Flecken. Welcher bleibt lesbar? [Stufe L](?mode=qr&qt=Schule&ql=L&qp=Zbu&_hide=1) · [Stufe H](?mode=qr&qt=Schule&ql=H&qp=Zbu&_hide=1)

<details><summary>Lösung</summary>

Bei L sind 6 Codewörter falsch, erlaubt sind 2: **nicht lesbar**. Bei H sind auch 6 falsch, erlaubt sind 8: **lesbar**. H hat aber nur 9 Codewörter für Daten, L hat 19.

</details>

**11. Tausch bei der ISBN-10.** 316148410X wird zu 361148410X. Zeige mit mod 11, dass der Fehler auffällt. [Zur Aufgabe](?mode=fehler&nk=isbn&ni=316148410&fa=tauschen&fd=361148410X&_hide=1)

<details><summary>Lösung</summary>

Die Summe war 187 = 17 · 11. Aus 1 · 9 + 6 · 8 = 57 wird 6 · 9 + 1 · 8 = 62, also 5 mehr. 192 mod 11 = 5, nicht 0.

</details>

**12. Erst vorhersagen.** Bei 4719382605173 gibt es 12 Möglichkeiten, Nachbarn zu vertauschen. Wie viele davon bemerkt die Prüfziffer? [Zur Aufgabe](?mode=fehler&nr=471938260517&fa=tauschen&_hide=1)

<details><summary>Lösung</summary>

**10 von 12.** Unbemerkt bleiben die Paare mit Unterschied 5: 3 und 8, dann 0 und 5.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

An der Kasse tippt man eine Nummer manchmal von Hand ein. Bibliotheken erfassen Buchnummern. Beim Überweisen schützt die Prüfziffer der IBAN vor Tippfehlern. QR-Codes auf Plakaten werden zerkratzt oder nass und sollen trotzdem lesbar bleiben. Die Idee, mit Zusatzdaten Fehler zu erkennen oder zu beheben, steckt in vielen Geräten.

## Unplugged

**Zahlendreher-Spiel:** Eine Person schreibt eine EAN mit richtiger Prüfziffer auf. Die andere vertauscht oder ändert heimlich etwas. Die erste prüft mit der Rechenregel. Wer findet einen Fehler, den die Rechnung nicht bemerkt? Mit Karopapier könnt ihr auch ein 5 × 5-Bild mit einer Zusatzzeile bauen: Jede Spalte bekommt ein Feld, das die Zahl der dunklen Felder gerade macht. Dreht eine Person ein Feld um, findet man die Spalte.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 11. Prüfziffer, Tippfehler und der erste Blick auf den Strichcode passen ab Klasse 5. Die mod-Schreibweise, die Begründungen und der QR-Code eignen sich eher für ältere Gruppen.

**Lernziele:**

1. Prüfziffern von EAN-13 (auch ISBN-13) und ISBN-10 berechnen und prüfen.
2. Begründen, welche Fehler erkannt werden und welche nicht.
3. Den Aufbau eines EAN-Strichcodes erklären.
4. Fehler erkennen und Fehler korrigieren unterscheiden und den QR-Code als Beispiel erklären.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): Nummern von mitgebrachten Packungen vergleichen.
2. Prüfziffer (20 min): Ansicht „Prüfziffer“, dann Aufgaben 1 und 2.
3. Tippfehler (25 min): erst vermuten, dann mit „Fehler, den niemand bemerkt“ prüfen.
4. Strichcode (15 min): 95 Streifen nachrechnen, Aufgabe 4.
5. QR-Code und Abschluss (20 min): Aufgabe 10, dann der Vergleich von Erkennen und Korrigieren.

**Differenzierung:** Wer wenig Vorwissen hat, arbeitet mit den Aufgaben 1 bis 6. Schnelle Gruppen begründen den Unterschied 5 und 3 statt 2 und rechnen in mod-Schreibweise.

**Typische Schwierigkeiten:** Gewichte werden vertauscht oder von rechts gezählt. Die Ergänzung zum Vielfachen wird mit dem Rest verwechselt. Viele erwarten, dass die Prüfziffer die falsche Stelle nennt.
