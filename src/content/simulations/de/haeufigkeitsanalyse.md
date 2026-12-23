---
description: "Häufigkeitsanalyse: Buchstaben, Paare und Wörter zählen, Caesar und Substitution knacken, Grenzen bei kurzen Texten, Homophone, Übungsaufgaben."
---

## Worum geht es?

Jemand hat dir eine verschlüsselte Nachricht gezeigt, und den Schlüssel kennst du nicht. Trotzdem kannst du oft herausfinden, was darin steht. Der Trick: In jeder Sprache kommen manche Buchstaben viel häufiger vor als andere. Wird nur jeder Buchstabe durch einen anderen ersetzt, bleibt diese Verteilung erhalten. Sie steckt nur unter anderen Namen im Geheimtext.

Wer diese Verteilung zählt und vergleicht, betreibt **Häufigkeitsanalyse**. Sie ist ein Werkzeug der **Kryptoanalyse**, also der Kunst, Verschlüsselungen ohne Schlüssel zu brechen.

| Begriff | Bedeutung |
|---|---|
| **Geheimtext** | die verschlüsselte Nachricht |
| **Caesar** | jeden Buchstaben um dieselbe Zahl weiterschieben |
| **Substitution** | jeder Buchstabe wird durch genau einen anderen ersetzt (monoalphabetisch) |
| **Bigramm** | ein Paar aus zwei aufeinanderfolgenden Buchstaben |
| **Homophone** | mehrere Geheimzeichen für denselben Buchstaben |

Ein Angriff wird hier nur an Lernbeispielen gezeigt. Die Schutzmaßnahme ist klar: Für echte Geheimnisse verwendet man keine klassischen Verfahren, sondern moderne, geprüfte Verschlüsselung.

## Häufigkeiten zählen

In der Ansicht „Häufigkeiten zählen“ siehst du für jeden Buchstaben eine Säule mit dem Anteil im Text. Die kurzen roten Striche zeigen die üblichen Werte der Sprache. Es sind **Richtwerte**, andere Textsammlungen liefern leicht andere Zahlen. Für Deutsch sind die wichtigsten:

| Buchstabe | E | N | I | S | R | A | T |
|---|---|---|---|---|---|---|---|
| ungefähr | 17 % | 10 % | 8 % | 7 % | 7 % | 7 % | 6 % |

Im Englischen liegt E bei etwa 13 %, T bei etwa 9 % und A bei etwa 8 %. Umlaute werden vor dem Zählen ersetzt (Ä wird zu AE), ß wird zu SS.

[Beispiel laden: Text auszählen](?mode=zaehlen&tx=1)

Du kannst auch Paare und Wörter zählen. Häufige Paare im Deutschen sind EN, ER und CH, häufige Wörter DER, DIE und UND. [Häufigste Paare](?mode=zaehlen&u=p&tx=6) · [Häufigste Wörter](?mode=zaehlen&u=w&tx=5)

Vergleichst du einen deutschen Text mit der englischen Tabelle, wird der **Abstand** größer. Der Abstand ist das Chi-Quadrat: für jeden Buchstaben (gezählt − erwartet)² : erwartet, dann alles addiert. Je kleiner er ist, desto ähnlicher ist der Text der Sprache. [Falsche Sprache verglichen](?mode=zaehlen&sp=de&tx=2&vg=1)

## Caesar knacken ohne Probieren

Bei Caesar sind alle Säulen nur verschoben. Du schiebst sie mit „−1“ und „+1“, bis sie zu den roten Strichen passen. Unten steht der Abstand für alle 26 Verschiebungen. Die kleinste Säule zeigt den wahrscheinlichsten Schlüssel. [Caesar: verschieben, bis es passt](?mode=caesar&rn=1&k=0)

Man muss also nicht alle Schlüssel durchprobieren. Eine Abkürzung ist: Der häufigste Geheimbuchstabe ist vermutlich E. Steht J vorn, dann ist der Schlüssel 9 − 4 = 5.

## Substitution knacken

Bei einer beliebigen Substitution gibt es 26! verschiedene Schlüssel, das sind etwa 403 000 000 000 000 000 000 000 000. Niemand probiert sie durch, und trotzdem ist das Verfahren unsicher. Gehe so vor:

1. Tippe den häufigsten Geheimbuchstaben an und dann E.
2. Suche kurze Wörter. Ein häufiges Wort aus drei Buchstaben ist oft DER, DIE oder UND.
3. Prüfe, ob an anderen Stellen sinnvolle Silben entstehen.
4. Passt etwas nicht, nimm den Schritt zurück oder tausche.

Die Zuordnung bleibt immer eindeutig: Gibst du einen Klarbuchstaben ein, der schon vergeben ist, tauschen die beiden Geheimbuchstaben. [Substitution knacken](?mode=tausch&sn=1) · [Die ersten drei Buchstaben sind schon da](?mode=tausch&sp=de&sn=1&m=auto3)

## Grenzen der Methode

Häufigkeiten sind Aussagen über viele Buchstaben. Bei kurzen Texten entscheidet der Zufall. In der Ansicht „Grenzen“ nimmt die Simulation 200 Ausschnitte aus demselben Text und prüft, wie oft E allein der häufigste Buchstabe ist. Ein Gleichstand zählt als Fehlschlag. Mit 20 Buchstaben klappt das in unserem Beispiel in etwa 69 % der Fälle, mit 320 Buchstaben fast immer. [Kurzer Text](?mode=grenzen&n=20&sd=3) · [Langer Text](?mode=grenzen&n=320&sd=3)

Ungewöhnliche Texte führen ebenfalls in die Irre. Es gibt sogar lange Texte ganz ohne E. [Text ohne E](?mode=grenzen&gs=ohne&n=160&sd=1)

## Gegenmittel

Wer das Zählen erschweren will, kann die Verteilung glätten. Bei **Homophonen** bekommt ein häufiger Buchstabe viele Zahlen: E bekommt 17 der 100 Zahlen 00 bis 99, seltene Buchstaben nur eine. Jede Zahl kommt dann ungefähr gleich oft vor. [Homophone](?mode=gegen&gm=homo&tx=1)

Ohne Leerzeichen verschwinden die kurzen Wörter. Das hilft ein wenig, die Säulen bleiben aber gleich. [Ohne Leerzeichen](?mode=gegen&gm=leer&tx=4)

Beides reicht nicht für echte Sicherheit. Paare von Zeichen verraten weiter etwas. Stärker ist das Vigenère-Verfahren, bei dem sich die Verschiebung von Stelle zu Stelle ändert. Auch das lässt sich brechen.

## Ausprobieren

- Zähle einen Text mit „Abspielen“ und beobachte, wann E die Führung übernimmt.
- Sortiere nach Häufigkeit und vergleiche die ersten sechs Buchstaben mit der Tabelle oben.
- Knacke das Caesar-Rätsel zuerst mit E und dann mit dem Abstand. Kommen beide auf denselben Schlüssel?
- Knacke die Substitution. Welche zwei Buchstaben hast du als erste sicher?
- Suche in „Grenzen“ die kleinste Länge, bei der die Trefferquote über 90 % liegt.

## Aufgaben

**1.** Im Geheimtext ist P mit Abstand der häufigste Buchstabe. Du vermutest Caesar und P = E. Wie groß ist der Schlüssel?

<details><summary>Lösung anzeigen</summary>

P hat die Nummer 15, E die Nummer 4. Der Schlüssel ist 15 − 4 = 11.

</details>

**2.** Ein Text hat 200 Buchstaben, E kommt 34-mal vor. Wie viel Prozent sind das? Passt das zum Deutschen?

<details><summary>Lösung anzeigen</summary>

34 : 200 = 17 %. Das passt genau zum Richtwert für E.

</details>

**3.** Erwartet werden X 4-mal und Y 5-mal. Gezählt wurden X 8-mal und Y 10-mal. Berechne den Abstand.

<details><summary>Lösung anzeigen</summary>

(8 − 4)² : 4 + (10 − 5)² : 5 = 4 + 5 = 9.

</details>

**4.** Knacke das Rätsel. [Aufgabe laden](?mode=caesar&rn=3&k=0&_hide=1) Welcher Schlüssel wurde benutzt?

<details><summary>Lösung anzeigen</summary>

Schlüssel 2. Der Klartext beginnt mit UNSERE KLASSE.

</details>

**5.** Warum reichen 26! mögliche Schlüssel nicht, um die Substitution sicher zu machen?

<details><summary>Lösung anzeigen</summary>

Die Häufigkeiten bleiben erhalten. Man muss keinen Schlüssel durchprobieren, sondern erschließt die Buchstaben aus Zählung, Paaren und kurzen Wörtern.

</details>

**6.** Nenne zwei Fälle, in denen die Regel „häufigster Buchstabe = E“ versagt.

<details><summary>Lösung anzeigen</summary>

Zum Beispiel sehr kurze Texte oder Texte mit ungewöhnlicher Wortwahl (etwa ohne E). Auch bei einer anderen Sprache mit anderer Tabelle kann die Regel schlechter passen.

</details>

**7.** Löse die Übungsaufgaben in der Ansicht „Üben“, zuerst die sechs Grundaufgaben. [Üben starten](?mode=ueben&qn=1)

## Ideen für den Unterricht

- **Unplugged:** Jede Gruppe zählt eine halbe Zeitungsspalte mit einer Strichliste aus und sammelt die Ergebnisse an der Tafel. Je mehr Text, desto näher kommen die Werte den Richtwerten.
- **Wettbewerb:** Zwei Gruppen verschlüsseln sich kurze Nachrichten mit einer Substitution. Die kürzere lässt sich schwerer knacken.
- **Diskussion:** Warum ist ein geheimes Verfahren allein keine Sicherheit? Was sagt das Prinzip von Kerckhoffs?
- **Für Lehrkräfte, Fehlvorstellungen:** „Der häufigste Buchstabe ist immer E“ (Ansicht „Grenzen“), „26! Schlüssel, also sicher“ und „man muss alle Schlüssel durchprobieren“ (Ansichten „Caesar“ und „Substitution“), „die Analyse klappt bei jedem Text“ und „Häufigkeiten sind in jeder Sprache gleich“ (Ansichten „Grenzen“ und „Zählen“).
- **Grenzen des Modells:** Die Tabellen sind Richtwerte. Moderne Verfahren wie AES lassen sich so nicht angreifen. Eingegebene Texte bleiben im Browser, stehen aber lesbar im geteilten Link.
