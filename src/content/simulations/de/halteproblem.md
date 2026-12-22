---
description: "Grenzen der Berechenbarkeit: Programme laufen lassen, Collatz-Folge, der Widerspruch zum Halteproblem mit Diagonaltabelle, Prüfer austricksen, Probleme einordnen und Übungsaufgaben."
---

## Worum geht es?

Ein Programm läuft und läuft. Wartet man noch ein bisschen, oder hängt es für immer in einer Schleife? Schön wäre ein **Prüfprogramm**, das man jedem Programm vorsetzen kann und das vorab antwortet: „Das hält“ oder „Das läuft ewig“. Diese Frage heißt **Halteproblem**.

Die Antwort ist eine der erstaunlichsten der Informatik: **Ein solches Prüfprogramm kann es nicht geben.** Das ist keine Frage der Technik oder der Zeit, sondern beweisbar. Alan Turing hat das 1936 gezeigt.

## Ansichten

- **Hält es an?** Sage voraus, ob ein kurzes Programm hält, ewig läuft oder ob es niemand weiß. Dann führe es Schritt für Schritt aus.
- **Collatz-Folge:** Eine winzige Rechenregel, über die man bis heute nicht alles weiß.
- **Der Widerspruch:** Der Beweis mit dem Programm `strange` und die Diagonaltabelle.
- **Prüfer austricksen:** Vier einfache Prüfprogramme gegen eine Programmliste.
- **Einordnen:** Welche Probleme löst ein Rechner, welche nicht?
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Vereinbarungen

- Die Programme stehen in einer Python-nahen Lehrsprache. Gedacht wird mit **unbegrenztem Speicher**: Zahlen dürfen beliebig groß werden. Ein echter Rechner mit endlichem Speicher hat nur endlich viele Zustände; für ihn müsste man nur lange genug auf eine Wiederholung warten (praktisch unmöglich lange). Das Halteproblem ist eine Aussage über das Rechnen mit unbegrenztem Speicher.
- Ein **Schritt** ist eine ausgeführte Zuweisung oder Ausgabe, eine geprüfte Bedingung oder ein neuer Durchlauf einer `for`-Schleife.
- Die **Schrittgrenze** beendet nur die Simulation. „Nach 200 Schritten nicht angehalten“ heißt nicht „läuft ewig“.

## Ausprobieren

### Hält es an?

[Herunterzählen](?mode=halt&pg=countdown) hält nach wenigen Schritten. Bei [x = 3 − x](?mode=halt&pg=swap&k=20) taucht nach kurzer Zeit derselbe Zustand wieder auf: Ein Programm ohne Eingabe, das zweimal im gleichen Zustand steht, wiederholt sich für immer. Das ist ein **Beweis**.

Bei [Immer größer](?mode=halt&pg=grow&k=200) wiederholt sich nie ein Zustand. Trotzdem läuft es ewig. Hier braucht man eine Überlegung: x beginnt bei 1 und wird nur größer, also bleibt `x > 0` immer wahr. Eine solche Eigenschaft, die immer gilt, heißt **Invariante**.

[Eulers Primzahlformel](?mode=halt&pg=euler&k=200) sieht endlos aus und hält doch: Erst bei n = 40 ist n² + n + 41 keine Primzahl. Erhöhe die [Schrittgrenze auf 5000](?mode=halt&pg=euler&lim=5000) und gehe ans Ende.

Und beim [Suchen nach einer ungeraden vollkommenen Zahl](?mode=halt&pg=odd) weiß bis heute niemand, ob das Programm je hält. Dass niemand es **weiß**, ist etwas anderes, als dass es kein Verfahren **geben kann**.

### Die Collatz-Folge

Regel: Ist die Zahl gerade, halbiere sie. Ist sie ungerade, rechne mal 3 plus 1. Höre bei 1 auf.

- Start 7: 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1
- [Start 27](?mode=collatz&cn=27) braucht 111 Schritte und klettert bis 9 232.
- [Start 97](?mode=collatz&cn=97&lg=1) braucht 118 Schritte.

Für sehr viele Startzahlen wurde nachgerechnet, dass die Folge bei 1 endet. **Bewiesen ist es für alle Zahlen nicht.** Ob das Programm `while n != 1` immer hält, ist also offen. Vorsicht: Collatz ist eine offene Frage zu **einem** Programm. Es ist **kein** Beweis, dass das Halteproblem unentscheidbar ist.

### Der Widerspruch

Angenommen, es gibt `halts(p, x)`: Es antwortet immer nach endlicher Zeit und immer richtig mit True oder False, ob das Programm p mit der Eingabe x hält. Dann kann man bauen:

```python
def strange(p):
    if halts(p, p):
        while True:
            pass
    else:
        return
```

Was passiert bei `strange(strange)`?

- Liefert `halts(strange, strange)` **True** („hält“), geht strange in die Endlosschleife: Es hält **nicht**.
- Liefert es **False** („läuft ewig“), kehrt strange sofort zurück: Es **hält**.

Beide Antworten sind falsch, und halts muss antworten. Also gibt es halts nicht. [Selbst durchgehen](?mode=widerspruch&tl=beweis)

In der [Diagonaltabelle](?mode=widerspruch&tl=tabelle&sz=4&dg=1011010011010010) stehen die Programme als Zeilen und ihre Programmtexte als Eingaben (Spalten). strange tut an Stelle i das Gegenteil von Programm Pi. Deshalb kann seine Zeile in keiner Zeile der Tabelle stehen, egal wie du sie füllst. Die Tabelle aller Programme lässt sich durchzählen (Programme sind endliche Texte), strange aber passt nirgends hinein. Also kann halts nicht existieren.

### Prüfer austricksen

- **Schleifen-Blick:** Ohne Schleife hält es, mit Schleife läuft es ewig. Gegenbeispiel: jedes Programm mit Schleife, das doch hält.
- **Geduld bis k:** [Probiere k = 100](?mode=pruefer&pc=bound&kb=100&gt=11111111111). Programme, die erst später halten, legen ihn herein.
- **Wiederholungs-Finder:** Findet er keine Wiederholung, rät er „hält“. Bei wachsenden Zahlen ist das falsch.
- **Vorsichtiger Prüfer:** Er darf [„weiß nicht“ sagen](?mode=pruefer&pc=careful&kb=100&gt=11111111111) und irrt sich dann nie, ist aber unvollständig.

Jeder Prüfer, der immer mit Ja oder Nein antwortet, lässt sich mit einem passenden `strange` austricksen.

### Einordnen

- **entscheidbar:** Ein Verfahren antwortet immer richtig mit Ja oder Nein (z. B. „Ist die Zahl gerade?“, „Hält das Programm in 1000 Schritten?“).
- **entscheidbar oder berechenbar, aber praktisch zu langsam:** Es gibt ein Verfahren, doch es dauert astronomisch lange (alle Rundreisen durchprobieren, 2⁶⁴ − 1 Züge bei 64 Scheiben).
- **halbentscheidbar:** Jedes Ja findet man irgendwann, beim Nein kann man ewig warten. Das **Halteproblem** ist halbentscheidbar, aber **nicht** entscheidbar.
- **nicht einmal halbentscheidbar:** etwa „Läuft dieses Programm ewig?“ oder „Tun zwei Programme immer dasselbe?“.

[Zwölf Probleme einordnen](?mode=klassen)

Nach der **Church-Turing-These** (eine These, kein bewiesener Satz) kann alles, was man überhaupt berechnen kann, auch eine Turingmaschine berechnen. Darum gelten diese Grenzen für jede Programmiersprache und jeden Rechner.

## Aufgaben

1. Wie viele Rechenschritte braucht die Collatz-Folge ab 7? [Aufgabe laden](?mode=collatz&cn=7&_hide=1)
   <details><summary>Lösung anzeigen</summary>

   16 Schritte: 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1. Der größte Wert ist 52.

   </details>

2. Hält das Programm `x = 1; while x != 10: x = x + 2`? Begründe. [Aufgabe laden](?mode=halt&pg=skip&_hide=1)
   <details><summary>Lösung anzeigen</summary>

   Nein. x ist am Anfang ungerade, und ungerade plus 2 bleibt ungerade. Die gerade Zahl 10 wird nie erreicht.

   </details>

3. Das Programm `x = 1; while x != 0: x = x * 2 % 10` läuft ewig. Wie erkennt man das sicher? [Aufgabe laden](?mode=halt&pg=digits&_hide=1)
   <details><summary>Lösung anzeigen</summary>

   x nimmt 1, 2, 4, 8, 6, 2, … an. Es gibt nur zehn mögliche Werte, und 2 kehrt wieder. Ab dann wiederholt sich alles, 0 kommt nie.

   </details>

4. Bei welchem k irrt sich der Prüfer „Geduld bis k“ für das Herunterzählen ab 10 in Dreierschritten nicht mehr? [Aufgabe laden](?mode=pruefer&pc=bound&kb=10&_hide=1)
   <details><summary>Lösung anzeigen</summary>

   Das Programm braucht 11 Schritte: `n = 10`, fünf Bedingungsprüfungen, vier Subtraktionen und die Ausgabe. Mit k = 10 sagt der Prüfer noch „läuft ewig“ (falsch), ab k = 11 antwortet er richtig. Für jedes feste k gibt es aber ein Programm, das länger braucht.

   </details>

5. Warum hilft ein schnellerer Rechner beim Halteproblem nicht?
   <details><summary>Lösung anzeigen</summary>

   Er führt nur dieselben Schritte schneller aus. Ein nicht haltendes Programm hat unendlich viele Schritte, und der Widerspruch mit strange benutzt gar keine Zeit.

   </details>

6. Ist „Hält dieses Programm in höchstens 1000 Schritten?“ entscheidbar? [Aufgabe laden](?mode=klassen&kt=4&_hide=1)
   <details><summary>Lösung anzeigen</summary>

   Ja. Man führt höchstens 1000 Schritte aus und weiß dann die Antwort. Die feste Grenze unterscheidet das vom Halteproblem.

   </details>

## Ideen für den Unterricht

- **Vorhersagen:** Lassen Sie die Klasse vor jedem Lauf abstimmen (hält, läuft ewig, weiß man nicht). Die Schrittgrenze liefert den Gesprächsanlass, was „bis jetzt nicht angehalten“ bedeutet.
- **Rollenspiel zum Widerspruch:** Eine Gruppe spielt `halts` und muss eine Antwort geben, eine zweite spielt `strange` und tut das Gegenteil. So wird der Widerspruch erlebbar.
- **Unplugged:** Schreiben Sie eine Tabelle aus Ja/Nein-Kärtchen an die Tafel und drehen Sie die Diagonale um. Die Klasse sucht vergeblich eine passende Zeile.
- **Typische Fehlvorstellungen** ansprechen: „Man muss nur lange genug warten.“ „Ein schnellerer Rechner schafft es.“ „Unentscheidbar heißt, man weiß es bei keinem Programm.“ „Das ist nur noch nicht gelöst.“
- **Bezüge:** Die Turingmaschine liefert das Modell, die Laufzeitbetrachtung die Grenze zwischen „lösbar“ und „praktisch lösbar“.
- Der genaue Lehrplanbezug ist bitte am eigenen Lehrplan zu prüfen.
