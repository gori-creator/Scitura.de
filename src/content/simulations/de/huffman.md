---
description: "Texte mit Huffman packen: Zeichen zählen, Codebaum bauen, Bits ohne Trennzeichen lesen, mit fester Länge vergleichen und LZW kennenlernen."
---

## Kurze Codes für häufige Zeichen

Ein Computer speichert jedes Zeichen als Folge von Bits. Ein **Bit** ist eine 0 oder eine 1. Oft bekommt jedes Zeichen gleich viele Bits. Das ist einfach, aber verschwenderisch: Manche Zeichen kommen sehr oft vor, andere fast nie.

Die Idee: **Häufige Zeichen bekommen kurze Codes, seltene Zeichen bekommen lange Codes.** Genau das macht die Huffman-Codierung (Huffman Coding). Auch das Morsealphabet folgt dieser Idee: Das häufige E ist nur ein Punkt.

Beim Text ABRAKADABRA braucht eine feste Codelänge 33 Bits. Mit Huffman sind es 23 Bits, und nichts geht verloren. Daten kürzer aufschreiben heißt **komprimieren** oder **packen**.

Wie Zeichen zu Bits werden, zeigt [Texte als Bits: ASCII und Unicode](../zeichencodierung/). Ein anderes Packverfahren lernst du bei [Kompression mit Lauflängen](../kompression-mit-lauflaengen/) kennen. Mit Bäumen arbeiten auch [Binäre Suchbäume](../../datenstrukturen-algorithmen/binaere-suchbaeume/).

[Baum selbst bauen](?mode=baum&tx=ABRAKADABRA) · [Bits lesen](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=0&cs=0) · [Vergleich](?mode=vergleich&vp=halb&v1=16&v2=8&v3=4&v4=2&v5=1&v6=1) · [LZW](?mode=lzw&lx=BLABLABLABLABLA&ls=0) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Baum bauen:** Trage deinen „Text (A bis Z)“ ein. Tippe nacheinander zwei Bäume an, um sie zu verbinden. „Nächster Schritt“ macht einen Schritt, „Alle Schritte“ baut den Baum fertig, „Von vorn“ beginnt neu.
- **Codieren und decodieren:** Wähle bei „Code“ **Huffman**, **feste Länge** oder **zu kurz**. „Nächstes Bit“ liest ein Bit. Bei „Dieses Bit kippt (0: keins)“ kannst du einen Fehler einbauen.
- **Vergleich:** Wähle eine „Verteilung“ oder stelle „Anzahl A“ bis „Anzahl F“ selbst ein. Du siehst Codes und Bits je Zeichen.
- **LZW:** Ein zweites Verfahren. „Nächster Schritt“ gibt eine Nummer aus und lässt das Wörterbuch wachsen.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

Ein Text darf höchstens 24 Zeichen und 12 verschiedene Zeichen haben. Leerzeichen zählen mit und werden als ␣ gezeigt.

## Baum bauen

Ein **Baum** besteht aus Knoten, die durch Äste verbunden sind. Ganz oben steht die **Wurzel**. Ein Knoten ohne Äste nach unten heißt **Blatt**. Hier trägt jedes Blatt ein Zeichen und seine Anzahl.

So geht es:

1. Zähle, wie oft jedes Zeichen vorkommt. Am Anfang ist jedes Zeichen ein eigener kleiner Baum. Sortiere sie von klein nach groß.
2. Verbinde die **zwei Bäume mit den kleinsten Zahlen**. Der vordere kommt nach links. Der neue Knoten bekommt die Summe.
3. Stelle den neuen Baum wieder an die richtige Stelle, hinter gleich große.
4. Wiederhole das, bis nur ein Baum übrig ist.

Bei ABRAKADABRA ist A = 5, B = 2, R = 2, D = 1, K = 1. Die neuen Knoten sind 2, 4, 6 und 11.

**Die Codes ablesen:** Gehe von der Wurzel zum Blatt. Links bedeutet **0**, rechts bedeutet **1**.

| Zeichen | Anzahl | Code | Bits zusammen |
|---|---|---|---|
| A | 5 | 0 | 5 |
| B | 2 | 110 | 6 |
| R | 2 | 111 | 6 |
| D | 1 | 100 | 3 |
| K | 1 | 101 | 3 |

Zusammen sind es **23 Bits**. Die **feste Länge** gibt jedem Zeichen gleich viele Bits. Bei 5 Zeichen sind das 3 Bits, denn 2 Bits reichen nur für 4 Muster. Macht 11 · 3 = 33 Bits. [Der fertige Baum](?mode=baum&tx=ABRAKADABRA&bm=*)

**Rechentrick:** Addiere die Zahlen in allen neuen Knoten: 2 + 4 + 6 + 11 = 23. Das ist genau die Zahl der Bits.

Die **mittlere Codelänge** sagt, wie viele Bits ein Zeichen im Durchschnitt braucht: 23 : 11 ist etwa **2,09 Bits**.

**Gleichstand:** Haben mehrere Bäume dieselbe Zahl, darfst du wählen. Bei ABRAKADABRA kann man nach dem ersten Schritt auch B mit dem Knoten aus D und K verbinden. Dann lauten die Codes A = 0, R = 10, B = 110, D = 1110, K = 1111. Die Codes sehen anders aus, sind sogar verschieden lang, aber es sind wieder **23 Bits**. [Der andere Baum](?mode=baum&tx=ABRAKADABRA&bm=23154607)

Huffman spart nicht immer viel. Bei MISSISSIPPI sind es 21 statt 22 Bits, bei ABCDABCD gar nichts. [MISSISSIPPI](?mode=baum&tx=MISSISSIPPI&bm=*) · [ABCDABCD](?mode=baum&tx=ABCDABCD&bm=*)

## Codieren und decodieren

**Codieren** heißt hier: Jedes Zeichen durch seinen Code ersetzen und alles aneinanderhängen. Aus ABRAKADABRA wird **01101110101010001101110**. Dazwischen steht keine Lücke.

**Decodieren** heißt, den Text zurückholen. Starte an der Wurzel und gehe Bit für Bit nach links oder rechts. An einem Blatt ist das Zeichen fertig. Dann geht es wieder an der Wurzel los. [Bit für Bit lesen](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=0&cs=0)

Das klappt, weil der Code **präfixfrei** ist: Kein Code ist der Anfang eines anderen. Man nennt das auch Fano-Bedingung. Im Baum stehen die Zeichen nur an den Blättern. Darum kommt man an keinem Zeichen vorbei zu einem anderen.

**Zu kurz** geht nicht gut. Nimmt man die Codes 0, 1, 00, 01 und 10, sind es nur 15 Bits. Aber 0 ist der Anfang von 00 und 01. Zu dieser Bitfolge passen **987 Texte**. Niemand weiß, welcher gemeint war. [Zu kurze Codes](?mode=code&tx=ABRAKADABRA&cc=kurz)

Auch Morsen ist nicht präfixfrei: Ein Punkt ist E, zwei Punkte sind I. Darum braucht man beim Morsen Pausen.

**Ein Bit kippt:** Kippt bei ABRAKADABRA das 5. Bit, wird ABABKADABRA gelesen. Zwei Stellen sind falsch, danach stimmt es wieder. [Bit 5 kippt](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=5&cs=999) Manchmal verschieben sich die Grenzen zwischen den Zeichen. Bei fester Länge bleiben die Grenzen immer an ihrem Platz. [Derselbe Text mit fester Länge](?mode=code&tx=ABRAKADABRA&cc=fest&ce=0&cs=0)

## Vergleich

Hier stellst du nur ein, wie oft die Zeichen A bis F vorkommen. Verglichen werden Bits je Zeichen.

| Verteilung | Anzahlen | feste Länge | Huffman | untere Grenze |
|---|---|---|---|---|
| immer die Hälfte | 16, 8, 4, 2, 1, 1 | 3 | 1,94 | 1,94 |
| ein Zeichen sehr oft | 40, 2, 2, 2, 1, 1 | 3 | 1,38 | 1,03 |
| vier gleich häufig | 10, 10, 10, 10 | 2 | 2 | 2 |
| fast gleich | 12, 11, 10, 9, 8, 7 | 3 | 2,60 | 2,56 |

Je ungleicher die Anzahlen, desto mehr lohnt sich Huffman. [Ein Zeichen sehr oft](?mode=vergleich&vp=schief&v1=40&v2=2&v3=2&v4=2&v5=1&v6=1) · [Fast gleich](?mode=vergleich&vp=leicht&v1=12&v2=11&v3=10&v4=9&v5=8&v6=7)

Die **untere Grenze** heißt **Entropie**. Sie wird aus den Häufigkeiten berechnet. Wer jedes Zeichen einzeln codiert, kommt im Mittel nicht darunter.

**Huffman ist optimal** unter diesen Codes: Kein Code, der jedes Zeichen einzeln durch Bits ersetzt und lesbar bleibt, braucht weniger. Verfahren, die mehrere Zeichen zusammenfassen, können kürzer sein. Ein solches ist LZW.

## LZW: Das Wörterbuch wächst mit

LZW ist nach Lempel, Ziv und Welch benannt. Es gibt nicht einzelnen Zeichen, sondern ganzen Stücken eine Nummer.

1. Am Anfang stehen im Wörterbuch nur die vorkommenden Zeichen, nach dem Alphabet sortiert.
2. Suche ab der aktuellen Stelle das **längste Stück**, das schon im Wörterbuch steht. Gib seine Nummer aus.
3. Trage dieses Stück mit dem nächsten Zeichen als neuen Eintrag ein.
4. Mache hinter dem Stück weiter.

Bei BLABLABLABLABLA entstehen 8 Nummern: 2, 3, 1, 4, 6, 5, 7, 7. Jede Nummer bekommt gleich viele Bits, nämlich so viele, dass die größte hineinpasst. Hier sind es 3 Bits, zusammen **24 Bits** statt 30. [LZW Schritt für Schritt](?mode=lzw&lx=BLABLABLABLABLA&ls=0)

Kurze Texte ohne Wiederholungen werden größer. ZWEIFACH braucht 32 statt 24 Bits. [ZWEIFACH packen](?mode=lzw&lx=ZWEIFACH&ls=999)

Das Wörterbuch muss man nicht mitschicken. Wer entpackt, baut es beim Lesen selbst auf. Nur die Einträge vom Anfang müssen beide kennen.

## Grenzen und Vertiefung

Gezählt werden nur die Bits für den Text. In Wirklichkeit muss der **Baum** oder die Codetabelle mitgeschickt werden, sonst kann niemand die Bits lesen. Bei kurzen Texten kostet das mehr, als man spart. Auch die Start-Einträge von LZW zählen hier nicht mit.

**ZIP** und **PNG** benutzen Deflate: Zuerst werden Wiederholungen gesucht, danach kommt Huffman. **GIF** benutzt LZW. Echte Programme starten dort mit viel mehr Einträgen als hier.

**Ein Sonderfall bei LZW:** Beim Entpacken kann eine Nummer kommen, deren Eintrag noch nicht fertig ist. Bei ABABABAB passiert das mit der 5. Dann gilt: Der Eintrag ist das vorige Stück plus dessen erstes Zeichen, hier AB + A = ABA.

### In Python nachprüfen

Das Programm hält die Bäume in einer Liste und sortiert sie immer wieder. Jeder Baum ist ein Paar aus Anzahl und Codes. Beim Verbinden bekommt links eine 0 davor und rechts eine 1. Ein Text aus nur einem Zeichen wäre ein Sonderfall, den das Programm nicht behandelt.

```python
def huffman(text):
    baeume = []
    for zeichen in sorted(set(text)):
        baeume.append((text.count(zeichen), {zeichen: ""}))
    baeume.sort(key=lambda b: b[0])

    bits = 0
    while len(baeume) > 1:
        n1, links = baeume.pop(0)      # die zwei kleinsten
        n2, rechts = baeume.pop(0)
        neu = {}
        for z in links:
            neu[z] = "0" + links[z]
        for z in rechts:
            neu[z] = "1" + rechts[z]
        bits += n1 + n2                # Rechentrick
        baeume.append((n1 + n2, neu))
        baeume.sort(key=lambda b: b[0])
    return baeume[0][1], bits

text = "ABRAKADABRA"
codes, bits = huffman(text)
for zeichen in sorted(codes):
    print(zeichen, codes[zeichen])
print("".join(codes[z] for z in text))
print(bits, "Bits")
```

```text
A 0
B 110
D 100
K 101
R 111
01101110101010001101110
23 Bits
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Jedes Zeichen braucht gleich viele Bits.“ | Häufige Zeichen dürfen kürzere Codes haben. |
| „Noch kürzere Codes sind noch besser.“ | Der Code muss eindeutig lesbar bleiben. |
| „Zwischen den Codes braucht man Lücken.“ | Ein präfixfreier Code braucht keine. |
| „Es gibt nur einen richtigen Huffman-Baum.“ | Bei Gleichstand gibt es mehrere, mit gleich vielen Bits. |
| „Huffman spart immer.“ | Bei gleich häufigen Zeichen oft wenig oder nichts. |
| Die größten Zahlen zuerst verbinden | Immer die zwei kleinsten. |
| Nur die Blätter verbinden | Auch neue Knoten kommen wieder an die Reihe. |
| Den Baum vergessen | Ohne Baum kann niemand die Bits lesen. |

## Aufgaben

Überlege oder rechne zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“. Bei Gleichstand können deine Codes anders aussehen und trotzdem richtig sein. Die Zahl der Bits muss aber stimmen.

**Grundniveau**

**1. Erst vorhersagen.** Welches Zeichen in ANANAS bekommt den kürzesten Code? Wie viele Bits braucht dann das ganze Wort? [Zur Aufgabe](?mode=baum&tx=ANANAS&_hide=1)

<details><summary>Lösung</summary>

**A** bekommt 1 Bit, denn es kommt dreimal vor. S und N bekommen 2 Bits, zum Beispiel A = 0, S = 10, N = 11. Zusammen sind es **9 Bits** statt 12.

</details>

**2. Baum bauen.** Baue den Baum für ERDBEERE. Wie viele Bits sparst du gegenüber der festen Länge? [Zur Aufgabe](?mode=baum&tx=ERDBEERE&_hide=1)

<details><summary>Lösung</summary>

Die neuen Knoten sind 2, 4 und 8, zusammen **14 Bits**. Die feste Länge braucht 8 · 2 = 16 Bits. Du sparst **2 Bits**.

</details>

**3. Codieren.** Schreibe KAKAO mit den Codes aus der Tabelle. Wie viele Bits sind das? [Zur Aufgabe](?mode=code&tx=KAKAO&cc=huffman&_hide=1)

<details><summary>Lösung</summary>

Mit K = 0, O = 10, A = 11 entsteht **01101110**, das sind **8 Bits**.

</details>

**4. Erst vorhersagen.** Beim Wort BANANE kippt das 1. Bit. Was wird gelesen? [Zur Aufgabe](?mode=code&tx=BANANE&cc=huffman&ce=1&cs=999&_hide=1)

<details><summary>Lösung</summary>

**AANANE.** Aus 00 (B) wird 10 (A). Alle anderen Zeichen bleiben richtig.

</details>

**5. Erst vorhersagen.** Vier Zeichen kommen gleich oft vor. Wie viel spart Huffman gegenüber der festen Länge? [Zur Aufgabe](?mode=vergleich&vp=gleich&v1=10&v2=10&v3=10&v4=10&v5=0&v6=0&_hide=1)

<details><summary>Lösung</summary>

**Nichts.** Jedes Zeichen bekommt 2 Bits. Auch die feste Länge ist 2.

</details>

**6. LZW.** Packe BLABLA mit LZW. Am Anfang gilt 1 = A, 2 = B, 3 = L. Welche Nummern gibst du aus? [Zur Aufgabe](?mode=lzw&lx=BLABLA&ls=0&_hide=1)

<details><summary>Lösung</summary>

**2, 3, 1, 4, 1.** Neu ins Wörterbuch kommen BL = 4, LA = 5, AB = 6 und BLA = 7.

</details>

**Erhöhtes Niveau**

**7. Bits berechnen.** Wie viele Bits braucht RHABARBERBAR mit Huffman? Wie groß ist die mittlere Codelänge? [Zur Aufgabe](?mode=baum&tx=RHABARBERBAR&_hide=1)

<details><summary>Lösung</summary>

Die neuen Knoten sind 2, 5, 7 und 12, zusammen **26 Bits** statt 36. Im Mittel sind das 26 : 12, also etwa **2,17 Bits** je Zeichen.

</details>

**8. Zu kurze Codes.** ABCA wird mit A = 0, B = 1, C = 00 geschrieben. Wie viele Texte passen zu den Bits? Schreibe alle auf. [Zur Aufgabe](?mode=code&tx=ABCA&cc=kurz&_hide=1)

<details><summary>Lösung</summary>

Die Bits sind 01000. Es passen **3 Texte**: ABCA, ABAC und ABAAA.

</details>

**9. Erst vorhersagen.** Bei MISSISSIPPI kippt das 1. Bit. Ist nur ein Zeichen falsch? [Zur Aufgabe](?mode=code&tx=MISSISSIPPI&cc=huffman&ce=1&cs=999&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Gelesen wird SSSISSISSIPPI. Aus dem M mit 3 Bits werden drei S mit je 1 Bit. Danach passt das Lesen wieder, aber alles ist um zwei Stellen verschoben. 11 Stellen sind falsch.

</details>

**10. Erst vorhersagen.** Ein Zeichen kommt 40-mal vor, die anderen fünf selten. Spart Huffman mehr oder weniger als die Hälfte? [Zur Aufgabe](?mode=vergleich&vp=schief&v1=40&v2=2&v3=2&v4=2&v5=1&v6=1&_hide=1)

<details><summary>Lösung</summary>

**Mehr als die Hälfte.** Im Mittel sind es 1,38 statt 3 Bits, das sind 54 % weniger.

</details>

**11. Mittlere Codelänge.** A kommt 20-mal vor, B, C und D je 5-mal. Berechne die mittlere Codelänge von Hand. [Zur Aufgabe](?mode=vergleich&v1=20&v2=5&v3=5&v4=5&v5=0&v6=0&_hide=1)

<details><summary>Lösung</summary>

A bekommt 1 Bit, ein Zeichen 2 Bits und zwei Zeichen 3 Bits: 20 + 10 + 15 + 15 = 60 Bits. 60 : 35 ist etwa **1,71 Bits** statt 2.

</details>

**12. Erst vorhersagen.** Wird ABABABAB mit LZW kleiner oder größer? Am Anfang gilt 1 = A, 2 = B. [Zur Aufgabe](?mode=lzw&lx=ABABABAB&ls=0&_hide=1)

<details><summary>Lösung</summary>

**Größer.** Die Nummern sind 1, 2, 3, 5, 2, je 3 Bits, zusammen 15 Bits. Ungepackt sind es 8 Bits, denn bei zwei Zeichen reicht 1 Bit. Die Nummer 5 ist der Sonderfall aus der Vertiefung.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Kleinere Dateien brauchen weniger Speicher und sind schneller verschickt. Huffman steckt als ein Schritt in vielen Verfahren, etwa in ZIP, in PNG und meist auch in JPEG. Das Verfahren ist verlustfrei: Nach dem Entpacken ist alles genau wie vorher. Die Idee hilft auch im Alltag: Was man oft braucht, soll schnell gehen.

## Unplugged

**Baum auf dem Tisch:** Wählt ein kurzes Wort. Schreibt jedes Zeichen mit seiner Anzahl auf einen Zettel. Legt immer die zwei kleinsten Zettel zusammen und schreibt die Summe auf einen neuen. Verbindet sie mit Schnüren, bis ein Baum entsteht. Addiert am Ende alle neuen Zettel.

**Geheime Bitpost:** Eine Gruppe codiert ein Wort mit ihrem Baum und gibt Bits und Baum weiter. Die andere Gruppe liest das Wort. Was passiert, wenn der Baum fehlt? Was, wenn jemand heimlich ein Bit ändert?

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 9 bis 13. Baum bauen, Codieren und Vergleich passen ab Klasse 9. Entropie, Fehlerfortpflanzung und LZW eignen sich eher für die Oberstufe.

**Lernziele:**

1. Häufigkeiten zählen und den Huffman-Baum Schritt für Schritt bauen.
2. Codes am Baum ablesen, einen Text codieren und Bit für Bit decodieren.
3. Begründen, warum ein Code mit verschieden langen Wörtern präfixfrei sein muss.
4. Die mittlere Codelänge berechnen und mit der festen Codelänge vergleichen.
5. Vertiefung: erklären, wie bei LZW ein Wörterbuch mitwächst.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): Morsealphabet ansehen. Warum ist E so kurz?
2. Baum bauen (25 min): ABRAKADABRA selbst bauen, Aufgaben 1, 2 und 7.
3. Codieren und decodieren (25 min): Aufgaben 3, 4 und 8. Dann den Begriff präfixfrei festhalten.
4. Vergleich (15 min): erst vermuten, dann Aufgaben 5, 10 und 11.
5. Abschluss (15 min): Grenzen besprechen (Baum mitschicken, ZIP, PNG), als Vertiefung LZW mit Aufgabe 6.

**Differenzierung:** Wer wenig Vorwissen hat, baut Bäume mit vier oder fünf Zeichen und nutzt „Nächster Schritt“ zum Kontrollieren. Schnelle Gruppen suchen zwei verschiedene richtige Bäume zum selben Text. Sie bearbeiten Aufgabe 9 und 12 und erklären den Sonderfall bei LZW.

**Typische Schwierigkeiten:** Nach dem ersten Schritt werden neue Knoten nicht mitsortiert. Links und rechts werden beim Ablesen vertauscht oder der Weg wird vom Blatt aus notiert. Bei Gleichstand wird ein anderer Baum für falsch gehalten. Es hilft, die Zahl der Bits zu vergleichen statt der Codes. Die Bits für den Baum werden vergessen. Die mittlere Codelänge wird als Mittel der Codelängen ohne Häufigkeiten berechnet.
