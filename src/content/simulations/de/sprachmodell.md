---
description: "Sprachmodell: Folgewörter zählen, Wahrscheinlichkeiten berechnen, Text erzeugen, Temperatur, Gedächtnis, erfundene Fakten und Grenzen. Mit Aufgaben."
---

## Worum geht es?

Ein **Sprachmodell** rät, welches Wort als Nächstes kommt. Das kleinste Modell dieser Art zählt nur: Es liest einen Text und merkt sich, **welche Wörter auf ein Wort folgen** und wie oft. Daraus werden Wahrscheinlichkeiten. Wer danach immer wieder ein nächstes Wort zieht und anhängt, erzeugt neuen Text. Alle Texte hier sind **selbst geschrieben**.

| Begriff | Bedeutung |
|---|---|
| **Textkörper** | der Text, aus dem das Modell lernt (auch Korpus) |
| **Kontext** | die letzten Wörter, die das Modell ansieht (1, 2 oder 3) |
| **n-Gramm** | eine Folge aus n Wörtern; Kontext mit zwei Wörtern plus Folgewort ist ein 3-Gramm |
| **Folgewort** | das Wort, das im Text direkt nach dem Kontext steht |
| **Wahrscheinlichkeit** | Anzahl des Folgeworts durch Anzahl aller Fundstellen |
| **Markov-Kette** | nächster Schritt hängt nur vom aktuellen Zustand ab, hier vom Kontext |

**Satzanfang** (▸) und **Satzende** (■) zählen wie eigene Zeichen. So zählt das Modell auch, womit Sätze beginnen und wonach sie enden. Groß- und Kleinschreibung zählt: „Die“ und „die“ sind für das Modell zwei verschiedene Wörter.

```
def next_words(text, context):
    count = {}
    for sentence in text:
        for i in range(len(sentence) - 1):
            if sentence[i] == context:
                word = sentence[i + 1]
                count[word] = count.get(word, 0) + 1
    return count
```

## Ausprobieren

**Zählen.** Tippe im Text auf ein Wort oder geh mit „Nächster Schritt“ die Fundstellen durch. Im Wetterbericht beginnen acht Sätze mit „Am“. Danach folgt dreimal „Morgen“, zweimal „Mittag“, zweimal „Abend“ und einmal „Nachmittag“, also ist „Morgen“ mit $3 : 8 = 37{,}5\,\%$ am wahrscheinlichsten. Die Tabelle dazu: [Wetterbericht zählen](?mode=zaehlen&tx=wetter&n=1&w=0&st=99) und [Schritt für Schritt](?mode=zaehlen&tx=wetter&n=1&w=0&st=0).

**Text erzeugen.** Das Glücksrad hat ein Feld je Folgewort; größere Felder stehen für häufigere Wörter. Eine Zufallszahl $r$ zwischen 0 und 1 wählt das Feld. Mit demselben **Startwert** kommt immer derselbe Satz heraus. [Satz aus dem Wetterbericht](?mode=erzeugen&tx=wetter&n=1&sd=2&st=2)

**Auswahlstrategie.** Vier Wege, das nächste Wort zu wählen:

- **Immer das wahrscheinlichste Wort:** gibt immer dasselbe und kann sich im Kreis drehen. [Kreislauf ansehen](?mode=strategie&tx=nachbarn&n=1&w=0&str=max&tp=1&k=2&sd=1)
- **Gewichteter Zufall:** Jedes Wort wird so oft gewählt, wie es im Text vorkam. [Fünf Sätze](?mode=strategie&tx=wetter&n=1&w=0&str=zufall&tp=1&k=2&sd=1)
- **Temperatur** $T$: Die Verteilung wird spitzer ($T < 1$) oder flacher ($T > 1$):

$$p'_i = \frac{p_i^{1/T}}{\sum_j p_j^{1/T}}$$

Bei $T = 1$ ändert sich nichts. [T = 0,3](?mode=strategie&tx=wetter&n=1&w=0&str=temp&tp=0.3&k=2&sd=1) und [T = 2](?mode=strategie&tx=wetter&n=1&w=0&str=temp&tp=2&k=2&sd=1)
- **Nur die besten k:** Seltene Wörter werden weggelassen, die anderen neu auf 100 % gerechnet. [Beste 2](?mode=strategie&tx=wetter&n=1&w=0&str=top&tp=1&k=2&sd=1)

**Gedächtnis.** Mit einem Wort Kontext entsteht viel Neues, oft durcheinander. Mit drei Wörtern klingt es besser, aber bei so wenig Text wird fast nur **abgeschrieben**. [1 Wort](?mode=gedaechtnis&tx=wetter&n=1&bs=1&an=&sd=29) gegen [3 Wörter](?mode=gedaechtnis&tx=wetter&n=3&bs=1&an=&sd=29). Kommt der Anfang nicht vor, nimmt das Modell weniger Wörter. [Unbekannter Anfang](?mode=gedaechtnis&tx=wetter&n=3&bs=4&an=&sd=3)

## Was das Modell nicht tut

- Es **versteht** die Sätze nicht. Es sieht nur die letzten ein bis drei Wörter und Zählungen.
- Es **schlägt nichts nach**. Es gibt keine Liste fertiger Antworten, sondern nur die Zähltabelle.
- Es **weiß nicht, was wahr ist**. Wahr und falsch kommen in der Tabelle nicht vor.
- Es **antwortet nicht immer gleich**: Beim gewichteten Zufall entscheidet die Zufallszahl mit.

## Grenzen

**Flüssig, aber falsch.** Der Tiertext enthält nur wahre Sätze (vereinfachte Tierkunde: wahr heißt, der Lebensraum stimmt). Trotzdem erzeugt das Modell mit einem Wort Gedächtnis Sätze wie „Der Karpfen lebt im Wald“. Es setzt Stücke zusammen, die jeweils oft genug vorkamen. Über alle möglichen Sätze gerechnet sind etwa drei von vier falsch. [Tierwelt](?mode=grenzen&gf=tiere&n=1&mx=0&sd=1) Ein falscher Satz hat dabei oft eine ähnliche Wahrscheinlichkeit wie ein wahrer: **Sicher klingen heißt nicht stimmen.**

Mehr wahre Sätze helfen kaum: [Mehr Sätze dazu](?mode=grenzen&gf=tiere&n=1&mx=1&sd=1). Mit drei Wörtern Gedächtnis verschwinden die falschen Sätze, aber dann kann das Modell fast nur noch abschreiben. [3 Wörter](?mode=grenzen&gf=tiere&n=3&mx=0&sd=1)

**Einseitiger Text.** Steht fast nur „Fußball“ im Text, schreibt auch das Modell fast nur über Fußball. Es erfindet keine Sportarten, die nie vorkamen. [Einseitiger Text](?mode=grenzen&gf=sport&n=1&mx=0&sd=1)

**Große Sprachmodelle** (nur beschreibend): Sie arbeiten nicht mit ganzen Wörtern, sondern mit **Token** (Wörter oder Wortstücke), lernen statt einer Zähltabelle ein **neuronales Netz** mit sehr vielen Zahlen und sehr viel Text und sehen viel längere Abschnitte an. Das Grundprinzip bleibt: eine Wahrscheinlichkeit für das nächste Stück. Ob etwas wahr ist, wird nicht von selbst geprüft. Darum wichtige Aussagen in Quellen nachprüfen. [Vergleich](?mode=grenzen&gf=gross&n=1&mx=0&sd=1)

## Aufgaben

**1.** In einem Text folgt auf „die“ viermal „Frau“, einmal „Post“ und einmal „Bäckerei“. Wie wahrscheinlich ist „Frau“?

<details><summary>Lösung anzeigen</summary>

$4 : 6 = 66{,}7\,\%$, gerundet 67 %.

</details>

**2.** Auf einen Kontext folgt dreimal „Suppe“ und einmal „Form“. Wie wahrscheinlich ist „Suppe“ bei $T = 0{,}5$?

<details><summary>Lösung anzeigen</summary>

Bei $T = 0{,}5$ ist $1/T = 2$, also werden die Anzahlen quadriert: $9 : (9 + 1) = 90\,\%$.

</details>

**3.** Auf einen Kontext folgt neunmal „Regen“ und einmal „Schnee“. Wie wahrscheinlich ist „Regen“ bei $T = 2$?

<details><summary>Lösung anzeigen</summary>

$1/T = 0{,}5$, also Wurzeln: $3 : (3 + 1) = 75\,\%$. Die Verteilung ist flacher als vorher (90 %).

</details>

**4.** Warum kann ein Modell einen Satz erzeugen, der in keinem Text steht?

<details><summary>Lösung anzeigen</summary>

Es merkt sich nur, welches Wort auf welchen Kontext folgt. Stücke aus verschiedenen Sätzen lassen sich neu zusammensetzen.

</details>

**5.** Lade die Tierwelt und prüfe selbst, welche der sechs Sätze wahr sind. [Aufgabe laden](?mode=grenzen&gf=tiere&n=1&mx=0&sd=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Lösung zeigt die Simulation nach „Aufdecken“: Wahr ist ein Satz nur, wenn der genannte Lebensraum zum Tier passt, zum Beispiel „Der Hai lebt im Meer“.

</details>

**6.** Ein Modell mit drei Wörtern Gedächtnis lernt aus zehn Sätzen. Warum schreibt es fast nur ab?

<details><summary>Lösung anzeigen</summary>

Drei Wörter hintereinander kommen in wenig Text fast nur einmal vor. Dann gibt es nur ein mögliches Folgewort, und das Modell läuft den Satz genau nach.

</details>

**7.** Ein Modell mit zwei Wörtern Gedächtnis soll „Zebra ist“ fortsetzen. „Zebra ist“ kommt nicht vor, „ist“ schon. Was passiert?

<details><summary>Lösung anzeigen</summary>

Es nimmt einen kürzeren Kontext, hier nur „ist“, und zieht aus dessen Folgewörtern. Es meldet nicht, dass der Anfang unbekannt ist.

</details>

## Ideen für den Unterricht

- **Ohne Computer:** Jede Gruppe schreibt fünf Sätze auf Karten, zählt für ein Wort die Folgewörter und erzeugt mit einem Würfel neue Sätze. Dafür jedem Folgewort so viele Würfelzahlen geben, wie es vorkam.
- **Vorhersagen:** Erst raten, welches Wort am häufigsten folgt, dann zählen.
- **Diskussion:** Wann ist ein flüssig klingender Text gefährlich? Wie prüft man eine Aussage?
- **Eigene Texte:** Ein Text über ein Schulfest, nur aus der Sicht einer Gruppe, und dann fragen: Was fehlt im erzeugten Text?
- **Für Lehrkräfte:** Typische Fehlvorstellungen sind „Das Modell weiß, was wahr ist“, „Es schlägt Antworten in einer Datenbank nach“, „Es versteht den Satz wie ein Mensch“, „Gleiche Frage, immer gleiche Antwort“, „Klingt sicher, also stimmt es“ und „Mehr Text macht es fehlerfrei“. Jede ist in einer Ansicht widerlegbar. Die Modelle sind sehr klein; Aussagen über große Modelle sind bewusst allgemein.
