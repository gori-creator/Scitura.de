---
description: "Wie eine Nachricht in Paketen durch das Netz reist: Zerlegen, Umwege, Routingtabellen, Austausch zwischen Routern, längstes Präfix und Aufgaben."
---

## Worum geht es?

Du schickst eine Nachricht an eine Freundin. Sie reist nicht als Ganzes. Sie wird in kleine Stücke geteilt. Diese Stücke heißen **Pakete**. [Eine Nachricht, sechs Pakete](?mode=pakete&gr=3&st=1)

Unterwegs liegen **Router**. Jeder Router bekommt ein Paket und gibt es weiter. Am Ziel setzt der Rechner die Pakete wieder zusammen.

Wie eine Webseite als Ganzes zu dir kommt, zeigt die Simulation [Wie eine Webseite zu dir kommt](../wie-eine-webseite-zu-dir-kommt/). Hier schaust du genauer in die Mitte: Wie findet ein Paket seinen Weg?

| Begriff | Bedeutung |
|---|---|
| **Paket** | ein kleines Stück einer Nachricht |
| **Kopf** | Angaben vorn am Paket: Absender, Ziel, Nummer |
| **Router** | ein Gerät, das Pakete zwischen Netzen weitergibt |
| **Switch** | ein Gerät, das Geräte **innerhalb** eines Netzes verbindet |
| **Routingtabelle** | Liste im Router: Ziel und **nächste Station** |
| **Laufzeit** | die Zeit, die ein Paket auf einer Leitung braucht |
| **IP-Adresse** | die Nummer eines Anschlusses oder Geräts im Netz |
| **Präfix** | der vordere Teil einer Adresse, der das Netz bezeichnet |

**Internet und WWW sind nicht dasselbe.** Das Internet ist das Netz aus Geräten und Leitungen. Das WWW, die Webseiten, ist nur **ein Dienst** darin. Pakete gibt es auch bei E-Mail und Videoanrufen.

**Router und Switch sind nicht dasselbe.** Ein Switch verbindet Rechner in einem Raum oder Haus. Ein Router verbindet verschiedene Netze. Im Modell hier gibt es nur Router.

## Pakete: Die Nachricht wird zerlegt

Die Beispielnachricht heißt „Treffen um 15 Uhr“. Sie hat 17 Zeichen. In jedes Paket passen hier 3 Zeichen. Also entstehen **6 Pakete**.

Jedes Paket hat einen **Kopf** von 20 Byte. Darin stehen Absender, Ziel und Nummer. In der Simulation ist 1 Zeichen 1 Byte.

| Teil | Rechnung | Byte |
|---|---|---|
| Inhalt | 17 Zeichen | 17 |
| Köpfe | 6 · 20 | 120 |
| zusammen | 17 + 120 | **137** |

**Vereinfacht:** In Wirklichkeit braucht nicht jedes Zeichen genau 1 Byte. In der üblichen Kodierung **UTF-8** braucht ein Umlaut wie „ü“ **zwei** Byte.

Kleine Pakete bedeuten viele Köpfe. Große Pakete sparen Köpfe. Dafür muss man bei einem Fehler mehr noch einmal schicken. [Größere Pakete: 9 Zeichen](?mode=pakete&gr=9&st=1)

### Ein Paket nach dem anderen

A schickt die Pakete im Abstand von 2 ms los. Der schnellste Weg von A nach B dauert 9 ms. Gehen alle diesen Weg, kommen sie in der Reihenfolge 1 bis 6 an. [Alle denselben Weg](?mode=pakete&wg=ein&st=1)

Nimmt jedes Paket einen anderen Weg, können sie sich **überholen**. Die Simulation benutzt dann drei Wege:

- Weg 1 über R2, R5 und R6: 13 ms
- Weg 2 über R2, R4, R5 und R6: 9 ms (der schnellste)
- Weg 3 über R3 und R6: 12 ms

Dann kommen die Pakete in der Reihenfolge **2, 1, 3, 5, 4, 6** an. Der Empfänger sortiert nach den Nummern. [Verschiedene Wege](?mode=pakete&wg=viele&st=1)

### Ein Paket geht verloren

Manchmal kommt ein Paket nicht an. Der Empfänger sieht an den Nummern die Lücke. Er bittet den Absender, **nur dieses Paket** noch einmal zu schicken. [Paket 3 geht verloren](?mode=pakete&ve=3&st=1)

Im Beispiel ist die Bitte nach 28 ms bei A. Das neue Paket 3 ist nach 37 ms bei B.

## Netz, Umwege und schnellste Wege

Das Netz der Simulation hat sechs Router R1 bis R6. Rechner A hängt an R1, B an R6, C an R5. An jeder Leitung steht die **Laufzeit** in ms. Der Weg mit der **kleinsten Summe** ist der beste. [Netz ansehen](?mode=leitung&zi=b)

Von A nach B führt der schnellste Weg so:

A → R1 → R2 → R4 → R5 → R6 → B

1 + 1 + 3 + 1 + 2 + 1 = **9 ms**

Über R3 sind es weniger Stationen: A → R1 → R3 → R6 → B. Aber 1 + 6 + 4 + 1 = **12 ms**. Weniger Stationen heißt also nicht schneller.

**Leitung kappen.** Tippe auf die Zahl einer Leitung, dann ist sie gekappt. Fällt R4–R5 aus, führt der Weg so: A → R1 → R2 → R4 → R6 → B. Das sind **10 ms**. [R4–R5 gekappt](?mode=leitung&zi=b&ka=6)

Nicht jeder Ausfall stört. Fällt R2–R5 aus, ändert sich keine einzige Tabelle. Diese Leitung lag auf keinem schnellsten Weg. [R2–R5 gekappt](?mode=leitung&zi=b&ka=5)

Werden zu viele Leitungen gekappt, zerfällt das Netz in zwei Teile. Dann kommt kein Paket mehr von A nach B. [Netz in zwei Hälften](?mode=leitung&zi=b&ka=3458)

## Routingtabellen: Jeder kennt nur die nächste Station

Kein Router kennt den ganzen Weg. In seiner Tabelle steht nur: Für dieses Ziel gib das Paket **dorthin** weiter.

Die Tabelle von R1:

| Ziel | nächste Station | Restzeit |
|---|---|---|
| A | A direkt | 1 ms |
| B | R2 | 8 ms |
| C | R2 | 6 ms |

Die Tabelle von R4:

| Ziel | nächste Station | Restzeit |
|---|---|---|
| A | R2 | 5 ms |
| B | R5 | 4 ms |
| C | R5 | 2 ms |

Am Ziel ist das Paket, weil viele Router nacheinander ihre Zeile lesen. [Tabellen lesen: Paket für B](?mode=tabelle&tt=lesen&zi=b) Du kannst auch mitten auf dem Weg beginnen: [Das Paket ist schon bei R4](?mode=tabelle&tt=lesen&zi=b&pf=24)

### Tabellen selbst ausfüllen

Bei „Ausfüllen“ legst du für jeden Router die nächste Station fest. Dann tippst du auf **Testen**. [Leere Tabellen](?mode=tabelle&tt=ausfuellen&zi=b)

Dabei kann eine **Schleife** entstehen. Das Paket wandert dann im Kreis. Jedes Paket hat darum einen Zähler, die **TTL** (Time to Live). Jeder Router zieht 1 ab. Steht er auf 0, wird das Paket verworfen. [Fehlerhafte Tabellen](?mode=tabelle&tt=ausfuellen&zi=b&et=241360)

## Wie entstehen die Tabellen? (Oberstufe und Leistungskurs)

Es gibt **keine Zentrale**, die die Tabellen verteilt. Die Router tauschen sich mit ihren **Nachbarn** aus. [Austausch ansehen](?mode=aufbau&bf=start&zr=r6&ro=1&st=1)

1. Am Anfang kennt jeder Router nur seine eigenen Leitungen.
2. In jeder **Runde** meldet jeder Router seinen Nachbarn, wie weit für ihn jedes Ziel ist.
3. Der Nachbar rechnet **Leitung + Meldung**. Er merkt sich den kleinsten Wert und die Station dazu.
4. Ändert sich nichts mehr, ist der Austausch fertig.

Dieses Verfahren heißt **Distance Vector Routing** (auf Deutsch Distanzvektor-Verfahren). Alle Router rechnen dabei gleichzeitig.

In der Simulation ändern sich in den Runden **16, 6 und 2** Einträge. Danach bleibt alles gleich. Beim Ziel R6 sieht R1 zuerst 10 ms, dann 8 ms, am Ende **7 ms**.

Fällt die Leitung R4–R5 aus, passen sich die Tabellen an. Dazu sind mehrere Runden nötig, in denen manche Router noch **veraltete** Angaben benutzen. [Austausch nach einem Ausfall](?mode=aufbau&bf=ausfall&ro=4&zr=r5&st=1)

### Zählen bis unendlich (Leistungskurs)

Nimm eine Kette R1 – R2 – R3 mit je 1 ms. Die Leitung R1–R2 fällt aus. R3 meldet noch: „R1 ist 2 ms entfernt.“ Dieser Weg führte aber über R2.

R2 glaubt R3 und trägt 3 ms ein. Danach trägt R3 4 ms ein, dann R2 5 ms, und so weiter. Die beiden verlassen sich aufeinander. [Zählen bis unendlich](?mode=aufbau&bf=zaehlen&ro=2&st=1)

Die Simulation legt fest: Ab **16** gilt ein Ziel als unerreichbar. Dann streichen beide das Ziel R1. Ein bekanntes Verfahren (RIP) benutzt ebenfalls 16 als Grenze, zählt aber Stationen statt Millisekunden.

Ein Gegenmittel: Ein Router meldet einem Nachbarn nicht den Weg zurück, den er selbst über ihn gelernt hat (**Split Horizon**).

## Adresse und Tabelle: das längste Präfix (Oberstufe)

Echte Tabellen nennen nicht einzelne Rechner, sondern ganze **Netze**. Eine Zeile wie `10.20.0.0/16` heißt: Die ersten 16 Bit müssen übereinstimmen. Die Zahl hinter dem Schrägstrich ist die Länge des **Präfixes**. [Mehrere Zeilen passen](?mode=praefix&ip=10.20.30.40&ze=1)

Die Tabelle der Simulation:

| Netz | nächste Station |
|---|---|
| `10.0.0.0/8` | R2 |
| `10.20.0.0/16` | R3 |
| `10.20.30.0/24` | R4 |
| `192.168.4.0/22` | R5 |
| `0.0.0.0/0` | R1 |

Passen mehrere Zeilen, gewinnt die mit dem **längsten Präfix**, also die genaueste. Die Zeile `0.0.0.0/0` passt immer. Sie ist der **Standardweg** und gilt nur, wenn sonst nichts passt.

| Zieladresse | passende Zeilen | gewinnt |
|---|---|---|
| `10.20.30.40` | /8, /16, /24, /0 | `10.20.30.0/24` → R4 |
| `10.20.7.9` | /8, /16, /0 | `10.20.0.0/16` → R3 |
| `10.99.1.1` | /8, /0 | `10.0.0.0/8` → R2 |
| `192.168.8.1` | nur /0 | `0.0.0.0/0` → R1 |

Ein Netz mit /22 reicht hier von `192.168.4.0` bis `192.168.7.255`. [`192.168.5.7` ansehen](?mode=praefix&ip=192.168.5.7&ze=4)

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „Eine Nachricht reist als Ganzes.“ | Sie wird in Pakete mit eigenem Kopf zerlegt. | [Die Pakete](?mode=pakete&gr=3&st=1) |
| „Was zuerst losgeht, kommt zuerst an.“ | Auf verschiedenen Wegen können sich Pakete überholen. | [Verschiedene Wege](?mode=pakete&wg=viele&st=1) |
| „Geht ein Paket verloren, ist alles verloren.“ | Nur das fehlende Paket wird noch einmal geschickt. | [Paket 3 verloren](?mode=pakete&ve=3&st=1) |
| „Jeder Router kennt den ganzen Weg.“ | Er kennt für jedes Ziel nur die nächste Station. | [Tabellen lesen](?mode=tabelle&tt=lesen&zi=b) |
| „Der Weg mit den wenigsten Stationen ist der schnellste.“ | Entscheidend ist die Summe der Laufzeiten: 9 ms gegen 12 ms. | [Netz](?mode=leitung&zi=b) |
| „Eine Zentrale verteilt die Tabellen.“ | Die Router fragen nur ihre Nachbarn. | [Austausch](?mode=aufbau&bf=start&zr=r6&st=1) |

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema. In den Abläufen gehst du mit „Nächster Schritt“, „Zurück“, „Anfang“ und „Ende“ weiter oder spielst sie ab.

- **Nachricht in Paketen:** Gib eine Nachricht ein. Wähle Zeichen je Paket, einen oder verschiedene Wege und ein verlorenes Paket.
- **Leitung kappen:** Tippe die Zahl auf einer Leitung an. „Alle Leitungen reparieren“ setzt zurück.
- **Routingtabellen:** Bei „Lesen“ tippst du die nächste Station an. Bei „Ausfüllen“ tippst du Router an und dann auf „Testen“.
- **Tabellen aufbauen:** Gehe Runde für Runde. Tippe einen Router an, um seine Rechnung zu sehen.
- **Adresse und Tabelle:** Gib eine eigene Adresse ein und tippe eine Zeile an.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antworte und tippe auf „Prüfen“.

## Ausprobieren

1. [Kurze Nachricht, ein Paket](?mode=pakete&te=Hallo&gr=9&st=1): Wie viele Byte werden verschickt?
2. [Zwei Leitungen aus](?mode=leitung&zi=b&ka=69): Wie groß ist der Umweg?
3. [Rechner C als Ziel](?mode=leitung&zi=c&ka=3): Welcher Weg bleibt?
4. [Eigene Adresse](?mode=praefix&ip=192.168.7.255&ze=4): Passt sie noch in das /22-Netz?
5. [Üben](?mode=ueben&qn=1): sechs Aufgabenarten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Überlege oder rechne zuerst. Öffne dann den Link, stelle den Fall aus der Aufgabe selbst ein und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Pakete zählen.** Die Nachricht „Treffen um 15 Uhr“ wird in Pakete mit je 5 Zeichen zerlegt. Wie viele Pakete entstehen? Wie viele Byte werden mit den Köpfen verschickt? Stelle danach bei „Zeichen je Paket“ den Wert 5 ein. [Zur Kontrolle](?mode=pakete&_hide=1)

<details>
<summary>Lösung</summary>

**4 Pakete:** 3 volle mit je 5 Zeichen und eines mit 2 Zeichen. Inhalt 17 Byte, Köpfe 4 · 20 = 80 Byte, zusammen **97 Byte**.
</details>

**2. Erst vermuten, dann prüfen.** Sechs Pakete gehen abwechselnd auf die drei Wege: Paket 1 und 4 auf Weg 1 (13 ms), Paket 2 und 5 auf Weg 2 (9 ms), Paket 3 und 6 auf Weg 3 (12 ms). A schickt sie im Abstand von 2 ms los, Paket 1 bei 0 ms. In welcher Reihenfolge kommen sie an? [Zur Kontrolle](?mode=pakete&wg=viele&_hide=1)

<details>
<summary>Lösung</summary>

Ankunftszeiten: Paket 1 nach 13 ms, Paket 2 nach 11 ms, Paket 3 nach 16 ms, Paket 4 nach 19 ms, Paket 5 nach 17 ms, Paket 6 nach 22 ms. Reihenfolge: **2, 1, 3, 5, 4, 6**.
</details>

**3. Lücke.** Paket 3 geht unterwegs verloren. Was schickt A noch einmal? In welcher Reihenfolge sind die Pakete am Ende bei B angekommen? [Zur Kontrolle](?mode=pakete&ve=3&_hide=1)

<details>
<summary>Lösung</summary>

A schickt **nur Paket 3** noch einmal. Ankunft: **1, 2, 4, 5, 6, 3**. Danach sortiert B nach den Nummern.
</details>

**4. Ein Paket für C führen.** Führe ein Paket von A nach C, Station für Station. Lies dazu jede Tabelle. Schreibe den Weg und die Zeit auf. [Zur Simulation](?mode=tabelle&tt=lesen&zi=c)

<details>
<summary>Lösung</summary>

A → R1 → R2 → R4 → R5 → C. Zeit: 1 + 1 + 3 + 1 + 1 = **7 ms**.
</details>

**5. Umweg.** Die Leitung R4–R5 ist gekappt. Welchen Weg nehmen die Pakete jetzt von A nach B, und wie lange dauert er? [Zur Kontrolle](?mode=leitung&zi=b&ka=6&_hide=1)

<details>
<summary>Lösung</summary>

A → R1 → R2 → R4 → R6 → B: 1 + 1 + 3 + 4 + 1 = **10 ms**. Vorher waren es 9 ms.
</details>

**6. Erst vermuten, dann prüfen.** Nun fällt nur die Leitung R2–R5 aus. Welche Router müssen ihre Tabelle ändern? [Zur Kontrolle](?mode=leitung&zi=b&ka=5&_hide=1)

<details>
<summary>Lösung</summary>

**Keiner.** Die Leitung R2–R5 lag für kein Ziel auf einem schnellsten Weg.
</details>

**7. Schleife finden.** Die Tabellen für Pakete an B sind: R1 → R2, R2 → R4, R3 → R1, R4 → R3, R5 → R6. Ein Paket startet bei R1. Was passiert? [Zur Kontrolle](?mode=tabelle&tt=ausfuellen&zi=b&et=241360&_hide=1)

<details>
<summary>Lösung</summary>

Es läuft R1 → R2 → R4 → R3 → R1 und beginnt von vorn. Das ist eine **Schleife**. Wenn die TTL abgelaufen ist, wird das Paket verworfen. Nur von R5 und R6 aus kommt ein Paket bei B an.
</details>

**Erhöhtes Niveau**

**8. Wenig Stationen oder schnell?** Vergleiche von A nach B den Weg über R3 und R6 mit dem Weg über R2, R4, R5 und R6. Welcher hat weniger Stationen, welcher ist schneller? Setze die Laufzeiten aus dem Plan ein. [Zum Netzplan](?mode=tabelle&tt=ausfuellen&zi=b&_hide=1)

<details>
<summary>Lösung</summary>

Über R3: drei Router (R1, R3, R6), 1 + 6 + 4 + 1 = **12 ms**. Über R2, R4, R5 und R6: fünf Router, 1 + 1 + 3 + 1 + 2 + 1 = **9 ms**. Der Weg mit mehr Stationen ist schneller.
</details>

**9. Mindestens kappen.** Wie viele Leitungen zwischen Routern musst du mindestens kappen, damit Rechner A niemanden mehr erreicht? Welche? [Zur Kontrolle](?mode=leitung&zi=b&_hide=1)

<details>
<summary>Lösung</summary>

**Zwei:** R1–R2 und R1–R3. R1 hat nur diese beiden Leitungen zu anderen Routern. Eine einzelne gekappte Leitung lässt immer noch einen Weg übrig.
</details>

**10. Eigene Tabellen.** Die Leitung R4–R5 ist gekappt. Fülle die Tabellen für das Ziel C so aus, dass jedes Paket auf dem schnellsten Weg ankommt. Teste danach. [Zur Simulation](?mode=tabelle&tt=ausfuellen&zi=c&ka=6&_hide=1)

<details>
<summary>Lösung</summary>

R1 → R2, R2 → R5, R3 → R6, R4 → R6, R6 → R5. R5 hängt direkt an C. Dann kommen Pakete von allen 6 Routern auf dem schnellsten Weg an.
</details>

**11. Erst vermuten, dann prüfen.** Beim Start kennt R1 das Ziel R6 nicht. Was trägt R1 nach Runde 1, Runde 2 und Runde 3 als Entfernung zu R6 ein? Rechne mit den Meldungen der Nachbarn. [Zur Kontrolle](?mode=aufbau&bf=start&zr=r6&ro=1&_hide=1)

<details>
<summary>Lösung</summary>

Runde 1: **10 ms**, über R3 (6 + 4). R2 kennt R6 noch nicht. Runde 2: **8 ms**, über R2 (1 + 7). Runde 3: **7 ms**, über R2 (1 + 6). Gute Nachrichten brauchen mehrere Runden, um sich auszubreiten.
</details>

**12. Veraltete Meldung (Leistungskurs).** Die Leitung R4–R5 fällt aus. Welche Entfernung zu R4 trägt R5 in der ersten Runde ein? Warum ist der Wert falsch? [Zur Kontrolle](?mode=aufbau&bf=ausfall&ro=5&zr=r4&_hide=1)

<details>
<summary>Lösung</summary>

**5 ms** über R6 (2 + 3). R6 meldet noch 3 ms zu R4, aber dieser Weg führte über die gekappte Leitung bei R5 selbst. Später korrigiert sich der Wert auf **6 ms** (R6 direkt zu R4: 2 + 4).
</details>

**13. Zählen bis unendlich (Leistungskurs).** In der Kette R1 – R2 – R3 fällt R1–R2 aus. Was trägt R2 in Runde 1 ein? Nach wie vielen Runden ändert sich nichts mehr? Die Grenze ist 16. [Zur Kontrolle](?mode=aufbau&bf=zaehlen&ro=2&_hide=1)

<details>
<summary>Lösung</summary>

R2 trägt **3 ms** ein (1 + 2 über R3). Die Werte steigen abwechselnd um 2. Nach **15 Runden** haben beide das Ziel R1 gestrichen.
</details>

**14. Längstes Präfix.** Zu welcher Station geht ein Paket an `192.168.5.7`? Passt auch das Netz `192.168.4.0/24`? [Zur Kontrolle](?mode=praefix&ip=192.168.5.7&_hide=1)

<details>
<summary>Lösung</summary>

Zu **R5**, denn die Zeile `192.168.4.0/22` passt. `192.168.4.0/24` würde **nicht** passen: Dort müssten die ersten 24 Bit übereinstimmen, die dritte Zahl ist aber 5 statt 4.
</details>

**15. Kleine oder große Pakete?** Eine Datei hat 3000 Byte. Jeder Kopf hat 20 Byte. Vergleiche Pakete mit 1000 Byte Inhalt und mit 100 Byte Inhalt. Wie viele Byte werden jeweils verschickt? Die Simulation zeigt nur kurze Nachrichten, rechne darum selbst.

<details>
<summary>Lösung</summary>

Mit 1000 Byte: 3 Pakete, 3000 + 3 · 20 = **3060 Byte**. Mit 100 Byte: 30 Pakete, 3000 + 30 · 20 = **3600 Byte**. Kleine Pakete brauchen mehr Köpfe. Dafür muss bei einem Verlust weniger wiederholt werden.
</details>

## Unplugged: Pakete aus Papier

Die Klasse bildet das Netz mit Schülerinnen und Schülern als Router und Rechner. Eine Nachricht wird auf nummerierte Zettel geschrieben. Jeder Router hat ein Blatt mit seiner Tabelle und gibt Zettel nur an Nachbarn weiter. Setzt sich ein Router hin, füllt die Klasse die Tabellen neu aus. Am Ziel werden die Zettel nach Nummern gelegt.

## Grenzen des Modells

- Echte Router schicken Pakete derselben Verbindung meist über denselben Weg. Überholen ist dort selten.
- Verlorene Pakete bemerkt beim Protokoll **TCP** vor allem der Absender, an fehlenden Bestätigungen und Wartezeiten. Hier fragt der Empfänger nach.
- Zwischen großen Netzen entscheiden auch Verträge und Regeln, nicht nur die Laufzeit.
- Manche Verfahren geben jedem Router die ganze Netzkarte. Weitergereicht wird das Paket auch dann nur an die nächste Station.
- Ein IPv4-Kopf hat mindestens 20 Byte. Echte Pakete sind meist bis zu etwa 1500 Byte groß.
- 1 Zeichen ist hier 1 Byte. Umlaute brauchen in UTF-8 zwei Byte.
- Das Netz ist klein und erfunden. Alle Adressen sind Beispiele aus privaten Bereichen.

## Für Lehrkräfte

**Einsatz:** „Nachricht in Paketen“, „Leitung kappen“ und „Routingtabellen“ eignen sich ab Klasse 7. „Tabellen aufbauen“ und „Adresse und Tabelle“ passen in die Oberstufe, das Zählen bis unendlich in den Leistungskurs.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Beschreiben und Modellieren von Abläufen in Netzen, das Arbeiten mit Graphen und Tabellen, das Argumentieren über Ausfälle und das Beurteilen von Modellen.

**Verlauf:** Einstieg mit der Frage „Reist eine Nachricht am Stück?“ (Aufgaben 1 bis 3). Danach Tabellen und Umwege (4 bis 7, 8 bis 10). Zum Schluss Austausch, Präfix und Irrtümer (11 bis 15) und „Üben“.

**Fehlvorstellungen:** Die Tabelle „Häufige Irrtümer“ nennt die sechs wichtigsten mit einem Link zur Widerlegung. Lassen Sie jede Aussage vor dem Klick bewerten.

**Differenzierung:** Die Aufgaben 1 bis 7 sind Grundniveau, 8 bis 15 erhöhtes Niveau. Zur Unterstützung dient die Laufzeit-Rechnung Schritt für Schritt. Stärkere Gruppen planen ein Netz, das jeden einzelnen Leitungsausfall übersteht. Die Links tragen die Einstellungen und lassen sich direkt verteilen.
