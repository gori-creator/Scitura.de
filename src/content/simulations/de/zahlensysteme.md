---
description: "Bündeln, Stellenwerte zur Basis 2 bis 16, Umrechnen Schritt für Schritt sowie römische, ägyptische, babylonische und Maya-Zahlen. Mit Aufgaben in zwei Niveaus."
---

## Worum geht es?

Eine **Zahl** ist eine Anzahl, zum Beispiel so viele Dinge, wie du an zwei Händen Finger hast. Die **Schreibweise** ist nur die Art, sie aufzuschreiben: 10, X, ein Bügel in Hieroglyphen oder $1010_2$ meinen dieselbe Zahl. In dieser Simulation lernst du, wie verschiedene Schreibweisen aufgebaut sind.

## Bündeln

Viele Dinge zählt man leichter, wenn man sie **bündelt**. Immer gleich viele kommen in ein Päckchen, gleich viele Päckchen in eine Kiste und so weiter. Wie viele zusammenkommen, legt die **Basis** fest.

Bei 47 Dingen und der Basis 10 erhält man 4 Päckchen und 7 Einzelne. Bei der Basis 2 bündelt man immer zwei: aus 13 Dingen werden 1 große Kiste (8), 1 Kiste (4), kein Päckchen (2) und 1 Einzelnes, also $13 = 1101_2$.

Im Alltag findest du Bündel zu 10 (Zehnerkarton), zu 12 (Dutzend) oder zu 60 (Minuten in einer Stunde).

## Stellenwertsysteme

In einem Stellenwertsystem hängt der Wert einer Ziffer von ihrem **Platz** ab. Zur Basis $b$ sind die Stellen von rechts nach links

$$b^0 = 1,\quad b^1 = b,\quad b^2,\quad b^3,\ \dots$$

Es gibt die Ziffern $0$ bis $b-1$. Reichen die zehn Ziffern nicht, nimmt man Buchstaben: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.

Die tiefgestellte Zahl nennt die Basis. Ohne Angabe ist das Zehnersystem gemeint. Eine Zahl in einer anderen Basis liest man **Ziffer für Ziffer**: $101_2$ liest man „eins-null-eins zur Basis zwei“ und nicht „hunderteins“.

Die Null ist wichtig: In 205 hält sie die Zehnerstelle frei. Ohne sie stünde dort 25.

Mehr zum Zehnersystem findest du bei [Stellenwerte und Runden](../stellenwerte-runden/).

## Umrechnen

### Von einer anderen Basis ins Zehnersystem

Man multipliziert jede Ziffer mit ihrem Stellenwert und addiert:

$$1234_5 = 1 \cdot 125 + 2 \cdot 25 + 3 \cdot 5 + 4 \cdot 1 = 194.$$

Oder man rechnet Ziffer für Ziffer: „bisheriges Ergebnis mal Basis, plus nächste Ziffer“.

### Vom Zehnersystem in eine andere Basis

**Teilen mit Rest:** Man teilt immer wieder durch die Basis und schreibt die Reste auf. Von unten nach oben gelesen ergeben sie die Ziffern.

$$\begin{gathered} 13 : 2 = 6 \text{ Rest } 1 \\ 6 : 2 = 3 \text{ Rest } 0 \\ 3 : 2 = 1 \text{ Rest } 1 \\ 1 : 2 = 0 \text{ Rest } 1 \\ 13 = 1101_2 \end{gathered}$$

**Größte Potenz zuerst:** Man fragt, wie oft die größte Potenz in die Zahl passt, und macht mit dem Rest weiter. Für 100 zur Basis 8 ist das $1 \cdot 64$, dann $4 \cdot 8$, dann $4 \cdot 1$, also $100 = 144_8$.

Warum man beim Teilen mit Rest Stellen erhält, hat mit Teilern und Resten zu tun. Dazu passt [Primfaktoren und Teilbarkeit](../primfaktoren-teilbarkeit/).

## Römische Zahlen

Die römischen Zahlzeichen haben feste Werte:

| I | V | X | L | C | D | M |
|---|---|---|---|---|---|---|
| 1 | 5 | 10 | 50 | 100 | 500 | 1000 |

Die Werte werden addiert. Steht ein kleineres Zeichen vor einem größeren, zieht man es ab. Nach der heute üblichen Regel gibt es nur sechs solche Paare: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. Höchstens drei gleiche Zeichen stehen hintereinander. So schreibt man die Zahlen von 1 bis 3999. Eine Null gibt es nicht.

**Jahreszahlen** an Gebäuden liest man in Blöcken: MDCCCXCIV ist $1000 + 800 + 90 + 4 = 1894$.

Auf **Zifferblättern** sieht man oft IIII statt IV. Solche Abweichungen von der Regel kamen auch früher vor.

## Ägyptische Zahlen

Im alten Ägypten gab es je ein Zeichen für 1, 10, 100, 1000, 10 000 und 100 000, zum Beispiel einen Strich, einen Bügel oder eine Lotosblüte. Man schreibt jedes Zeichen so oft, wie es gebraucht wird, und addiert. Das ist ein **Additionssystem**: Die Reihenfolge der Zeichen ändert den Wert nicht, und eine Null braucht man nicht. (Ein Zeichen für eine Million gab es auch; es wird hier nicht gezeigt.)

## Babylonische Zahlen

In Mesopotamien schrieb man vor rund 4000 Jahren Zahlen mit Keilen in Tontafeln. Es gab zwei Zeichen: einen senkrechten Keil für 1 und einen Winkelkeil für 10. Damit schrieb man die Zahlen 1 bis 59 einer Stelle. Die Stellen haben die Werte $1,\ 60,\ 3600,\dots$, die Basis ist also **60**.

Für eine leere Stelle gab es lange kein Zeichen. Deshalb sehen 1, 60 und 3600 gleich aus; welche Zahl gemeint war, ergab sich aus dem Zusammenhang. Erst viel später kam ein Lückenzeichen auf. Es zeigte nur eine leere Stelle an und war keine Zahl Null.

Von der Sechzigerteilung kommen unsere **Stunden, Minuten und Sekunden** und die **Winkelmaße**: $2$ h $30$ min $15$ s sind $2 \cdot 3600 + 30 \cdot 60 + 15 = 9015$ Sekunden.

## Maya

Die Maya rechneten in **Zwanzigern**. Ein Punkt steht für 1, ein Strich für 5, eine Muschel für eine leere Stelle. Die Stellen stehen untereinander, die höchste oben. Die Simulation zeigt die reine Zwanzigerzählung. Im Kalender der Maya war die dritte Stelle allerdings $18 \cdot 20 = 360$ statt 400 wert.

## Zahlschriften vergleichen

In Stellenwertsystemen zählt der Platz mit: Je größer die Basis, desto weniger Stellen braucht man. Dafür braucht man mehr verschiedene Ziffern. In Babylon setzte man jede dieser Ziffern aus bis zu 14 Keilen zusammen, deshalb ist dort die Zahl der Zeichen trotzdem groß. Unsere Zahlschrift stammt aus Indien und kam über die arabische Welt nach Europa. Mit der Null lassen sich damit alle Zahlen mit zehn Ziffern schreiben.

## Ausprobieren

- [47 in Zehnerpäckchen](?mode=buendeln&bg=10&bn=47&bs=3): Ändere die Basis. Was passiert mit den Ziffern, was mit der Menge?
- [13 in Zweierpäckchen](?mode=buendeln&bg=2&bn=13&bs=3): Spiele das Bündeln Schritt für Schritt ab.
- [11 zur Basis 2](?mode=stellen&sb=2&sn=11): Spiele ab und zähle weiter. Wann kommt eine Stelle dazu?
- [255 zur Basis 16](?mode=stellen&sb=16&sn=255): Welche Zahl kommt als Nächstes?
- [13 durch Teilen umrechnen](?mode=umrechnen&uw=div&ub=2&un=13): Lies die Reste von unten nach oben.
- [1994 römisch](?mode=roemisch&ra=bauen&rn=1994): Wo wird abgezogen?
- [Die Uhr](?mode=roemisch&ra=uhr&rh=4&rv=1): Vergleiche IIII und IV.
- [Ägyptisch durcheinander](?mode=alt&av=aeg&an=1326&es=1): Ändert sich der Wert?
- [3605 auf babylonisch](?mode=alt&av=bab&bz=3605): Schalte das Lückenzeichen zu.
- [2026 in sechs Schreibweisen](?mode=vergleich&vn=2026&vb=2): Welche braucht die meisten Zeichen?

## Aufgaben

**1. Bündeln.** Du hast 23 Dinge und bündelst immer 5. Wie viele Päckchen, Kisten und Einzelne hast du? [Aufgabe laden](?mode=buendeln&bg=5&bn=23&bs=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$23 = 4 \cdot 5 + 3$. Weil 4 Päckchen noch keine Kiste (5 Päckchen) ergeben, sind es 4 Päckchen und 3 Einzelne: $23 = 43_5$.

</details>

**2. Zur Basis 2.** Schreibe 45 zur Basis 2. [Aufgabe laden](?mode=stellen&sb=2&sn=45&_hide=1)

<details><summary>Lösung anzeigen</summary>

$45 = 32 + 8 + 4 + 1 = 101101_2$.

</details>

**3. Teilen mit Rest.** Schreibe 100 zur Basis 8. [Aufgabe laden](?mode=umrechnen&uw=div&ub=8&un=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$100 : 8 = 12$ Rest 4, $12 : 8 = 1$ Rest 4, $1 : 8 = 0$ Rest 1. Also $100 = 144_8$.

</details>

**4. Lesen.** Welche Zahl ist $110_3$? [Aufgabe laden](?mode=ueben&qn=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

$1 \cdot 9 + 1 \cdot 3 + 0 \cdot 1 = 12$.

</details>

**5. Römisch.** Schreibe 1999 römisch. [Aufgabe laden](?mode=roemisch&ra=bauen&rn=1999&_hide=1)

<details><summary>Lösung anzeigen</summary>

MCMXCIX, also $1000 + 900 + 90 + 9$.

</details>

**6. Ägyptisch.** Wie viele Zeichen braucht man für 2305? [Aufgabe laden](?mode=alt&av=aeg&an=2305&_hide=1)

<details><summary>Lösung anzeigen</summary>

2 Lotosblüten, 3 Seile und 5 Striche: $2 + 3 + 5 = 10$ Zeichen. Für die fehlenden Zehner braucht man kein Zeichen.

</details>

**7. Babylonisch.** Wie schreibt man 125 in Sechzigern? [Aufgabe laden](?mode=alt&av=bab&bz=125&_hide=1)

<details><summary>Lösung anzeigen</summary>

$125 = 2 \cdot 60 + 5$, also links 2 Einerkeile, rechts 5 Einerkeile.

</details>

**8. Zeit.** Wie viele Sekunden sind 1 h 12 min 30 s? [Aufgabe laden](?mode=alt&av=zeit&th=1&tm=12&ts=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

$1 \cdot 3600 + 12 \cdot 60 + 30 = 4350$ Sekunden.

</details>

**9. Vergleichen.** Welche Schreibweise braucht für 1988 die meisten Zeichen: römisch, ägyptisch, babylonisch oder die der Maya? [Aufgabe laden](?mode=vergleich&vn=1988&vb=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ägyptisch mit $1 + 9 + 8 + 8 = 26$ Zeichen. Römisch (MCMLXXXVIII) sind es 11, babylonisch 14, in Maya-Schreibweise 15.

</details>

**10. Unbekannte Basis.** In einem System schreibt man die Zahl 24 als 30. Welche Basis hat es? [Aufgabe laden](?mode=ueben&qn=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$3 \cdot b + 0 = 24$, also $b = 8$.

</details>

## Ideen für den Unterricht

- Mit Streichhölzern oder Bohnen bündeln lassen, erst zu 10, dann zu 5 und zu 2.
- Eine Zahl auf Kärtchen in verschiedenen Schreibweisen zuordnen lassen.
- Jahreszahlen an Gebäuden in der Umgebung suchen und lesen.
