---
description: "Lebensspiel, eigene Muster, Regeln 0 bis 255 und ein Staumodell. Mit Aufgaben auf zwei Niveaus."
---

## Stau ohne Baustelle: Wie geht das?

Auf der Autobahn stehen plötzlich alle. Später geht es weiter, ohne Baustelle und ohne Unfall. Wo kam der Stau her? Eine mögliche Antwort liefert ein sehr einfaches Modell. Jedes Auto schaut nur auf das Feld vor sich. Ist es frei, rückt es vor. Mehr Regeln gibt es nicht. Trotzdem entsteht bei dichtem Verkehr ein Stau. Solche Modelle heißen **zelluläre Automaten**. Viele Zellen stehen nebeneinander, jede folgt derselben kleinen Regel. Aus dieser Regel können erstaunliche Muster entstehen. Manche erinnern an die Zeichnungen auf Schneckenhäusern.

[Lebensspiel](?mode=leben&mu=gleiter&ra=ring&n=0) · [Regel](?mode=regel&nb=010110010&gb=3&gs=23&rn=0) · [Muster zeichnen](?mode=zeichnen&mz=00000818080000&zn=0) · [Eine Reihe](?mode=reihe&rr=90&ls=eine&ln=31) · [Stau](?mode=stau&sd=70&st=0) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Lebensspiel:** acht Startmuster auf einem Gitter. Eine Kurve zählt die lebenden Zellen.
- **Regel:** Zelle und acht Nachbarn antippen. Einstellen, wann eine Zelle geboren wird oder überlebt.
- **Muster zeichnen:** eigenes Startmuster auf 7 × 7 Feldern. Die Simulation ordnet ein, was daraus wird.
- **Eine Reihe:** die Regeln 0 bis 255. Jede neue Reihe steht unter der alten.
- **Stau:** Autos auf einer Ringstraße. Du stellst die Dichte ein.
- **Üben:** zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

In den ersten fünf Ansichten gehst du mit „Nächster Schritt“ oder „5 Schritte“ weiter oder spielst den Ablauf ab.

## Was ist ein zellulärer Automat?

Ein zellulärer Automat hat fünf Teile:

| Teil | Bedeutung | im Lebensspiel |
|---|---|---|
| Gitter | viele gleiche Zellen | ein Raster aus Quadraten |
| Zustände | was eine Zelle sein kann | lebendig oder tot |
| Nachbarschaft | welche Zellen eine Zelle sieht | die acht Felder ringsum |
| Regel | welcher Zustand als nächster kommt | hängt von den lebenden Nachbarn ab |
| Takt | wann gewechselt wird | alle Zellen gleichzeitig |

Ein Takt heißt auch **Generation**. **Gleichzeitig** ist wichtig: Jede Zelle liest den alten Zustand ihrer Nachbarn. Erst danach wechseln alle auf einmal. Nacheinander geändert käme ein anderes Muster heraus. Der Zufall spielt nicht mit. Aus demselben Start entsteht immer derselbe Verlauf. Wie das mit festen Regeln und Zuständen geht, siehst du auch bei den [endlichen Automaten](../endliche-automaten/) und bei der [Turingmaschine](../turingmaschine/). Dort gibt es aber nur einen Kopf oder einen Zustand. Hier rechnen viele Zellen zugleich.

## Das Lebensspiel

Das Lebensspiel (englisch: Game of Life) hat John Conway 1970 vorgestellt. Ein „Spiel“ mit Mitspielern ist es nicht: Du wählst nur den Anfang. Danach läuft alles von selbst.

| Die Zelle ist | lebende Nachbarn | in der nächsten Generation |
|---|---|---|
| tot | genau 3 | wird geboren |
| tot | alle anderen Zahlen | bleibt tot |
| lebendig | 2 oder 3 | überlebt |
| lebendig | 0 oder 1 | stirbt (zu wenige) |
| lebendig | 4 bis 8 | stirbt (zu viele) |

Die Zelle selbst zählt nicht als Nachbar. Schräge Felder zählen mit.

**Der Blinker von Hand.** Drei lebende Zellen (■) liegen in einer Reihe. Die Zahlen sagen, wie viele lebende Nachbarn jedes Feld hat.

| Generation 0 | | | | Nachbarn | | | | Generation 1 | | |
|---|---|---|---|---|---|---|---|---|---|---|
| □ | □ | □ | | 2 | 3 | 2 | | □ | ■ | □ |
| ■ | ■ | ■ | | 1 | 2 | 1 | | □ | ■ | □ |
| □ | □ | □ | | 2 | 3 | 2 | | □ | ■ | □ |

Die Mitte hat 2 Nachbarn und überlebt. Die Enden haben nur 1 und sterben. Die Felder darüber und darunter haben 3: Dort werden Zellen geboren. Aus der waagerechten Reihe wird eine senkrechte, eine Generation später wieder die waagerechte. [Blinker ansehen](?mode=leben&mu=blinker&ra=ring&n=0)

**Vier Sorten von Mustern:**

| Sorte | Verhalten | Beispiele |
|---|---|---|
| Stillleben | ändert sich nie | Block (4 Zellen), Bienenkorb (6 Zellen) |
| Oszillator | kehrt nach einigen Generationen wieder | Blinker (Periode 2), Pulsar (Periode 3, 48 Zellen am Start) |
| wandernd | dieselbe Form, an anderer Stelle | Gleiter (5 Zellen), Segler (9 Zellen) |
| Kanone | schickt immer neue Muster los | Gleiterkanone (36 Zellen) |

Der **Gleiter** sieht nach 4 Generationen wieder gleich aus, nur eine Zelle weiter nach rechts und eine nach unten. Keine Zelle bewegt sich dabei. Die Zellen gehen nur an und aus, wie bei einer Laufschrift. Der **Segler** wandert in 4 Generationen 2 Zellen waagerecht.

Die **Gleiterkanone** schießt alle 30 Generationen einen neuen Gleiter ab. Ein Gleiter hat 5 Zellen. Darum leben in Generation 0 genau 36, in Generation 30 genau 41 und in Generation 60 genau 46 Zellen. [Block](?mode=leben&mu=block&ra=ring&n=1) · [Pulsar](?mode=leben&mu=pulsar&ra=tot&n=3) · [Gleiter](?mode=leben&mu=gleiter&ra=ring&n=4) · [Segler](?mode=leben&mu=segler&ra=ring&n=4) · [Kanone](?mode=leben&mu=kanone&ra=tot&n=60)

**Der Rand.** Ein Gitter am Bildschirm ist endlich. Du kannst wählen: **außen ist alles tot** (ein Gleiter, der dort ankommt, geht kaputt) oder **Ring** (rechts geht es links weiter, unten oben). Mit totem Rand bleibt vom Gleiter am Ende nur ein Block. Auch der „Fünfer“ (fünf Zellen) hängt vom Rand ab: Nach 100 Generationen leben mit Ring 105 Zellen, mit totem Rand 19. [Gleiter mit Ring](?mode=leben&mu=gleiter&ra=ring&n=90) · [Fünfer mit Ring](?mode=leben&mu=fuenfer&ra=ring&n=100) · [Fünfer mit totem Rand](?mode=leben&mu=fuenfer&ra=tot&n=100)

## Die Regel ändern

Man schreibt Regeln kurz mit **B** (Geburt, englisch birth) und **S** (Überleben, englisch survival). Das Lebensspiel heißt so **B3/S23**: Geburt bei 3 Nachbarn, Überleben bei 2 oder 3. In der Ansicht „Regel“ tippst du die Zahlen an. Neben oder unter der Regel läuft ein Startmuster aus 8 Zellen im Ring.

| Name in der Simulation | Kurzform | lebende Zellen nach 30 Generationen |
|---|---|---|
| Lebensspiel | B3/S23 | 43 |
| HighLife | B36/S23 | 4 |
| Leben ohne Tod | B3/S012345678 | 265 |
| Saat | B2/S | 131 |

Bei **Leben ohne Tod** stirbt nie eine Zelle, die Zahl wird also nie kleiner. Bei **Saat** überlebt keine Zelle: Jede lebende Zelle ist in der nächsten Generation tot, dafür werden neue geboren. Schon eine kleine Änderung der Regel verändert den Verlauf stark. [Lebensspiel](?mode=regel&gb=3&gs=23&rn=30) · [HighLife](?mode=regel&gb=36&gs=23&rn=30) · [Leben ohne Tod](?mode=regel&gb=3&gs=012345678&rn=30) · [Saat](?mode=regel&gb=2&gs=&rn=30)

## Eigene Muster zeichnen

In der Ansicht „Muster zeichnen“ tippst du Zellen in einem Feld von 7 × 7 an. Gerechnet wird ohne Rand. Daneben oder darunter siehst du einen Ausschnitt von 29 × 25 Zellen. Die Simulation vergleicht die Form mit allen früheren Generationen, höchstens 100 weit. Daraus folgt die Einordnung: Stillleben, blinkt, wandert, ausgestorben oder offen. Nimm eine gerade Reihe und mache sie länger:

| Zellen in der Reihe | Was passiert? |
|---|---|
| 1 oder 2 | stirbt sofort aus |
| 3 | blinkt mit Periode 2 (der Blinker) |
| 4 | ab Generation 2 ein Stillleben mit 6 Zellen |
| 5 | blinkt ab Generation 6, Periode 2 |
| 6 | stirbt in Generation 12 aus |
| 7 | ab Generation 14 ein Stillleben mit 24 Zellen |

Ein Feld mehr, und alles ist anders. Es gibt keine einfache Formel, die das Ende aus dem Anfang abliest. Meist muss man wirklich rechnen. Wenn auch nach 100 Generationen keine Form wiederkehrt, meldet die Simulation das ehrlich. Wie es danach weitergeht, bleibt offen. [Vier in einer Reihe](?mode=zeichnen&mz=0000003c000000&zn=2) · [Sechs in einer Reihe](?mode=zeichnen&mz=0000007e000000&zn=12) · [Sieben in einer Reihe](?mode=zeichnen&mz=0000007f000000&zn=14) · [Fünf Zellen, lange Unruhe](?mode=zeichnen&mz=00000c18080000&zn=100)

## Eine Reihe: die Regeln 0 bis 255

Jetzt liegen die Zellen nur in einer Reihe. Jede Zelle sieht drei Felder: links, sich selbst und rechts. Die neue Reihe wird darunter gezeichnet. So wird aus der Zeit ein Bild.

Drei Felder mit je zwei Zuständen ergeben 2³ = 8 Nachbarschaften. Für jede legst du fest, ob die Zelle danach lebt (1) oder tot ist (0). Man schreibt die Nachbarschaften immer in derselben Reihenfolge: 111, 110, …, 000. Die acht Ergebnisse hintereinander sind eine **Dualzahl**. Ihr Wert ist die **Regelnummer**. So hat Stephen Wolfram die Regeln nummeriert. Es gibt 2⁸ = 256 Stück. Als Beispiel Regel 90:

| Nachbarschaft | 111 | 110 | 101 | 100 | 011 | 010 | 001 | 000 |
|---|---|---|---|---|---|---|---|---|
| Ergebnis | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| Stellenwert | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

01011010₂ = 64 + 16 + 8 + 2 = **90**. Dualzahlen übst du bei den [Binärzahlen](../../daten-und-codierung/binaerzahlen/). Die Simulation rechnet mit 63 Zellen im Ring und 31 Reihen. Start ist eine einzelne Zelle in der Mitte oder eine zufällige Reihe.

**Regel 90** (01011010, Dreiecke in Dreiecken) ist leicht zu merken: Die neue Zelle lebt, wenn genau einer der beiden Nachbarn (links oder rechts) lebt. In Reihe 8 leben nur 2 Zellen, in Reihe 31 sind es 32. **Regel 30** (00011110) beginnt mit 1, 3, 3, 6 und 4 lebenden Zellen. Das wirkt gewürfelt, ist es aber nicht: Derselbe Start ergibt dasselbe Bild (**Pseudozufall**). **Regel 110** (01101110) mischt ruhige und wilde Stellen. Man hat bewiesen, dass sich mit ihr und auch mit dem Lebensspiel alles berechnen lässt, was ein Computer berechnen kann. Praktisch wäre es sehr langsam. Bei **Regel 184** (10111000) wandert eine einzelne Zelle nach rechts. [Regel 30](?mode=reihe&rr=30&ls=eine&ln=31) · [Regel 90](?mode=reihe&rr=90&ls=eine&ln=31) · [Regel 110, zufälliger Start](?mode=reihe&rr=110&ls=zufall&ln=31) · [Regel 184](?mode=reihe&rr=184&ls=eine&ln=31)

## Stau: Regel 184

Die Ringstraße hat 30 Felder. Jedes ist leer (0) oder hat ein Auto (1). Ein Auto rückt in einem Takt ein Feld nach rechts, wenn das Feld davor frei ist. Schreibt man das als Tabelle, kommt genau die Regel 184 heraus. Die **Dichte** ist der Anteil der belegten Felder. Am Start sind die Autos zufällig verteilt. So sieht es nach 30 Takten aus:

| Dichte | 10 % | 20 % | 30 % | 40 % | 50 % | 60 % | 70 % | 80 % | 90 % |
|---|---|---|---|---|---|---|---|---|---|
| Autos | 3 | 6 | 9 | 12 | 15 | 18 | 21 | 24 | 27 |
| fahrende Autos am Ende | 3 | 6 | 9 | 12 | 15 | 12 | 9 | 6 | 3 |

Bis zur halben Dichte fahren am Ende alle. Darüber fehlen freie Felder. Jedes fahrende Auto braucht eins vor sich, also können höchstens so viele fahren, wie Felder frei sind. Bei 70 % sind nur 30 − 21 = 9 Felder frei.

**Warum wandert der Stau rückwärts?** Eine kleine Ringstraße mit 8 Feldern und 6 Autos:

| Takt | Straße |
|---|---|
| 0 | 1 1 1 0 1 1 1 0 |
| 1 | 1 1 0 1 1 1 0 1 |
| 2 | 1 0 1 1 1 0 1 1 |
| 3 | 0 1 1 1 0 1 1 1 |

Jede Lücke rückt in jedem Takt ein Feld nach **links**, obwohl alle Autos nach rechts fahren. Vorn fährt ein Auto aus dem Stau heraus, hinten kommt ein neues an. Die Autos wechseln, der Stau bleibt und wandert gegen die Fahrtrichtung. In der Ansicht siehst du das als schräge Streifen. [Wenig Verkehr](?mode=stau&sd=40&st=30) · [Dichter Verkehr](?mode=stau&sd=70&st=30) · [Halbe Dichte](?mode=stau&sd=50&st=30)

## Grenzen des Modells

**Zellen sind grob.** Jede Zelle kennt nur wenige Zustände, und alles läuft im Gleichtakt. **Die Nachbarschaft ist fest:** Niemand sieht weiter. **Beim Stau** fährt jedes Auto ein Feld oder keins. Echte Autos beschleunigen, bremsen verschieden stark, halten unterschiedlich Abstand und überholen. Das Modell zeigt, dass schon eine einfache Regel zu Stau führen kann. Es sagt keinen echten Stau voraus. **Das Gitter ist endlich:** Der Rand verändert das Ergebnis. **Das Lebensspiel** hat trotz seines Namens wenig mit echten Lebewesen zu tun.

## Für Ältere: In Python nachbauen

Eine Reihe ist eine Liste aus Nullen und Einsen. Die drei Zellen ergeben eine Zahl `k` von 0 bis 7. Das Ergebnis ist die Ziffer der Regelnummer an der Stelle `k`. `reihe[i - 1]` greift für `i = 0` auf das letzte Feld zu, `% n` macht aus dem Ende den Anfang: So entsteht der Ring. Ändere später die 90 in 30 oder 110 und vergleiche mit der Simulation.

```python
def schritt(reihe, regel):
    n = len(reihe)
    neu = []
    for i in range(n):
        k = 4 * reihe[i - 1] + 2 * reihe[i] + reihe[(i + 1) % n]
        neu.append((regel // 2**k) % 2)
    return neu

reihe = [0] * 15
reihe[7] = 1
for t in range(4):
    print("".join("#" if z == 1 else "." for z in reihe))
    reihe = schritt(reihe, 90)
```

Ausgabe:

```text
.......#.......
......#.#......
.....#...#.....
....#.#.#.#....
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Die Zellen werden nacheinander berechnet.“ | Alle lesen den alten Zustand und wechseln gleichzeitig. |
| „Beim Lebensspiel muss man mitspielen, oder es gibt Zufall.“ | Du wählst nur den Start. Derselbe Start ergibt immer dasselbe. |
| „Der Gleiter ist ein Ding, das sich bewegt.“ | Keine Zelle bewegt sich. Nur das Muster wandert. |
| „Einfache Regeln ergeben einfache Muster.“ | Regel 30 sieht zufällig aus, Regel 110 mischt Ordnung und Unruhe. |
| „Für einen Stau braucht es eine Baustelle oder einen Unfall.“ | Schon dichter Verkehr reicht, hier über der halben Dichte. |

## Aufgaben

Vermute zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vermuten, dann aufdecken.** Eine tote Zelle hat 3 lebende Nachbarn. Eine lebende Zelle hat 4. Was passiert mit ihnen? [Tote Zelle](?mode=regel&nb=111000000&gb=3&gs=23&rn=0&_hide=1) · [Lebende Zelle](?mode=regel&nb=111110000&gb=3&gs=23&rn=0&_hide=1)

<details><summary>Lösung</summary>

Die tote Zelle wird **geboren** (genau 3). Die lebende Zelle **stirbt** (zu viele Nachbarn).

</details>

**2. Erst vermuten, dann aufdecken.** Drei Zellen liegen in einer L-Form: zwei nebeneinander, darunter eine links. Was ist daraus nach einer Generation geworden? [Zur Aufgabe](?mode=zeichnen&mz=00001810000000&zn=1&_hide=1)

<details><summary>Lösung</summary>

Ein **Block** aus 4 Zellen. Die vierte Ecke hat genau 3 Nachbarn und wird geboren, die anderen drei haben 2 und überleben. Ab dann ändert sich nichts mehr.

</details>

**3. Erst vermuten, dann aufdecken.** Wie sieht der Blinker nach einer Generation aus? Wie viele Zellen leben? [Zur Aufgabe](?mode=leben&mu=blinker&ra=ring&n=1&_hide=1)

<details><summary>Lösung</summary>

Er steht **senkrecht**. Es leben weiter **3** Zellen: eine alte in der Mitte und zwei neue.

</details>

**4. Regelnummer.** Eine Regel hat diese Ergebnisse für 111 bis 000: 1, 0, 0, 1, 0, 1, 1, 0. Welche Nummer hat sie?

<details><summary>Lösung</summary>

10010110₂ = 128 + 16 + 4 + 2 = **150**. [Regel 150 ansehen](?mode=reihe&rr=150&ls=eine&ln=15)

</details>

**5. Erst vermuten, dann aufdecken.** 12 Autos auf 30 Feldern. Wie viele fahren nach 30 Takten? [Zur Aufgabe](?mode=stau&sd=40&st=30&_hide=1)

<details><summary>Lösung</summary>

Alle **12**. Es gibt genug freie Felder, der Verkehr hat sich geordnet.

</details>

**Erhöhtes Niveau**

**6. Erst vermuten, dann aufdecken.** 21 Autos auf 30 Feldern. Wie viele fahren nach 30 Takten? Begründe. [Zur Aufgabe](?mode=stau&sd=70&st=30&_hide=1)

<details><summary>Lösung</summary>

Nur **9**. Frei sind 30 − 21 = 9 Felder, und jedes fahrende Auto braucht eines vor sich.

</details>

**7. Reihe von Hand.** Die Reihe 0 0 1 0 0 1 0 0 ist zum Ring geschlossen. Wie sieht die nächste Reihe nach Regel 90 aus?

<details><summary>Lösung</summary>

Jede Zelle lebt, wenn genau einer der Nachbarn links oder rechts lebt. Ergebnis: **0 1 0 1 1 0 1 0**.

</details>

**8. Pulsar mit Rest.** Der Pulsar hat die Periode 3. Wie viele Zellen leben in Generation 100? Die Zahlen für Generation 0, 1 und 2 sind 48, 56 und 72. [Zur Aufgabe](?mode=leben&mu=pulsar&ra=tot&n=100&_hide=1)

<details><summary>Lösung</summary>

100 : 3 = 33 Rest 1. Generation 100 sieht aus wie Generation 1: **56** Zellen.

</details>

**9. Erst vermuten, dann aufdecken.** Der Rand ist tot. Was bleibt nach 90 Generationen vom Gleiter übrig? [Zur Aufgabe](?mode=leben&mu=gleiter&ra=tot&n=90&_hide=1)

<details><summary>Lösung</summary>

Ein **Block** mit 4 Zellen am unteren Rand, wo der Gleiter angestoßen ist. Er ist kein Gleiter mehr.

</details>

**10. Saat.** Regel B2/S: Die mittlere Zelle ist tot und hat genau 2 lebende Nachbarn. Lebt sie danach? Und was passiert mit den beiden Nachbarn? [Zur Aufgabe](?mode=regel&nb=010000010&gb=2&gs=&rn=0&_hide=1)

<details><summary>Lösung</summary>

Die mittlere Zelle wird **geboren**. Die beiden Nachbarn **sterben**, denn bei Saat überlebt keine Zelle.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Zelluläre Automaten dienen als **Modelle**, wenn viele gleiche Teile nur auf ihre Nachbarn reagieren. Beim **Verkehr** ist Regel 184 ein sehr einfaches Beispiel. Beim **Waldbrand** sind Zellen Baum, Feuer oder Asche: Ein Baum fängt Feuer, wenn ein Nachbar brennt. So lässt sich durchspielen, wie eine Lücke den Brand aufhalten kann. Ähnlich kann man die **Ausbreitung** von Gerüchten oder ansteckenden Krankheiten durchdenken. Solche Modelle helfen beim Nachdenken. Für echte Vorhersagen braucht es genauere Modelle und echte Daten. Mengen über die Zeit betrachtet die [Systemdynamik](../../algorithmen-programmierung/systemdynamik-bestaende-fluesse-rueckkopplung/).

## Unplugged

**Lebensspiel auf Karopapier:** Zählt für jedes Feld die Nachbarn und zeichnet die nächste Generation auf ein **neues** Blatt. So rechnet niemand mit schon geänderten Zellen. **Menschen als Zellen:** Stehen heißt lebendig, sitzen heißt tot. Jede Person zählt still ihre stehenden Nachbarn, auf ein Klatschen wechseln alle gleichzeitig. **Stau mit Stühlen:** Stühle im Kreis, einige frei. Wer einen freien Platz vor sich hat, rückt auf ein Klatschen weiter. Wohin wandert die Lücke?

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 9 bis 13. Vorwissen: Dualzahlen bis 255. **Lernziele:** die Teile eines zellulären Automaten nennen. Die Regel des Lebensspiels anwenden. Stillleben, Oszillatoren und wandernde Muster unterscheiden. Eine Regelnummer berechnen. Am Staumodell zeigen, wie aus einfachen Regeln ein Stau entsteht, und Grenzen des Modells nennen.

**Stundenverlauf (Entwurf, 45 Minuten):** (1) Einstieg (5 min): Stau ohne Ursache, Vermutungen. (2) Regel und Blinker (10 min): Blinker auf Karopapier, dann Aufgaben 1 bis 3. (3) Muster (10 min): Reihen mit 3 bis 7 Zellen zeichnen und vermuten. (4) Stau (15 min): Aufgaben 5 und 6, Gespräch über Grenzen. (5) Sicherung (5 min): die fünf Teile eines Automaten. Die Regeln 0 bis 255 passen in eine zweite Stunde.

**Differenzierung:** Mit wenig Vorwissen reichen Lebensspiel und Stau. Schnelle Gruppen bearbeiten die Aufgaben 7 bis 10 oder das Python-Programm. **Typische Fehlvorstellungen:** Die Zellen wechselten nacheinander. Es gebe Zufall. Der Gleiter sei ein bewegtes Objekt. Einfache Regeln ergäben einfache Muster. Ein Stau brauche eine äußere Ursache. Zum gleichzeitigen Wechsel hilft das Zeichnen auf ein neues Blatt.
