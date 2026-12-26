## Worum geht es?

Eine Werkstatt baut Tische ($x$) und Stühle ($y$). Ein Tisch bringt $30$ € Gewinn, ein Stuhl $20$ €. Bretter, Arbeitszeit und Lagerplatz sind aber begrenzt. Wie viele Tische und Stühle bringen den größten Gewinn? Solche Fragen beantwortet die **lineare Optimierung**. Alle Geschichten, Mengen und Preise in dieser Simulation sind erfunden.

Sie verbindet Bekanntes: [lineare Ungleichungen](../lineare-ungleichungen/), [lineare Funktionen](../../funktionen/lineare-funktion/) und [Gleichungssysteme](../lgs-grafisch/). Wer später mit Ableitungen optimiert, trifft auf [Extremwertprobleme](../../analysis/extremwertprobleme/).

### 1. Vom Text zur Ungleichung

Zuerst legt man fest, wofür $x$ und $y$ stehen. Dann wird jeder Satz zu einer Ungleichung. „Höchstens“ heißt $\le$, „mindestens“ heißt $\ge$.

| Satz | Ungleichung |
| --- | --- |
| Ein Tisch braucht 2 Bretter, ein Stuhl 1. Es gibt 16 Bretter. | $2x + y \le 16$ |
| Ein Tisch dauert 1 Stunde, ein Stuhl 2 Stunden. Es sind 14 Stunden. | $x + 2y \le 14$ |
| Im Lager ist Platz für höchstens 6 Stühle. | $y \le 6$ |
| Stückzahlen sind nie negativ. | $x \ge 0$, $y \ge 0$ |

Was man erreichen will, beschreibt die **Zielfunktion**: $z = 30x + 20y$ soll möglichst groß werden.

### 2. Halbebenen und Planungsvieleck

Jede Ungleichung beschreibt eine **Halbebene**, deren Rand eine Gerade ist. Die Randgerade gehört bei $\le$ und $\ge$ dazu. Welche Seite gemeint ist, zeigt ein **Probepunkt**, meist der Ursprung $(0 \mid 0)$. Alle Punkte, die **alle** Bedingungen erfüllen, bilden das **Planungsgebiet**, hier ein Vieleck.

Die **Ecken** des Vielecks sind Schnittpunkte von zwei Randgeraden. Man berechnet sie wie ein lineares Gleichungssystem. Nicht jeder Schnittpunkt zweier Geraden ist eine Ecke: Er muss auch alle anderen Bedingungen erfüllen.

### 3. Die Zielgerade

Für einen festen Wert von $z$ ist $30x + 20y = z$ eine Gerade, die **Zielgerade**. Alle Zielgeraden sind parallel zueinander. Je weiter man sie in Pfeilrichtung schiebt, desto größer wird $z$. Man schiebt, bis sie das Gebiet **gerade noch berührt**: Dort liegt das **Optimum**.

Gibt es ein Optimum und hat das Gebiet mindestens eine Ecke, dann liegt es in **mindestens einer Ecke**. Ist die Zielgerade parallel zu einer Kante und liegt das Optimum auf dieser Kante, dann sind **alle** ihre Punkte optimal.

### 4. Ecken vergleichen

Man kann alle Ecken in die Zielfunktion einsetzen:

| Ecke | $(0 \mid 0)$ | $(8 \mid 0)$ | $(6 \mid 4)$ | $(2 \mid 6)$ | $(0 \mid 6)$ |
| --- | --- | --- | --- | --- | --- |
| $z$ | $0$ | $240$ | $260$ | $180$ | $120$ |

Die beste Ecke ist $(6 \mid 4)$ mit $260$ €. Solange ein Tisch zwischen $10$ € und $40$ € bringt (Stuhl weiter $20$ €), bleibt diese Ecke die beste. An den Grenzen ist sogar eine ganze Kante optimal.

### 5. Ganze Zahlen

Stückzahlen müssen ganz sein. Beim Klassenfest liegt die beste Ecke bei $(4{,}5 \mid 6)$: ein halbes Blech Muffins mehr. Abrunden auf $(4 \mid 6)$ bringt $72$ €, Aufrunden auf $(5 \mid 6)$ ist verboten. Das beste Paar ganzer Zahlen ist $(3 \mid 8)$ mit $75$ €. Es liegt **nicht einmal neben** der gerundeten Ecke. Runden reicht also nicht.

### 6. Sonderfälle und Minimum

- Widersprechen sich die Bedingungen, ist das Gebiet **leer**.
- Ist das Gebiet nach außen offen, kann $z$ unbegrenzt wachsen: **kein Maximum**.
- Offen heißt nicht automatisch „kein Optimum“: Ein **Minimum** kann trotzdem existieren.
- Eine **überflüssige** Bedingung verändert das Gebiet nicht.

Beim Mischen sucht man meist das **Minimum** der Kosten. Die Bedingungen lauten dann „mindestens …“, und das Gebiet ist nach oben offen.

### Modellgrenzen

Lineare Optimierung nimmt an, dass alles proportional ist: feste Gewinne je Stück, kein Rabatt, keine Rüstzeiten. Mit mehr als zwei Variablen kann man nicht mehr zeichnen; dann rechnen Computer mit Verfahren wie dem **Simplex-Verfahren**. Die Futtermischung ist erfunden und keine Empfehlung für Tiere.

## Ausprobieren

- [Vom Text zur Ungleichung](?mode=text&sit=werk&p=30&q=20&st=4): Welcher Satz gehört zu welcher Ungleichung?
- [Halbebenen nacheinander](?mode=halb&sit=werk&p=30&q=20&kn=2&px=3&py=3): Füge die dritte Bedingung hinzu. Was verschwindet?
- [Ecke als Schnittpunkt](?mode=vieleck&sit=werk&p=30&q=20&ec=3): Rechne nach.
- [Zielgerade am Optimum](?mode=gerade&sit=werk&p=30&q=20&zl=0.8): Schiebe weiter. Was passiert?
- [Parallel zu einer Kante](?mode=gerade&sit=werk&p=20&q=10&zl=0.8): Wie viele beste Lösungen gibt es?
- [Ecken vergleichen](?mode=ecken&sit=werk&p=30&q=20&er=9): Ändere $p$. Wann gewinnt eine andere Ecke?
- [Klassenfest](?mode=ganz&sit=fest&p=9&q=6&gs=2): Warum reicht Runden nicht?
- [Offen, aber mit Minimum](?mode=sonder&sf=offenmin): Vergleiche mit „Kein Maximum“.
- [Mischung selbst finden](?mode=misch&mx=6&my=4): Wie billig schaffst du es?
- [Eigene Bedingungen](?mode=gerade&sit=eigen&a1=3&b1=2&c1=18&a2=1&b2=3&c2=15&p=4&q=5&zl=0.8): Erfinde eine Geschichte dazu.

## Aufgaben

### 1. Andere Gewinne

Ein Tisch bringt jetzt $40$ € und ein Stuhl $10$ €. Welche Ecke ist optimal? [Aufgabe laden](?mode=ecken&sit=werk&p=40&q=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$(8 \mid 0)$ mit $z = 40 \cdot 8 = 320$ €. Es lohnt sich, nur Tische zu bauen.

</details>

### 2. Ecke ausrechnen

Berechne den Schnittpunkt der Geraden $2x + y = 16$ und $x + 2y = 14$.

<details><summary>Lösung anzeigen</summary>

Aus der ersten Gleichung folgt $y = 16 - 2x$. Eingesetzt in die zweite: $x + 32 - 4x = 14$, also $x = 6$ und $y = 4$.

</details>

### 3. Probepunkt

Erfüllt $(2 \mid 5)$ alle Bedingungen der Werkstatt?

<details><summary>Lösung anzeigen</summary>

Ja: $2 \cdot 2 + 5 = 9 \le 16$, $2 + 2 \cdot 5 = 12 \le 14$ und $5 \le 6$.

</details>

### 4. Bäckerei

Ein Korb Brötchen bringt jetzt $15$ € und ein Korb Brote $5$ €. Was ist besonders? [Aufgabe laden](?mode=gerade&sit=back&p=15&q=5&zl=0.4&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Zielgerade ist parallel zur Kante $3x + y = 24$. In $(8 \mid 0)$ und $(7 \mid 3)$ ist $z = 120$ €, und auf der ganzen Strecke dazwischen ebenso.

</details>

### 5. Billigste Mischung

Sorte A kostet $3$ €, Sorte B $2$ € je kg. Welche Mischung ist am billigsten? [Aufgabe laden](?mode=misch&mx=6&my=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

$2$ kg A und $4$ kg B kosten $3 \cdot 2 + 2 \cdot 4 = 14$ €.

</details>

### 6. Klassenfest

Die beste Ecke ist $(4{,}5 \mid 6)$. Finde das beste Paar ganzer Zahlen. [Aufgabe laden](?mode=ganz&sit=fest&p=9&q=6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$(3 \mid 8)$: $4 \cdot 3 + 8 = 20 \le 24$, $4 \cdot 3 + 3 \cdot 8 = 36 \le 36$, $8 \le 10$. Gewinn $9 \cdot 3 + 6 \cdot 8 = 75$ €.

</details>

## Für Lehrkräfte

**Typische Fehlvorstellungen**, die die Simulation sichtbar widerlegt:

- „Am meisten verdient man, wenn man möglichst viele Stücke baut.“ Die Ecken zeigen: Das hängt von den Gewinnen ab.
- „Die gerundete Ecke ist die beste ganzzahlige Lösung.“ Das Klassenfest widerlegt das.
- „Ein offenes Gebiet hat kein Optimum.“ Beim Minimieren kann es eines geben.
- „Es gibt immer genau eine beste Lösung.“ Bei einer parallelen Kante sind es unendlich viele (bei Stückzahlen oft mehrere).

**Unterrichtsidee ohne Computer:** Die Klasse plant mit Kärtchen oder Spielsteinen eine kleine „Werkstatt“ mit zwei Produkten und begrenztem Material, probiert zuerst Lösungen aus und zeichnet danach das Vieleck auf Karopapier. Die Übungsansicht bietet zwölf Aufgabenarten in zwei Niveaus mit festen Aufgabennummern, die man als Link weitergeben kann.
