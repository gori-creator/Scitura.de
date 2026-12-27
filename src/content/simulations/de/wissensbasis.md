---
description: "Wissensbasis und Schlussfolgern: Fakten, Regeln und Anfragen, Suchbaum mit Rückverfolgung, Vorwärts- und Rückwärtsverkettung und die Grenzen, mit Aufgaben."
---

## Worum geht es?

In einem Karteikasten steht: „Anna ist ein Elternteil von Ben.“ und „Ben ist ein Elternteil von David.“ Dass Anna ein Großelternteil von David ist, steht nirgends. Du kannst es trotzdem sicher sagen, weil du eine **Regel** kennst.

Genau das macht eine **Wissensbasis**. Sie speichert

* **Fakten**, also einzelne Aussagen, die als wahr gelten,
* **Regeln**, die aus Aussagen neue Aussagen machen,
* und beantwortet **Anfragen**.

Das Anwenden der Regeln heißt **Schlussfolgern** oder **Inferenz**. Der Rechner muss dafür nicht wissen, was ein Elternteil ist. Er vergleicht nur Zeichen.

[Die Familie mit allen Folgerungen](?mode=fakten&sel=11) · [Ein Papagei wird bestimmt](?mode=vorwaerts&tier=papagei)

## Schreibweise

| Satz | logische Schreibweise |
| --- | --- |
| Anna ist ein Elternteil von Ben. | `elternteil(anna, ben).` |
| Wer Elternteil eines Elternteils ist, ist ein Großelternteil. | `grosselternteil(X, Z) :- elternteil(X, Y), elternteil(Y, Z).` |
| Für welches X ist Ben ein Elternteil? | `?- elternteil(ben, X).` |

* Klein geschriebene Wörter sind feste Namen, **Großbuchstaben** sind **Variablen**.
* `:-` liest man als „gilt, wenn“. Links steht der **Kopf** der Regel, rechts die **Teilziele** (der Rumpf).
* Ein Komma zwischen Teilzielen bedeutet „und“.
* Zwei Regeln mit demselben Kopf bedeuten „oder“.

Diese Schreibweise stammt aus der logischen Programmiersprache Prolog. Die Simulation versteht nur einen kleinen Ausschnitt davon.

## Die Familie

Die Familie ist erfunden. Sie hat sieben Personen und sechs `elternteil`-Fakten. Vier Regeln stehen dazu:

```
grosselternteil(X, Z) :- elternteil(X, Y), elternteil(Y, Z).
geschwister(X, Y)     :- elternteil(E, X), elternteil(E, Y), X \= Y.
vorfahre(X, Y)        :- elternteil(X, Y).
vorfahre(X, Z)        :- elternteil(X, Y), vorfahre(Y, Z).
```

Die letzte Regel benutzt `vorfahre` selbst: Sie ist **rekursiv**. Die vorletzte Regel ist der **Anker**, ohne den die Rekursion nie endet. `X \= Y` bedeutet: X und Y sind verschieden.

Aus den sechs Fakten folgen 4 Aussagen über Großelternteile, 4 über Geschwister und 11 über Vorfahren.

## Rückwärtsverkettung: die Anfrage

Bei einer Anfrage beginnt man beim **Ziel** und fragt: Was muss dafür gelten?

1. Gibt es einen passenden **Fakt**? Dann ist das Ziel bewiesen.
2. Sonst: Gibt es eine **Regel**, deren Kopf passt? Dann werden ihre Teilziele nacheinander bewiesen.
3. Scheitert ein Teilziel, geht die Suche zurück und probiert die nächste Möglichkeit. Das heißt **Rückverfolgung** (englisch backtracking).

Die Reihenfolge ist fest: Fakten von oben nach unten, dann Regeln von oben nach unten, Teilziele von links nach rechts. Das ist eine **Tiefensuche**. So entsteht der **Suchbaum**: Jede Zeile der Simulation ist ein Ziel, ein passender Fakt oder eine versuchte Regel.

[Suchbaum: Wer gehört zu den Vorfahren von greta?](?mode=anfrage&q=6&st=0)

## Vorwärtsverkettung: von den Fakten aus

Man kann auch bei den Fakten beginnen: Jede Regel wird geprüft. Sind ihre Voraussetzungen bekannt, kommt ihre Folgerung zu den Fakten. Das wiederholt man **Runde für Runde**, bis nichts Neues mehr entsteht.

Bei der Tierbestimmung beobachtest du Merkmale eines Tieres. Beim Pinguin: hat Federn, rudert mit den Flügeln, legt Eier.

* Runde 1: aus „Federn“ folgt `vogel`.
* Runde 2: aus `vogel` und „rudert mit den Flügeln“ folgt `pinguin`, außerdem `wirbeltier`.
* Runde 3: aus `pinguin` folgt `flugunfaehig`.

Zu jeder Folgerung gibt es eine **Begründung**: die Kette der Regeln. Schlussfolgern ist kein Raten.

[Pinguin Runde für Runde](?mode=vorwaerts&tier=pinguin&rd=0) · [Namen verfremden](?mode=vorwaerts&tier=pinguin&blind=1)

Die Regeln unterscheiden nur die fünf Tiere dieser Wissensbasis. Auch ein Fuchs kann bellen, auch ein Wal säugt seine Jungen und lebt nur im Wasser.

## Vorwärts oder rückwärts?

| | Vorwärts | Rückwärts |
| --- | --- | --- |
| Beginn | bei den Fakten | beim Ziel |
| Gut, wenn | man alle Folgerungen braucht | eine bestimmte Frage gestellt ist |
| Nachteil | leitet auch Unnötiges ab | muss ohne Ziel viele Möglichkeiten probieren |

Die Simulation zählt, wie oft eine Regel **geprüft** wird. Vorwärts zählt jede Regel in jeder Runde; Regeln mit `\+` zählen erst, wenn sonst nichts Neues mehr folgt. Rückwärts zählt jede Regel, die für ein Ziel versucht wird.

[Ist es ein Pinguin?](?mode=wege&fr=pin) · [Welches Tier ist es?](?mode=wege&fr=welches&tier=hund)

## Grenzen

* **Geschlossene Welt:** Was nicht in der Wissensbasis steht und nicht folgt, gilt als **nicht beweisbar**. Die Antwort „nein“ heißt nicht „in Wirklichkeit falsch“. [Die Fledermaus](?mode=grenzen&gr=welt)
* **Ausnahmen:** „Alle Vögel fliegen“ ist zu allgemein. `\+` bedeutet „nicht beweisbar“: `fliegt(X) :- vogel(X), \+ flugunfaehig(X).` [Der Pinguin ohne Ausnahme](?mode=grenzen&gr=ausnahme&ex=0)
* **Reihenfolge:** Sie ändert, in welcher Folge Lösungen gefunden werden. Eine **Linksrekursion** wie `vorfahre(X, Z) :- vorfahre(X, Y), elternteil(Y, Z).` ruft sich sofort selbst auf und endet nur durch eine **Tiefengrenze**. [Endlosschleife ansehen](?mode=grenzen&gr=schleife&ro=links&st=0)
* **Falsche Regeln:** Eine einzige genügt für falsche Folgerungen. [Der fliegende Frosch](?mode=grenzen&gr=mehr&add=1)
* **Regelbasiert oder gelernt:** Regelbasierte Systeme schreiben Menschen auf, ihre Antworten sind begründbar. Gelernte Modelle entstehen aus Beispieldaten, siehe die Simulation „Neuronales Netz trainieren“. [Vergleich](?mode=grenzen&gr=gelernt)

**Expertensysteme** nutzen Wissensbasen, um Fachwissen anzuwenden, zum Beispiel bei der Fehlersuche an Geräten. Die Simulation stellt keine Diagnosen.

## Ausprobieren

1. Schalte in [der Familie](?mode=fakten) den Fakt `elternteil(anna, ben)` aus. Welche Aussagen verschwinden? Kommt eine neue hinzu?
2. Tippe `vorfahre(anna, greta)` an und lies die Begründung. Gilt die Regel auch rückwärts?
3. Gehe bei [der Anfrage](?mode=anfrage&q=5&st=0) Schritt für Schritt vor. Wo muss die Suche umkehren?
4. Nimm dem [Frosch](?mode=vorwaerts&tier=frosch) ein Merkmal weg. Was lässt sich noch folgern?
5. Vergleiche die [Regelreihenfolgen](?mode=grenzen&gr=schleife&ro=gut). Ändert sich die Menge der Lösungen oder nur die Reihenfolge?

## Aufgaben

**1.** Schreibe in logischer Schreibweise: „Clara ist ein Elternteil von Felix.“

<details><summary>Lösung anzeigen</summary>

`elternteil(clara, felix).`

</details>

**2.** Ist `geschwister(ben, clara)` beweisbar? Begründe.

<details><summary>Lösung anzeigen</summary>

Ja. Mit `E = anna` sind `elternteil(anna, ben)` und `elternteil(anna, clara)` Fakten, und ben und clara sind verschieden. [Ansehen](?mode=fakten&sel=5)

</details>

**3.** Wie viele Lösungen hat `?- grosselternteil(anna, X).`? Nenne sie.

<details><summary>Lösung anzeigen</summary>

Drei: david und emma (über ben) und felix (über clara). [Suchbaum](?mode=anfrage&q=3&_hide=1)

</details>

**4.** In welcher Reihenfolge findet die Suche die Lösungen von `?- vorfahre(anna, X).`, wenn der Anker zuerst steht?

<details><summary>Lösung anzeigen</summary>

ben, clara, david, emma, greta, felix. Zuerst liefern die Fakten über den Anker ben und clara, danach steigt die Rekursion in ben ab, erst dann in clara. [Ansehen](?mode=anfrage&q=7)

</details>

**5.** Wie oft wird eine Regel versucht, bis `?- vorfahre(anna, greta).` rückwärts bewiesen ist (Regeln 3 und 4)?

<details><summary>Lösung anzeigen</summary>

Siebenmal: für anna Regel 3 und 4, für ben Regel 3 und 4, für david Regel 3 und 4, für emma nur Regel 3, die Erfolg hat. [Vergleich](?mode=wege&fr=vor&_hide=1)

</details>

**6.** Beim Papagei sind Federn, krummer Schnabel, die besondere Zehenstellung und „legt Eier“ bekannt. Was folgt in welcher Runde?

<details><summary>Lösung anzeigen</summary>

Runde 1: `vogel`. Runde 2: `papagei` und `wirbeltier`. Danach, sobald alle anderen Regeln fertig sind: `fliegt`, weil Flugunfähigkeit nicht beweisbar ist. [Nachsehen](?mode=vorwaerts&tier=papagei&_hide=1)

</details>

**7.** Die Anfrage `?- elternteil(david, greta).` liefert „nein“. Was weißt du damit über die Wirklichkeit?

<details><summary>Lösung anzeigen</summary>

Nichts Sicheres. Die Wissensbasis kann die Aussage nicht beweisen. Nur wenn alle Fakten vollständig eingetragen sind, darf man „nein“ als „falsch“ lesen. [Beispiel](?mode=grenzen&gr=welt&gx=3&_hide=1)

</details>

**8.** Erkläre, warum `vorfahre(X, Z) :- vorfahre(X, Y), elternteil(Y, Z).` als erste Regel Schwierigkeiten macht.

<details><summary>Lösung anzeigen</summary>

Das erste Teilziel ist wieder ein `vorfahre`-Ziel mit neuen Variablen. Die Regel wird sofort wieder angewendet, ohne einen Fakt zu benutzen, und so weiter ohne Ende. Erst eine Tiefengrenze beendet die Suche. Besser: Zuerst `elternteil`, dann die Rekursion.

</details>

**9 (erhöht).** Die Wissensbasis erhält die Regel `vogel(X) :- legt_eier(X).` Was folgert sie über den Frosch? Was lernst du daraus?

<details><summary>Lösung anzeigen</summary>

`vogel`, daraus auch `fliegt`. Außerdem bleiben `amphibie` und `frosch`. Die Regel ist falsch: Aus „Vögel legen Eier“ folgt nicht „Wer Eier legt, ist ein Vogel“. Zusätzliche Regeln machen ein System nicht von selbst klüger. [Ansehen](?mode=grenzen&gr=mehr&add=1&_hide=1)

</details>

## Unplugged: Karten legen

Schreibt jeden Fakt auf eine Karte und jede Regel auf ein Blatt. Eine Gruppe spielt „vorwärts“: Sie legt neue Karten dazu, bis keine Regel mehr etwas liefert. Eine zweite Gruppe spielt „rückwärts“: Sie bekommt eine Frage und darf Karten nur zum Prüfen ansehen. Zählt, wie oft jede Gruppe eine Regel angeschaut hat.

## Grenzen des Modells

* Die Tierregeln unterscheiden nur die fünf Tiere dieses Beispiels. In der Natur reichen sie nicht aus: Auch Wale säugen ihre Jungen und leben nur im Wasser.
* Es gibt nur positive Fakten. „Nicht“ bedeutet immer „nicht beweisbar“.
* Keine Listen, keine Rechnungen, keine Wahrscheinlichkeiten.
* Regeln mit `\+` werden vorwärts erst ausgewertet, wenn die übrigen Regeln nichts Neues mehr liefern.
* Echte Prolog-Systeme melden bei unbekannten Prädikaten oft einen Fehler statt „nein“ und haben keine einstellbare Tiefengrenze, wie sie hier gezeigt wird.

## Ideen für den Unterricht

* Die Klasse sagt vor dem Umschalten voraus, welche Aussagen beim Ausschalten eines Fakts wegfallen.
* Eigene Wissensbasis entwerfen, zum Beispiel zu Verkehrsverbindungen oder einem Logikrätsel, und Anfragen von Hand verfolgen.
* Diskussion: Wann ist ein begründbares System wichtiger als eines, das mehr Fälle einordnet?

## Für Lehrkräfte

Die Simulation geht gezielt auf typische Fehlvorstellungen ein:

* „Der Rechner weiß, was ein Tier ist.“ Mit verfremdeten Namen entstehen dieselben Folgerungen.
* „Nein heißt falsch.“ Geschlossene Welt am Beispiel der Fledermaus.
* „Die Reihenfolge der Regeln ist egal.“ Andere Lösungsfolge und Endlosschleife.
* „Eine Regel gilt auch rückwärts.“ `vorfahre` folgt aus `elternteil`, nicht umgekehrt.
* „Mehr Regeln machen es immer klüger.“ Eine falsche Regel genügt.
* „Schlussfolgern ist Raten.“ Jede Aussage hat eine Begründungskette.

Unterschiede zur Sprache Prolog sollten benannt werden, wenn danach programmiert wird.
