---
description: "Schlüsseltausch nach Diffie-Hellman: Farbmischbild, Rechnung mit Resten, Erzeuger, Angriff durch Ausprobieren, Mann in der Mitte, Übungsaufgaben."
---

## Worum geht es?

Alice und Bob wollen verschlüsselt miteinander sprechen. Dafür brauchen sie einen gemeinsamen **Schlüssel**. Die Leitung zwischen ihnen wird aber abgehört: **Eve** liest alles mit. Ein Treffen ist nicht möglich.

Die Lösung von Whitfield Diffie und Martin Hellman (1976) klingt zuerst unmöglich: Alice und Bob tauschen offen Zahlen aus, und am Ende haben beide denselben Schlüssel. Der Schlüssel selbst geht **nie** über die Leitung.

| Begriff | Bedeutung |
|---|---|
| **Primzahl p** | der Modul, mit dem gerechnet wird; öffentlich |
| **Grundzahl g** | eine Zahl zwischen 1 und p; öffentlich |
| **Geheimzahlen a und b** | je eine für Alice und Bob; bleiben geheim |
| **A und B** | die Zahlen, die offen verschickt werden |
| **Schlüssel K** | das gemeinsame Geheimnis, das beide selbst berechnen |
| **Erzeuger** | ein g, dessen Potenzen alle Reste von 1 bis p − 1 erreichen |
| **Mann in der Mitte** | jemand, der die Zahlen abfängt und eigene einsetzt |

## Farben mischen

Stell dir Farbdosen vor. Die **gemeinsame Farbe** steht offen da, alle kennen sie. Alice und Bob wählen je eine **Geheimfarbe**.

1. Jede Seite mischt einen Teil gemeinsame Farbe mit einem Teil Geheimfarbe.
2. Beide Mischungen werden offen ausgetauscht.
3. Jede Seite gießt die eigene Geheimfarbe in die Mischung der anderen.

Am Ende haben beide das Rezept **1 Teil gemeinsam, 1 Teil Alice, 1 Teil Bob**, also dieselbe Farbe. Eve kennt nur die gemeinsame Farbe und die beiden Mischungen. Schüttet sie die Mischungen zusammen, bekommt sie **zwei** Teile gemeinsame Farbe: eine andere Farbe. [Farben mischen](?mode=farben&st=1&fc=orange&fa=pink&fb=blau) oder [Eves Versuch ansehen](?mode=farben&st=6&fc=tuerkis&fa=lila&fb=orange)

**Grenzen des Bildes.** Echte Farben ließen sich mit Messgeräten untersuchen. In der Rechnung wird außerdem nicht gemischt, sondern **potenziert**. Das Bild zeigt nur den Ablauf: Offen tauschen, und das Gemeinsame entsteht trotzdem auf jeder Seite selbst.

## Die Rechnung mit Resten

Mit **a mod p** ist der Rest gemeint, der beim Teilen von a durch p bleibt. Beispiel: 40 mod 23 = 17.

Alice und Bob einigen sich offen auf p = 23 und g = 5. Alice wählt a = 6, Bob wählt b = 15.

| Schritt | Alice | Bob |
|---|---|---|
| Zahl zum Verschicken | A = 5⁶ mod 23 = **8** | B = 5¹⁵ mod 23 = **19** |
| Tausch | schickt 8, bekommt 19 | schickt 19, bekommt 8 |
| Schlüssel | K = 19⁶ mod 23 = **2** | K = 8¹⁵ mod 23 = **2** |

[Schritt für Schritt rechnen](?mode=rechnen&p=23&g=5&a=6&b=15&st=1&pn=A)

**Warum sind beide gleich?** Alice rechnet (g^b)^a, Bob rechnet (g^a)^b. Beides ist g^(a·b), alles modulo p:

$$K = B^a = (g^b)^a = g^{ab} = (g^a)^b = A^b \pmod p$$

**Falsche Vorstellung: A · B ist der Schlüssel.** Das Produkt ist g^(a+b) und nicht g^(a·b). Im Beispiel ist 8 · 19 mod 23 = 14, der Schlüssel ist aber 2.

### Schnelles Potenzieren

Fünfzehnmal mit 5 malzunehmen ist mühsam. Schneller geht es über die Binärschreibweise: 15 ist 1111. Man beginnt mit der Basis und geht Bit für Bit weiter: **quadrieren**, und bei einer 1 zusätzlich **mit der Basis malnehmen**. Nach jeder Rechnung nimmt man sofort den Rest.

Für 5¹⁵ mod 23 sind das 3 Quadrierungen und 3 Multiplikationen statt 14 Multiplikationen. Bei Exponenten mit 600 Stellen macht genau das den Unterschied zwischen möglich und unmöglich. [Die Nebenrechnung ansehen](?mode=rechnen&p=23&g=5&a=6&b=15&st=6&pn=B)

## Die Uhr: Potenzen von g

Stell dir eine Uhr mit p Stunden vor. Die Potenzen g, g², g³, … springen darauf von Zahl zu Zahl. Irgendwann landet man wieder bei 1. Wie viele verschiedene Zahlen bis dahin besucht werden, heißt **Ordnung** von g.

- **g = 5, p = 23:** Die Ordnung ist 22. Alle Zahlen von 1 bis 22 werden erreicht. 5 ist ein **Erzeuger**. [Ansehen](?mode=kreis&p=23&g=5&st=99)
- **g = 2, p = 23:** Die Ordnung ist nur 11. Die Hälfte der Zahlen bleibt leer. [Ansehen](?mode=kreis&p=23&g=2&st=99)

**Nicht jedes g ist gleich gut.** Erreicht g nur wenige Zahlen, hat Eve wenig zu probieren. In echten Verfahren wählt man g so, dass die Menge der erreichten Zahlen sehr groß ist.

**Warum ist das Zurückrechnen schwer?** Von x zu g^x mod p rechnet man schnell. Umgekehrt, von der Zahl zum Exponenten, gibt es keine einfache Formel: Die Werte springen ohne erkennbare Ordnung. Dieses Problem heißt **diskreter Logarithmus**.

## Der Angriff durch Ausprobieren

Eve kennt p, g, A und B. Sie probiert x = 1, 2, 3, … , bis g^x mod p = A ist. Dann ist der Schlüssel K = B^x mod p.

| p | Versuche (Größenordnung) |
|---|---|
| 23 | wenige |
| 10 007 | Tausende |
| 1 000 003 | Hunderttausende |

Die Zahl der Versuche wächst ungefähr mit p. [Angriff bei p = 23](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1) oder [bei p = 10007](?mode=angriff&ap=10007&st=12)

In echten Anwendungen hat p mindestens **2048 Bit**, das sind über 600 Stellen. Es gibt schnellere Verfahren als Ausprobieren, aber für gut gewählte Zahlen dieser Größe ist bisher keines schnell genug. Ein großer Quantencomputer könnte das Problem lösen (Verfahren von Shor). Einen ausreichend großen gibt es noch nicht.

## Der Mann in der Mitte

Diffie-Hellman schützt gegen **Mithören**, aber nicht gegen jemanden, der **eingreift**. **Mallory** sitzt in der Leitung. Sie fängt Alices Zahl ab und schickt Bob ihre eigene. Dasselbe macht sie in der Gegenrichtung.

Alice hat jetzt einen Schlüssel mit Mallory, Bob einen anderen mit Mallory. Beide glauben, miteinander zu sprechen. Mallory öffnet jede Nachricht, liest oder ändert sie und verschlüsselt sie für die andere Seite neu. [Mallory ohne Prüfung](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=1)

**Gegenmittel: die Echtheit prüfen.**

- Alice und Bob **vergleichen ihre Zahlen** über einen Weg, den Mallory nicht fälschen kann, zum Beispiel am Telefon mit bekannter Stimme. [Vergleich am Telefon](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=mit&st=6)
- Im Internet werden die Zahlen **digital unterschrieben**. Ein **Zertifikat** sagt, wem der Schlüssel zur Unterschrift gehört. Wie Hashwert und Signatur funktionieren, zeigt die Simulation `hashwert-signatur`, sobald sie verfügbar ist.

**Auch wichtig:** Diffie-Hellman **verschlüsselt keine Nachrichten**. Es vereinbart nur den Schlüssel. Verschlüsselt wird danach mit einem symmetrischen Verfahren.

## Ausprobieren

1. [Farben mischen](?mode=farben&st=1&fc=orange&fa=pink&fb=blau): Sage vor jedem Schritt, welche Dosen Eve sehen kann.
2. [Rechnung mit p = 97](?mode=rechnen&p=97&g=5&a=58&b=73&st=1&pn=A): Rechne A selbst, bevor du weiterklickst.
3. [Uhr mit p = 7](?mode=kreis&p=7&g=3&st=6): Ist 3 ein Erzeuger? Und 2?
4. [Uhr mit p = 23](?mode=kreis&p=23&g=5&st=1): Schätze, nach wie vielen Sprüngen wieder 1 erscheint.
5. [Angriff](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1): Wie viele Versuche braucht Eve?
6. [Mann in der Mitte](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=1): Wer hat am Ende welchen Schlüssel?
7. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

**Aufgabe 1.** p = 13, g = 2. Alice wählt a = 5, Bob b = 7. Berechne A, B und den Schlüssel K von beiden Seiten.

<details><summary>Lösung anzeigen</summary>

A = 2⁵ mod 13 = 32 mod 13 = 6. B = 2⁷ mod 13 = 128 mod 13 = 11. Alice: K = 11⁵ mod 13 = 7. Bob: K = 6⁷ mod 13 = 7. Beide haben 7.

</details>

[Aufgabe 1 in der Simulation](?mode=rechnen&p=13&g=2&a=5&b=7&st=6&pn=KA&_hide=1)

**Aufgabe 2.** Berechne 5¹⁵ mod 23 mit Quadrieren und Multiplizieren. Wie viele Rechenschritte sind nötig?

<details><summary>Lösung anzeigen</summary>

15 = 1111. Start: 5. Quadrieren: 2, mal 5: 10. Quadrieren: 8, mal 5: 17. Quadrieren: 13, mal 5: 19. Also 19, mit 3 Quadrierungen und 3 Multiplikationen.

</details>

[Aufgabe 2 in der Simulation](?mode=rechnen&p=23&g=5&a=6&b=15&st=6&pn=B&_hide=1)

**Aufgabe 3.** Welche Ordnung hat 3 modulo 7, welche 2?

<details><summary>Lösung anzeigen</summary>

3, 2, 6, 4, 5, 1: Ordnung 6, also ist 3 ein Erzeuger. 2, 4, 1: Ordnung 3, also ist 2 keiner.

</details>

[Aufgabe 3 in der Simulation](?mode=kreis&p=7&g=2&st=99&_hide=1)

**Aufgabe 4.** Eve sieht p = 23, g = 5, A = 8. Finde a durch Ausprobieren.

<details><summary>Lösung anzeigen</summary>

5, 2, 10, 4, 20, 8: beim sechsten Versuch erscheint 8. Also a = 6.

</details>

[Aufgabe 4 in der Simulation](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1&_hide=1)

**Aufgabe 5.** Mallory hat c = 13 und d = 3 (p = 23, g = 5, a = 6, b = 15). Welche Schlüssel entstehen?

<details><summary>Lösung anzeigen</summary>

Mallory schickt Alice 5¹³ mod 23 = 21 und Bob 5³ mod 23 = 10. Alice rechnet 21⁶ mod 23 = 18, Bob 10¹⁵ mod 23 = 5. Die Schlüssel sind verschieden; Mallory kennt beide.

</details>

[Aufgabe 5 in der Simulation](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=6&_hide=1)

**Aufgabe 6.** Begründe: Warum hilft eine viel größere Primzahl nicht gegen den Mann in der Mitte?

<details><summary>Lösung anzeigen</summary>

Mallory muss nichts knacken. Sie rechnet ganz normal als Gesprächspartnerin mit. Nötig ist ein Nachweis, von wem eine Zahl stammt, etwa eine Signatur.

</details>

**Aufgabe 7.** Wahr oder falsch: „Wer die ganze Leitung abhört, hat den Schlüssel.“

<details><summary>Lösung anzeigen</summary>

Falsch. Auf der Leitung stehen p, g, A und B. Der Schlüssel entsteht erst mit a oder b, und die werden nicht verschickt. Bei kleinen Zahlen kann man sie allerdings durchprobieren.

</details>

## Für Lehrkräfte

**Ablauf für eine Doppelstunde**

| Phase | Inhalt | Ansicht |
|---|---|---|
| Einstieg | Problem: abgehörte Leitung; Ideen sammeln | Farben mischen, Schritt 1 und 2 |
| Erarbeitung 1 | Tausch mit Farben, Grenzen des Bildes | „Farben mischen“ |
| Erarbeitung 2 | Rechnen mit Resten, schnelles Potenzieren | „Rechnung modulo“ |
| Vertiefung | Erzeuger und diskreter Logarithmus | „Uhr“, „Angriff“ |
| Anwendung | Mann in der Mitte und Gegenmittel | „Mann in der Mitte“ |
| Sicherung | Aufgaben | „Üben“ |

**Typische Fehlvorstellungen**, die die Simulation gezielt widerlegt:

- „Der Schlüssel wird verschickt.“ Die Spalte „öffentlich“ zeigt nur p, g, A und B.
- „Diffie-Hellman verschlüsselt die Nachricht.“ Es entsteht nur ein Schlüssel.
- „Wer mitliest, kennt den Schlüssel.“ Eves Farbversuch und die fehlenden Geheimzahlen.
- „A mal B gibt den Schlüssel.“ Die Rechnung streicht A · B durch.
- „Jedes g ist gleich gut.“ Vergleich g = 5 und g = 2 auf der Uhr.
- „Diffie-Hellman schützt auch gegen aktive Angreifer.“ Mallory liest und ändert.

**Ohne Rechner:** Drei Schüler spielen Alice, Bob und Eve mit Wasserfarben oder mit Zahlenkärtchen (p = 13). Eine vierte Person übernimmt danach Mallory.

**Differenzierung:** Die Aufgaben 1 bis 6 der Übung sind Grundniveau, 7 bis 12 erhöhtes Niveau. Zur Unterstützung dienen die Uhr und die Nebenrechnung. Die Links tragen die Einstellungen und lassen sich direkt verteilen.

**Grenzen der Simulation:** Alle Zahlen sind winzig und sofort zu knacken (Lernmodell, nicht sicher). Echte Verfahren prüfen zusätzlich die Zahlen, arbeiten oft mit elliptischen Kurven und unterschreiben den Austausch.
