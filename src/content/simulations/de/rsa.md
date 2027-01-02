---
description: "RSA am kleinen Beispiel: Schlüssel erzeugen mit dem erweiterten euklidischen Algorithmus, ver- und entschlüsseln, schnell potenzieren, signieren, angreifen, Übungsaufgaben."
---

## Worum geht es?

Alice will Bob eine geheime Zahl schicken. Eve liest alles mit, was unterwegs ist. Beim **symmetrischen** Verfahren müssten Alice und Bob vorher denselben geheimen Schlüssel austauschen. **RSA** ist ein **asymmetrisches** Verfahren und kommt ohne diesen Austausch aus.

Bob erzeugt ein **Schlüsselpaar**:

- Den **öffentlichen Schlüssel** (n, e) darf jede Person kennen.
- Den **privaten Schlüssel** d behält er für sich.

Was mit dem öffentlichen Schlüssel verschlüsselt wird, lässt sich mit dem privaten wieder entschlüsseln. Du siehst hier die Rechnung dahinter, Schritt für Schritt, mit winzigen Zahlen.

**Wichtig:** Das ist ein Lernmodell. Mit kleinen Zahlen und ohne Auffüllen ist RSA **nicht sicher**. Echte Programme benutzen Zahlen mit Hunderten von Stellen und feste, geprüfte Verfahren.

| Zeichen | Bedeutung | öffentlich oder geheim? |
|---|---|---|
| **p, q** | zwei verschiedene Primzahlen | geheim |
| **n = p · q** | der Modul | öffentlich |
| **φ(n) = (p − 1) · (q − 1)** | Anzahl der zu n teilerfremden Zahlen unter n | geheim |
| **e** | öffentlicher Exponent, teilerfremd zu φ(n) | öffentlich |
| **d** | privater Exponent mit e · d ≡ 1 (mod φ(n)) | geheim |
| **m** | die Nachricht als Zahl, mit 0 ≤ m < n | geheim |
| **c** | die Geheimzahl | darf Eve sehen |

## Schlüssel erzeugen

- **Schritt 1:** Zwei verschiedene Primzahlen wählen, zum Beispiel p = 11 und q = 13.
- **Schritt 2:** n = 11 · 13 = **143**.
- **Schritt 3:** φ(n) = 10 · 12 = **120**.
- **Schritt 4:** Ein e mit 1 < e < 120 wählen, das zu 120 teilerfremd ist, zum Beispiel **e = 7**.
- **Schritt 5:** d bestimmen mit e · d ≡ 1 (mod 120). Hier ist **d = 103**, denn 7 · 103 = 721 = 6 · 120 + 1.

Den letzten Schritt erledigt der **erweiterte euklidische Algorithmus**. In jeder Zeile der Tabelle steht ein Rest r und eine Zahl t, für die gilt: t · e ≡ r (mod φ(n)). Sobald der Rest 1 ist, ist t das gesuchte d. Ist t negativ, addiert man φ(n).

Am Lehrbuchbeispiel p = 61, q = 53, e = 17 sieht man das gut: In der Zeile mit Rest 1 steht t = −367, also d = −367 + 3120 = **2753**.

[Schlüssel für p = 11, q = 13](?mode=schluessel&p=11&q=13&e=7&st=1) oder [das Lehrbuchbeispiel](?mode=schluessel&p=61&q=53&e=17)

**Wenn die Wahl nicht passt**, nennt die Simulation die Ursache:

- p oder q ist keine Primzahl.
- p und q sind gleich. Dann ist n eine Quadratzahl, und die Formel für φ(n) stimmt nicht.
- e ist nicht teilerfremd zu φ(n). Dann gibt es kein passendes d.

[e = 5 bei φ(n) = 120](?mode=schluessel&p=11&q=13&e=5)

## Ver- und Entschlüsseln

Alice kennt nur den öffentlichen Schlüssel (143, 7). Die Nachricht ist m = 9.

- Verschlüsseln: c = mᵉ mod n = 9⁷ mod 143 = **48**.
- Entschlüsseln: m = cᵈ mod n = 48¹⁰³ mod 143 = **9**.

„mod n“ heißt: Man behält nur den Rest beim Teilen durch n.

[Alice schickt Bob die Zahl 9](?mode=verschluesseln&wy=zahl&p=11&q=13&e=7&m=9&st=1)

Die Nachricht muss **kleiner als n** sein. Sonst kommt nur der Rest zurück, und die Zahl ist verloren. [Was passiert bei m = 200?](?mode=verschluesseln&wy=zahl&m=200)

### Text Buchstabe für Buchstabe?

Die Simulation kann ein kurzes Wort Buchstabe für Buchstabe verschlüsseln (A = 1 bis Z = 26). Das dient **nur der Anschauung**. So verschlüsselt man nie: Gleiche Buchstaben ergeben gleiche Geheimzahlen, und eine Häufigkeitsanalyse hätte leichtes Spiel. [ANNA verschlüsseln](?mode=verschluesseln&wy=text&tx=ANNA)

## Schnelles Potenzieren

48¹⁰³ sieht nach sehr viel Arbeit aus. Man muss aber nicht 102-mal malnehmen. Man schreibt den Exponenten binär: 103 = 1100111₂. Dann geht man Stelle für Stelle vor:

- Bei jeder weiteren Stelle wird **quadriert**.
- Steht dort eine 1, wird zusätzlich **mit der Basis multipliziert**.
- Nach jeder Rechnung nimmt man den Rest beim Teilen durch n.

Für 103 sind das 6 Quadrate und 4 Multiplikationen, zusammen **10 statt 102** Rechenschritte. Die Zwischenergebnisse bleiben dabei klein.

[Exponent 103 verfolgen](?mode=potenz&m=48&ex=d&st=1) oder [der Exponent 9999](?mode=potenz&p=61&q=53&e=17&m=65&ex=frei&x=9999)

## Signieren

Man kann die Schlüssel auch andersherum benutzen. Alice rechnet s = mᵈ mod n mit **ihrem privaten** Schlüssel. Jede Person kann mit Alices **öffentlichem** Schlüssel prüfen, ob sᵉ mod n = m ist. Passt das, kommt die Unterschrift von jemandem mit dem privaten Schlüssel, und die Zahl wurde nicht geändert.

Eine Signatur macht die Nachricht **nicht geheim**. In echten Systemen wird nicht die Nachricht selbst unterschrieben, sondern ihr **Hashwert**, mit einem festen Auffüllverfahren. Mehr dazu steht bei „Hashwerte und digitale Signatur“.

[Alice unterschreibt, Bob prüft](?mode=signieren&m=42&an=keiner&st=1) · [Eve ändert die Nachricht](?mode=signieren&m=42&an=text) · [Eve „unterschreibt“ mit e](?mode=signieren&m=2&an=e)

Bei den winzigen Zahlen hier kann eine Fälschung auch einmal zufällig passen. Bei echten Schlüsseln geschieht das praktisch nicht.

## Der Angriff

Eve kennt n und e. Könnte sie n in p und q zerlegen, so könnte sie φ(n) und damit d genauso berechnen wie Bob. In der Simulation probiert sie einen Teiler nach dem anderen.

| n | Stellen | Versuche |
|---|---|---|
| 143 | 3 | 6 |
| 10 403 | 5 | 51 |
| 1 022 117 | 7 | 505 |
| 100 160 063 | 9 | 5004 |

Das Multiplizieren zweier Primzahlen ist leicht, das Zerlegen wird sehr schnell teuer. Es gibt bessere Verfahren als Probieren. Für sorgfältig erzeugte Schlüssel mit **2048 Bit** (617 Stellen) reicht nach heutigem Wissen aber keines. Ein großer, fehlerkorrigierter **Quantencomputer** könnte mit dem Shor-Algorithmus zerlegen; in der nötigen Größe gibt es ihn nicht. Deshalb werden zurzeit neue Verfahren eingeführt, die auch dagegen schützen sollen.

[Eve zerlegt euer n](?mode=angriff&p=61&q=53&e=17&gz=eigen&st=1) · [ein 9-stelliges n](?mode=angriff&gz=g&st=1)

## Häufige Irrtümer

In der Ansicht „Irrtümer“ wird jede Behauptung mit Zahlen nachgerechnet.

- **„Der öffentliche Schlüssel kann auch entschlüsseln.“** Nein. Mit e statt d kommt eine andere Zahl heraus. [Nachrechnen](?mode=irrtum&ir=1)
- **„Welche p und q man nimmt, ist egal.“** Sie müssen verschiedene Primzahlen sein, und in echten Schlüsseln groß und zufällig. [Nachrechnen](?mode=irrtum&ir=2)
- **„n muss geheim bleiben.“** n gehört zum öffentlichen Schlüssel. [Nachrechnen](?mode=irrtum&ir=3)
- **„d ist der Kehrwert 1 : e.“** d ist eine ganze Zahl und das Inverse beim Rechnen mit Resten. [Nachrechnen](?mode=irrtum&ir=4)
- **„RSA ist sicher, weil niemand so große Zahlen multiplizieren kann.“** Multiplizieren ist leicht, schwer ist das Zerlegen. [Nachrechnen](?mode=irrtum&ir=5)
- **„Auch lange Nachrichten verschlüsselt man direkt mit RSA.“** Man arbeitet **hybrid**: RSA oder ein anderes asymmetrisches Verfahren sorgt für einen kurzen Schlüssel, die eigentlichen Daten werden symmetrisch verschlüsselt. [Nachrechnen](?mode=irrtum&ir=6)

## So benutzt du die Simulation

- Wähle oben die **Ansicht**.
- Ändere **p, q, e** und **m**. Passende Werte für e kannst du auch antippen.
- Mit **Nächster Schritt**, **Zurück** oder dem Abspielknopf gehst du die Rechnung durch.
- **Erst rechnen, dann aufdecken:** Die Aufgabenlinks unten verdecken die Ergebnisse.

## Ausprobieren

1. Wähle p = 3 und q = 5. Welche e sind erlaubt? Was fällt dir bei e = 3 auf?
2. Verschlüssele m = 0, m = 1 und m = n − 1. Was kommt heraus? Warum wäre das für Eve nützlich?
3. Vergleiche die Zahl der Rechenschritte für die Exponenten 64 und 63.
4. Ändere in der Ansicht „Signieren“ die Zahl m und beobachte, ob Eve mit e zufällig Erfolg hat.

## Aufgaben

Rechne zuerst selbst, dann prüfe mit der Simulation. In der Ansicht [Üben](?mode=ueben&qn=1) gibt es 12 Aufgabenarten mit wechselnden Zahlen.

**Grundniveau**

**1. Die ersten Schritte.** p = 5 und q = 11. Berechne n und φ(n). [Zur Kontrolle](?mode=schluessel&p=5&q=11&e=3&_hide=1)

<details>
<summary>Lösung</summary>

n = 5 · 11 = **55**, φ(n) = 4 · 10 = **40**.

</details>

**2. Welches e?** Es ist φ(n) = 40. Welche der Zahlen 3, 5, 7 und 8 dürfen als e gewählt werden?

<details>
<summary>Lösung</summary>

**3 und 7**, denn sie sind zu 40 teilerfremd. ggT(5, 40) = 5 und ggT(8, 40) = 8.

</details>

**3. Verschlüsseln.** Der öffentliche Schlüssel ist n = 55, e = 3. Verschlüssele m = 4. [Zur Kontrolle](?mode=verschluesseln&wy=zahl&p=5&q=11&e=3&m=4&_hide=1)

<details>
<summary>Lösung</summary>

4³ = 64 und 64 mod 55 = **9**.

</details>

**4. Wessen Schlüssel?** Bob will prüfen, ob eine Unterschrift von Alice stammt. Welchen Schlüssel nimmt er?

<details>
<summary>Lösung</summary>

Alices **öffentlichen** Schlüssel.

</details>

**5. Zu groß.** n = 55. Alice verschlüsselt m = 60. Welche Zahl erhält Bob? [Zur Kontrolle](?mode=verschluesseln&wy=zahl&p=5&q=11&e=3&m=60&_hide=1)

<details>
<summary>Lösung</summary>

Er erhält **5**, den Rest von 60 beim Teilen durch 55. Die Nachricht muss kleiner als n sein.

</details>

**Erhöhtes Niveau**

**6. Privater Schlüssel.** φ(n) = 40 und e = 3. Bestimme d mit dem erweiterten euklidischen Algorithmus. [Zur Kontrolle](?mode=schluessel&p=5&q=11&e=3&_hide=1)

<details>
<summary>Lösung</summary>

40 = 13 · 3 + 1, also 1 = 40 − 13 · 3. Damit ist t = −13 und d = −13 + 40 = **27**. Probe: 3 · 27 = 81 = 2 · 40 + 1.

</details>

**7. Rechenschritte zählen.** Wie viele Rechenschritte braucht „quadrieren und multiplizieren“ für a¹³? [Zur Kontrolle](?mode=potenz&ex=frei&x=13&_hide=1)

<details>
<summary>Lösung</summary>

13 = 1101₂: 3 Quadrate und 2 Multiplikationen, zusammen **5** statt 12.

</details>

**8. Zerlegen.** Eve kennt n = 3233. Finde p und q. Warum hilft ihr das? [Zur Kontrolle](?mode=angriff&p=61&q=53&e=17&gz=eigen&st=1&_hide=1)

<details>
<summary>Lösung</summary>

3233 = **53 · 61**. Damit kennt sie φ(n) = 3120 und kann d genauso berechnen wie Bob.

</details>

**9. Signatur prüfen.** Alices öffentlicher Schlüssel ist n = 143, e = 7. Es kommen m = 42 und s = 3 an. Ist die Unterschrift gültig? [Zur Kontrolle](?mode=signieren&p=11&q=13&e=7&m=42&_hide=1)

<details>
<summary>Lösung</summary>

Ja. 3⁷ = 2187 und 2187 mod 143 = 42. Das ist gleich m.

</details>

## Ideen für den Unterricht

- **Mit dem Taschenrechner:** Jede Gruppe erzeugt ein Schlüsselpaar mit zwei kleinen Primzahlen, veröffentlicht (n, e) an der Tafel und empfängt Geheimzahlen von anderen Gruppen.
- **Wettlauf:** Eine Gruppe multipliziert zwei dreistellige Primzahlen, eine andere soll das Produkt zerlegen. Die Zeiten zeigen den Unterschied.
- **Diskussion:** Woher weiß Alice, dass der öffentliche Schlüssel wirklich Bob gehört? Ohne diese Prüfung kann sich jemand dazwischensetzen.
- **Vorwissen:** Teilbarkeit, größter gemeinsamer Teiler, Rechnen mit Resten und Binärzahlen.
- **Grenze des Modells:** Warum RSA funktioniert, lässt sich mit dem Satz von Euler begründen. Die Simulation zeigt das Rechnen, sie ersetzt nicht den Beweis.
