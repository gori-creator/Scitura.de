---
description: "Speichern mit Flipflops: RS-Flipflop aus NOR- oder NAND-Gattern, verbotener Zustand, D-Latch und flankengesteuertes D-Flipflop, Register, Schieberegister, Zähler und Übungsaufgaben."
---

## Worum geht es?

Ein Schaltnetz aus Logikgattern vergisst sofort: Ändern sich die Eingänge, ändert sich der Ausgang. Ein Rechner muss sich aber Werte **merken**. Der Trick ist eine **Rückkopplung**: Der Ausgang eines Gatters führt zurück an den Eingang eines anderen. So entsteht eine **Kippschaltung** mit zwei stabilen Zuständen, ein **Flipflop**. Es speichert genau **1 Bit**.

Schaltungen ohne Gedächtnis heißen **Schaltnetze**, Schaltungen mit Gedächtnis **Schaltwerke**.

Die Simulation hat sechs Ansichten:

- **RS-Flipflop:** zwei NOR- oder NAND-Gatter, Eingänge antippen, Gatter für Gatter zuschauen.
- **Verboten:** beide Eingänge gleichzeitig aktiv und dann loslassen.
- **Takt:** D-Latch, D-Flipflop und getaktetes RS-Flipflop im Zeitdiagramm.
- **Register:** 4 oder 8 D-Flipflops, parallel laden oder schieben.
- **Zähler:** Frequenzteiler und Binärzähler.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Das RS-Flipflop aus zwei NOR-Gattern

Ein **NOR**-Gatter liefert nur dann 1, wenn beide Eingänge 0 sind. Zwei NOR-Gatter werden **über Kreuz** verbunden:

- Das obere bekommt **R** und den Ausgang des unteren; sein Ausgang heißt **Q**.
- Das untere bekommt **S** und Q; sein Ausgang heißt **Q̄** (sprich „Q quer“).

| S | R | Q | Q̄ | Wirkung |
|---|---|---|---|---|
| 0 | 0 | alt | alt | **speichern** |
| 1 | 0 | 1 | 0 | **setzen** (set) |
| 0 | 1 | 0 | 1 | **zurücksetzen** (reset) |
| 1 | 1 | 0 | 0 | **verboten** |

Wichtig: Zum Speichern muss **kein** Eingang dauerhaft 1 sein. Ein kurzer Impuls an S setzt das Flipflop, danach bleibt Q = 1, auch wenn S längst wieder 0 ist.

Bei S = 0 und R = 0 kann Q sowohl 0 als auch 1 sein. **Gleiche Eingänge** ergeben also **nicht** immer gleiche Ausgänge. Der Ausgang hängt von der Vorgeschichte ab.

## Gatter für Gatter

Kein Gatter schaltet sofort. **Annahme der Simulation:** Jedes Gatter braucht **1 Zeiteinheit (ZE)**, Leitungen brauchen keine.

Setzt man bei Q = 0 den Eingang S auf 1, passiert Folgendes:

| t | Q | Q̄ | Was geschieht? |
|---|---|---|---|
| 0 | 0 | 1 | S wird 1. |
| 1 | 0 | 0 | Das untere Gatter schaltet Q̄ auf 0. |
| 2 | 1 | 0 | Das obere Gatter sieht zwei Nullen und schaltet Q auf 1. |

Erst danach ist der neue Zustand stabil. Kurz sind beide Ausgänge gleich.

## Die NAND-Fassung

Mit zwei **NAND**-Gattern geht es genauso, aber die Eingänge wirken bei **0** (man sagt „aktiv bei 0“, kurz **low-aktiv**). Deshalb heißen sie **S̄** und **R̄**.

| S̄ | R̄ | Wirkung |
|---|---|---|
| 1 | 1 | speichern |
| 0 | 1 | setzen |
| 1 | 0 | zurücksetzen |
| 0 | 0 | verboten (Q = Q̄ = 1) |

Beide Fassungen leisten dasselbe, nur mit vertauschter Logik.

## Der verbotene Zustand

Bei S = R = 1 (NOR) sind beide Ausgänge 0. Q̄ ist dann nicht mehr das Gegenteil von Q. Schlimmer ist, was danach kommt:

- **Nacheinander loslassen:** Der Eingang, der länger aktiv bleibt, gewinnt.
- **Gleichzeitig loslassen:** Beide Gatter wollen auf 1 schalten. Das **schnellere** gewinnt. Im Modell mit zwei genau gleich schnellen Gattern wechseln Q und Q̄ ständig gemeinsam.
- **In Wirklichkeit** sind zwei Bauteile nie genau gleich. Welches schneller ist, weiß man aber nicht. Die Schaltung kann kurz unentschieden bleiben (**metastabil**) und kippt dann nach 0 oder 1.

Man kann also **nicht vorhersagen**, was gespeichert wird. Deshalb gilt die Kombination als verboten.

## Mit Takt: D-Latch und D-Flipflop

In einem Rechner sollen viele Speicher **gleichzeitig** neue Werte übernehmen. Dafür gibt es ein gemeinsames **Taktsignal** C (clock). Der Dateneingang heißt **D**. Aus D wird S = D ∧ C und R = ¬D ∧ C gebildet. So kann der verbotene Zustand nicht entstehen.

- Das **D-Latch** ist **taktzustandsgesteuert**: Solange C = 1 ist, folgt Q dem Eingang D („offen“). Bei C = 0 hält es den letzten Wert.
- Das **D-Flipflop** ist **taktflankengesteuert**: Es übernimmt D nur in dem Augenblick, in dem C von 0 auf 1 springt (**steigende Flanke**). Sonst ändert sich Q nicht.

Im Schaltzeichen erkennt man die Flankensteuerung an dem kleinen **Dreieck** am Takteingang. Ein Flipflop kann man aus zwei Latches bauen: Das erste ist offen, solange C = 0 ist, das zweite, solange C = 1 ist.

**D wird also nicht jederzeit übernommen.** Im Zeitdiagramm sieht man, wann sich Latch und Flipflop unterscheiden.

Daneben gibt es das **getaktete RS-Flipflop**: S und R wirken nur, solange C = 1 ist. Hier kann der verbotene Zustand weiterhin auftreten.

## Register und Schieberegister

Mehrere D-Flipflops mit gemeinsamem Takt bilden ein **Register**.

- **Paralleles Laden:** Bei der Taktflanke übernehmen alle gleichzeitig ihr eigenes D.
- **Schieberegister:** Jedes Flipflop bekommt den Ausgang seines Nachbarn. Je Takt wandern alle Bits eine Stelle weiter. So wird aus Bits, die nacheinander über eine Leitung kommen, eine Zahl, und umgekehrt.

Beispiel (Start 0000, seriell 1, 0, 1, 1, Schieben nach links): 0001, 0010, 0101, 1011.

**n Flipflops speichern n Bit**, also **2ⁿ** verschiedene Werte: 4 Flipflops 16 Werte (0 bis 15), 8 Flipflops 256 Werte (0 bis 255). Acht Bit sind ein **Byte**.

Register und Zähler in Prozessoren und der schnelle Zwischenspeicher bestehen aus solchen Schaltungen. Der Arbeitsspeicher eines Rechners ist meist anders gebaut (ein Kondensator je Bit). Beide verlieren **ohne Strom** ihren Inhalt: Man nennt sie **flüchtig**. USB-Sticks benutzen eine andere Technik, die ohne Strom hält.

## Zähler und Frequenzteiler

Führt man beim D-Flipflop den Ausgang Q̄ auf D zurück, **kippt** Q bei jeder steigenden Flanke. Q wechselt also halb so oft wie der Takt: Die Schaltung **halbiert die Frequenz**.

Hängt man mehrere Stufen hintereinander (jede wird vom Q̄ der vorigen getaktet), zeigen Q₀, Q₁, Q₂ und Q₃ zusammen die Zahl der Takte im Binärsystem. Nach 16 Takten beginnt der Zähler wieder bei 0.

| Takte | 0 | 1 | 2 | 3 | 4 | 13 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|
| Q₃Q₂Q₁Q₀ | 0000 | 0001 | 0010 | 0011 | 0100 | 1101 | 1111 | 0000 |

Eine Quarzuhr enthält einen Schwingquarz mit **32 768 Hz** = 2¹⁵ Hz. Nach 15 Teilerstufen bleibt genau **1 Hz**: ein Impuls je Sekunde.

## Ausprobieren

1. [Speichert 1](?mode=rs&s=0&r=0&a=1) und [speichert 0](?mode=rs&s=0&r=0&a=0): Vergleiche Eingänge und Ausgänge.
2. [Setzen](?mode=rs&s=1&r=0&a=0&_hide=1): Sage vorher, welches Gatter zuerst schaltet.
3. [NAND-Fassung](?mode=rs&g=nand&s=1&r=1&a=1&_hide=1): Welchen Eingang muss man auf 0 setzen, um zurückzusetzen?
4. [Verboten, gleichzeitig loslassen](?mode=verb&rel=beide&w=gleich&_hide=1): Was erwartest du?
5. [Oberes Gatter schneller](?mode=verb&rel=beide&w=oben&_hide=1): Welcher Wert bleibt?
6. [S zuerst loslassen](?mode=verb&rel=s&_hide=1): Gesetzt oder zurückgesetzt?
7. [Latch gegen Flipflop](?mode=takt&ff=d&d=0110101101001100&_hide=1): Zeichne beide Verläufe auf Papier.
8. [Getaktetes RS](?mode=takt&ff=rs&d=0110000000110000&rp=0000011000110000): Wann wirkt S nicht?
9. [Schieberegister](?mode=reg&rm=schieben&st=5&si=1&_hide=1): Was steht nach einem Takt darin?
10. [Zähler](?mode=zahl&k=4&p=13&_hide=1): Lies den Stand ab.
11. [Uhrenquarz](?mode=zahl&k=4&fq=32768&p=8): Welche Frequenz hat Q₃?
12. [Üben](?mode=ueben&qn=1): 12 Aufgabenarten.

## Aufgaben

**Aufgabe 1.** An einem NOR-Flipflop ist Q = 0 gespeichert. Nacheinander liegen an (S|R): (1|0), (0|0), (0|1), (0|0), (1|0). Welchen Wert hat Q am Ende?

<details><summary>Lösung anzeigen</summary>

(1|0) setzt, (0|0) speichert, (0|1) setzt zurück, (0|0) speichert, (1|0) setzt. Also Q = 1. Es zählt nur die letzte Änderung.

</details>

**Aufgabe 2.** Ein NAND-Flipflop bekommt S̄ = 1 und R̄ = 0. Was zeigt Q? [Laden](?mode=rs&g=nand&s=1&r=0&a=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die 0 an R̄ ist aktiv: zurücksetzen. Q = 0 und Q̄ = 1.

</details>

**Aufgabe 3.** Wie viele Flipflops braucht ein Register für die Zahlen 0 bis 59?

<details><summary>Lösung anzeigen</summary>

5 Flipflops reichen nur bis 31, 6 bis 63. Man braucht 6.

</details>

**Aufgabe 4.** Ein 4-Bit-Schieberegister enthält 0101 und schiebt nach links. Nacheinander kommen 1 und 1 herein. Was steht darin? [Laden](?mode=reg&rm=schieben&st=5&si=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Nach dem ersten Takt 1011, nach dem zweiten 0111. Die jeweils linke Stelle fällt heraus.

</details>

**Aufgabe 5 (erhöhtes Niveau).** Ein Takt mit 1000 Hz läuft durch drei Teilerstufen. Welche Frequenz hat der letzte Ausgang?

<details><summary>Lösung anzeigen</summary>

Jede Stufe halbiert: 500 Hz, 250 Hz, 125 Hz.

</details>

**Aufgabe 6 (erhöhtes Niveau).** Warum nimmt man in Registern lieber flankengesteuerte Flipflops als Latches, besonders beim Schieben?

<details><summary>Lösung anzeigen</summary>

Ein Latch ist offen, solange C = 1 ist. In einer Kette könnte ein Bit dann in einem einzigen Takt durch mehrere Stufen rutschen. Beim Flipflop übernimmt jede Stufe nur den Wert, der unmittelbar vor der Flanke anliegt: genau eine Stelle je Takt.

</details>

**Aufgabe 7 (erhöhtes Niveau).** Ein 4-Bit-Zähler steht auf 0. Welchen Wert zeigt er nach 40 Takten?

<details><summary>Lösung anzeigen</summary>

40 = 2 · 16 + 8. Er zeigt 8 = 1000₂.

</details>

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „Gleiche Eingänge ergeben immer gleiche Ausgänge.“ | S = R = 0 mit Q = 1 und mit Q = 0. |
| „Zum Speichern muss S ständig 1 sein.“ | S wieder auf 0: Q bleibt 1. |
| „D wird jederzeit übernommen.“ | Das Flipflop ändert Q nur an steigenden Flanken. |
| „Ohne Strom bleibt der Wert.“ | „Strom: aus“, danach ist der Inhalt zufällig. |
| „Nach S = R = 1 steht wieder ein bestimmter Wert da.“ | Reihenfolge und Gattertempo entscheiden. |

## Modellgrenzen

Echte Gatter sind verschieden schnell und brauchen Nanosekunden oder weniger. Damit ein Flipflop sicher übernimmt, muss D kurz vor und nach der Flanke ruhig bleiben (**Setup- und Haltezeit**); das stellt die Simulation nicht dar. Ändert sich D genau an der Flanke, ist in Wirklichkeit nicht sicher, welcher Wert gilt. Der gezeigte Zähler ist **asynchron**; in Prozessoren werden meist alle Stufen vom selben Takt geschaltet.

## Ideen für den Unterricht

- **Rollenspiel:** Zwei Personen sind die beiden NOR-Gatter. Jede hebt die Hand nur, wenn weder ihr Eingang noch die andere Person „1“ zeigt. Eine dritte Person gibt S und R vor.
- **Verboten erleben:** Beide Rollen gleichzeitig loslassen. Wer reagiert schneller?
- **Takt klatschen:** Bei jedem Klatschen übernimmt jede Person in einer Reihe die Karte ihrer Nachbarin: ein Schieberegister.
- **Unplugged:** Mit den Fingern binär zählen und beobachten, wie oft jeder Finger wechselt.
- **Bauen:** Das RS-Flipflop in der Simulation zu Logikgattern mit dem eigenen Aufbau vergleichen und erklären, warum dort Rückkopplungen fehlen.
