---
description: "Paritätsbit, Kreuzparität und Hamming-Code ausprobieren: Bits kippen, Fehler erkennen, Fehler reparieren und Verfahren auf einer gestörten Leitung vergleichen."
---

## Wenn unterwegs ein Bit kippt

Computer speichern alles als **Bits**. Ein Bit ist eine 0 oder eine 1. Schickt ein Gerät Bits über ein Kabel oder per Funk, kann eine Störung sie verändern. Dann liest der Empfänger eine 1 statt einer 0. Man sagt: Das Bit ist **gekippt**.

Der Empfänger kennt die richtige Nachricht nicht. Wie merkt er trotzdem, dass etwas nicht stimmt? Der Sender schickt **Prüfbits** mit. Sie werden aus den Daten berechnet. Manche Verfahren **erkennen** Fehler nur. Andere **reparieren** sie auch.

Du brauchst hier nur Zählen und die Wörter **gerade** und **ungerade**. Gerade sind 0, 2, 4, 6 und so weiter. Ungerade sind 1, 3, 5, 7 und so weiter. Mehr über Bits und Zeichen findest du bei [Zeichencodierung](../zeichencodierung/). Eine verwandte Idee steckt in [Prüfziffern](../pruefziffern/).

[Paritätsbit](?mode=bit&pd=1000111) · [Kreuzparität](?mode=feld&fn=5) · [Hamming-Code](?mode=hamming&hd=1011) · [Kanal vergleichen](?mode=kanal&km=ohne&kp=5&ks=1) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Paritätsbit:** Trage bei „Daten (7 Bits)“ ein Wort ein. Wähle bei „Zahl der Einsen soll sein“ **gerade** oder **ungerade**. Oben steht, was gesendet wird. Unten steht, was ankommt. Tippe dort Bits an, um sie zu kippen. „Zufälliges Bit kippen“ stört ein Bit, „Störung entfernen“ macht alles wieder richtig.
- **Kreuzparität:** Mit „Zeilen und Spalten mit Daten“ stellst du die Größe ein. Bei „Antippen“ wählst du „kippt ein Bit unterwegs“ oder „ändert das gesendete Bild“. „Reparieren“ kippt das Bit zurück, das der Empfänger für falsch hält.
- **Hamming-Code:** Trage bei „Daten (4 Bits)“ vier Bits ein. Kippe Bits im Wort oder in den drei Kreisen. Mit „Achtes Bit: Parität über alle“ kommt ein weiteres Prüfbit dazu.
- **Kanal vergleichen:** Wähle ein „Verfahren“ und die Stärke der „Störung: So viele Bits kippen“. Du siehst 100 Blöcke. „Noch einmal senden“ startet einen neuen Durchgang.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Das Paritätsbit

Der Sender nimmt 7 Datenbits und hängt rechts ein **Paritätsbit** an. Bei **gerader Parität** ist die Zahl der Einsen danach gerade.

Beispiel: Der Buchstabe G ist als Zahl 71 gespeichert, in Bits **1000111**. Darin stehen 4 Einsen. Die Zahl ist schon gerade, also ist das Prüfbit **0**. Gesendet wird 10001110. [Den Buchstaben G senden](?mode=bit&pd=1000111&pk=gerade)

Der Empfänger zählt die Einsen nach.

- **Ein Bit gekippt:** Die Zahl der Einsen wird ungerade. Der Fehler wird bemerkt. [Ein Bit gekippt](?mode=bit&pd=1000111&pk=gerade&pe=c)
- **Zwei Bits gekippt:** Die Zahl ist wieder gerade. Der Fehler bleibt unbemerkt. [Zwei Bits gekippt](?mode=bit&pd=1000111&pk=gerade&pe=cf)

Jedes gekippte Bit wechselt zwischen gerade und ungerade. Darum gilt: Ein Paritätsbit bemerkt **1, 3, 5 oder 7** gekippte Bits. Bei **2, 4, 6 oder 8** merkt es nichts. Es sagt auch nicht, **welches** Bit falsch ist. Der Empfänger kann nur um erneutes Senden bitten.

Bei **ungerader Parität** soll die Zahl der Einsen ungerade sein. Sonst funktioniert alles gleich.

## Die Kreuzparität

Nun legen wir die Datenbits in ein Quadrat. Jede Zeile bekommt rechts ein Prüfbit. Jede Spalte bekommt unten eines. Unten rechts steht ein Eckbit für die Prüfzeile und die Prüfspalte. Hier gilt immer gerade Parität. [Das Bild ansehen](?mode=feld&fn=5)

Kippt **ein** Bit, passt genau eine Zeile und genau eine Spalte nicht mehr. Dort, wo sie sich kreuzen, steht das falsche Bit. Der Empfänger kippt es zurück. [Herz mit einem Fehler](?mode=feld&fn=6&fe=q)

Mehr Fehler sind schwieriger:

- **Zwei Bits** werden bemerkt, aber nicht repariert. Es kommen mehrere Stellen infrage.
- **Drei Bits** im Winkel (wie ein L) täuschen den Empfänger. Er findet eine vierte Stelle und kippt ein richtiges Bit. [Die Reparatur schadet](?mode=feld&fn=5&fe=hjt)
- **Vier Bits** an den Ecken eines Rechtecks bleiben unbemerkt. In jeder betroffenen Zeile und Spalte kippen dann genau zwei. [Vier Fehler, die niemand bemerkt](?mode=feld&fn=5&fe=hjtv)

Ein 5 × 5-Quadrat braucht 5 + 5 + 1 = **11** Prüfbits für 25 Datenbits.

## Der Hamming-Code

Der **Hamming-Code (7,4)** schützt 4 Datenbits mit 3 Prüfbits. Die 7 Stellen werden von links gezählt. An den Stellen **1, 2 und 4** stehen die Prüfbits p1, p2 und p4. An **3, 5, 6 und 7** stehen die Daten.

Jedes Prüfbit überwacht eine **Prüfgruppe**. In jeder Gruppe soll die Zahl der Einsen gerade sein.

| Prüfgruppe | überwacht die Stellen |
|---|---|
| 1 | 1, 3, 5, 7 |
| 2 | 2, 3, 6, 7 |
| 4 | 4, 5, 6, 7 |

Beispiel: Die Daten **1011** werden zu **0110011**. [Hamming-Code zu 1011](?mode=hamming&hd=1011)

Der Empfänger prüft alle drei Gruppen. Die Nummern der **ungeraden** Gruppen zählt er zusammen. Das Ergebnis ist die Nummer der falschen Stelle. Kippt Stelle 5, sind die Gruppen 1 und 4 ungerade: 1 + 4 = 5. Der Empfänger kippt Stelle 5 zurück. [Stelle 5 gekippt](?mode=hamming&hd=1011&he=e)

Das klappt, weil jede Stelle in einer anderen Auswahl von Gruppen liegt. Auch ein gekipptes Prüfbit wird so gefunden.

Bei **zwei** gekippten Bits zeigt die Rechnung auf eine dritte, richtige Stelle. Der Empfänger macht es dann schlimmer. [Zwei Fehler täuschen den Code](?mode=hamming&hd=1011&he=ab)

Abhilfe schafft ein **achtes Bit** über alle sieben. Melden die Gruppen einen Fehler, obwohl alle 8 Bits zusammen gerade sind, waren es zwei. Der Empfänger fordert neu an. [Mit achtem Bit](?mode=hamming&hd=1011&he=ab&hx=1)

## Die gestörte Leitung

Im Kanal schickst du 100 **Blöcke** zu je 4 Datenbits. Jedes gesendete Bit kippt mit der eingestellten Wahrscheinlichkeit. Vier Verfahren stehen zur Wahl:

| Verfahren | Bits für 4 Datenbits | Was der Empfänger tut |
|---|---|---|
| ungeschützt | 4 | alles glauben |
| Paritätsbit | 5 | Fehler bemerken und neu anfordern |
| jedes Bit dreimal | 12 | die Mehrheit entscheiden lassen |
| Hamming-Code | 7 | einen Fehler reparieren |

Bei **5 %** Störung kommen auf lange Sicht so viele Blöcke richtig an:

| Verfahren | richtig |
|---|---|
| ungeschützt | 81,5 % |
| Paritätsbit | 77,4 % |
| jedes Bit dreimal | 97,1 % |
| Hamming-Code | 95,6 % |

Das Paritätsbit liegt unter „ungeschützt“. Es sendet 5 statt 4 Bits, also kann mehr kippen. Dafür bleiben nur 2,1 % der Blöcke **unbemerkt** falsch statt 18,5 %. Bei den übrigen 20,5 % bittet der Empfänger um erneutes Senden.

[Ohne Schutz](?mode=kanal&km=ohne&kp=5&ks=1) · [Mit Hamming-Code](?mode=kanal&km=hamming&kp=5&ks=1) · [Starke Störung](?mode=kanal&km=hamming&kp=25&ks=1)

Die 100 Blöcke sind Zufall. Dein Zählergebnis kann deshalb von den langfristigen Werten abweichen.

## Grenzen und Vertiefung

Echte Störungen treffen oft mehrere Bits hintereinander, zum Beispiel bei einem Kratzer. Hier kippt jedes Bit für sich. Kein Bit geht verloren und keines kommt dazu. Ein neu angeforderter Block wird hier nicht noch einmal gesendet, gezählt wird nur die Meldung.

### Rechnen mit 0 und 1

**a mod 2** ist der Rest beim Teilen durch 2. Er ist 0 bei geraden und 1 bei ungeraden Zahlen. Die Rechnung **XOR** (Zeichen ⊕) ist „plus und dann mod 2“: 0 ⊕ 0 = 0, 0 ⊕ 1 = 1, 1 ⊕ 1 = 0. Das Paritätsbit bei gerader Parität ist das XOR aller Datenbits. Beim Hamming-Code ist zum Beispiel p1 = d1 ⊕ d2 ⊕ d4.

### Der Hamming-Abstand

Der **Hamming-Abstand** zweier Wörter ist die Zahl der Stellen, an denen sie sich unterscheiden. Gültige Wörter des Hamming-Codes unterscheiden sich an mindestens **3** Stellen. Nach einem Fehler liegt das richtige Wort 1 Stelle entfernt, jedes andere mindestens 2. Mit achtem Bit ist der kleinste Abstand 4. Dann lässt sich ein Fehler reparieren und zwei lassen sich bemerken.

### Längere Codes

Mit r Prüfbits kann ein Hamming-Code **2^r − 1** Stellen haben. Die drei Meldungen „gerade“ oder „ungerade“ ergeben 2 · 2 · 2 = 8 Möglichkeiten. Eine heißt „alles in Ordnung“, die übrigen 7 zeigen auf je eine Stelle. Mit 4 Prüfbits sind es 15 Stellen, davon 11 für Daten.

### In Python nachprüfen

Das Programm rechnet mit Zeichenketten aus 0 und 1. `^=` ist XOR. So werden die Nummern aller Stellen mit einer 1 verrechnet. Am Ende steht genau die Fehlerstelle.

```python
def pruefbit(bits):                    # gerade Parität
    return bits.count("1") % 2

def fehlerstelle(wort):                # 7 Bits, Stelle 1 bis 7
    s = 0
    for stelle, bit in enumerate(wort, 1):
        if bit == "1":
            s ^= stelle                # ^ ist XOR
    return s

def kippe(wort, stelle):
    neu = "1" if wort[stelle - 1] == "0" else "0"
    return wort[:stelle - 1] + neu + wort[stelle:]

print(pruefbit("1000111"))
print(fehlerstelle("0110011"))
print(fehlerstelle(kippe("0110011", 5)))
print(fehlerstelle(kippe(kippe("0110011", 1), 2)))
```

```text
0
0
5
3
```

Die letzte Zeile zeigt: Zwei Fehler an 1 und 2 führen zur Meldung 3.

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Das Paritätsbit findet jeden Fehler.“ | Eine gerade Zahl gekippter Bits bleibt unbemerkt. |
| „Das Paritätsbit zeigt, welches Bit falsch ist.“ | Es meldet nur, dass etwas nicht stimmt. |
| „Die Kreuzparität repariert alles.“ | Sie repariert sicher nur einen Fehler. |
| „Prüfbits können nicht kippen.“ | Für die Leitung ist jedes Bit gleich. |
| „Der Hamming-Code meldet zwei Fehler.“ | Ohne achtes Bit repariert er dann falsch. |
| Die Gruppen mit gerader Zahl zusammenzählen | Nur die ungeraden Gruppen zählen. |
| „Mehr Prüfbits sind immer besser.“ | Sie kosten Platz und Zeit. |

## Aufgaben

Überlege oder rechne zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“. Gestrichelt umrandete Bits sind unterwegs gekippt.

**Grundniveau**

**1. Erst vorhersagen.** Die Regel heißt gerade Parität. Unterwegs kippt ein Bit. Wird es bemerkt? Zähle die Einsen beim Empfänger. [Zur Aufgabe](?mode=bit&pd=0110101&pk=gerade&pe=d&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Gesendet wurde 01101010 mit 4 Einsen. Empfangen wird 01111010 mit **5** Einsen. Das ist ungerade.

</details>

**2. Erst vorhersagen.** Diesmal kippen zwei Bits. Wird es bemerkt? [Zur Aufgabe](?mode=bit&pd=1101001&pk=gerade&pe=be&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Empfangen wird 10011010 mit 4 Einsen. Die Zahl ist wieder gerade, obwohl zwei Bits falsch sind.

</details>

**3. Erst vorhersagen.** Jetzt gilt ungerade Parität. Nur das Prüfbit kippt. Wird es bemerkt? [Zur Aufgabe](?mode=bit&pd=1011000&pk=ungerade&pe=h&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Gesendet wurde 10110000 mit 3 Einsen. Empfangen wird 10110001 mit 4 Einsen. Die Zahl ist nicht mehr ungerade.

</details>

**4. Zeilen und Spalten.** Zwei Bits eines Bildes sind gekippt. Welche Zeilen und welche Spalten sind ungerade? Kann der Empfänger reparieren? [Zur Aufgabe](?mode=feld&fn=4&fe=gi&_hide=1)

<details><summary>Lösung</summary>

**Keine Zeile**, aber die **Spalten 2 und 4**. Die beiden Fehler liegen in derselben Zeile und heben sich dort auf. Bemerkt wird es, repariert nicht.

</details>

**5. Prüfgruppen.** Ein Bit des Hamming-Worts ist gekippt. Welche Prüfgruppen sind ungerade? [Zur Aufgabe](?mode=hamming&hd=1001&he=f&_hide=1)

<details><summary>Lösung</summary>

Empfangen wird 0011011. **Gruppe 2 und Gruppe 4** sind ungerade. Zusammen 2 + 4 = 6: Das ist die falsche Stelle.

</details>

**6. Erst vorhersagen.** Bei 5 % Störung: Kommen mit Paritätsbit mehr oder weniger Blöcke richtig an als ungeschützt? Überlege, dann decke auf und vergleiche die Balken. [Zur Aufgabe](?mode=kanal&km=paritaet&kp=5&ks=1&_hide=1)

<details><summary>Lösung</summary>

**Weniger.** Auf lange Sicht sind es 77,4 % statt 81,5 %. Ein Bit mehr wird gesendet, also kann mehr kippen. Aber die meisten Fehler werden bemerkt.

</details>

**Erhöhtes Niveau**

**7. Drei Fehler.** Welche Zeilen und Spalten sind ungerade? Was tut „Reparieren“ dann? [Zur Aufgabe](?mode=feld&fn=5&fe=hjt&_hide=1)

<details><summary>Lösung</summary>

Ungerade sind **Zeile 4** und **Spalte 4**. Die Stelle dort war aber richtig. „Reparieren“ kippt sie, dann sind **vier** Bits falsch.

</details>

**8. Erst vorhersagen.** Vier Bits sind gekippt. Wird es bemerkt? [Zur Aufgabe](?mode=feld&fn=5&fe=hjtv&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Die vier Bits liegen an den Ecken eines Rechtecks. In jeder Zeile und jeder Spalte kippen null oder zwei Bits.

</details>

**9. Zwei Fehler im Hamming-Code.** Zwei Bits sind gekippt. Auf welche Stelle zeigt die Rechnung? Welche Daten liest der Empfänger? [Zur Aufgabe](?mode=hamming&hd=0110&he=ce&_hide=1)

<details><summary>Lösung</summary>

Empfangen wird 1110010. Die Gruppen 2 und 4 sind ungerade, also Stelle **6**. Der Empfänger kippt sie zurück und liest **1000**. Gesendet waren die Daten 0110.

</details>

**10. Erst vorhersagen.** Jetzt gibt es ein achtes Bit und zwei Bits kippen. Was tut der Empfänger? [Zur Aufgabe](?mode=hamming&hd=1101&hx=1&he=bg&_hide=1)

<details><summary>Lösung</summary>

Er **fordert neu an**. Die Gruppen 1 und 4 sind ungerade, aber alle 8 Bits zusammen haben 4 Einsen, also gerade. Dann müssen es zwei Fehler sein.

</details>

**11. Rechnen.** Die Leitung kippt jedes Bit mit 10 %. Wie groß ist die Wahrscheinlichkeit, dass ein ungeschützter Block aus 4 Bits richtig ankommt? [Zur Aufgabe](?mode=kanal&km=ohne&kp=10&ks=1&_hide=1)

<details><summary>Lösung</summary>

Jedes Bit bleibt mit 0,9 richtig. Alle vier: 0,9 · 0,9 · 0,9 · 0,9 = 0,6561, also etwa **65,6 %**.

</details>

**12. Erst vorhersagen.** Drei Bits sind gekippt, und zwar an den Stellen 1, 2 und 3. Wird es bemerkt? [Zur Aufgabe](?mode=hamming&hd=0101&he=abc&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Aus 0100101 wird 1010101. Alle drei Gruppen sind wieder gerade. Das ist ein anderes gültiges Wort, und der Empfänger liest 1101 statt 0101.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Daten werden gefunkt, über Kabel geschickt und gespeichert. Überall kann ein Bit kippen. Arbeitsspeicher in Servern nutzt oft 8 Prüfbits für 64 Datenbits. Er repariert damit einen einzelnen Fehler. CDs und QR-Codes nutzen andere, stärkere Codes. So bleiben sie auch mit Kratzern oder Flecken oft lesbar. Kann man schnell nachfragen, genügt manchmal das bloße Erkennen. Eine Raumsonde ist sehr weit weg, dann ist Reparieren wertvoll.

## Unplugged

**Kartentrick:** Eine Person legt 5 × 5 Karten, jede zeigt eine dunkle oder eine helle Seite. Du legst rechts und unten Karten dazu, bis jede Zeile und Spalte eine gerade Zahl dunkler Karten hat. Nun dreht jemand heimlich eine Karte um. Du findest sie über die Zeile und die Spalte. Probiert danach zwei und vier Karten aus.

**Drei Kreise:** Zeichne drei Kreise, die sich überschneiden. Lege in jedes der sieben Felder eine Münze: Kopf für 1, Zahl für 0. Eine Person dreht eine Münze um. Wer findet sie nur mit den Kreisen?

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 7 bis 13. Paritätsbit und Kreuzparität passen ab Klasse 7. Hamming-Code, XOR, Abstand und der Kanalvergleich eignen sich eher für ältere Gruppen.

**Lernziele:**

1. Ein Paritätsbit berechnen und begründen, warum es nur eine ungerade Zahl gekippter Bits bemerkt.
2. Mit der Kreuzparität ein einzelnes gekipptes Bit finden und zurückkippen.
3. Den Hamming-Code (7,4) erklären: Die ungeraden Prüfgruppen ergeben die falsche Stelle.
4. Abwägen, wie viele zusätzliche Bits sich für welchen Schutz lohnen.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): Kartentrick vorführen.
2. Paritätsbit (20 min): Ansicht „Paritätsbit“, Aufgaben 1 bis 3.
3. Kreuzparität (20 min): Trick erklären, Aufgaben 4, 7 und 8.
4. Hamming-Code (25 min): erst vermuten, dann Aufgaben 5, 9 und 10.
5. Kanal und Abschluss (15 min): Aufgabe 6, dann die vier Verfahren vergleichen.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Paritätsbit und Kreuzparität (Aufgaben 1 bis 4 und 6 bis 8). Schnelle Gruppen begründen, warum die Nummern der ungeraden Gruppen die Stelle ergeben, und rechnen die Wahrscheinlichkeiten im Kanal nach.

**Typische Schwierigkeiten:** Die Prüfbits werden beim Zählen vergessen. Beim Hamming-Code werden Stellennummer und Datenbit verwechselt. Viele erwarten, dass jedes Verfahren bei mehr Fehlern wenigstens eine Warnung gibt. Der gezählte Durchgang wird mit der langfristigen Wahrscheinlichkeit gleichgesetzt.
