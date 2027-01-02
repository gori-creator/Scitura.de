---
description: "Bestände und Flüsse, Rückkopplung, Zeitschritt und Wachstum im Modell. Mit Aufgaben auf zwei Niveaus."
---

## Warum wird die Badewanne nicht leer, obwohl der Stöpsel fehlt?

Der Hahn ist offen und der Stöpsel ist gezogen. Wasser läuft hinein und Wasser läuft hinaus. Trotzdem kann der Stand steigen, sinken oder gleich bleiben. Es kommt darauf an, was **mehr** ist. Mit solchen Fragen beschäftigt sich die **Systemdynamik**. Sie beschreibt, wie sich Mengen über die Zeit verändern.

Vier Begriffe brauchst du. Ein **Bestand** ist eine Menge zu einem Zeitpunkt, zum Beispiel Liter in der Wanne. Ein **Fluss** ist eine Änderung je Zeiteinheit, zum Beispiel Liter je Minute. **Rückkopplung** heißt: Der Bestand wirkt auf seinen eigenen Fluss zurück. Ein **Modell** ist eine vereinfachte Beschreibung, mit der man rechnen kann. Der gleiche Aufbau steckt in vielem: Geld auf einem Konto, Kaninchen auf einer Wiese, Wärme in einer Tasse Tee.

[Bestand und Fluss](?mode=bestand&b0=20&zu=8&af=fest&ab=3&n=0) · [Rückkopplung](?mode=rueck&sy=kaninchen&rt=20&rn=0) · [Zeitschritt](?mode=schritt&es=tee&dt=5) · [Wachstum](?mode=wachstum&wm=expo&w0=50&wr=10) · [Modell bauen](?mode=bauen&bd=wanne&bz=kein&bo=kein) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Bestand und Fluss:** ein Wasserbecken mit Zufluss und Abfluss, Minute für Minute.
- **Rückkopplung:** Kaninchen, Tee und ein Gerücht, mit und ohne Rückkopplung.
- **Zeitschritt:** Der Computer rechnet in Schritten. Vergleiche mit dem genauen Wert.
- **Wachstum:** linear, exponentiell, beschränkt und logistisch.
- **Modell bauen:** Zu Messwerten den passenden Zufluss und Abfluss wählen.
- **Üben:** zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Bestand und Fluss

Ein Bestand ändert sich nur durch Zufluss und Abfluss. Dafür gibt es eine **Bilanz**:

**Bestand neu = Bestand alt + (Zufluss − Abfluss) · Δt**

Δt (sprich „Delta t“) ist die Länge eines Zeitschritts. Im Wasserbecken ist Δt = 1 Minute.

Ein Beispiel: 20 Liter sind im Becken. Je Minute fließen 8 l zu und 3 l ab.

| Minute | Bestand vorher | + Zufluss | − Abfluss | Bestand nachher |
|---|---|---|---|---|
| 1 | 20 | 8 | 3 | 25 |
| 2 | 25 | 8 | 3 | 30 |
| 3 | 30 | 8 | 3 | 35 |
| 4 | 35 | 8 | 3 | 40 |
| 5 | 40 | 8 | 3 | 45 |

Nach 5 Minuten sind es 45 l. Du kannst auch rechnen: 20 + 5 · (8 − 3) = 45.

**Zufluss gleich Abfluss** heißt nicht, dass nichts fließt. Bei 100 l, 12 l/min Zufluss und 12 l/min Abfluss strömt ständig Wasser hindurch. Der Stand bleibt trotzdem bei 100 l. Das heißt **Fließgleichgewicht**.

**Abfluss als Anteil.** Der Abfluss kann auch vom Bestand abhängen, zum Beispiel 10 % je Minute. Je voller das Becken, desto mehr läuft ab. Bei 20 l und 8 l/min Zufluss rechnest du: 20 + 8 − 2 = 26, dann 26 + 8 − 2,6 = 31,4, dann 31,4 + 8 − 3,14 = 36,26 Liter. Der Stand steigt immer langsamer. Bei 80 l ist der Abfluss 10 % von 80, also genau 8 l/min. Dort bleibt er stehen.

Das Becken fasst 200 Liter. Leerer als leer geht nicht, und bei mehr als 200 Litern läuft es über.

[5 Minuten füllen](?mode=bestand&b0=20&zu=8&af=fest&ab=3&n=5) · [Gleich viel zu und ab](?mode=bestand&b0=100&zu=12&af=fest&ab=12&n=5) · [Von selbst ins Gleichgewicht](?mode=bestand&b0=0&zu=15&af=anteil&ab=15&n=30)

## Rückkopplung

Bei der Rückkopplung gibt es zwei Arten. **Verstärkend (+):** Die Änderung macht sich selbst größer. Mehr Kaninchen bringen mehr Nachwuchs. **Ausgleichend (−):** Die Änderung bremst sich selbst. Je näher der Tee an der Raumtemperatur ist, desto weniger kühlt er ab.

„Positiv“ heißt hier **nicht** „gut“, und „negativ“ heißt nicht „schlecht“. Ein Guthaben kann sich selbst verstärken, Schulden mit Zinsen aber auch. Das Zeichen sagt nur, ob die Änderung sich verstärkt oder gebremst wird.

Die Simulation zeigt drei Systeme. Bei jedem kannst du den Anteil je Schritt einstellen.

| System | Fluss je Schritt | Rückkopplung | Start |
|---|---|---|---|
| Kaninchen | Anteil vom Bestand | verstärkend | 100 Kaninchen |
| Tee | Anteil vom Abstand zu 20 °C | ausgleichend | 90 °C |
| Gerücht | Anteil vom Bestand mal freier Anteil | erst verstärkend, dann ausgleichend | 10 von 500 Personen |

Mit 20 % je Jahr werden aus 100 Kaninchen: 120, 144, 172,8, 207,36. Die Schritte werden immer größer. Nach 20 Jahren wären es rund 3834. Die Vergleichskurve ohne Rückkopplung, also jedes Jahr nur 20 dazu, kommt auf 500. Die Anzeige rundet auf ganze Kaninchen, gerechnet wird mit Nachkommastellen.

Beim Tee mit 20 % je Minute: 90, 76, 64,8, 55,8. Die Schritte werden immer kleiner, der Tee nähert sich 20 °C. Ohne Rückkopplung würde er jede Minute 14 °C verlieren. Nach 20 Minuten wären das −190 °C. Das kann nicht sein.

Beim Gerücht mit 50 % je Tag ist der Zuwachs am größten von Tag 9 auf Tag 10 (von rund 249 auf 311 Personen). Danach wird es langsamer, denn es gibt immer weniger, die es noch nicht wissen.

[Kaninchen](?mode=rueck&sy=kaninchen&rt=20&rn=10) · [Tee](?mode=rueck&sy=tee&rt=20&rn=10) · [Gerücht](?mode=rueck&sy=geruecht&rt=50&rn=14)

## Zeitschritt und Euler-Verfahren

Ein Computer kann die Zeit nicht fließen lassen. Er rechnet in Schritten. Beim **Euler-Verfahren** gilt in jedem Schritt der Fluss vom Anfang des Schritts, auch wenn er sich in Wirklichkeit dabei ändert.

Beim Tee sinkt die Temperatur je Minute um 15 % vom Abstand zu 20 °C. Mit Δt = 5 Minuten rechnest du so:

| Schritt | Abstand | Fluss je Minute | Änderung in 5 min | Temperatur danach |
|---|---|---|---|---|
| Start | 70 | | | 90 |
| 1 | 70 | 15 % von 70 = 10,5 | −52,5 | 37,5 |
| 2 | 17,5 | 15 % von 17,5 = 2,625 | −13,125 | 24,4 |
| 3 | 4,375 | 15 % von 4,375 ≈ 0,66 | −3,28 | 21,1 |

Der genaue Wert nach 5 Minuten ist aber etwa 53,1 °C. Der Computer liegt um rund 15,6 °C daneben, weil er 5 Minuten lang so tut, als wäre der Tee noch ganz heiß.

Nach 30 Minuten ist der genaue Wert 20,8 °C:

| Δt in Minuten | gerechnet nach 30 min | größter Fehler bis dahin |
|---|---|---|
| 0,5 | 20,7 °C | 1,0 °C |
| 1 | 20,5 °C | 2,1 °C |
| 2 | 20,3 °C | 4,5 °C |
| 5 | 20,0 °C | 15,6 °C |
| 10 | 11,3 °C | 50,6 °C |
| 15 | 129,4 °C | 108,6 °C |

Mit 10 Minuten ist der Tee kälter als der Raum. Mit 15 Minuten ist er heißer als am Anfang. Das passiert nicht wirklich. Es ist ein Fehler des Verfahrens. Auch wenn der Wert am Ende zufällig passt, kann die Kurve dazwischen weit daneben liegen.

Kleinere Schritte sind genauer, brauchen aber mehr Rechnungen. Für 60 Minuten sind es bei Δt = 0,5 genau 120 Schritte, bei Δt = 15 nur 4.

In der Ansicht kannst du auch Bakterien wählen. Sie wachsen je Minute um 5 %. Der genaue Wert nach 30 Minuten ist rund 448. Mit Δt = 15 Minuten rechnet der Computer nur 306.

[Δt = 1](?mode=schritt&es=tee&dt=1) · [Δt = 5](?mode=schritt&es=tee&dt=5) · [Δt = 15](?mode=schritt&es=tee&dt=15) · [Bakterien](?mode=schritt&es=bakterien&dt=15)

## Vier Arten von Wachstum

Die Formel des Flusses bestimmt die Form der Kurve. B ist der Bestand, r die Rate, G die Grenze. Ein Schritt ist hier ein Jahr. Beim linearen Wachstum ist r eine Stückzahl, sonst ein Anteil.

| Art | Zufluss je Jahr | Kurvenform | Beispiel | nach 40 Jahren |
|---|---|---|---|---|
| linear | r | Gerade | jedes Jahr 10 Briefmarken mehr | 450 |
| exponentiell | r · B | immer steiler | Guthaben mit Zinseszins | 2263 |
| beschränkt | r · (G − B) | erst steil, dann flacher bis G | Getränk wird im warmen Raum wärmer | 592 |
| logistisch | r · B · (1 − B/G) | S-förmig | Fische in einem Teich | 497 |

Die letzte Spalte gilt für Start 50, r = 10 (bzw. 10 %) und G = 600. Verdoppelt hat sich der Start linear im Jahr 5, exponentiell im Jahr 8 und logistisch im Jahr 9. Beim beschränkten Wachstum geschieht das schon im ersten Jahr.

Beim logistischen Wachstum ist der Zuwachs in Jahr 26 am größten, bei einem Bestand von etwa 306. Das ist nahe der halben Grenze. In der Ansicht siehst du unten die Säulen „Zuwachs je Jahr“. Du kannst auch Start, Rate oder Grenze verdoppeln und beide Kurven vergleichen.

Die Simulation rechnet alle vier Arten schrittweise Jahr für Jahr. Die Mathe-Simulationen [Exponentielles Wachstum](../../../mathematik/funktionen/exponentielles-wachstum/) und [Wachstumsmodelle](../../../mathematik/funktionen/wachstumsmodelle/) zeigen dieselben Modelle auch mit Formeln.

[linear](?mode=wachstum&wm=linear&w0=50&wr=10) · [exponentiell](?mode=wachstum&wm=expo&w0=50&wr=10) · [beschränkt](?mode=wachstum&wm=beschr&w0=50&wr=10&wk=600) · [logistisch](?mode=wachstum&wm=logi&w0=50&wr=10&wk=600)

## Modell bauen und beurteilen

Die Ansicht zeigt Messwerte zu Wanne, Tee, Bakterien, Fischen oder Stausee. Die Zahlen je Art sind fest. Du entscheidest nur über die **Art** des Flusses: **kein**, **fest** (immer gleich viel) oder **Anteil** (Teil des Bestands). Beim Abfluss gibt es außerdem **Abstand** (Teil des Abstands zu einem festen Wert, etwa der Raumtemperatur) und **Enge** (Anteil · Bestand² / Grenze). Anteil als Zufluss und Enge als Abfluss ergeben logistisches Wachstum.

So gehst du vor: Sieh die Form der Messwerte an. Überlege, welche Flüsse zur Sache passen. Probiere aus und lies die **Abweichung** ab. Sie ist der mittlere Abstand, gemessen an der Spannweite der Messwerte. Bis 4 % gilt das Modell als passend.

Ein Modell kann fast passen und trotzdem falsch gebaut sein. Und ein passendes Modell ist **nicht bewiesen**. Es erklärt nur die gemessene Zeit gut. Außerhalb davon kann es versagen.

[Wanne](?mode=bauen&bd=wanne&bz=kein&bo=kein) · [Tee](?mode=bauen&bd=tee&bz=kein&bo=fest) · [Fische](?mode=bauen&bd=fische&bz=anteil&bo=kein)

## Grenzen des Modells

**Die Messwerte sind erfunden.** Sie sind Modellwerte mit kleinen Abweichungen und stammen nicht aus echten Messungen. **Das Gerücht ist stark vereinfacht:** Alle erzählen gleich viel weiter, niemand vergisst es, jede Person kann jede treffen, und es wird auch mit Bruchteilen von Personen gerechnet. Kaninchen und Bakterien haben hier keine Feinde und keine Todesfälle. Es gibt nur einen Bestand, echte Systeme haben oft viele. Das Euler-Verfahren ist einfach, genaue Programme benutzen bessere Verfahren.

## Für Ältere: In Python nachbauen

Ein Programm braucht nur eine Schleife. Die Funktion `fluss` sagt, wie viel je Zeiteinheit dazukommt. Ein Abfluss ist eine negative Zahl.

```python
def simuliere(start, fluss, dt, schritte):
    bestand = start
    werte = [bestand]
    for i in range(schritte):
        bestand = bestand + fluss(bestand) * dt
        werte.append(bestand)
    return werte

def tee(t):
    return -0.15 * (t - 20)

print(simuliere(20, lambda b: 8 - 3, 1, 5))
for dt in [1, 5, 10, 15]:
    ende = simuliere(90, tee, dt, 30 // dt)[-1]
    print(dt, format(ende, ".3f"))
```

Ausgabe:

```text
[20, 25, 30, 35, 40, 45]
1 20.534
5 20.017
10 11.250
15 129.375
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Wenn der Zufluss sinkt, sinkt auch der Bestand.“ | Solange mehr zufließt als abfließt, steigt der Bestand weiter. |
| „Ein gleichbleibender Bestand heißt, dass nichts fließt.“ | Zufluss gleich Abfluss: Es fließt, aber der Stand bleibt. |
| „Positive Rückkopplung ist gut, negative schlecht.“ | Die Zeichen sagen nur verstärkend oder ausgleichend. |
| „Der Computer rechnet immer genau.“ | Bei großem Zeitschritt wird der Tee heißer, als er am Anfang war. |
| „Wachstum geht immer so weiter.“ | Mit einer Grenze flacht die Kurve ab. |

## Aufgaben

Vermute zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vermuten, dann aufdecken.** Im Becken sind 40 l. Zufluss 6 l/min, Abfluss 4 l/min. Wie viele Liter sind es nach 10 Minuten? [Zur Aufgabe](?mode=bestand&b0=40&zu=6&af=fest&ab=4&n=10&_hide=1)

<details><summary>Lösung</summary>

Je Minute kommen 6 − 4 = 2 l dazu. 40 + 10 · 2 = **60 l**.

</details>

**2. Erst vermuten, dann aufdecken.** Der Zufluss war 10 l/min und wird auf 6 l/min gedrosselt. Der Abfluss bleibt bei 4 l/min. Steigt oder sinkt der Stand in den nächsten 5 Minuten? Im Becken sind 50 l. [Zur Aufgabe](?mode=bestand&b0=50&zu=6&af=fest&ab=4&n=5&_hide=1)

<details><summary>Lösung</summary>

Er **steigt** weiter, nur langsamer: 6 − 4 = 2 l je Minute, also 60 l nach 5 Minuten.

</details>

**3. Stehendes Wasser?** 100 l im Becken, Zufluss und Abfluss je 12 l/min. Was zeigt der Stand nach 5 Minuten? Fließt etwas? [Zur Aufgabe](?mode=bestand&b0=100&zu=12&af=fest&ab=12&n=5&_hide=1)

<details><summary>Lösung</summary>

Der Stand bleibt bei **100 l**. Trotzdem fließen in 5 Minuten 60 l hindurch.

</details>

**4. Kaninchen.** 100 Kaninchen, jedes Jahr 20 % Zuwachs. Wie viele sind es ungefähr nach 5 Jahren? Und ohne Rückkopplung? [Zur Aufgabe](?mode=rueck&sy=kaninchen&rt=20&rn=5&_hide=1)

<details><summary>Lösung</summary>

100 · 1,2⁵ ≈ **249**. Ohne Rückkopplung kommen jedes Jahr 20 dazu, das sind nur 200.

</details>

**5. Erst vermuten, dann aufdecken.** Der Tee hat 90 °C, je Minute sinkt er um 20 % vom Abstand zu 20 °C. Wie warm ist er nach 5 Minuten? Was für eine Rückkopplung ist das? [Zur Aufgabe](?mode=rueck&sy=tee&rt=20&rn=5&_hide=1)

<details><summary>Lösung</summary>

Der Abstand ist 70 · 0,8⁵ ≈ 22,9. Der Tee hat etwa **42,9 °C**. Die Rückkopplung ist ausgleichend.

</details>

**Erhöhtes Niveau**

**6. Zwei Euler-Schritte.** Tee mit 90 °C, Raum 20 °C, 15 % je Minute, Δt = 5 Minuten. Rechne zwei Schritte von Hand. Vergleiche mit dem genauen Wert nach 10 Minuten (35,6 °C). [Zur Aufgabe](?mode=schritt&es=tee&dt=5&_hide=1)

<details><summary>Lösung</summary>

Schritt 1: 90 − 0,15 · 70 · 5 = **37,5 °C**. Schritt 2: 37,5 − 0,15 · 17,5 · 5 ≈ **24,4 °C**. Genau wären es 35,6 °C.

</details>

**7. Erst vermuten, dann aufdecken.** Was passiert mit Δt = 15 Minuten nach 30 Minuten? [Zur Aufgabe](?mode=schritt&es=tee&dt=15&_hide=1)

<details><summary>Lösung</summary>

Der erste Schritt: 90 − 0,15 · 70 · 15 = −67,5 °C. Der zweite: −67,5 + 0,15 · 87,5 · 15 = 129,375. Nach 30 Minuten rechnet der Computer **129,4 °C** statt 20,8 °C.

</details>

**8. Gleichgewicht.** Zufluss 9 l/min, je Minute fließen 15 % vom Bestand ab. Bei wie vielen Litern bleibt der Stand gleich? [Zur Aufgabe](?mode=bestand&b0=0&zu=9&af=anteil&ab=15&n=30&_hide=1)

<details><summary>Lösung</summary>

Abfluss = Zufluss: 15 % von B sind 9 l, also B = 9 : 0,15 = **60 l**. Nach 30 Minuten ist der Stand schon fast dort (rund 59,5 l).

</details>

**9. Modell für Tee.** Welcher Zufluss und welcher Abfluss passen zu den Messwerten? Begründe mit der Form der Kurve. [Zur Aufgabe](?mode=bauen&bd=tee&bz=kein&bo=kein&_hide=1)

<details><summary>Lösung</summary>

**Kein Zufluss, Abfluss nach Abstand** zu 20 °C. Die Abweichung ist etwa 0,6 %. Ein fester Abfluss wäre eine Gerade und liegt rund 13 % daneben.

</details>

**10. Grenze oder Rate?** Logistisches Wachstum mit Start 20, Rate 25 % und Grenze 600. Was ändert sich nach 40 Jahren, wenn die Grenze verdoppelt wird? Und wenn stattdessen die Rate verdoppelt wird? [Grenze verdoppelt](?mode=wachstum&wm=logi&w0=20&wr=25&wk=600&wv=grenze&_hide=1) · [Rate verdoppelt](?mode=wachstum&wm=logi&w0=20&wr=25&wk=600&wv=rate&_hide=1)

<details><summary>Lösung</summary>

Grenze verdoppelt: rund **1198** statt 600. Die Grenze bestimmt das Ziel. Rate verdoppelt: nach 40 Jahren in beiden Fällen fast **600**, aber die Kurve ist früher oben.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Mit Beständen und Flüssen lassen sich viele Vorgänge durchdenken: Wasser in Stauseen, Geld auf Konten, Tiere in einem Lebensraum oder Wärme in einem Gebäude. Wer eine Rückkopplung erkennt, kann vorhersagen, ob etwas sich aufschaukelt oder ein Ziel erreicht. Und du lernst, Ergebnisse von Computern zu prüfen: Passt der Zeitschritt, passt das Modell?

## Unplugged

**Becher und Wasser:** Ein Becher mit Messstrichen ist der Bestand. Eine Person gießt je Runde 3 Löffel hinein, eine andere nimmt 1 Löffel heraus. Schreibt den Stand nach jeder Runde auf. Ändert die Regel auf „die Hälfte herausnehmen“ und vergleicht.

**Münzen und Tee:** 80 Münzen sind der Abstand zur Raumtemperatur. In jeder Runde kommt die Hälfte weg: 80, 40, 20, 10, 5. Zeichnet die Kurve. Warum geht sie nie unter null?

**Gerücht in der Klasse:** Eine Person kennt ein Geheimwort. In jeder Runde darf jede eingeweihte Person es einer weiteren sagen. Zählt mit und zeichnet. Wann wird es langsamer?

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 9 bis 13. Vorwissen: Prozentrechnung und Diagramme lesen. **Lernziele:** Bestand und Fluss unterscheiden. Verstärkende und ausgleichende Rückkopplung erkennen. Das Euler-Verfahren erklären und Fehler durch große Schritte begründen. Wachstumsarten an der Formel des Flusses erkennen. Ein Modell an Messwerte anpassen und beurteilen.

**Stundenverlauf (Entwurf, 45 Minuten):** (1) Einstieg (5 min): Wanne und Vermutungen. (2) Bilanz (10 min): Aufgaben 1 bis 3. (3) Rückkopplung (10 min): Kaninchen und Tee, dann Aufgaben 4 und 5. (4) Zeitschritt (10 min): Aufgabe 7 und Gespräch über Fehler. (5) Modell bauen (10 min): Aufgabe 9. Wachstum passt in eine weitere Stunde.

**Differenzierung:** Mit wenig Vorwissen reichen Wasserbecken und Rückkopplung. Schnelle Gruppen bearbeiten die Aufgaben 6 bis 10 oder das Python-Programm. **Typische Fehlvorstellungen:** Sinkt der Zufluss, sinkt der Bestand. Gleicher Bestand heißt kein Fluss. Positive Rückkopplung sei gut. Der Computer rechne immer genau. Wachstum gehe immer weiter.
