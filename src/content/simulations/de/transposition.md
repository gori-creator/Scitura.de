---
description: "Transposition: die Skytale, Spaltentransposition mit Schlüsselwort, Gartenzaun, Knacken durch Ausprobieren, Vergleich mit Caesar, Buchstabenhäufigkeit, zweimal verschlüsseln, Übungsaufgaben."
---

## Worum geht es?

Du willst eine Nachricht schicken, die Fremde nicht lesen können. Eine Möglichkeit: Du lässt jeden Buchstaben, wie er ist, aber du **stellst die Buchstaben um**. Aus TREFFEN wird dann zum Beispiel TFNRFEE. Alle Buchstaben sind noch da, nur an anderen Plätzen. So ein Verfahren heißt **Transposition**.

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Klartext** | die lesbare Nachricht | TREFFEN |
| **Geheimtext** | die verschlüsselte Nachricht | die umgestellten Buchstaben |
| **Transposition** | Buchstaben tauschen die Plätze | Skytale, Spalten, Gartenzaun |
| **Substitution** | Buchstaben werden durch andere ersetzt | Caesar |
| **Schlüssel** | die geheime Einstellung | die Dicke des Stabs oder ein Wort |

Die Simulation lässt Leer- und Satzzeichen weg und ersetzt Umlaute und ß (Ä wird AE, ß wird SS).

## Die Skytale

Bei der **Skytale** wickelst du ein schmales Band um einen Stab und schreibst längs des Stabs, Zeile für Zeile. Wickelst du das Band ab, stehen die Buchstaben durcheinander. Wer einen **Stab gleicher Dicke** hat, wickelt das Band wieder darauf und kann lesen.

Die Skytale ist aus antiken Texten bekannt. Ob sie wirklich zum Verschlüsseln benutzt wurde, ist allerdings umstritten. Als Modell für eine Transposition eignet sie sich trotzdem sehr gut.

- Der Schlüssel ist die **Zahl der Buchstaben je Umfang**, also die Dicke des Stabs.
- Holz, Messing oder Bleistift ändern nichts. Nur die Dicke zählt.
- Ein zu dicker oder zu dünner Stab ergibt Unsinn.

[Skytale mit 4 Buchstaben je Umfang](?mode=skytale&u=4) · [Bob liest mit dem gleichen Stab](?mode=skytale&di=ent&u=4&b=4) · [Falscher Stab](?mode=skytale&di=ent&u=4&b=5)

Die Tabelle unter dem Stab zeigt dasselbe noch einmal: Jede **Zeile** ist eine Zeile längs des Stabs, jede **Spalte** eine Windung. Geschrieben wird zeilenweise, das Band liest spaltenweise. Geht die Länge nicht auf, sind die oberen Zeilen um einen Buchstaben länger.

## Zeilen und Spalten

Ohne Stab geht es auch auf Papier. Man schreibt den Text zeilenweise in eine Tabelle und liest ihn spaltenweise ab. Ein **Schlüsselwort** bestimmt, in welcher Reihenfolge die Spalten drankommen:

1. Schreibe das Schlüsselwort über die Tabelle, je Buchstabe eine Spalte.
2. Nummeriere die Buchstaben alphabetisch. **Gleiche Buchstaben** bekommen ihre Nummern von links nach rechts.
3. Schreibe den Klartext Zeile für Zeile darunter.
4. Lies die Spalte 1 von oben nach unten, dann Spalte 2 und so weiter.

Beispiel: ZAUBER ergibt die Nummern 6, 1, 5, 2, 3, 4. Gelesen wird zuerst die Spalte unter A, dann unter B, E, R, U und Z.

Die letzte Zeile ist oft **unvollständig**. Dann sind die linken Spalten um einen Buchstaben länger. Wer entschlüsselt, muss das wissen. Alternativ füllt man mit X auf. Beide müssen sich darüber einig sein, sonst kommt Unsinn heraus.

[Spalten mit Schlüsselwort](?mode=spalten) · [Entschlüsseln](?mode=spalten&di=ent) · [Gleiche Buchstaben](?mode=spalten&kw=ANANAS) · [Mit X auffüllen](?mode=spalten&fu=1)

## Der Gartenzaun

Beim **Rail Fence**, auf Deutsch Gartenzaun-Verfahren, schreibst du im Zickzack auf und ab, wie die Latten eines Zauns. Dann liest du eine Zeile nach der anderen. Der Schlüssel ist die Zahl der Zeilen.

[Zaun mit 3 Zeilen](?mode=zaun&r=3) · [Zaun entschlüsseln](?mode=zaun&di=ent&r=4)

## Knacken

Wer den Schlüssel nicht kennt, probiert ihn aus. Bei der Skytale und beim Zaun gibt es nur **wenige Schlüssel**: höchstens so viele wie Buchstaben. Das ist in Minuten erledigt.

Bei Spalten mit n verschiedenen Spalten gibt es **n!** Reihenfolgen (n Fakultät, also n · (n − 1) · … · 1):

| Spalten | 3 | 5 | 7 | 10 |
|---|---|---|---|---|
| Reihenfolgen | 6 | 120 | 5040 | 3 628 800 |

Für Hand-Arbeit ist das viel, für einen Rechner wenig. Außerdem kann man beim Knacken geschickt vorgehen: Spalten tauschen, bis Silben wie „EN“ oder „CH“ entstehen. Füllzeichen wie X verraten zusätzlich etwas über die Zahl der Spalten.

[Stabdicken probieren](?mode=knacken&ka=skytale&rn=1) · [Alle auf einmal](?mode=knacken&ka=skytale&rn=4&al=1) · [Spalten tauschen](?mode=knacken&ka=spalten&rn=3&cn=5)

## Transposition und Substitution

Bei einer **Substitution** wie Caesar werden Buchstaben ersetzt. Bei einer **Transposition** werden sie nur vertauscht. Das sieht man an der **Häufigkeit**:

- Transposition: Jeder Buchstabe kommt genau so oft vor wie vorher. Die Säulen bleiben gleich.
- Caesar: Die Säulen sind verschoben.

Deshalb verrät die Häufigkeit das Verfahren: Sehen die Säulen wie in normalem Deutsch aus, aber der Text ergibt keinen Sinn, dann war es wahrscheinlich eine Transposition.

[Säulen bei der Skytale](?mode=vergleich&cm=trans) · [Säulen bei Caesar](?mode=vergleich&cm=caesar&k=3)

## Zweimal verschlüsseln

„Zweimal ist doppelt sicher“ stimmt nicht immer. Hat die Nachricht 12 Buchstaben, so gibt Stab 3 und danach Stab 4 wieder den Klartext: Die erste Skytale macht aus 3 Zeilen 4 Spalten, die zweite tauscht zurück.

[Wieder Klartext](?mode=doppelt&t=GOLDIMKELLER&u=3&v2=4) · [Anderer Geheimtext](?mode=doppelt&t=GOLDIMKELLER&u=3&v2=5)

Auch zwei Transpositionen hintereinander sind nur **eine** neue Umordnung. Stärker wird ein Verfahren erst, wenn man Transposition und Substitution geschickt kombiniert.

## Aufgaben

1. Verschlüssle WALDWEG mit der Skytale mit 3 Buchstaben je Umfang. [Laden](?mode=skytale&t=WALDWEG&u=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Längs des Stabs stehen WAL, DW und EG. Spaltenweise gelesen: **WDEAWGL**.

</details>

2. Ein Text mit 20 Buchstaben, Stab mit 6 Buchstaben je Umfang: Wie viele Buchstaben stehen in der längsten Zeile?

<details><summary>Lösung anzeigen</summary>

20 : 6 = 3 Rest 2. Es gibt 4 Windungen, die beiden oberen Zeilen haben **4** Buchstaben.

</details>

3. Das Schlüsselwort ist BAUM. In welcher Reihenfolge werden die Spalten gelesen?

<details><summary>Lösung anzeigen</summary>

Alphabetisch: A (Spalte 2), B (Spalte 1), M (Spalte 4), U (Spalte 3).

</details>

4. Verschlüssle SONNENSCHEIN mit dem Gartenzaun mit 2 Zeilen. [Laden](?mode=zaun&t=SONNENSCHEIN&r=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Obere Zeile S, N, E, S, H, I, untere Zeile O, N, N, C, E, N. Zusammen: **SNESHIONNCEN**.

</details>

5. Warum hilft ein Stab aus Messing nicht besser als einer aus Holz?

<details><summary>Lösung anzeigen</summary>

Der Schlüssel ist nur die Zahl der Buchstaben je Umfang. Material und Länge ändern daran nichts.

</details>

6. Wie viele Reihenfolgen gibt es bei 6 Spalten?

<details><summary>Lösung anzeigen</summary>

6! = 6 · 5 · 4 · 3 · 2 · 1 = **720**.

</details>

7. Kann der Geheimtext zu LAMPE auch PAMEL sein? Und LAMPF?

<details><summary>Lösung anzeigen</summary>

PAMEL: ja, es sind dieselben Buchstaben. LAMPF: nein, das E fehlt und ein F ist neu. Das kann keine Transposition sein.

</details>

## Ideen für den Unterricht

- **Unplugged:** Papierstreifen um einen Klebestift oder eine Papprolle wickeln, beschriften und abwickeln. Die Nachbarin probiert verschiedene Rollen.
- **Spalten auf Karopapier:** Jede Gruppe wählt ein Schlüsselwort und tauscht Nachrichten aus. Was passiert, wenn das Auffüllen nicht abgesprochen ist?
- **Stuhlreihen:** Zwölf Kinder setzen sich in drei Reihen mit je einem Buchstaben und lesen erst reihenweise, dann spaltenweise.
- **Häufigkeiten:** Erst vermuten, dann zählen: Was ändert sich bei der Transposition, was bei Caesar?
- **Fehlvorstellungen ansprechen:** „Buchstaben werden ersetzt“, „die Häufigkeiten verraten nichts“, „zweimal ist immer sicherer“, „der Stab selbst ist der Schlüssel“ und „Auffüllen ist egal“. Jede lässt sich in der Simulation widerlegen.
- **Datenschutz:** Texte bleiben im Browser. Ein geteilter Link enthält aber den eingegebenen Text lesbar. Schreib also keine echten Geheimnisse hinein.
