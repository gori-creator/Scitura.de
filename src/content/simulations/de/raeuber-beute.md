---
description: Räuber und Beute zum Ausprobieren. Hasen und Füchse auf der Wiese, Lotka-Volterra-Regeln, Eingriff mit Gift, begrenzte Nahrung, Luchs und Schneeschuhhase, Freilandversuch und Aufgaben.
---

## Worum geht es?

Füchse fressen Hasen. Gibt es viele Hasen, ziehen die Füchse mehr Junge auf. Gibt es viele Füchse, werden mehr Hasen gefressen. So beeinflussen sich **Räuber** und **Beute** gegenseitig, und beide Zahlen können regelmäßig schwanken.

| Zustand | was als Nächstes geschieht |
|---|---|
| viel Beute | Räuber nehmen zu |
| viele Räuber | Beute nimmt ab |
| wenig Beute | Räuber nehmen ab |
| wenige Räuber | Beute nimmt zu |

### Die drei Lotka-Volterra-Regeln

1. **Schwankung:** Die Zahlen von Räubern und Beute schwanken regelmäßig. Der Gipfel der Räuber kommt nach dem Gipfel der Beute.
2. **Mittelwerte:** Die Mittelwerte beider Arten bleiben gleich, solange sich die Bedingungen nicht ändern. Sie hängen nicht davon ab, mit wie vielen Tieren es beginnt.
3. **Eingriff:** Werden beide Arten gleich stark vermindert, steigt danach das Mittel der Beute, das der Räuber sinkt.

Regel 3 spielt bei der Schädlingsbekämpfung eine Rolle: Ein Gift, das Blattläuse und Marienkäfer trifft, kann am Ende den Blattläusen nützen.

### Rechnen mit dem Modell

Mit der Beutezahl $N$ und der Räuberzahl $P$ lauten die Gleichungen

$$N' = r \cdot N - a \cdot N \cdot P \qquad P' = c \cdot N \cdot P - m \cdot P$$

Dabei ist $r$ die Vermehrung der Beute, $a$ der Jagderfolg, $m$ die Sterberate der Räuber und $c$ der Zuwachs der Räuber durch gefressene Beute. Im Gleichgewicht ändert sich nichts:

$$N = \frac{m}{c} \qquad P = \frac{r}{a}$$

Mit $r = 0{,}5$, $a = 0{,}02$, $c = 0{,}005$ und $m = 0{,}4$ je Jahr sind das 80 Hasen und 25 Füchse. Genau diese Werte sind auch die Mittelwerte über eine volle Schwankung. Mehr zu den Gleichungen zeigt die Simulation [Dynamische Systeme, Chaos und Fraktale](../../../mathematik/analysis/dynamische-systeme-chaos-fraktale/).

### Nahrung der Beute

Die Zahl der Beutetiere hängt nicht nur von den Räubern ab. Ohne Füchse wächst der Hasenbestand nur, bis die Nahrung knapp wird. Die Pflanzen werden dann stark verbissen. In einem **Nahrungsnetz** haben Räuber außerdem meist mehrere Beutearten und Beutetiere mehrere Fressfeinde.

### Luchs und Schneeschuhhase

In Kanada schwankt die Zahl der Schneeschuhhasen etwa alle zehn Jahre. Der Luchs folgt mit kurzer Verzögerung. Bekannt wurde das durch die Bücher von Pelzhändlern, in denen die Zahl gekaufter **Felle** stand. Felle sind nur ein Hinweis auf die Zahl der Tiere.

Ein großer Freilandversuch zeigte, dass die Luchse allein die Schwankung nicht erklären. Gegenüber unveränderten Flächen lebten im Mittel etwa

- 2-mal so viele Hasen dort, wo Zäune Raubsäuger fernhielten,
- 3-mal so viele dort, wo es zusätzliches Futter gab,
- 11-mal so viele dort, wo beides zusammenkam.

Quelle: C. J. Krebs u. a., Impact of Food and Predation on the Snowshoe Hare Cycle, Science 269 (1995).

## Bedienung

- **Lebensraum:** Starte die Jahre und beobachte die Tiere. Schalte die Hecken um. Mit „Neu würfeln“ läuft es mit anderen Zufallszahlen ab.
- **Kurven und Regeln:** Zieh an den drei Reglern und tippe „Regel 1“ oder „Regel 2“ an. Im Diagramm wählst du durch Ziehen das Jahr.
- **Eingriff:** Ab Jahr 20 verlieren beide Arten zusätzlich gleich große Anteile. Vergleiche die Balken vorher und nachher.
- **Nahrung ist begrenzt:** Stelle ein, für wie viele Hasen die Nahrung reicht, und nimm die Füchse weg.
- **Modell und Wirklichkeit:** Tippe „Felle“, „Versuch“ und „Vergleich“ an.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus.

## Modellgrenzen

- Das Modell kennt nur zwei Arten. Jahreszeiten, Alter der Tiere, Krankheiten und weitere Räuber fehlen.
- Alle Raten sind Modellwerte, keine Messwerte für Hase und Fuchs. In Wirklichkeit fressen Füchse vor allem Mäuse.
- Die Kurven rechnen auch mit Bruchteilen von Tieren. Deshalb stirbt dort nie eine Art ganz aus. Im Lebensraum mit einzelnen Tieren kann das geschehen.
- Im Lebensraum sind die Tiere stark vergrößert gezeichnet. Ihre Wege sind nicht berechnet, nur Geburt, Tod und Fang.
- Die Kurve von Luchs und Schneeschuhhase ist vereinfacht gezeichnet und enthält keine Messwerte.

## Ausprobieren

- [Wiese mit Hecken](?mode=raum&n0=60&p0=8&ver=ja): Wann gibt es die meisten Füchse?
- [Wiese ohne Hecken](?mode=raum&n0=60&p0=8&ver=nein): Würfle mehrmals neu. Was geschieht mit den Füchsen?
- [Beute vermehrt sich schneller](?mode=kurven&n0=120&p0=20&r=0.8&j=60): Welcher Mittelwert ändert sich bei Regel 2?
- [Gift gegen beide Arten](?mode=eingriff&n0=100&p0=25&d=0.1): Wem nützt es?
- [Begrenzte Nahrung ohne Füchse](?mode=grenze&n0=20&p0=0&K=400): Wie sieht die Wiese am Ende aus?

## Aufgaben

### Aufgabe 1: Wer folgt wem?

[Aufgabe laden](?mode=kurven&n0=120&p0=20&_hide=1)

Skizziere die Kurven von Hasen und Füchsen über 40 Jahre. Begründe, welcher Gipfel zuerst kommt.

<details><summary>Lösung anzeigen</summary>

Zuerst kommt der Gipfel der Hasen. Solange es genug Hasen gibt, nimmt die Zahl der Füchse noch zu, auch wenn die Hasen schon weniger werden. Deshalb folgt der Gipfel der Füchse einige Jahre später.

</details>

### Aufgabe 2: Gift im Garten

[Aufgabe laden](?mode=eingriff&n0=100&p0=25&d=0.1&_hide=1)

Ein Gift tötet jedes Jahr gleich große Anteile von Beute und Räubern ($d = 0{,}1$). Berechne die neuen Mittelwerte mit $N = \frac{m + d}{c}$ und $P = \frac{r - d}{a}$.

<details><summary>Lösung anzeigen</summary>

$N = \frac{0{,}4 + 0{,}1}{0{,}005} = 100$ und $P = \frac{0{,}5 - 0{,}1}{0{,}02} = 20$. Vorher waren es 80 und 25. Die Beute ist im Mittel häufiger, die Räuber sind seltener als ohne Gift.

</details>

### Aufgabe 3: Nahrung für 400 Hasen

[Aufgabe laden](?mode=grenze&n0=120&p0=20&K=400&_hide=1)

Die Nahrung reicht für 400 Hasen. Schwanken die Zahlen immer weiter? Berechne, wie viele Füchse am Ende bleiben: $P = \frac{r}{a} \cdot \left(1 - \frac{N}{K}\right)$ mit $N = 80$.

<details><summary>Lösung anzeigen</summary>

Die Schwankungen klingen ab. Am Ende bleiben 80 Hasen und $25 \cdot (1 - 0{,}2) = 20$ Füchse. Hasen und Füchse nähern sich diesen Werten an.

</details>

### Aufgabe 4: Der Freilandversuch

[Aufgabe laden](?mode=daten&_hide=1)

„Die Zahl der Schneeschuhhasen schwankt nur wegen der Luchse.“ Welche Flächen braucht ein Versuch, der diese Behauptung prüft? Welches Ergebnis würde gegen sie sprechen?

<details><summary>Lösung anzeigen</summary>

Man braucht unveränderte Flächen, Flächen ohne Raubsäuger, Flächen mit mehr Futter und Flächen mit beidem. Gegen die Behauptung spricht, dass auch zusätzliches Futter viel bewirkt: etwa 3-mal so viele Hasen. Beides zusammen wirkt am stärksten, etwa 11-mal so viele.

</details>

### Aufgabe 5: Der letzte Fuchs

[Aufgabe laden](?mode=raum&n0=60&p0=8&ver=nein&_hide=1)

Im Lebensraum sterben die Füchse manchmal aus, in den Kurven nie. Woran liegt das?

<details><summary>Lösung anzeigen</summary>

Im Lebensraum gibt es nur ganze Tiere. Bei wenigen Füchsen entscheidet der Zufall, ob der letzte stirbt, bevor Junge heranwachsen. Die Kurve kann dagegen auf Bruchteile von Tieren sinken und wieder steigen.

</details>
