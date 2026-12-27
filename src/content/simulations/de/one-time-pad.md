---
description: "XOR und One-Time-Pad: Bits verknüpfen, Nachrichten mit Zufallsschlüssel verschlüsseln, perfekte Sicherheit, verbotene Wiederverwendung, Bitkippen, Übungsaufgaben."
---

## Worum geht es?

Zwei Freunde wollen sich schreiben, ohne dass jemand mitliest. Sie haben vorher eine lange Reihe von Zufallsbits ausgetauscht, je ein Exemplar. Zum Verschlüsseln verknüpfen sie die Nachricht Bit für Bit mit diesen Zufallsbits. Die Verknüpfung heißt **XOR**, auf Deutsch „ausschließendes Oder“.

| Begriff | Bedeutung |
|---|---|
| **Klartext** | die lesbare Nachricht |
| **Schlüssel** | die geheime Bitfolge |
| **Geheimtext** | Klartext XOR Schlüssel |
| **XOR** ($\oplus$) | ergibt 1, wenn die beiden Bits verschieden sind |

Richtig benutzt ist dieses Verfahren, das **One-Time-Pad**, nachweislich sicher: Der Geheimtext verrät nichts über den Inhalt, außer der Länge.

## XOR, das „entweder oder“

| A | B | A $\oplus$ B |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Du kennst das aus dem Haus: Bei einer **Wechselschaltung** bedienen zwei Schalter eine Lampe. Die Lampe leuchtet, wenn die Schalter verschieden stehen. [Zwei Schalter ansehen](?mode=xor)

**XOR ist nicht Addieren.** Beim Addieren gibt es einen **Übertrag** ins nächste Bit, bei XOR nicht. Jedes Bit wird für sich verknüpft. [XOR und Addition vergleichen](?mode=xor&a=01101101&b=01001011&ad=1)

## Zweimal XOR bringt den Klartext zurück

Verknüpfst du den Geheimtext noch einmal mit demselben Schlüssel, ist wieder der Klartext da:

$$(p \oplus k) \oplus k = p \oplus (k \oplus k) = p \oplus 0 = p$$

Verschlüsseln und Entschlüsseln sind also dieselbe Rechnung. Beispiel mit dem Buchstaben A (ASCII 65):

| | Bits | dezimal |
|---|---|---|
| Klartext A | 0100 0001 | 65 |
| Schlüssel | 0010 0111 | 39 |
| Geheimtext | 0110 0110 | 102 |
| noch einmal mit dem Schlüssel | 0100 0001 | 65 |

[Diesen Buchstaben laden](?mode=xor&a=01000001&b=00100111)

## Das One-Time-Pad

Jedes Zeichen der Nachricht wird als 8 Bit geschrieben (ASCII). Der Schlüssel ist eine Zufallsbitfolge **gleicher Länge**. [Nachricht verschlüsseln](?mode=pad&di=ver) und dann beim [Empfänger entschlüsseln](?mode=pad&di=ent).

Die Simulation erzeugt den Schlüssel aus einem Startwert. Das ist **Lern-Zufall**: Wer den Startwert kennt, kennt den Schlüssel. Für echte Geheimnisse braucht man echten Zufall, zum Beispiel aus physikalischen Vorgängen oder aus sorgfältigem Würfeln.

### Die vier Bedingungen

1. **Echt zufällig:** kein Wort, kein Buchtext, kein gerechneter Zufall.
2. **So lang wie die Nachricht:** Ein kurzer Schlüssel, der sich wiederholt, reicht nicht.
3. **Nur einmal benutzt:** danach wird er vernichtet.
4. **Geheim:** nur Sender und Empfänger kennen ihn.

[Bedingungen antippen](?mode=sicher&th=bed)

### Warum ist das sicher?

Ein Angreifer fängt den Geheimtext ab. Zu **jeder** Nachricht gleicher Länge gibt es genau einen Schlüssel, der zu diesem Geheimtext führt:

$$k = c \oplus p$$

Probiert ein Rechner alle Schlüssel durch, bekommt er alle Nachrichten dieser Länge: „KOMM HEUTE“ ebenso wie „KOMM NICHT“. Keine wird dadurch wahrscheinlicher. Auch beliebig viel Rechenleistung hilft nicht. [Jede Nachricht passt](?mode=sicher&ca=2)

Bei der Caesar-Verschlüsselung ist das anders: Von 25 Schlüsseln ergibt meist nur einer einen sinnvollen Text. [Vergleich mit Caesar](?mode=sicher&th=caesar)

Eine Sache bleibt sichtbar: die **Länge** der Nachricht.

## Was kann trotzdem schiefgehen?

### Verändern statt mitlesen

Wer ein Bit im Geheimtext kippt, kippt **genau dasselbe Bit** im Klartext. Der Angreifer braucht den Schlüssel nicht. Kennt er den Aufbau der Nachricht, kann er zum Beispiel aus einer 1 eine 9 machen. Verschlüsselung allein schützt also nicht vor Veränderung. Dafür braucht man zusätzlich eine Prüfung, etwa eine Signatur oder einen Prüfcode. [Betrag fälschen](?mode=pad&di=ent&t=EUR+100&sd=12&fl=37)

### Schlüssel zweimal benutzt

Verschlüsselt man zwei Nachrichten mit demselben Schlüssel, fällt er beim Vergleichen heraus:

$$c_1 \oplus c_2 = (p_1 \oplus k) \oplus (p_2 \oplus k) = p_1 \oplus p_2$$

Bei Bildern sieht man beide Motive sofort. [Bilder mit demselben Schlüssel](?mode=bild&m1=herz&m2=haus&sk=1) Mit neuem Schlüssel bleibt nur Zufall. [Bilder mit neuem Schlüssel](?mode=bild&m1=herz&m2=haus&sk=0)

Bei Texten rät man ein Wort (ein **Crib**) und schiebt es über $c_1 \oplus c_2$. Wo im anderen Text Lesbares entsteht, ist man vermutlich richtig. [Wort verschieben](?mode=wieder)

Ein Schlüssel, der sich innerhalb einer Nachricht wiederholt, ist derselbe Fehler. Das ist die Idee des Vigenère-Verfahrens. [Wiederholter Schlüssel](?mode=wieder&art=wdh&au=1&sd=3)

## Warum benutzt man es dann nicht überall?

Der Schlüssel muss vorher **sicher** zum Empfänger, und er ist so groß wie alle Nachrichten zusammen. Für einen Film von 4 GB braucht man 4 GB Schlüssel. Wer den sicher bringen kann, könnte oft auch die Nachricht selbst bringen. Deshalb nutzt man im Alltag Verfahren mit kurzen Schlüsseln, die nach heutigem Wissen praktisch nicht zu knacken sind. [Datenmenge wählen](?mode=sicher&th=bed&bd=transport&vl=film)

## Ausprobieren

- [Buchstabe A verschlüsseln](?mode=xor&a=01000001&b=00100111)
- [Übertrag beim Addieren](?mode=xor&a=01101101&b=01001011&ad=1)
- [Nachricht beim Empfänger](?mode=pad&di=ent)
- [Alle Nachrichten passen](?mode=sicher)
- [Bilder mit demselben Schlüssel](?mode=bild&sk=1)
- [Zwei Texte, ein Schlüssel](?mode=wieder)
- [Aufgaben üben](?mode=ueben)

## Aufgaben

**Aufgabe 1.** Berechne $1011 \oplus 0110$.

<details><summary>Lösung anzeigen</summary>

Stelle für Stelle: 1101.

</details>

**Aufgabe 2.** Verschlüssele das Zeichen A (0100 0001) mit dem Schlüssel 0010 0111 und entschlüssele wieder.

<details><summary>Lösung anzeigen</summary>

Geheimtext 0110 0110. Noch einmal mit dem Schlüssel: 0100 0001, also wieder A. [Laden](?mode=xor&a=01000001&b=00100111&_hide=1)

</details>

**Aufgabe 3.** Der Geheimtext ist 0101 1010, der Schlüssel 0001 0011. Wie lautet der Klartext?

<details><summary>Lösung anzeigen</summary>

0101 1010 $\oplus$ 0001 0011 = 0100 1001. Das ist 73, also der Buchstabe I.

</details>

**Aufgabe 4.** Die Ziffer 1 (0011 0001) wurde mit dem One-Time-Pad verschlüsselt. Welches Bit muss man im Geheimtext kippen, damit der Empfänger eine 9 (0011 1001) liest?

<details><summary>Lösung anzeigen</summary>

Das Bit mit dem Wert 8 (das fünfte von links). Dazu braucht man den Schlüssel nicht. [Zum Nachprüfen](?mode=pad&di=ent&t=EUR+100&sd=12&fl=37&_hide=1)

</details>

**Aufgabe 5.** Eine Nachricht hat 10 Zeichen. Wie viele Schlüssel sind möglich?

<details><summary>Lösung anzeigen</summary>

$2^{80}$, das sind 1 208 925 819 614 629 174 706 176. So viele Klartexte dieser Länge gibt es auch.

</details>

**Aufgabe 6.** Warum darf man den Schlüssel nicht zweimal benutzen? Rechne es vor.

<details><summary>Lösung anzeigen</summary>

$c_1 \oplus c_2 = p_1 \oplus p_2$: Der Schlüssel kürzt sich heraus. Der Angreifer kennt dann die Verknüpfung der beiden Klartexte und kann Wörter raten. [Ausprobieren](?mode=wieder&_hide=1)

</details>

## Ideen für den Unterricht

- **Ohne Rechner:** Zwei Gruppen würfeln einen Schlüssel aus Bits (gerade Augenzahl 0, ungerade 1), jede Gruppe schreibt ihn zweimal ab. Dann verschlüsseln sie einen Fünfbuchstaben-Text mit einer Code-Tabelle und tauschen die Geheimtexte.
- **Detektivspiel:** Zwei Geheimtexte mit demselben Schlüssel austeilen und ein Crib-Wort vorgeben lassen.
- **Vergleich:** Caesar, Vigenère und One-Time-Pad nach Schlüssellänge und Angriffsmöglichkeit ordnen. Vigenère behandelt die Simulation „Vigenère und Kasiski-Test“.
- **Diskussion:** „Unknackbar“ heißt nicht „fälschungssicher“ und nicht „praktisch“. Was müsste eine gute Lösung zusätzlich leisten?

### Typische Fehlvorstellungen

- „XOR ist wie Addieren mit Übertrag.“ Bei XOR gibt es keinen Übertrag.
- „Mit genug Rechenleistung knackt man alles.“ Beim One-Time-Pad hilft Rechnen nicht, weil jeder Klartext passt.
- „Den Schlüssel darf man ruhig zweimal nehmen.“ Dann ist es kein One-Time-Pad mehr.
- „Ein langer Schlüssel reicht, auch wenn er sich wiederholt.“ Jede Wiederholung verrät etwas.
- „Verschlüsselt heißt unverändert.“ Ein gekipptes Bit fällt nicht auf.
