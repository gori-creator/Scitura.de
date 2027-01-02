---
description: "Vereinfachte Blockchiffre als Lernmodell: XOR, Ersetzen und Vertauschen in Runden, Lawineneffekt, Betriebsarten ECB und CBC, Schlüssellänge. Mit Aufgaben."
---

## Worum geht es?

Du kennst Verschlüsselungen, die Buchstabe für Buchstabe arbeiten, zum Beispiel Caesar. Moderne Verfahren arbeiten anders: Sie nehmen die Nachricht in **Blöcken** fester Länge und verrechnen jeden Block mit einem **Schlüssel**. So ein Verfahren heißt **Blockchiffre**. Es ist **symmetrisch**: Zum Verschlüsseln und zum Entschlüsseln braucht man denselben Schlüssel.

Die Simulation zeigt eine sehr kleine Blockchiffre mit 16-Bit-Blöcken und einem 16-Bit-Schlüssel. Zwei Zeichen passen in einen Block.

> **Lernmodell, nicht sicher.** Die kleine Chiffre ist selbst gebaut, kein Nachbau eines echten Standards und nicht zum Schützen echter Daten geeignet. Alle 65 536 Schlüssel sind in Sekundenbruchteilen durchprobiert.

[„Hi“ Schritt für Schritt verschlüsseln](?mode=runde&t=4869&k=CDD6&r=4&st=0) · [Wieder entschlüsseln](?mode=runde&t=30B9&k=CDD6&r=4&d=dec)

## Eine Runde

Der Block wird in vier **Gruppen** zu je 4 Bit geteilt. In der Simulation stehen sie untereinander in einem Feld aus 4 × 4 Bit. Eine Runde hat drei Schritte.

1. **XOR mit dem Rundenschlüssel.** Jedes Bit wird mit dem Bit des Schlüssels an derselben Stelle verknüpft. Gleiche Bits geben 0, verschiedene 1.
2. **Ersetzen.** Jede Gruppe wird nach einer festen Tabelle durch eine andere ersetzt.
3. **Vertauschen.** Die Bits wechseln den Platz: Zeilen werden zu Spalten. So bekommt jede Gruppe aus jeder Gruppe genau ein Bit.

Nach der letzten Runde kommt ein **Schluss-XOR** mit einem weiteren Rundenschlüssel. Ohne ihn könnte jeder die letzte Runde ohne Schlüssel zurückrechnen, denn Tabelle und Vertauschung sind bekannt.

| x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S(x) | 2 | 9 | E | 4 | F | 0 | 3 | A | 5 | C | 8 | 7 | 6 | B | D | 1 |

### Ein Beispiel

Klartext „Hi“ ist `0100 1000 0110 1001`, in Hexschreibweise 4869. Der Schlüssel ist CDD6.

| Schritt | Ergebnis |
| --- | --- |
| XOR mit K1 = CDD6 | 85BF |
| Ersetzen | 5071 |
| Vertauschen | 0A2B |

[Das Ersetzen ansehen](?mode=runde&t=4869&k=CDD6&st=2) · [Das Vertauschen ansehen](?mode=runde&t=4869&k=CDD6&st=3)

### Die Rundenschlüssel

Aus dem Schlüssel K entstehen mehrere Rundenschlüssel. Das Lernmodell benutzt einen sehr einfachen **Schlüsselplan**: K1 ist K selbst. Für Runde i wird K um 5 · (i − 1) Stellen nach links gedreht (was links herausfällt, kommt rechts wieder herein) und danach mit i − 1 per XOR verknüpft.

## Entschlüsseln

Wer den Schlüssel kennt, macht alles **rückwärts**, in umgekehrter Reihenfolge:

1. den Schluss-XOR aufheben (XOR noch einmal anwenden),
2. dann für jede Runde von hinten: vertauschen rückwärts, ersetzen rückwärts, XOR.

XOR hebt sich selbst auf. Beim Ersetzen sucht man den Wert in der unteren Zeile der Tabelle und liest oben ab. Das geht nur, weil jeder Wert genau einmal vorkommt. Das Vertauschen „Zeilen zu Spalten“ hebt sich selbst auf.

## Lawineneffekt

Gute Verfahren reagieren heftig auf kleine Änderungen: Ändert man **ein Bit** im Klartext oder im Schlüssel, soll sich im Mittel **die Hälfte** der Ausgabebits ändern.

[Ein Klartextbit kippen](?mode=lawine&t=4869&k=CDD6&r=4&fl=16) · [Ein Schlüsselbit kippen](?mode=lawine&fw=key&fl=7&r=6) · [Nur eine Runde](?mode=lawine&r=1&fl=1)

Gemessen an vielen Paaren ändern sich bei einem Klartextbit im Lernmodell:

| Runden | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| geänderte Bits von 16 (Mittel) | 2,6 | 6,6 | 7,8 | 7,9 | 8,0 | 8,0 |

Eine Runde reicht nicht: Die Änderung erreicht nur wenige Bits. Nach etwa vier Runden ist die Hälfte erreicht. Mehr Runden ändern an diesem Wert kaum noch etwas. Die Zahl im einzelnen Fall schwankt; gemeint ist der Durchschnitt.

## Verwirrung und Streuung

Claude Shannon beschrieb 1949 zwei Ziele:

- **Verwirrung** (confusion): Der Zusammenhang zwischen Schlüssel und Geheimtext soll verwickelt sein. Dafür sorgt das **Ersetzen**.
- **Streuung** (diffusion): Eine Änderung soll sich über den ganzen Block verteilen. Dafür sorgt das **Vertauschen**.

**Ohne Ersetzen** besteht die Chiffre nur aus XOR und Vertauschen. Dann ist sie **linear**: Für drei Blöcke a, b, c gilt E(a) ⊕ E(b) ⊕ E(c) = E(a ⊕ b ⊕ c). Manche Ausgaben lassen sich also vorhersagen, ohne den Schlüssel zu kennen. Die Ausgabe sieht trotzdem wirr aus.

**Ohne Vertauschen** bleibt jede Gruppe für sich. Man hätte vier winzige Chiffren mit je 4 Bit statt einer mit 16 Bit.

[Ohne Ersetzen](?mode=wirrung&v=nosub&r=3&fl=6) · [Ohne Vertauschen](?mode=wirrung&v=noperm&fl=6)

## Betriebsarten: viele Blöcke

Eine Nachricht ist meist länger als ein Block. Die **Betriebsart** legt fest, wie man viele Blöcke verschlüsselt.

- **ECB** (Electronic Codebook): Jeder Block wird für sich verschlüsselt. Gleiche Klarblöcke ergeben gleiche Geheimblöcke. In einem Bild bleiben die Umrisse erkennbar.
- **CBC** (Cipher Block Chaining): Jeder Klarblock wird vor dem Verschlüsseln per XOR mit dem vorigen Geheimblock verknüpft. Beim ersten Block nimmt man einen **Startwert**. Er muss nicht geheim sein, soll aber für jede Nachricht neu gewählt werden.
- **Zählerbetrieb** (CTR): Kurz gesagt entsteht aus Startwert und Blocknummer ein Schlüsselstrom, der per XOR auf den Klartext gelegt wird. Ein Startwert darf mit demselben Schlüssel nie zweimal verwendet werden.

[ECB am Schloss](?mode=betrieb&bild=schloss&bm=ecb) · [CBC am Schloss](?mode=betrieb&bild=schloss&bm=cbc) · [Ein Haus im Zählerbetrieb verändern](?mode=betrieb&bild=haus&bm=ctr&bk=41)

### Verschlüsseln schützt nicht vor Verändern

Kippt jemand unterwegs ein Bit im Geheimtext, kommt beim Entschlüsseln einfach ein anderer Klartext heraus, ohne Fehlermeldung. Wer Veränderungen erkennen will, braucht zusätzlich eine **Prüfung der Echtheit**: eine Prüfmarke, die mit einem Schlüssel berechnet wird, eine Signatur oder ein Verfahren, das Verschlüsseln und Prüfen verbindet.

## Schlüssellänge

Wer den Schlüssel nicht kennt, kann alle Schlüssel durchprobieren. Bei n Bit gibt es 2 hoch n Schlüssel; im Mittel ist die Hälfte zu probieren. **Jedes Bit mehr verdoppelt den Aufwand.**

| Schlüssel | Anzahl | im Mittel bei 10⁹ Versuchen je Sekunde |
| --- | --- | --- |
| 16 Bit | 65 536 | unter 1 Millisekunde |
| 32 Bit | 4 294 967 296 | etwa 2 Sekunden |
| 56 Bit | etwa 7,2 · 10¹⁶ | etwa 417 Tage |
| 128 Bit | etwa 3,4 · 10³⁸ | etwa 5,4 · 10²¹ Jahre |

Die Geschwindigkeit ist eine **Annahme**. Spezielle Geräte sind viel schneller; deshalb gilt ein 56-Bit-Schlüssel längst als zu kurz.

[Zeiten vergleichen](?mode=laenge&n=56&sp=9) · [Unser Lernmodell](?mode=laenge&n=16)

## Echte Verfahren

- **AES** (Advanced Encryption Standard, seit 2001): Blöcke von 128 Bit, Schlüssel mit 128, 192 oder 256 Bit, dazu passend 10, 12 oder 14 Runden. AES ist öffentlich beschrieben und seit Jahren von vielen Fachleuten untersucht.
- **DES** (Data Encryption Standard, 1977): Blöcke von 64 Bit, Schlüssel mit 56 Bit, 16 Runden. Heute unsicher, vor allem wegen des kurzen Schlüssels.

Ein echtes Verfahren unterscheidet sich in vielem von unserem Lernmodell, nicht nur in der Größe. Die Grundgedanken sind aber dieselben: Runden, Rundenschlüssel, Ersetzen, Verteilen.

**Nimm für echte Daten niemals eine selbst erdachte oder selbst programmierte Verschlüsselung**, sondern geprüfte Verfahren aus geprüften Bibliotheken.

## Das Prinzip von Kerckhoffs

Die Sicherheit eines Verfahrens darf nur davon abhängen, dass der **Schlüssel** geheim bleibt, nicht das Verfahren. Ein Verfahren lässt sich kaum dauerhaft geheim halten, und ein öffentliches kann von vielen geprüft werden.

[Falscher Schlüssel, gleiches Verfahren](?mode=irrtum&ir=1)

## Häufige Irrtümer

- **„Das Verfahren muss geheim bleiben.“** Geheim sein muss nur der Schlüssel.
- **„Mehr Runden machen es beliebig sicherer.“** Irgendwann ist die Durchmischung erreicht; die Zahl der Schlüssel wächst durch Runden nicht.
- **„Ein doppelt so langer Schlüssel ist doppelt so sicher.“** 32 statt 16 Bit sind 65 536-mal so viele Schlüssel.
- **„Gleicher Text darf gleich aussehen.“** Dann verraten sich Muster.
- **„Eine selbst erfundene Verschlüsselung ist sicher.“** Wirr aussehen ist nicht dasselbe wie sicher sein.
- **„Verschlüsselt ist auch unverändert.“** Gegen Veränderungen braucht es eine eigene Prüfung.

## Für Lehrkräfte

**Einstieg ohne Rechner:** Jede Gruppe bekommt die Ersetzungstabelle, vier Karten mit je 4 Bit und einen Schlüssel. Eine Gruppe verschlüsselt, eine andere entschlüsselt. Das Vertauschen wird beim Umschreiben anschaulich: Was in der ersten Zeile steht, kommt in die erste Spalte, und so weiter. (Das Kartenfeld nur zu drehen, ergibt eine andere Reihenfolge.)

**Mögliche Reihenfolge:** XOR wiederholen, eine Runde von Hand, Ansicht „Eine Runde“, Lawineneffekt, Ohne Ersetzen und ohne Vertauschen, Betriebsarten, Schlüssellänge.

**Zur Vertiefung (erhöhtes Niveau):** Die Lernenden entwerfen eine eigene Vertauschung oder Tabelle auf Papier und begründen, welche Eigenschaften sie braucht. Dabei soll klar werden, dass ein Entwurf damit noch nicht geprüft ist.

## Aufgaben

**1.** Verknüpfe die Gruppe `1010` per XOR mit den Schlüsselbits `0110`.

<details><summary>Lösung anzeigen</summary>

`1100`: Gleiche Bits geben 0, verschiedene 1.

</details>

**2.** Ersetze die Hex-Ziffern 7 und F mit der Tabelle.

<details><summary>Lösung anzeigen</summary>

7 wird zu A, F wird zu 1.

</details>

**3.** Verschlüssele [diesen Block](?mode=runde&t=1234&k=0000&r=1&st=0&_hide=1) für den ersten XOR-Schritt und das Ersetzen von Hand. Prüfe mit der Simulation.

<details><summary>Lösung anzeigen</summary>

Mit dem Schlüssel 0000 ändert das erste XOR nichts: 1234. Ersetzen: 1 → 9, 2 → E, 3 → 4, 4 → F, also 9E4F.

</details>

**4.** Sage voraus, wie viele Bits sich bei [nur einer Runde](?mode=lawine&r=1&fl=1&_hide=1) ändern. Höchstens wie viele können es sein?

<details><summary>Lösung anzeigen</summary>

Höchstens 4: In einer Runde bleibt die Änderung in einer Gruppe, bevor die Vertauschung ihre Bits verteilt. Der Schluss-XOR ändert an den Unterschieden nichts.

</details>

**5.** Warum ist eine Chiffre [ohne Ersetzen](?mode=wirrung&v=nosub&r=3&_hide=1) unsicher, obwohl der Geheimtext wirr aussieht?

<details><summary>Lösung anzeigen</summary>

Sie ist linear. Aus den Geheimblöcken zu a, b und c folgt der Geheimblock zu a ⊕ b ⊕ c, ohne dass man den Schlüssel kennt.

</details>

**6.** Ein Bild wird mit [ECB](?mode=betrieb&bild=haus&bm=ecb&_hide=1) verschlüsselt. Was sieht man im Geheimbild? Begründe.

<details><summary>Lösung anzeigen</summary>

Die Umrisse bleiben erkennbar, weil gleiche Kacheln zu gleichen Geheimkacheln werden.

</details>

**7.** Wie viele Schlüssel gibt es bei 10 Bit? Wie viele bei 20 Bit?

<details><summary>Lösung anzeigen</summary>

2 hoch 10 = 1024, 2 hoch 20 = 1 048 576. Das sind 1024-mal so viele.

</details>

**8.** (erhöht) Bei CBC wird im Geheimblock C3 ein Bit gekippt. Welche Klarblöcke sind nach dem Entschlüsseln falsch?

<details><summary>Lösung anzeigen</summary>

P3 ist stark durcheinander, weil D(C3) eine ganz andere Eingabe bekommt. In P4 kippt genau das Bit an derselben Stelle, weil P4 = D(C4) ⊕ C3. Alle anderen Blöcke sind richtig.

</details>

**9.** (erhöht) Warum braucht es nach der letzten Runde noch ein XOR mit einem Rundenschlüssel?

<details><summary>Lösung anzeigen</summary>

Ersetzen und Vertauschen hängen nicht vom Schlüssel ab. Stünden sie am Ende, könnte jeder sie zurückrechnen; die Schritte würden nichts schützen.

</details>

**10.** (erhöht) Ein Programm prüft 10⁹ Schlüssel je Sekunde. Wie lange braucht es für alle Schlüssel mit 40 Bit ungefähr?

<details><summary>Lösung anzeigen</summary>

2 hoch 40 ist etwa 1,1 · 10¹². Geteilt durch 10⁹ sind das etwa 1100 Sekunden, also rund 18 Minuten.

</details>
