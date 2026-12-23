---
description: "Wie Texte zu Bits werden: ASCII-Tabelle, Bitstrom, Unicode und UTF-8, Zeichensalat durch die falsche Tabelle und Aufgaben zum Selbstrechnen."
---

## Jeder Buchstabe ist eine Zahl

Du tippst „Hallo“ und siehst Buchstaben. Gespeichert werden aber nur Zahlen, und die wieder als **Bits**, also als Nullen und Einsen. Damit beides zusammenpasst, braucht es eine Vereinbarung: eine Tabelle, die jedem Zeichen eine Nummer gibt. Die älteste, die du kennen solltest, heißt **ASCII**.

Der Weg ist immer derselbe: **Zeichen → Nummer → Bits**. Aus A wird die 65, aus der 65 wird `0100 0001`. Ein Paket aus 8 Bit heißt **Byte**. Wie man mit Nullen und Einsen Zahlen schreibt, übst du bei den [Binärzahlen](../binaerzahlen/). Du brauchst hier die Stellenwerte bis 128.

[ASCII](?mode=ascii) · [Bitstrom](?mode=strom) · [Unicode](?mode=unicode) · [Falsch gelesen](?mode=falsch) · [Selbst codieren](?mode=selbst) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **ASCII:** Tippe bei „Text“ etwas ein. Tippst du ein Zeichen an, siehst du seine Nummer und seine 8 Bit. Du kannst einzelne Bits umschalten oder in der Tabelle ein anderes Zeichen wählen. Es gibt die Knöpfe „Voriges Zeichen“, „Nächstes Zeichen“ und „Groß ↔ klein“.
- **Bitstrom:** Die Bits kommen ohne Lücken an. Stelle bei „Erster Schnitt nach … Bits“ und „Bits je Zeichen“ ein, wo geschnitten wird, oder nutze „← Schnitt“ und „Schnitt →“.
- **Unicode:** Hänge Zeichen an und tippe sie an. Du siehst die Nummer, die Bytes in UTF-8 und den Platzbedarf in mehreren Codierungen.
- **Falsch gelesen:** Wähle bei „Schreiben mit“ und „Lesen mit“ eine Tabelle. Mit „Tabellen tauschen“, „Mit der richtigen Tabelle lesen“ und „Fehlendes Byte zurück“ gehst du weiter. Tippst du ein Byte an, geht es verloren.
- **Selbst codieren:** Unter „Richtung“ und „Wort“ suchst du dir die Aufgabe aus. Du stellst die Bits zu einem Buchstaben ein oder liest sie. „Von vorn“ beginnt neu. Zum Ausprobieren: [HALLO in Bits](?mode=selbst&dr=hin&wo=0) · [R2D2 in Bits](?mode=selbst&dr=hin&wo=3) · [Bits lesen](?mode=selbst&dr=zurueck&wo=1)
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Du tippst eine Antwort an oder trägst bei „Deine Antwort“ eine Zahl ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Die ASCII-Tabelle

ASCII hat **128 Zeichen** mit den Nummern 0 bis 127. Dafür reichen 7 Bit, denn 2⁷ = 128. Gespeichert wird jedes Zeichen in einem Byte, das vorderste Bit ist dabei 0.

| Nummern | Was steht dort? |
|---|---|
| 0 bis 31 und 127 | Steuerzeichen, zum Beispiel Zeilenwechsel (10) und Tabulator (9) |
| 32 | Leerzeichen |
| 48 bis 57 | Ziffern 0 bis 9 |
| 65 bis 90 | Großbuchstaben A bis Z |
| 97 bis 122 | Kleinbuchstaben a bis z |
| dazwischen | Satzzeichen und Sonderzeichen wie `!`, `?`, `@` oder `_` |

Die Buchstaben liegen **hintereinander**. Du musst dir nur drei Startwerte merken: **A = 65**, **a = 97**, **0 = 48**. Willst du wissen, welche Nummer E hat, zählst du von A vier Schritte weiter: 65 + 4 = 69.

### Groß und klein: ein einziges Bit

A ist `0100 0001`, a ist `0110 0001`. Die beiden Bytes unterscheiden sich nur im Bit mit dem Wert 32. Deshalb ist a = 65 + 32 = 97. Schaltest du dieses Bit um, wird aus jedem Großbuchstaben der Kleinbuchstabe und umgekehrt. [A umschalten](?mode=ascii&ta=A&ai=0)

### Ziffernzeichen sind keine Zahlen

Das **Zeichen** 7 hat die Nummer 55, nicht 7. Das Byte `0011 0111` steht für das Zeichen, das du auf dem Bildschirm siehst. Die **Zahl** 7 wäre `0000 0111`, und das ist in ASCII ein Steuerzeichen. Um aus dem Code den Wert zu bekommen, ziehst du 48 ab. [Das Zeichen 7](?mode=ascii&ta=7%20Tage&ai=0)

Auch das Leerzeichen ist ein Zeichen. Es hat die Nummer 32. Ohne diese Nummer klebten die Wörter zusammen. [Leerzeichen ansehen](?mode=ascii&ta=Hi%20Bo&ai=2)

Die ersten 32 Nummern drucken nichts. Sie geben Befehle: LF (10) beginnt eine neue Zeile, TAB (9) springt ein Stück weiter. Die Simulation zeigt sie als Kürzel. [Tabelle von vorn](?mode=ascii&ta=Ab&pg=1)

## Bits ohne Lücken

In einer Datei oder auf einer Leitung stehen die Bits dicht an dicht. Zwischen zwei Zeichen ist keine Lücke. Für „HALLO“ sind das 40 Bit:

`0100100001000001010011000100110001001111`

Lesen kannst du das nur, wenn du weißt, **wo du anfängst** und **wie viele Bit zu einem Zeichen gehören**. Ohne diese Vereinbarung sind es nur Nullen und Einsen. Schneidest du richtig, also ab dem ersten Bit in Stücke zu 8, kommt HALLO heraus. Beginnst du erst nach 3 Bit, erhältst du `B`, ein Steuerzeichen (LF), `b`, `b` und einen Rest. [Falscher Anfang](?mode=strom&tb=HALLO&bs=3&bl=8) · [Richtiger Anfang](?mode=strom&tb=HALLO&bs=0&bl=8)

Auch die Länge muss stimmen. Liest du dieselben Bits in Stücken zu 7, entstehen `$`, ein Steuerzeichen, `)`, `D`, `b` und ein Rest. [Mit 7 Bit gelesen](?mode=strom&tb=HALLO&bs=0&bl=7)

## Mehr als 128 Zeichen: Latin-1 und Unicode

ASCII wurde für englische Texte gemacht. Ein `ä`, `ß` oder `€` fehlt. Ein Byte hat aber 256 Möglichkeiten, also nutzte man die freien 128 Werte. Weil jede Region andere Zeichen brauchte, gab es viele verschiedene Tabellen. In Westeuropa war **Latin-1** (ISO 8859-1) verbreitet. Die Nummern 0 bis 127 sind wie in ASCII, ab 160 folgen weitere Zeichen, zum Beispiel `ä` = 228. Die Nummern 128 bis 159 sind in Latin-1 Steuerzeichen; die Simulation zeigt sie als `□`.

**Unicode** ist eine einzige große Tabelle für die Schriften der Welt, für Zeichen wie π und für Emojis. Jedes Zeichen bekommt eine Nummer, den **Codepunkt**. Man schreibt ihn hexadezimal mit `U+` davor: `ä` ist U+00E4 (= 228), `€` ist U+20AC (= 8364), 😀 ist U+1F600. Die ersten 128 Codepunkte sind ASCII, die ersten 256 entsprechen Latin-1.

Wichtig: Unicode sagt nur, **welche Nummer** ein Zeichen hat. Wie diese Nummer in Bytes gespeichert wird, legt eine **Codierung** fest. [A, ä, €, 😀 vergleichen](?mode=unicode&tu=A%C3%A4%E2%82%AC%F0%9F%98%80&ui=3)

## UTF-8: ein bis vier Byte

**UTF-8** ist heute die häufigste Codierung. Häufige Zeichen bekommen wenige Byte, seltene mehr. Das erste Byte sagt an seinen vorderen Bits, wie viele Byte das Zeichen hat. Jedes weitere Byte beginnt mit `10`.

| Codepunkte | Byte | Aufbau | Nutzbits |
|---|---|---|---|
| U+0000 bis U+007F | 1 | `0xxxxxxx` | 7 |
| U+0080 bis U+07FF | 2 | `110xxxxx 10xxxxxx` | 11 |
| U+0800 bis U+FFFF | 3 | `1110xxxx 10xxxxxx 10xxxxxx` | 16 |
| U+10000 bis U+10FFFF | 4 | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` | 21 |

Die festen Anfänge heißen **Kennungen**. Die Stellen mit x nehmen den Codepunkt in Binärschreibweise auf, von links nach rechts, vorne mit Nullen aufgefüllt. (Der Bereich U+D800 bis U+DFFF ist reserviert und wird nicht als Zeichen codiert.)

### Beispiel ä (U+00E4)

1. 228 liegt zwischen 128 und 2047, also 2 Byte mit zusammen 11 Nutzbits.
2. 228 binär mit 11 Stellen: `000 1110 0100`.
3. Aufteilen in 5 und 6 Bit: `00011` und `100100`.
4. Kennungen davor: `110`+`00011` = `1100 0011` = **C3**, `10`+`100100` = `1010 0100` = **A4**.

`ä` ist in UTF-8 also `C3 A4`, in Latin-1 nur `E4`. [ä im Detail](?mode=unicode&tu=%C3%A4&ui=0)

### Beispiel € (U+20AC)

1. 8364 liegt zwischen 2048 und 65535, also 3 Byte mit zusammen 16 Nutzbits.
2. 8364 binär mit 16 Stellen: `0010 0000 1010 1100`.
3. Aufteilen in 4, 6 und 6 Bit: `0010`, `000010`, `101100`.
4. Kennungen davor: `1110 0010`, `1000 0010`, `1010 1100`, also **E2 82 AC**. [Das € im Detail](?mode=unicode&tu=%E2%82%AC&ui=0)

Zeichen aus ASCII brauchen in UTF-8 nur ein Byte, und zwar dasselbe wie in ASCII. Ein alter ASCII-Text ist deshalb auch gültiges UTF-8.

## Zeichensalat

Ein Text ist eine Folge von Bytes. Die Bytes sagen nicht selbst, mit welcher Tabelle man sie lesen soll. Stimmen Schreiben und Lesen nicht überein, entsteht **Zeichensalat**. Die Datei ist dabei nicht kaputt.

**UTF-8 geschrieben, als Latin-1 gelesen:** Latin-1 macht aus jedem Byte ein Zeichen. Aus `ä` (`C3 A4`) werden `Ã` und `¤`, aus „Käse süß“ wird „KÃ¤se sÃ¼Ã□“. [Salat ansehen](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=latin1) · [Richtig gelesen](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=utf8)

**Latin-1 geschrieben, als UTF-8 gelesen:** „Grüße“ hat die Bytes `47 72 FC DF 65`. `FC` ist in UTF-8 nie erlaubt. `DF` kündigt ein zweites Byte mit der Kennung `10` an, doch es folgt `65`. Beide ergeben das **Ersatzzeichen** `�`: „Gr��e“. [Woher das � kommt](?mode=falsch&tf=Gr%C3%BC%C3%9Fe&wr=latin1&rd=utf8)

**Ein Zeichen fehlt in der Tabelle:** Latin-1 kennt kein `€`. Schreibst du „5 €“ damit, wird ein `?` gespeichert. Das Zeichen ist dann wirklich verloren, auch wenn du später richtig liest. [€ in Latin-1](?mode=falsch&tf=5%20%E2%82%AC&wr=latin1&rd=latin1)

### Ein Byte geht verloren

Lässt du in UTF-8 ein Byte weg, trifft es nur ein Zeichen. Start- und Folgebytes haben verschiedene Kennungen, deshalb findet das Leseprogramm am nächsten Startbyte wieder hinein. Je nach Byte kann dort ein oder mehrmals `�` stehen. Bei Latin-1 fehlt einfach das eine Zeichen. [Byte verlieren](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=utf8&fx=2)

**In der Praxis:** Webseiten geben ihre Codierung an, zum Beispiel mit `<meta charset="utf-8">` im Kopf der Seite. Fehlt die Angabe oder ist sie falsch, siehst du Zeichensalat. E-Mails und Dateien brauchen dieselbe Vereinbarung.

## Grenzen und Vertiefung

### UTF-16, UTF-32 und die Bytereihenfolge

UTF-32 nimmt für jeden Codepunkt 4 Byte. UTF-16 nimmt 2 Byte für Codepunkte bis U+FFFF und 4 Byte (ein **Ersatzpaar**) für alle darüber. Bei 2 oder 4 Byte muss zusätzlich feststehen, welches Byte zuerst kommt. `€` kann in UTF-16 als `20 AC` (höherwertiges Byte zuerst, „big endian“) oder als `AC 20` („little endian“) stehen. Dafür gibt es das **BOM** (Byte Order Mark, U+FEFF) am Dateianfang: `FE FF` heißt big endian, `FF FE` heißt little endian. UTF-8 kennt keine Bytereihenfolge; manche Programme schreiben dort trotzdem die Kennzeichnung `EF BB BF` an den Anfang. Die Simulation rechnet UTF-16 und UTF-32 ohne BOM, höherwertiges Byte zuerst.

### Windows-1252

Die Tabelle **Windows-1252** sieht fast wie Latin-1 aus. Sie weicht aber im Bereich 128 bis 159 ab: Dort stehen bei ihr 27 druckbare Zeichen statt Steuerzeichen, zum Beispiel `€` mit dem Byte `80`. Browser lesen sogar Seiten, die als Latin-1 gekennzeichnet sind, nach Windows-1252. Die Simulation bietet nur das reine Latin-1 an.

### Zusammengesetzte Zeichen

Was du als **ein** Zeichen siehst, können mehrere Codepunkte sein. Das Familien-Emoji 👩‍👧‍👦 besteht aus 5 Codepunkten: Frau, Verbinder, Mädchen, Verbinder, Junge. In UTF-8 sind das 18 Byte. Genauso kann ein `ä` auch aus `a` und einem eigenen Akzentzeichen bestehen. [Familie zerlegen](?mode=unicode&tu=%F0%9F%91%A9%E2%80%8D%F0%9F%91%A7%E2%80%8D%F0%9F%91%A6&ui=0)

Ob dein Gerät das Emoji als eine Familie oder als drei Figuren zeigt, hängt von seiner Schrift ab. Übertragen werden nur die Nummern.

### In Python nachprüfen

`ord` liefert die Nummer eines Zeichens, `chr` das Zeichen zu einer Nummer, `.encode("utf-8")` die Bytes.

```python
for zeichen in "Aä€":
    daten = zeichen.encode("utf-8")
    print(zeichen, ord(zeichen), len(daten), daten.hex(" ").upper())
print(chr(8364), chr(ord("A") + 32))
print("Käse".encode("utf-8").decode("latin-1"))
```

```text
A 65 1 41
ä 228 2 C3 A4
€ 8364 3 E2 82 AC
€ a
KÃ¤se
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Der Computer speichert Buchstaben.“ | Er speichert Zahlen. Die Tabelle macht Zeichen daraus. |
| Das Zeichen 7 mit der Zahl 7 verwechseln | Das Zeichen hat die Nummer 55. |
| „Ein Zeichen ist immer ein Byte.“ | In UTF-8 sind es 1 bis 4 Byte. |
| Unicode und UTF-8 gleichsetzen | Unicode nummeriert, UTF-8 speichert die Nummer in Byte. |
| Bei Zeichensalat die Datei für kaputt halten | Meist ist nur die falsche Tabelle gewählt. |
| Glauben, man sehe den Bits den Anfang an | Anfang und Länge müssen vereinbart sein. |
| Bei UTF-8 die Kennungen mitrechnen | Nur die x-Stellen gehören zum Codepunkt. |

## Aufgaben

Überlege zuerst, dann öffne den Link und prüfe. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Codes suchen.** Welche Nummern haben die fünf Zeichen in „Ada 9“? [Zur Aufgabe](?mode=ascii&ta=Ada%209&_hide=1)

<details><summary>Lösung</summary>

`A` = 65, `d` = 100, `a` = 97, Leerzeichen = 32, `9` = 57. Rechnung: d ist drei Schritte hinter a, 97 + 3 = 100. 9 steht neun Schritte hinter der 0, 48 + 9 = 57.

</details>

**2. Erst vorhersagen.** `K` hat die Nummer 75. Welches Zeichen entsteht, wenn du das Bit mit dem Wert 32 umschaltest? Und welches, wenn du stattdessen nur das Bit mit dem Wert 1 umschaltest? [Zur Aufgabe](?mode=ascii&ta=K&_hide=1)

<details><summary>Lösung</summary>

`K` = `0100 1011`. Mit dem Bit 32 wird daraus 107, also `k`. Ohne das Bit 1 wird daraus 74, also `J`.

</details>

**3. Bits lesen.** Übersetze das Wort mit fünf Buchstaben, das in Bits vorliegt. [Zum Wort](?mode=selbst&dr=zurueck&wo=2&_hide=1)

<details><summary>Lösung</summary>

`0100 1011`, `0100 0001`, `0101 0100`, `0101 1010`, `0100 0101` sind 75, 65, 84, 90, 69: **KATZE**.

</details>

**4. Platz.** Wie viele Byte braucht der Satz `Ben ist 11.` in ASCII?

<details><summary>Lösung</summary>

**11 Byte.** Jedes Zeichen zählt, auch die zwei Leerzeichen und der Punkt. Die Zahl 11 steht als zwei Zeichen (`49 49`).

</details>

**5. Erst vorhersagen.** Die Bits von `AB` werden in Stücke zu 7 statt zu 8 geschnitten, ab dem ersten Bit. Was liest man? [Zur Aufgabe](?mode=strom&tb=AB&bs=0&bl=7&_hide=1)

<details><summary>Lösung</summary>

`AB` sind die Bits `01000001 01000010`. In 7er-Stücken: `0100000` = 32 (Leerzeichen), `1010000` = 80 (`P`). Zwei Bit (`10`) bleiben übrig.

</details>

**6. Zeichen oder Zahl?** Eine Datei enthält den Text `12` in ASCII. Welche zwei Byte stehen darin, dezimal?

<details><summary>Lösung</summary>

**49 und 50.** Die Ziffer 1 ist 48 + 1, die 2 ist 48 + 2. Die Zahl 12 selbst wäre ein einziges Byte mit dem Wert 12.

</details>

**Erhöhtes Niveau**

**7. UTF-8 von Hand.** Bestimme die Bytes von `ö` (U+00F6) in UTF-8. [Zur Aufgabe](?mode=unicode&tu=%C3%B6&_hide=1)

<details><summary>Lösung</summary>

246 = `000 1111 0110`, aufgeteilt `00011` und `110110`. Mit Kennungen: `1100 0011 1011 0110` = **C3 B6**.

</details>

**8. Erst vorhersagen.** „Tür“ wird in UTF-8 gespeichert und als Latin-1 gelesen. Was erscheint? [Zur Aufgabe](?mode=falsch&tf=T%C3%BCr&wr=utf8&rd=latin1&_hide=1)

<details><summary>Lösung</summary>

**TÃ¼r.** Die Bytes sind `54 C3 BC 72`. In Latin-1 ist `C3` das `Ã` und `BC` das `¼`.

</details>

**9. Umgekehrt.** „Maß“ wird in Latin-1 gespeichert und als UTF-8 gelesen. Was erscheint und warum? [Zur Aufgabe](?mode=falsch&tf=Ma%C3%9F&wr=latin1&rd=utf8&_hide=1)

<details><summary>Lösung</summary>

**Ma�.** Die Bytes sind `4D 61 DF`. `DF` ist ein Startbyte für 2 Byte, aber es folgt kein weiteres. Deshalb erscheint das Ersatzzeichen.

</details>

**10. Byte verloren.** Der Text `5€` steht in UTF-8 da. Das Byte `E2` geht verloren. Wie viele `�` erscheinen? [Zur Aufgabe](?mode=falsch&tf=5%E2%82%AC&wr=utf8&rd=utf8&fx=1&_hide=1)

<details><summary>Lösung</summary>

**Zwei.** Übrig sind `35 82 AC`. `82` und `AC` sind Folgebytes ohne Startbyte, jedes wird zu einem eigenen Ersatzzeichen: `5��`.

</details>

**11. Größe.** Wie viele Byte braucht `Öl 5 €` in UTF-8? [Zur Aufgabe](?mode=unicode&tu=%C3%96l%205%20%E2%82%AC&_hide=1)

<details><summary>Lösung</summary>

`Ö` 2, `l` 1, Leerzeichen 1, `5` 1, Leerzeichen 1, `€` 3: **9 Byte**.

</details>

**12. Rückwärts rechnen.** In UTF-8 stehen die Bytes `CE A9`. Welcher Codepunkt ist das?

<details><summary>Lösung</summary>

`CE` = `1100 1110`, `A9` = `1010 1001`. Ohne die Kennungen bleiben `01110` und `101001`, zusammen `011 1010 1001` = 937 = **U+03A9**, das griechische Omega (Ω).

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Jede Textnachricht, jede Webseite und jede Datei mit Namen besteht aus codierten Zeichen. Wenn in einer Liste „MÃ¼ller“ statt „Müller“ steht, weißt du jetzt, wo der Fehler liegt: Beim Übergeben zwischen zwei Programmen stimmt die Tabelle nicht. Auch beim Programmieren mit Texten, bei Passwortfeldern mit Längengrenze oder beim Speicherplatz zählt, ob man Zeichen oder Byte meint. Bilder werden ebenfalls zu Zahlen; das zeigt [Pixel, Auflösung und Farben](../pixel-aufloesung-farben/).

## Unplugged

**Geheimzettel aus Bits:** Jedes Kind schreibt ein kurzes Wort als Bytes auf einen Streifen, ohne Lücken. Die Person daneben schneidet den Streifen in Stücke zu 8 und liest ihn mit der ASCII-Tabelle. Danach schneidet jemand absichtlich nach dem dritten Bit: Was kommt heraus? Mit zwei verschiedenen Tabellen (zum Beispiel eine erfundene Klassentabelle mit anderen Nummern) lässt sich auch Zeichensalat nachstellen.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 11. Die Ansichten „ASCII“, „Bitstrom“ und „Selbst codieren“ sind ohne Vorwissen nutzbar, wenn die Stellenwerte bis 128 bekannt sind. UTF-8, Zeichensalat und UTF-16 passen ab höheren Klassen.

**Lernziele:**

1. Einen Text mit der ASCII-Tabelle in Zahlen und Bits übersetzen und zurück.
2. Den Aufbau der Tabelle nutzen: Buchstaben hintereinander, ein Bit für groß und klein, Ziffernzeichen ungleich Zahlenwert.
3. Codepunkt und Codierung unterscheiden und den Platz eines Zeichens in UTF-8 begründen.
4. Zeichensalat erklären: Die Bytes stimmen, die Tabelle zum Lesen nicht.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): „Was speichert ein Computer, wenn ich A tippe?“ Vermutungen sammeln.
2. ASCII (20 min): Ansicht „ASCII“, Aufgaben 1 und 2.
3. Bitstrom (15 min): Unplugged oder Ansicht „Bitstrom“, Aufgabe 5.
4. Unicode und UTF-8 (25 min): Beispiele ä und € gemeinsam, dann Aufgabe 7.
5. Zeichensalat (15 min): Ansicht „Falsch gelesen“, Aufgaben 8 und 9.
6. Abschluss (5 min): Merksatz „Bytes allein sagen nicht, welche Tabelle gilt.“

**Differenzierung:** Wer wenig Vorwissen hat, arbeitet mit „Selbst codieren“ und den Aufgaben 1 bis 4. Schnelle Gruppen rechnen UTF-8 mit drei Byte, lösen die Aufgaben 10 und 12 und lesen die Abschnitte zu UTF-16 und zusammengesetzten Zeichen.

**Typische Schwierigkeiten:** Zeichen und Zahlenwert werden verwechselt, die Kennungen in UTF-8 werden mitgerechnet, und „ein Zeichen ist ein Byte“ wird lange beibehalten. Auch Zeichensalat wird oft als Beschädigung der Datei gedeutet. Die Ansicht „Falsch gelesen“ zeigt, dass die Bytes dieselben bleiben.
