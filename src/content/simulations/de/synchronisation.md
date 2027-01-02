---
description: "Threads und gemeinsame Daten: verlorene Aktualisierung, Sperre und Monitor, Semaphor, Verklemmung am Betriebsmittelgraphen und speisende Philosophen. Mit Aufgaben."
---

## Worum geht es?

Zwei Geschwister haben ein gemeinsames Sparkonto mit 100 Euro. Beide zahlen zur gleichen Zeit 10 Euro ein, jedes an einem eigenen Automaten. Am Ende müssten 120 Euro auf dem Konto sein. Manchmal sind es aber nur 110.

Ein Programm kann mehrere Abläufe gleichzeitig bearbeiten. Ein solcher Ablauf heißt **Thread** (Ausführungsfaden). Die Threads eines Programms sehen dieselben Daten. Wenn zwei davon dieselbe Variable ändern, kann etwas schiefgehen.

[Zwei Threads buchen abwechselnd](?mode=wettlauf&fa=zehn&sq=ababab) · [Zuerst A ganz, dann B](?mode=wettlauf&fa=zehn&sq=aaabbb)

Wie das Betriebssystem Prozesse auf den Rechenkern verteilt, zeigt die Simulation „Prozesse und Scheduling“. Hier geht es darum, was passiert, wenn sich Abläufe in die Quere kommen.

## Eine Zeile sind drei Schritte

Die Anweisung `konto = konto + 10` sieht wie ein Schritt aus. Der Rechner führt sie in drei Schritten aus:

```
alt = konto          # lesen
alt = alt + 10       # rechnen
konto = alt          # schreiben
```

Zwischen zwei Schritten kann jederzeit der andere Thread an die Reihe kommen. Liest B, bevor A geschrieben hat, rechnet B mit dem alten Wert. Wer zuletzt schreibt, überschreibt die Buchung des anderen. Das heißt **verlorene Aktualisierung**. Hängt das Ergebnis von der zufälligen Reihenfolge ab, spricht man von einem **Wettlauf** (englisch race condition).

### Alle Reihenfolgen zählen

Jeder Thread behält seine eigene Reihenfolge, sonst ist alles erlaubt. Bei zweimal drei Schritten gibt es 6 über 3 = **20** Verzahnungen. Richtig sind davon nur **2**: A A A B B B und B B B A A A. In den anderen 18 lesen beide, bevor einer schreibt: In 9 Fällen bleibt nur die Buchung von A, in 9 Fällen nur die von B.

[Einzahlen und Abheben](?mode=wettlauf&fa=aus&sq=abaabb) · [50 und 30 Euro](?mode=wettlauf&fa=ein)

## Kritischer Abschnitt, Sperre und Monitor

Der Teil des Programms, der gemeinsame Daten liest und ändert, heißt **kritischer Abschnitt**. Höchstens ein Thread darf gleichzeitig darin sein: **gegenseitiger Ausschluss**.

Eine **Sperre** (Lock) sorgt dafür. `lock(S)` nimmt die Sperre; hat sie schon jemand, wartet der Thread. `unlock(S)` gibt sie zurück.

```
lock(S)
alt = konto
alt = alt + 10
konto = alt
unlock(S)
```

Ein **Monitor** ist ein Objekt, das die Sperre gleich mitbringt: In seinen Methoden ist immer nur ein Thread zugleich. Die Daten liegen innen und sind nur über die Methoden erreichbar.

```
monitor Konto:
    stand = 100
    def buchen(betrag):
        alt = stand
        stand = alt + betrag
```

`monitor` ist kein Wort der Programmiersprache Python; die Schreibweise ist nur daran angelehnt. In vielen Sprachen gibt es stattdessen ein Schlüsselwort oder Objekte, die eine Methode sperren.

Nicht jede Sperre hilft:

- **Nur beim Schreiben sperren** genügt nicht, denn gelesen wird weiter gleichzeitig.
- **Jeder mit eigener Sperre** nützt nichts, weil keiner auf den anderen wartet.
- **Zu viel sperren** ist richtig, aber langsam: Alles läuft nacheinander.

[Mit Sperre](?mode=sperre&fa=zehn&lk=ganz&sp=aaabbb) · [Nur beim Schreiben](?mode=sperre&lk=schreiben) · [Eigene Sperren](?mode=sperre&lk=eigene) · [Ohne Sperre](?mode=sperre&lk=keine)

## Semaphor

Ein **Semaphor** ist ein Zähler mit zwei unteilbaren Operationen:

- **P** (warten, auch `wait` oder `acquire`): Ist der Zähler größer als 0, wird er um 1 kleiner. Sonst wartet der Thread.
- **V** (freigeben, auch `signal` oder `release`): Wartet jemand, wird er geweckt. Sonst wird der Zähler um 1 größer.

In dieser Simulation wird der Zähler **nie negativ**; die Wartenden stehen in einer Schlange und kommen in der Reihenfolge ihrer Ankunft an die Reihe. Manche Bücher zählen die Wartenden stattdessen als negative Werte. Beide Schreibweisen beschreiben dasselbe. Nicht jede Bibliothek garantiert die Reihenfolge.

### Parkhaus

Ein Parkhaus mit 3 Plätzen hat einen Semaphor `frei = 3`. Jedes Auto führt beim Einfahren `P(frei)` aus und beim Ausfahren `V(frei)`. Ist `frei = 0`, bleibt die Schranke zu.

[Fünf Autos, drei Plätze](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkk) · [Eines fährt weg](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkkf) · [Ohne Semaphor](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkk&os=0)

### Erzeuger und Verbraucher

Ein Thread erzeugt Pakete, ein zweiter holt sie ab. Dazwischen liegt ein **Puffer** mit begrenzt vielen Plätzen. Zwei Semaphoren regeln das:

```
Erzeuger:            Verbraucher:
    P(frei)              P(belegt)
    ablegen(paket)       holen()
    V(belegt)            V(frei)
```

Der Erzeuger wartet, wenn der Puffer voll ist, der Verbraucher, wenn er leer ist. Das `V` des einen weckt den anderen. Bei mehreren Erzeugern oder Verbrauchern braucht das Ablegen und Holen zusätzlich eine Sperre.

[Voller Puffer](?mode=semaphor&sa=puffer&pl=3&ev=pppp) · [Der Verbraucher wartet](?mode=semaphor&sa=puffer&ev=c) · [Ohne Semaphoren](?mode=semaphor&sa=puffer&pl=2&ev=ppp&os=0)

## Verklemmung

Thread A hat den Drucker und braucht den Scanner. Thread B hat den Scanner und braucht den Drucker. Beide warten für immer: eine **Verklemmung** (englisch deadlock).

Der **Betriebsmittelzuteilungsgraph** zeigt das: Ein Pfeil vom Betriebsmittel zum Thread heißt „gehört zu“, ein gestrichelter Pfeil vom Thread zum Betriebsmittel „wartet auf“. Entsteht ein **Kreis**, geht es nicht weiter (bei Betriebsmitteln, die es nur einmal gibt).

Vier Bedingungen müssen alle gelten:

1. **Gegenseitiger Ausschluss**: Ein Betriebsmittel kann nur einer nutzen.
2. **Halten und Warten**: Wer etwas hat, wartet auf Weiteres.
3. **Kein Entzug**: Niemand nimmt einem Thread etwas weg.
4. **Kreisförmiges Warten**: Die Wartenden bilden einen Kreis.

Fällt eine weg, gibt es keine Verklemmung. Zwei Abhilfen: **Gleiche Reihenfolge** (alle nehmen erst D, dann S) verhindert den Kreis. **Alles auf einmal** verhindert das Halten und Warten.

[Die Verklemmung](?mode=verklemmung&va=graph&hl=keine&ds=ab) · [Gleiche Reihenfolge](?mode=verklemmung&va=graph&hl=ordnung&ds=ab) · [Alles auf einmal](?mode=verklemmung&va=graph&hl=alles&ds=a)

### Speisende Philosophen

Fünf Philosophen sitzen um einen Tisch, zwischen zwei Tellern liegt eine Gabel. Zum Essen braucht jeder beide. Nimmt jeder gleichzeitig die linke, warten alle auf die rechte. Abhilfe: Jeder nimmt zuerst die Gabel mit der kleineren Nummer. Dann greift einer in anderer Reihenfolge, und der Kreis kann nicht entstehen.

[Alle halten eine Gabel](?mode=verklemmung&va=tisch&pn=5&ph=12345) · [Mit Gabelreihenfolge](?mode=verklemmung&va=tisch&pn=5&fo=1&ph=1234)

## Nebenläufig, parallel und gesperrt

- **Nebenläufig**: Mehrere Abläufe sind gleichzeitig unterwegs. Auf einem Kern wechseln sie sich ab.
- **Parallel**: Sie rechnen wirklich im selben Moment, auf mehreren Kernen.

Auch nebenläufige Threads auf einem Kern brauchen Schutz, denn der Wechsel kann mitten in einer Änderung kommen.

In der Ansicht „Vergleich“ teilen sich die Threads 24 Zeiteinheiten Arbeit. Jeder Thread kostet 2 Einheiten Verwaltung. Ein Teil der Arbeit liegt im kritischen Abschnitt. Mehr Threads sind deshalb nicht immer schneller, und bei 100 % gesperrt arbeiten alle nacheinander. Liegt ein Anteil s der Arbeit im kritischen Abschnitt, kann die Zeit auch mit beliebig vielen Kernen nicht unter diesen Anteil der Zeit eines einzelnen Threads sinken (Gesetz von Amdahl).

[Viele Threads](?mode=vergleich&th=8&co=4&sh=25) · [Alles gesperrt](?mode=vergleich&th=4&co=4&sh=100) · [Sperre weggelassen](?mode=vergleich&th=4&co=4&sh=50&ns=1)

## So benutzt du die Simulation

- **Schritt A / Schritt B** führt den nächsten Befehl eines Threads aus; auch ein Tipp auf die Karte eines Threads geht. **Abspielen** ergänzt den Ablauf.
- Die Zeichen `▶` (als Nächstes), `‖` (wartet) und `✓` (erledigt) stehen vor den Programmzeilen.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1.** Lade [den Wettlauf](?mode=wettlauf&fa=zehn&_hide=1). Welche Reihenfolge lässt eine Buchung verschwinden? Schreibe sie auf und prüfe.

<details><summary>Lösung anzeigen</summary>

Zum Beispiel A B A B A B: Beide lesen 100, beide schreiben 110. Jede Reihenfolge, in der beide lesen, bevor einer schreibt, verliert eine Buchung.

</details>

**2.** Start 100, A zahlt 50 ein, B hebt 30 ab. Welche drei Endstände können vorkommen?

<details><summary>Lösung anzeigen</summary>

120 (richtig), 150 (B geht verloren) und 70 (A geht verloren).

</details>

**3.** Thread A hat 2 Schritte, Thread B hat 2 Schritte. Wie viele Verzahnungen gibt es?

<details><summary>Lösung anzeigen</summary>

4 über 2 = 6: AABB, ABAB, ABBA, BAAB, BABA, BBAA.

</details>

**4.** Lade [die Sperre nur beim Schreiben](?mode=sperre&lk=schreiben&_hide=1). Begründe, ob sie genügt.

<details><summary>Lösung anzeigen</summary>

Nein. Beide können lesen und rechnen, ohne gesperrt zu sein. Danach schreibt jeder sein eigenes, veraltetes Ergebnis; das zweite Schreiben überschreibt das erste.

</details>

**5.** Ein Parkhaus hat 2 Plätze. Vier Autos kommen nacheinander, dann fährt eines weg. Was steht im Semaphor, wie viele warten?

<details><summary>Lösung anzeigen</summary>

Der Wert bleibt 0, denn der Platz geht sofort an das erste wartende Auto. Es wartet noch 1 Auto. Probiere [es aus](?mode=semaphor&sa=parkhaus&pl=2&ev=kkkkf&_hide=1).

</details>

**6.** Ein Puffer hat 2 Plätze, der Erzeuger legt dreimal ab. Was passiert beim dritten Mal?

<details><summary>Lösung anzeigen</summary>

`frei` ist 0, also wartet der Erzeuger bei `P(frei)`. Erst wenn der Verbraucher etwas holt und `V(frei)` ausführt, geht es weiter. [Probiere es aus](?mode=semaphor&sa=puffer&pl=2&ev=ppp&_hide=1).

</details>

**7.** Zeichne zu [diesem Stand](?mode=verklemmung&va=graph&hl=keine&ds=ab&_hide=1) den Betriebsmittelgraphen. Welche Kanten bilden den Kreis?

<details><summary>Lösung anzeigen</summary>

A hat D, B hat S. A wartet auf S, B wartet auf D. Kreis: A → S → B → D → A.

</details>

**8.** Welche Bedingung hebt „gleiche Reihenfolge“ auf? Welche hebt „beide Sperren auf einmal“ auf?

<details><summary>Lösung anzeigen</summary>

Gleiche Reihenfolge: kreisförmiges Warten. Beide auf einmal: Halten und Warten.

</details>

**9.** (erhöht) Warum kann in einer Verklemmung auch nach langer Zeit nichts mehr passieren?

<details><summary>Lösung anzeigen</summary>

Jeder Thread im Kreis wartet auf eine Sperre, die nur ein anderer Wartender freigeben kann. Keiner kann einen Schritt ausführen, der Zustand hat keinen Nachfolger.

</details>

**10.** (erhöht) Ein Programm braucht 100 s, 20 s davon im kritischen Abschnitt, der Rest verteilt sich auf 4 Kerne. Wie lange dauert es mindestens?

<details><summary>Lösung anzeigen</summary>

20 + 80 : 4 = 40 s. Mit beliebig vielen Kernen mindestens 20 s.

</details>

**11.** (erhöht) Warum ist `if frei > 0: frei = frei - 1` kein Ersatz für P?

<details><summary>Lösung anzeigen</summary>

Prüfen und Verkleinern sind getrennte Schritte. Zwei Threads können beide `frei > 0` sehen, bevor einer verkleinert: wieder ein Wettlauf. P muss unteilbar sein.

</details>

**12.** (erhöht) Sechs Philosophen: Wie viele können höchstens gleichzeitig essen? Wie viele dürfen höchstens gleichzeitig Gabeln nehmen, damit es nie verklemmt?

<details><summary>Lösung anzeigen</summary>

Höchstens 3 essen gleichzeitig (6 Gabeln, je 2). Dürfen höchstens 5 Personen gleichzeitig Gabeln nehmen, bleibt immer eine Gabel für jemanden übrig, der die zweite braucht.

</details>

## Unplugged: Konto auf Papier

Zwei Schülerinnen oder Schüler sind Threads. Der Kontostand steht auf einer Karte in der Mitte. Jede liest, rechnet auf einem eigenen Zettel und schreibt neu auf die Karte. Eine dritte Person ruft, wer den nächsten Schritt machen darf. Danach mit einem „Sprechstein“: Nur wer ihn hat, darf an die Karte.

## Grenzen des Modells

- Jeder gezeigte Schritt ist unteilbar. Echte Prozessoren verzahnen noch feiner und dürfen Speicherzugriffe umordnen.
- Zwei Threads beim Konto und bei den Betriebsmitteln; die Zeitrechnung lässt Kosten beim Warten weg.
- Die Semaphor-Schlange ist hier streng nach Ankunft geordnet. Das garantiert nicht jede Bibliothek.
- Die Simulation führt keine echten Threads aus, sondern rechnet die Abläufe nach.

## Ideen für den Unterricht

- Vor dem Ansehen Endstände vorhersagen und alle Möglichkeiten sammeln.
- Fragen: Warum findet ein Test den Fehler oft nicht? Was wäre, wenn das Konto echtes Geld wäre?
- Den Graphen an die Tafel zeichnen lassen, bevor die Simulation ihn zeigt.
- Alltagsbeispiele suchen: enge Brücke, Kreuzung, gemeinsam genutzter Schlüssel.

## Für Lehrkräfte

**Fehlvorstellungen**, die die Ansicht „Irrtümer“ aufgreift: eine Programmzeile sei ein Schritt; bestandene Tests bewiesen Richtigkeit; mehr Threads seien immer schneller; eine Sperre beim Schreiben genüge; Verklemmungen lösten sich von selbst; Semaphor und Sperre seien dasselbe.

[Irrtum: ein Schritt](?mode=irrtum&ir=1) · [Irrtum: Test](?mode=irrtum&ir=2) · [Irrtum: mehr Threads](?mode=irrtum&ir=3) · [Irrtum: nur beim Schreiben](?mode=irrtum&ir=4) · [Irrtum: löst sich](?mode=irrtum&ir=5) · [Irrtum: Semaphor gleich Sperre](?mode=irrtum&ir=6)

Für das Grundniveau genügen Wettlauf, Sperre bzw. Monitor und Verklemmung; Semaphor und Vergleich vertiefen.
