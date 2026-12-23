---
description: "Trainieren und Testen: Daten in Training und Test teilen, Konfusionsmatrix, Genauigkeit, Trefferquote und Präzision, Verzerrung durch lückenhafte Daten, Lernkurven. Mit Aufgaben."
---

## Worum geht es?

Ein Computer kann lernen, Dinge in **Klassen** einzuteilen: Apfel oder Birne, Spam oder echte Post, Teil in Ordnung oder defekt. Dafür bekommt er **Beispiele** mit der richtigen Antwort. Aus diesen Beispielen entsteht ein **Modell**, das bei neuen Fällen die Klasse vorhersagt. Diese Simulation zeigt: Wie gut das Modell ist, hängt vor allem an den **Daten** und daran, **wie man es prüft**. Alle Daten sind **erfunden**.

| Begriff | Bedeutung |
|---|---|
| **Merkmal** | eine Zahl, die man messen kann, z. B. das Gewicht |
| **Beschriftung (Label)** | die richtige Antwort zu einem Beispiel |
| **Trainingsdaten** | Beispiele, aus denen das Modell lernt |
| **Testdaten** | andere Beispiele, mit denen man das Ergebnis prüft |
| **Konfusionsmatrix** | Tabelle: was wirklich ist gegen das, was das Modell sagt |
| **Verzerrung (Bias)** | systematischer Fehler, z. B. durch lückenhafte Daten |
| **Überanpassung** | das Modell kennt die Trainingsdaten sehr gut, neue aber schlecht |

Das Modell sieht dabei **nie** den Gegenstand selbst, sondern nur die Zahlen. Es „versteht“ nicht, was ein Apfel ist. Die Karte „Was das Modell sieht“ zeigt genau diese Zahlen.

## Training und Test

Zwei Merkmale, also ein Punkt in einem Diagramm. Die Simulation benutzt zwei einfache Verfahren:

- **Mittelpunkte:** Für jede Klasse wird der Durchschnitt beider Merkmale berechnet. Ein neuer Punkt bekommt die Klasse des näheren Mittelpunkts. Der Abstand wird in Anteilen der Achsenlängen gemessen. Die Grenze zwischen den Klassen ist eine Gerade.
- **Auswendiglerner:** Er merkt sich jede Trainingskarte. Kennt er die Werte, antwortet er richtig. Sonst sagt er immer dieselbe Klasse.

```
def classify(x, y):
    if dist(x, y, mean_apple) <= dist(x, y, mean_pear):
        return "apple"
    return "pear"
```

Vorgehen: erst **teilen**, dann nur mit den Trainingsdaten **trainieren**, dann mit den Testdaten **prüfen**. [70 % Training](?mode=teilen&ds=obst&ant=70&s=2&lern=mittel&st=4&w=0)

**Falsche Vorstellung: „Gut im Training heißt gut im Einsatz.“** Der Auswendiglerner ordnet alle 28 Trainingsbeispiele richtig ein, aber nur 6 von 12 neuen. Seine 100 % sagen nichts. [Auswendiglerner ansehen](?mode=teilen&ds=obst&ant=70&s=2&lern=merken&st=4&w=0)

Wird sehr wenig trainiert, hängt das Ergebnis stark vom Zufall ab, welche Karten gezogen wurden. [Nur 20 % zum Lernen](?mode=teilen&ds=obst&ant=20&s=2&lern=mittel&st=4&w=0), dann „Neu aufteilen“.

## Fehlerarten

Ein Modell, das nur zwischen „positiv“ (gesuchter Fall) und „negativ“ unterscheidet, kann auf vier Arten antworten.

| | Modell sagt positiv | Modell sagt negativ |
|---|---|---|
| **wirklich positiv** | richtig positiv (TP) | falsch negativ (FN) |
| **wirklich negativ** | falsch positiv (FP) | richtig negativ (TN) |

Daraus berechnet man drei Kennzahlen:

$$\text{Genauigkeit} = \frac{TP + TN}{\text{alle}} \qquad \text{Trefferquote} = \frac{TP}{TP + FN} \qquad \text{Präzision} = \frac{TP}{TP + FP}$$

Ist ein Nenner 0, ist die Kennzahl **nicht berechenbar**. Viele Modelle liefern zuerst eine Zahl (Verdachtspunkte, Rauchwert); ab einem **Schwellenwert** gilt der Fall als positiv. Senkt man ihn, findet man mehr echte Fälle, schlägt aber öfter falschen Alarm. Welcher Fehler schlimmer ist, hängt von der Anwendung ab:

- **Spamfilter:** Eine echte Nachricht im Spamordner ist meist schlimmer als eine Werbung im Posteingang. [Spamfilter](?mode=fehler&fall=spam&t=50&kn=1&kp=8)
- **Rauchmelder:** Ein nicht bemerkter Brand ist viel schlimmer als ein Fehlalarm beim Kochen. [Rauchmelder](?mode=fehler&fall=rauch&t=40&kn=20&kp=1)

Die beiden Regler „Schaden je Fehler“ sind eine **Annahme**, die man begründen muss. Die Simulation zählt damit den Gesamtschaden und zeigt den Bereich der Schwellenwerte mit dem kleinsten Wert.

## Genauigkeit täuscht

Von 100 Teilen sind 5 defekt. Ein „Modell“, das **immer „in Ordnung“** sagt, liegt 95-mal richtig: Genauigkeit 95 %, Trefferquote 0 %. **99 % oder 95 % Genauigkeit sind also nicht automatisch gut.** Bei seltenen Klassen schaut man auf Trefferquote und Präzision. [Immer in Ordnung](?mode=selten&d=5&reg=immer&pt=45) oder [Prüfgerät](?mode=selten&d=5&reg=pruef&pt=40)

## Verzerrung

Ein Modell kann nur lernen, was in den Daten steckt. Fehlt eine Gruppe, wird sie oft falsch eingeordnet, obwohl die Zahlen „neutral“ aussehen. **Computer sind nicht neutral, wenn ihre Daten es nicht sind.**

- Nur grüne Äpfel im Training: Rote Äpfel werden für Birnen gehalten. [Rote Äpfel fehlen](?mode=bias&bs=obst&erg=0&w=0), dann „Daten ergänzen“.
- Nur große Hunde im Training: Kleine Hunde werden für Katzen gehalten. Hier reicht Ergänzen nur teilweise, denn große und kleine Hunde liegen weit auseinander und ein einziger Mittelpunkt beschreibt beide schlecht. [Kleine Hunde fehlen](?mode=bias&bs=tiere&erg=0&w=0)
- Schrauben nur bei Tag, Muttern nur bei Nacht: Das Modell lernt die **Helligkeit** statt der Form (ein Scheinmerkmal). [Tag und Nacht](?mode=bias&bs=licht&erg=0&w=0)

Dass sich eine Verzerrung erkennen lässt, liegt am Vergleich **je Gruppe**: Eine einzige Gesamtzahl kann sie verstecken, und auch Testdaten helfen nur, wenn die fehlende Gruppe darin vorkommt. In der Gesellschaft betrifft das auch Entscheidungen über Menschen, etwa bei Bewerbungen, Krediten oder Gesichtserkennung. Dort können Lücken und alte Ungerechtigkeiten in den Daten Gruppen benachteiligen. Deshalb gehört zu einem solchen System die Frage: Wer fehlt in den Daten, wer prüft die Fehler, und wer kann Einspruch erheben?

## Datenmenge

Die **Lernkurve** zeigt den Fehler auf neuen Testbeispielen gegen die Zahl der Trainingsbeispiele, über mehrere Durchläufe gemittelt. Sie fällt erst schnell und dann kaum noch: Die Klassen überschneiden sich, ein Rest an Fehlern bleibt. [Lernkurve](?mode=menge&mth=mittel&rs=0&pas=passend&r=20&mn=7)

**Mehr Daten sind nicht immer besser.** Falsche Beschriftungen, die das Verfahren „ähnlichstes Beispiel“ einfach übernimmt, verschwinden durch Menge nicht. [Falsche Beschriftungen](?mode=menge&mth=nachbar&rs=30&pas=passend&r=20&mn=7) Und einseitige Daten (nur kleine Früchte) bleiben einseitig, auch wenn es viele sind. [Einseitige Daten](?mode=menge&mth=mittel&rs=0&pas=einseitig&r=20&mn=7)

Das Verfahren mit Mittelpunkten mittelt zufällige Beschriftungsfehler dagegen gut aus. Wie empfindlich ein Verfahren ist, gehört also ebenfalls zur Bewertung.

## Aufgaben

**1.** 60 Beispiele, 75 % Training. Wie viele Testbeispiele gibt es?

<details><summary>Lösung anzeigen</summary>

$60 \cdot 75 : 100 = 45$ Trainingsbeispiele, also $60 - 45 = 15$ Testbeispiele.

</details>

**2.** Ein Test ergibt TP 18, FP 3, FN 2, TN 27. Berechne Genauigkeit, Trefferquote und Präzision.

<details><summary>Lösung anzeigen</summary>

Genauigkeit $45 : 50 = 90\,\%$. Trefferquote $18 : 20 = 90\,\%$. Präzision $18 : 21 \approx 85{,}7\,\%$.

</details>

**3.** Von 200 Teilen sind 8 defekt. Welche Genauigkeit und welche Trefferquote hat „immer in Ordnung“?

<details><summary>Lösung anzeigen</summary>

$192 : 200 = 96\,\%$ Genauigkeit, Trefferquote $0 : 8 = 0\,\%$. Die Präzision ist nicht berechenbar, weil nichts als „defekt“ gemeldet wird.

</details>

**4.** Lade den Rauchmelder und setze den Schwellenwert auf 70. Wie viele Brände bleiben unbemerkt? [Rauchmelder bei 70](?mode=fehler&fall=rauch&t=70&kn=20&kp=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

7 von 15 Bränden bleiben unbemerkt (falsch negativ), dafür gibt es keinen Fehlalarm. Für einen Rauchmelder ist das zu hoch.

</details>

**5.** Ein Modell hat 100 % auf den Trainingsdaten und 51 % auf den Testdaten bei zwei gleich häufigen Klassen. Was bedeutet das?

<details><summary>Lösung anzeigen</summary>

Es hat die Trainingsbeispiele auswendig gelernt. Auf Neuem ist es kaum besser als Raten.

</details>

**6.** Ein Verein will aus 500 Fotos, alle im Sommer aufgenommen, Vögel erkennen lernen. Welches Problem erwartest du im Winter und was schlägst du vor?

<details><summary>Lösung anzeigen</summary>

Die Daten sind einseitig: Laub, Licht und Gefieder sehen im Winter anders aus. Winterfotos ergänzen, neu trainieren und die Ergebnisse nach Jahreszeit getrennt prüfen.

</details>

## Ideen für den Unterricht

- **Ohne Computer:** Die Klasse sortiert Karten mit Gewicht und Höhe von Früchten. Ein Teil der Karten wird verdeckt beiseitegelegt und erst am Ende zum Testen benutzt.
- **Kosten diskutieren:** Gruppen legen für Spamfilter, Rauchmelder und ein medizinisches Vorsorgeverfahren eigene Schadenszahlen fest und begründen sie.
- **Fehlersuche:** Die Gruppen erfinden Datensätze mit einer Lücke und lassen die anderen herausfinden, welche Gruppe fehlt.
- **Für Lehrkräfte:** Typische Fehlvorstellungen sind „Die KI versteht die Dinge“, „Computer sind neutral“, „99 % Genauigkeit ist immer gut“, „mehr Daten sind immer besser“ und „gut im Training heißt gut im Einsatz“. Jede ist in einer Ansicht sichtbar widerlegbar. Die Datensätze sind erfunden und bewusst klein; echte Systeme nutzen viele Merkmale und andere Verfahren.
