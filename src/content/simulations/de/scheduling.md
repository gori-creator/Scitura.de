---
description: "Prozesse und Scheduling: Zeitstrahl und Zustände, First Come First Served, Shortest Job First, Round Robin und Prioritäten, Wartezeiten, Zeitscheibe und Verhungern, mit Aufgaben."
---

## Worum geht es?

Auf deinem Rechner laufen Musik, Browser und Textprogramm scheinbar gleichzeitig. Ein **Prozessorkern** kann aber immer nur **einen** Befehlsablauf zur Zeit ausführen. Das Betriebssystem entscheidet deshalb ständig, wer als Nächstes rechnen darf. Diese Entscheidung heißt **Scheduling**.

Ein **Prozess** ist ein Programm, das gerade ausgeführt wird. In der Simulation hat jeder Prozess

- eine **Ankunftszeit** (ab wann er rechnen will),
- eine **Rechenzeit** (wie viele Zeiteinheiten er den Kern braucht),
- eine **Priorität** (nur für die Strategie mit Prioritäten; 1 ist die höchste).

Wie an einer Kasse: Alle stellen sich an, und eine Regel sagt, wer dran ist.

[Vier Prozesse nach Ankunft](?mode=ablauf&alg=fcfs&st=0) · [Dieselben mit Round Robin](?mode=ablauf&alg=rr&q=2&st=6)

## Die Zustände

| Zustand | Bedeutung |
| --- | --- |
| bereit (ready) | will rechnen, steht in der Warteschlange |
| rechnend (running) | hat gerade den Kern |
| wartend (blocked) | wartet auf Ein- oder Ausgabe, kann nicht rechnen |
| fertig (finished) | alles erledigt |

Ein Prozess wechselt von **bereit** nach **rechnend**, wenn er ausgewählt wird. Er geht zurück nach **bereit**, wenn er unterbrochen wird. Muss er auf Daten warten, geht er nach **wartend** und von dort wieder nach **bereit**.

[Ein Prozess macht Ein-/Ausgabe](?mode=ablauf&alg=fcfs&io=1&st=3) · [Leerlauf: Niemand ist bereit](?mode=ablauf&a1=2&b1=3&a2=3&b2=2&a3=9&b3=4&n=3&st=7)

## Die Strategien

Die Namen sind englisch.

- **First Come First Served (FCFS):** Wer zuerst kommt, rechnet zuerst und bis zum Ende.
- **Shortest Job First (SJF):** Ist der Kern frei, kommt der Bereite mit der kürzesten Rechenzeit. Niemand wird unterbrochen.
- **Shortest Remaining Time First (SRTF):** Wie SJF, aber ein neu angekommener Prozess unterbricht, wenn seine Restzeit kleiner ist.
- **Round Robin (RR):** Alle kommen reihum für eine **Zeitscheibe** dran. Wer nicht fertig wird, stellt sich hinten an.
- **Priority Scheduling:** Wer die wichtigste Priorität hat, kommt zuerst. Hier wird nicht unterbrochen.

### Regeln bei Gleichstand

- Gleiche Rechenzeit, Restzeit oder Priorität: Zuerst zählt die **frühere Ankunft**, dann der **Name** (A vor B).
- SRTF unterbricht nur, wenn die andere Restzeit **echt kleiner** ist.
- Round Robin: Endet eine Zeitscheibe, kommt ein **neu Angekommener vor dem Unterbrochenen** in die Warteschlange. Auch wer aus der Ein-/Ausgabe zurückkommt, steht davor.

[Fünf Strategien nebeneinander](?mode=vergleich) · [Ein langer Prozess zuerst](?mode=vergleich&a1=0&b1=10&a2=1&b2=1&a3=2&b3=2&a4=3&b4=1) · [Alle kommen gleichzeitig](?mode=vergleich&a1=0&b1=6&p1=2&a2=0&b2=3&p2=3&a3=0&b3=8&p3=1&a4=0&b4=2&p4=4)

## Kennzahlen

- **Durchlaufzeit** = Ende − Ankunft
- **Wartezeit** = Durchlaufzeit − Rechenzeit (minus die Zeit für Ein-/Ausgabe, falls vorhanden)
- **Antwortzeit** = erster Rechenbeginn − Ankunft

Die **Wartezeit** zählt die Zeit in der Warteschlange. Der **Zustand „wartend“** ist etwas anderes: Er meint das Warten auf Ein- oder Ausgabe.

### Beispiel von Hand

A (Ankunft 0, Rechenzeit 5), B (1, 3), C (2, 8), D (3, 2):

| Strategie | Zeitstrahl | mittlere Wartezeit |
| --- | --- | --- |
| FCFS | A 0–5, B 5–8, C 8–16, D 16–18 | 5,75 |
| SJF | A 0–5, D 5–7, B 7–10, C 10–18 | 4 |
| SRTF | A 0–1, B 1–4, D 4–6, A 6–10, C 10–18 | 3,5 |
| RR (Scheibe 2) | A 0–2, B 2–4, C 4–6, A 6–8, D 8–10, B 10–11, C 11–13, A 13–14, C 14–18 | 7,25 |

Ohne Umschaltkosten gibt SRTF nie eine größere mittlere Wartezeit als die anderen Strategien. Dafür müsste man die Rechenzeiten aber im Voraus kennen. Echte Systeme können sie nur **schätzen**.

[Kennzahlen zum Beispiel](?mode=zahlen&alg=srtf&sel=1) · [Antwortzeit bei Round Robin](?mode=zahlen&alg=rr&q=2&mt=r&sel=3)

## Zeitscheibe und Umschalten

Beim Wechsel zu einem anderen Prozess muss das Betriebssystem den alten Stand sichern und den neuen laden. Das heißt **Kontextwechsel** und kostet Zeit, in der niemand vorankommt.

- **Sehr kleine Zeitscheibe:** schnelle erste Antwort, aber viel Zeit geht beim Umschalten verloren.
- **Sehr große Zeitscheibe:** Niemand wird unterbrochen; Round Robin wird zu First Come First Served.

In der Simulation kostet das Umschalten ganze Zeiteinheiten, damit man es sieht. In echten Rechnern ist es sehr viel kürzer als eine Zeitscheibe. Gezählt wird nur der Wechsel zu einem **anderen** Prozess, nicht der erste Start und nicht der Start nach Leerlauf.

[Zeitscheibe 1 mit Umschaltkosten](?mode=scheibe&q=1&cs=1) · [Zeitscheibe 4](?mode=scheibe&q=4&cs=1) · [Große Zeitscheibe](?mode=scheibe&q=12)

## Gerechtigkeit und Verhungern

Kommen ständig wichtigere oder kürzere Prozesse an, kann ein Prozess sehr lange oder nie drankommen. Das nennt man **Verhungern** (starvation).

Ein Gegenmittel ist **Altern** (aging): Je länger ein Prozess wartet, desto höher wird seine Priorität. Irgendwann ist er dran.

[Verhungern bei Prioritäten](?mode=fair&fa=hunger&hn=6&al=0) · [Mit Altern](?mode=fair&fa=hunger&hn=6&al=2) · [Verhungern bei Shortest Job First](?mode=fair&fa=hunger&hs=sjf&hn=8)

## Gleichzeitig oder nacheinander?

Bei kurzen Zeitscheiben wechselt der Kern so schnell, dass alle Programme gleichzeitig zu laufen scheinen. In jeder Zeiteinheit rechnet trotzdem nur eines. **Echt gleichzeitig** rechnen erst **mehrere Kerne**. Ein einzelner Prozess wird dadurch aber nicht schneller.

[Von weitem und aus der Nähe](?mode=fair&fa=illusion&st=7) · [Ausblick: zwei Kerne](?mode=fair&fa=kerne&km=2)

## So benutzt du die Simulation

- **Prozesse einstellen:** „Zahl der Prozesse“, dann „Prozess einstellen“ (1 = A, 2 = B, …) und Ankunft und Rechenzeit. Du kannst auch eine Zeile der Tabelle antippen.
- **Zeitstrahl:** mit den Knöpfen oder „Abspielen“ eine Zeiteinheit nach der anderen.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1.** Lade [das Beispiel](?mode=ablauf&alg=fcfs&st=99&_hide=1). Zeichne den Zeitstrahl für FCFS selbst, decke dann auf.

<details><summary>Lösung anzeigen</summary>

A 0–5, B 5–8, C 8–16, D 16–18.

</details>

**2.** Berechne für [dieselben Prozesse](?mode=zahlen&alg=sjf&_hide=1) die Wartezeiten bei Shortest Job First.

<details><summary>Lösung anzeigen</summary>

A 0, B 6, C 8, D 2. Mittel: 16 : 4 = 4.

</details>

**3.** Ein Prozess kommt bei 4 an, braucht 3 Zeiteinheiten und ist bei 12 fertig. Gib Durchlaufzeit und Wartezeit an.

<details><summary>Lösung anzeigen</summary>

Durchlaufzeit 12 − 4 = 8, Wartezeit 8 − 3 = 5.

</details>

**4.** A (0, 4), B (0, 3), C (0, 2) mit Round Robin, Zeitscheibe 2. Wer ist wann fertig?

<details><summary>Lösung anzeigen</summary>

A 0–2, B 2–4, C 4–6 (C fertig bei 6), A 6–8 (A fertig bei 8), B 8–9 (B fertig bei 9).

</details>

**5.** Warum ist es ungünstig, bei [Zeitscheibe 1 und Umschaltkosten](?mode=scheibe&q=1&cs=1&_hide=1) zu arbeiten?

<details><summary>Lösung anzeigen</summary>

Nach fast jeder Zeiteinheit wird umgeschaltet. Im Beispiel gehen 13 von 31 Zeiteinheiten verloren.

</details>

**6.** Nenne eine Situation, in der Shortest Job First ungerecht ist.

<details><summary>Lösung anzeigen</summary>

Ein langer Prozess wartet, während ständig kurze ankommen. Er verhungert.

</details>

**7.** (erhöht) Ein Kern hat fünf Prozesse und ist die ganze Zeit beschäftigt. Folgt daraus, dass jeder schnell eine Antwort bekommt? Begründe.

<details><summary>Lösung anzeigen</summary>

Nein. Die Auslastung sagt nur, dass nie Leerlauf ist. Bei FCFS kann ein langer Prozess vorne stehen, und kurze warten lange auf ihren ersten Start.

</details>

**8.** (erhöht) Begründe, warum Altern das Verhungern verhindert.

<details><summary>Lösung anzeigen</summary>

Die Priorität eines Wartenden verbessert sich immer weiter, bis er mindestens so wichtig ist wie alle Neuankömmlinge. Unter Gleichen zählt die frühere Ankunft, also kommt er vor allen später Angekommenen dran.

</details>

**9.** (erhöht) Welche Angabe braucht Shortest Job First, die ein echtes Betriebssystem nicht hat?

<details><summary>Lösung anzeigen</summary>

Die Rechenzeit, die ein Prozess noch braucht. Man kann sie nur aus dem bisherigen Verhalten schätzen.

</details>

## Unplugged: Kasse im Klassenzimmer

Schreibt Prozesse auf Karten (Name, Ankunft, Rechenzeit). Eine Person ist „der Kern“ und legt bei jedem Klopfen einen Chip auf die Karte, die gerade rechnet. Spielt nacheinander FCFS, SJF und Round Robin und vergleicht, wer wie lange liegen blieb.

## Grenzen des Modells

- Zeiten sind **ganze Einheiten**, Rechenzeiten sind vorher bekannt.
- Echte Betriebssysteme mischen mehrere Verfahren und Warteschlangen und berücksichtigen viele Dinge mehr.
- Umschalten dauert dort sehr viel kürzer als eine Zeitscheibe.
- Die mehreren Kerne sind nur ein Ausblick (First Come First Served).

## Ideen für den Unterricht

- Vor jedem Schritt eine Vorhersage machen lassen.
- Mit dem Zeitstrahl eigene Prozesse erfinden, bei denen eine Strategie besonders schlecht ist.
- Diskutieren: Was ist gerecht an einer Kasse, im Wartezimmer, beim Drucken? Welche Regel passt wozu?

## Für Lehrkräfte

**Fehlvorstellungen**, die die Ansicht „Irrtümer“ aufgreift: Ein Kern rechne mehrere Programme gleichzeitig; kürzester zuerst sei immer am besten; kleinere Zeitscheiben seien immer besser; Wartezeit und Durchlaufzeit seien dasselbe; Priorität mache Programme schneller; 100 % Auslastung heiße, jeder werde schnell bedient.

[Irrtum: gleichzeitig](?mode=irrtum&ir=1) · [Irrtum: kürzester zuerst](?mode=irrtum&ir=2) · [Irrtum: kleine Scheibe](?mode=irrtum&ir=3) · [Irrtum: Wartezeit](?mode=irrtum&ir=4) · [Irrtum: Priorität](?mode=irrtum&ir=5) · [Irrtum: Auslastung](?mode=irrtum&ir=6)

Das Grundniveau kommt mit Zeitstrahl, Zuständen und FCFS, SJF und Round Robin aus. Für die Oberstufe bieten sich SRTF, Antwortzeit, Umschaltkosten, Altern und die Frage nach dem Schätzen der Rechenzeit an.
