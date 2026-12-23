---
description: "Nachrichten in Pixelbildern verstecken und wieder auslesen. Mit Aufgaben auf zwei Niveaus."
---

## Wie verschickst du etwas, ohne dass es jemand merkt?

Ein verschlüsselter Zettel fällt auf: Alle sehen, dass du etwas verbergen willst. Es geht auch anders. Du versteckst die Nachricht so, dass niemand sie bemerkt. Das heißt **Steganografie**. Das Wort kommt aus dem Griechischen und bedeutet ungefähr „verdecktes Schreiben“.

Diese vier Begriffe brauchst du:

- **Pixel:** ein Bildpunkt. Jedes Pixel hat drei Farbwerte: Rot, Grün und Blau, je von 0 bis 255.
- **Bit:** eine 0 oder eine 1. Ein Farbwert besteht aus 8 Bits.
- **Letztes Bit:** das Bit ganz rechts. Es ist nur 1 wert. Das erste Bit ganz links ist 128 wert.
- **Verschlüsseln:** eine Nachricht unlesbar machen. Verstecken ist etwas anderes.

Ein Beispiel: Die Zahl 173 ist dual 10101101. Setzt du das letzte Bit auf 0, wird daraus 10101100, also 172. Die Farbe ändert sich kaum.

[Im Text](?mode=text&ta=mia&tp=1) · [Verstecken](?mode=verstecken&im=strand&kb=1&px=1) · [Auslesen](?mode=auslesen&fb=a&rs=0) · [Bitebenen](?mode=ebenen&im=wiese&pl=8&pm=ohne) · [Vergleich](?mode=vergleich&vw=steg&vs=blick) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Im Text:** Finde in einem harmlosen Brief ein Wort. Wähle, welcher Buchstabe jeder Zeile zählt.
- **Verstecken:** Schreibe eine Nachricht in ein Bild. Tippe ein Pixel an, um seine Bits zu sehen.
- **Auslesen:** Sammle die letzten Bits. Je acht Bits ergeben ein Zeichen.
- **Bitebenen:** Betrachte ein Bit von jedem Pixel als Schwarz-Weiß-Bild.
- **Vergleich:** Offen, verschlüsselt, versteckt oder beides. Was erfahren andere?
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Botschaft im Brief

Ganz ohne Computer geht es auch. In jedem Brief der Simulation steckt ein Wort. Es entsteht, wenn du aus jeder Zeile denselben Buchstaben nimmst. Zum Beispiel immer den ersten oder immer den letzten. Gezählt werden nur Buchstaben, keine Leerzeichen und keine Ziffern.

Nimm Brief 2. Die Zeilen beginnen mit „Etwas“, „Erst“, „Leider“, „Oft“ und „Offen“. Die ersten Buchstaben ergeben EELOO, also kein Wort. Probiere eine andere Stelle.

Der Brief sieht völlig normal aus. Niemand ahnt etwas, solange niemand die Regel sucht. Wer die Regel aber kennt, liest die Botschaft sofort.

Die Idee ist alt. Herodot berichtet, Demaratos habe eine Warnung auf das Holz einer Wachstafel geritzt und dann neues Wachs darüber gegossen. Unsichtbare Tinte aus Zitronensaft wird beim Erwärmen braun. Im 20. Jahrhundert wurden auch **Mikropunkte** benutzt: Fotos, die auf die Größe eines Satzzeichens verkleinert waren.

[Brief 1](?mode=text&ta=rad&tp=3) · [Brief 2](?mode=text&ta=mia&tp=3) · [Brief 3](?mode=text&ta=oma&tp=3)

## Verstecken im Bild

Die Simulation zeigt drei berechnete Pixelbilder mit 48 × 32 Pixeln: Strand, Wiese und Himmel. Das sind 1536 Pixel und 4608 Farbwerte.

**So versteckst du eine Nachricht:**

1. Jedes Zeichen wird zu 8 Bits. Das „H“ hat den Code 72, also 01001000.
2. Die Bits kommen der Reihe nach in die Farbwerte: erst Rot, dann Grün, dann Blau, Pixel für Pixel, Zeile für Zeile.
3. Jeder Farbwert bekommt ein Bit an die letzte Stelle.
4. Am Ende steht ein **Endezeichen** aus acht Nullen.

Die ersten beiden Pixel im Strandbild mit dem Text „Hallo Mia“:

| Pixel und Farbe | vorher | Bit der Nachricht | nachher |
|---|---|---|---|
| 1 Rot | 250 (11111010) | 0 | 250 |
| 1 Grün | 153 (10011001) | 1 | 153 |
| 1 Blau | 93 (01011101) | 0 | 92 |
| 2 Rot | 249 (11111001) | 0 | 248 |
| 2 Grün | 146 (10010010) | 1 | 147 |
| 2 Blau | 97 (01100001) | 0 | 96 |

Ändert sich ein Wert, dann nur um 1. Oft passt das letzte Bit schon. Von den 80 Farbwerten, die „Hallo Mia“ braucht, ändern sich hier nur 41. Das sind 27 benutzte Pixel. Ein Auge sieht den Unterschied nicht.

**Mehr Bits, mehr Platz.** Du kannst die letzten 2, 3 oder mehr Bits ersetzen (bis 6). Dann brauchst du weniger Pixel. Aber ein Farbwert kann sich stärker ändern:

| Bits je Farbwert | größte mögliche Änderung | Pixel für „Hallo Mia“ |
|---|---|---|
| 1 | 1 | 27 |
| 2 | 3 | 14 |
| 4 | 15 | 7 |
| 6 | 63 | 5 |

Ab 5 Bits meldet die Simulation: Das fällt auf. Im glatten Himmel siehst du das am ehesten.

[1 Bit](?mode=verstecken&im=strand&kb=1&px=1) · [4 Bits](?mode=verstecken&im=wiese&kb=4&px=3) · [6 Bits im Himmel](?mode=verstecken&im=himmel&kb=6&px=2)

## Auslesen

Wer die Regel kennt, liest die Nachricht wieder aus. Du brauchst nur die letzten Bits, in derselben Reihenfolge. Bei acht Nullen ist Schluss.

In **Bild A** sind die ersten acht Farbwerte 250, 153, 92, 248, 147, 96, 250 und 150. Ungerade Zahlen enden auf 1, gerade auf 0. Die letzten Bits sind also 0, 1, 0, 0, 1, 0, 0, 0. Das ist 01001000, der Code 72 für „H“.

Mit „Nächstes Bit“ gehst du einzeln vor. „Ganzes Zeichen“ springt acht Bits weiter. „Alles lesen“ zeigt die ganze Nachricht. **Bild D** ist zusätzlich verschlüsselt: Erst kommen Buchstaben heraus, die nichts sagen.

[Bild A lesen](?mode=auslesen&fb=a&rs=0) · [Bild B lesen](?mode=auslesen&fb=b&rs=0) · [Bild D lesen](?mode=auslesen&fb=d&rs=8)

## Bitebenen

Nimm von jedem Pixel nur ein Bit, hier das vom Grünwert. Eine 1 wird hell, eine 0 dunkel. So entsteht ein Schwarz-Weiß-Bild. Das heißt **Bitebene**.

- Das Bit mit dem Wert 128 zeigt grobe Formen: Berg, Baum, Sonne.
- Das letzte Bit sieht oft wie Rauschen aus. Darum versteckt man dort.

Beim glatten Himmel ist das anders. Ohne Nachricht zeigt das letzte Bit regelmäßige Streifen. Eine lange Nachricht macht daraus Rauschen. Sie **verrät sich**.

Die Simulation misst, wie viele benachbarte Bits in der oberen Bildhälfte gleich sind. Dort steht die lange Nachricht.

| Bild | ohne Nachricht | lange Nachricht |
|---|---|---|
| Himmel | 80 % | 60 % |
| Wiese | 50 % | 60 % |

Beim Himmel sinkt der Wert deutlich. Bei der Wiese ändert er sich weniger und wirkt weiterhin wie Rauschen. Auch hier ist die Nachricht aber nicht völlig unsichtbar: Text ist kein reiner Zufall.

[Himmel ohne](?mode=ebenen&im=himmel&pl=1&pm=ohne) · [Himmel lang](?mode=ebenen&im=himmel&pl=1&pm=lang) · [Wiese lang](?mode=ebenen&im=wiese&pl=1&pm=lang)

## Verstecken oder verschlüsseln?

Verschlüsseln schützt den **Inhalt**. Verstecken verbirgt, **dass** es etwas gibt. Die Simulation verschlüsselt mit Caesar um 3 Stellen. Aus „HALLO“ wird „KDOOR“.

| Verschickt | Jemand schaut es an | Jemand kennt den Trick |
|---|---|---|
| offen | liest mit | liest mit |
| verschlüsselt | sieht ein Geheimnis, kann es nicht lesen | ebenso |
| versteckt | bemerkt nichts | liest mit |
| beides | bemerkt nichts | sieht ein Geheimnis, kann es nicht lesen |

Am besten verbindest du beides: erst sicher verschlüsseln, dann verstecken. Caesar ist dafür **nicht sicher**, er hat nur 25 Schlüssel. Er steht hier nur als Beispiel.

**Mit Verlust komprimieren** zerstört eine versteckte Nachricht. Die Simulation bildet das nach, indem sie alle Farbwerte auf Vielfache von 4 rundet. Dann enden alle Werte auf 00, und beim Lesen kommt sofort das Endezeichen. Echte Verfahren wie JPEG arbeiten anders, ändern die Werte aber ebenfalls. Verlustfreies Komprimieren wie bei PNG erhält alle Bits.

[Offen](?mode=vergleich&vw=offen&vs=blick) · [Verschlüsselt](?mode=vergleich&vw=krypt&vs=blick) · [Versteckt und entdeckt](?mode=vergleich&vw=steg&vs=sucht) · [Komprimiert](?mode=vergleich&vw=steg&vs=komprimiert)

## Grenzen und Vertiefung

**Die Simulation ist vereinfacht.** Sie liest immer ab dem ersten Pixel in fester Reihenfolge. Sie endet bei acht Nullen. Jedes Zeichen hat 8 Bits, andere Zeichen werden zu „?“. Eigene Bilder kann man nicht laden. Die Nachricht hat höchstens 40 Zeichen.

Wirkliche Verfahren verteilen die Bits oft nach einem geheimen Schlüssel oder verschlüsseln vorher. Auch dann kann eine Untersuchung mit Statistik Spuren finden. Versteckt heißt also nicht sicher.

Eine nützliche Anwendung sind **Wasserzeichen** in Dateien: Damit lässt sich zeigen, woher ein Bild stammt. Solche Zeichen sollen auch Komprimieren überstehen. Darum arbeiten sie anders als unser einfaches Verfahren.

Die geschichtlichen Angaben sind knapp und allgemein gehalten. Bitte lies sie vor dem Einsatz gegen.

### Für Ältere: In Python nachbauen

Das Programm versteckt Text in einer Liste von Farbwerten und liest ihn wieder aus.

```python
def verstecken(werte, text):
    bits = ""
    for zeichen in text:
        bits = bits + format(ord(zeichen), "08b")
    bits = bits + "00000000"
    neu = list(werte)
    for i in range(len(bits)):
        neu[i] = neu[i] - neu[i] % 2 + int(bits[i])
    return neu

def auslesen(werte):
    text = ""
    for start in range(0, len(werte) - 7, 8):
        code = 0
        for wert in werte[start:start + 8]:
            code = 2 * code + wert % 2
        if code == 0:
            break
        text = text + chr(code)
    return text

bild = [250, 153, 93, 249, 146, 97, 250, 150] * 3
neu = verstecken(bild, "Hi")
print(neu[:8])
print(auslesen(neu))
```

```text
[250, 153, 92, 248, 147, 96, 250, 150]
Hi
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Verstecken ist dasselbe wie Verschlüsseln.“ | Verschlüsseln macht unlesbar. Verstecken verbirgt, dass es die Nachricht gibt. |
| „Ein geändertes Bit ändert die Farbe sichtbar.“ | Das letzte Bit ist nur 1 von 255 Stufen wert. |
| „Jeder Farbwert wird geändert.“ | Oft passt das Bit schon. Etwa die Hälfte bleibt gleich. |
| „Versteckt ist sicher.“ | Wer das Verfahren kennt, liest mit. Darum vorher verschlüsseln. |
| „Niemand kann eine versteckte Nachricht finden.“ | In glatten Bildern verrät sie sich in der letzten Bitebene. |
| „Jede Kopie des Bilds behält die Nachricht.“ | Eine exakte Kopie schon. Verlustbehaftetes Speichern oder Weiterleiten zerstört sie. |

## Aufgaben

Vermute zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Brief.** Welches Wort steckt in Brief 1? Überlege dir eine Regel und prüfe sie am Text. Decke dann auf und probiere die Knöpfe aus. [Zur Aufgabe](?mode=text&ta=rad&_hide=1)

<details><summary>Lösung</summary>

Der erste Buchstabe jeder Zeile zählt: **MORGEN**.

</details>

**2. Erst vermuten, dann aufdecken.** In der Wiese hat Pixel 1 die Werte 106, 166 und 236. Die ersten drei Bits des „H“ sind 0, 1, 0. Welche Werte entstehen? [Zur Aufgabe](?mode=verstecken&im=wiese&kb=1&px=1&_hide=1)

<details><summary>Lösung</summary>

**106, 167, 236.** Nur Grün ändert sich, um 1. Rot und Blau passten schon.

</details>

**3. Wie viele ändern sich?** Pixel 3 hat die Werte 250, 150 und 100. Es bekommt die Bits 0, 0, 0. Wie viele Farbwerte ändern sich? [Zur Aufgabe](?mode=verstecken&im=strand&kb=1&px=3&_hide=1)

<details><summary>Lösung</summary>

**Keiner.** Alle drei Zahlen sind gerade und enden schon auf 0.

</details>

**4. Erstes Zeichen.** Die ersten acht Werte von Bild C sind schon gelesen. Welches Zeichen ist es? A hat den Code 65. [Zur Aufgabe](?mode=auslesen&fb=c&rs=8&_hide=1)

<details><summary>Lösung</summary>

Die letzten Bits sind 01000101 = 69. Das ist **E**.

</details>

**5. Steckt etwas drin?** Sieh dir das letzte Bit im Himmel an. Ist eine Nachricht versteckt? Vermute, dann decke auf. [Zur Aufgabe](?mode=ebenen&im=himmel&pl=1&pm=lang&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Oben sieht es wie Rauschen aus, unten siehst du regelmäßige Streifen. Die obere Hälfte hat nur noch 60 % gleiche Nachbarn, ohne Nachricht wären es 80 %.

</details>

**6. Unterwegs.** Ein Bild mit Nachricht wird mit Verlust komprimiert. Was erfährt die fremde Person? Was kommt an? [Zur Aufgabe](?mode=vergleich&vw=steg&vs=komprimiert&_hide=1)

<details><summary>Lösung</summary>

Die fremde Person bemerkt nichts. Aber auch bei der Freundin oder dem Freund kommt nur das Bild ohne Nachricht an. Die letzten Bits wurden verändert.

</details>

**Erhöhtes Niveau**

**7. Zwei Bits.** Du nutzt die letzten zwei Bits. Pixel 1 ist 250, 153, 93 und bekommt 01, 00, 10. Welche Werte entstehen? [Zur Aufgabe](?mode=verstecken&im=strand&kb=2&px=1&_hide=1)

<details><summary>Lösung</summary>

250 endet auf 10 und wird zu **249** (01). 153 wird zu **152** (00). 93 wird zu **94** (10).

</details>

**8. Doppelt gesichert.** Lies Bild D. Die Buchstaben ergeben noch kein Wort. Alle sind um 3 verschoben. Was heißt die Nachricht? [Zur Aufgabe](?mode=auslesen&fb=d&rs=40&_hide=1)

<details><summary>Lösung</summary>

Ausgelesen: **NLQR**. Jeder Buchstabe 3 Stellen zurück ergibt **KINO**.

</details>

**9. Platz.** Wie viele Zeichen zu 8 Bit passen in ein Bild der Simulation, wenn du 1 Bit je Farbwert nutzt? Und bei 2 Bits? Rechne erst. Vergleiche dann mit dem Bild, wie wenig Platz „Hallo Mia“ braucht. [Zum Ausprobieren](?mode=verstecken&im=strand&kb=1&px=1)

<details><summary>Lösung</summary>

48 · 32 · 3 = 4608 Farbwerte. Mit 1 Bit: 4608 : 8 = **576 Zeichen**. Mit 2 Bits: **1152 Zeichen**. Das Endezeichen zählt jeweils mit. „Hallo Mia“ braucht nur 27 der 1536 Pixel.

</details>

**10. Gefunden.** Die Nachricht wurde verschlüsselt und versteckt. Jemand kennt den Trick. Was sieht diese Person, was bekommt die Freundin oder der Freund? [Zur Aufgabe](?mode=vergleich&vw=beides&vs=sucht&_hide=1)

<details><summary>Lösung</summary>

Die Person findet **WUHIIHQ XP 5**, kann es aber nicht gleich lesen. Die Freundin oder der Freund liest **TREFFEN UM 5**. Bei Caesar wäre das Knacken allerdings leicht.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Steganografie zeigt, wie Daten aufgebaut sind: Ein Bild besteht aus Zahlen, und jedes Bit hat ein Gewicht. Wasserzeichen nutzen die Idee, um Dateien zu kennzeichnen. Und du siehst: Ein harmlos wirkendes Bild kann mehr enthalten, als du erkennst.

Mehr dazu: [Caesar-Verschlüsselung](../caesar-verschluesselung/) · [Vigenère-Verschlüsselung](../vigenere-verschluesselung/) · [Pixel, Auflösung und Farben](../../daten-und-codierung/pixel-aufloesung-farben/) · [Texte als Bits](../../daten-und-codierung/zeichencodierung/)

## Unplugged

**Geheimer Brief:** Schreibt zu zweit einen harmlosen Brief, in dem die Anfangsbuchstaben der Zeilen ein Wort ergeben. Tauscht die Briefe. Wer findet das Wort?

**Bits auf Karopapier:** Schreibt acht Zahlen zwischen 0 und 255 auf. Versteckt darin ein Zeichen, indem ihr jede Zahl gerade (0) oder ungerade (1) macht. Die andere Gruppe liest es aus.

**Verstecken oder verschlüsseln:** Sammelt Beispiele aus dem Alltag. Ordnet jedes einer der beiden Ideen zu.

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 10. Vorwissen: Pixel und Farbwerte, Dualzahlen bis 255. **Lernziele:** Steganografie erklären. Eine Nachricht im letzten Bit verstecken und auslesen. Begründen, warum das Auge wenig bemerkt. Verstecken und Verschlüsseln unterscheiden. Grenzen nennen.

**Stundenverlauf (Entwurf, 45 Minuten):** (1) Einstieg (5 min): Brief 1 und Vermutungen. (2) Verstecken (15 min): Aufgaben 2 und 3, dann 4 Bits ausprobieren. (3) Auslesen (10 min): Aufgabe 4, dann ein Bild ganz lesen. (4) Vergleich (10 min): Aufgaben 6 und 10. (5) Gespräch (5 min): Fehlvorstellungen besprechen. Die Bitebenen passen in eine weitere Stunde.

**Differenzierung:** Mit wenig Vorwissen reichen Brief, Verstecken mit 1 Bit und Vergleich. Schnelle Gruppen bearbeiten die Aufgaben 7 bis 10 oder das Python-Programm. **Typische Fehlvorstellungen:** Verstecken sei Verschlüsseln. Eine versteckte Nachricht sei sicher. Jede Kopie behalte die Nachricht. Ein Bit ändere die Farbe deutlich.
