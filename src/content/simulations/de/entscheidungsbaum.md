---
description: "Entscheidungsbaum lernen: Fragen stellen, Baum selbst bauen, lernen lassen, mit neuen Beispielen testen, Überanpassung, Gini und Entropie, Aufgaben."
---

## Wer bin ich?

Kennst du das Spiel „Wer bin ich?“ Jemand denkt sich ein Tier aus. Du darfst nur Fragen stellen, die man mit **ja** oder **nein** beantwortet.

„Hat es Federn?“ – ja: vielleicht ein Vogel. – nein: Du fragst weiter, etwa „Legt es Eier?“

Gute Fragen bringen dich schnell ans Ziel. Schlechte Fragen helfen kaum. Zeichnest du alle Fragen auf, entsteht ein **Entscheidungsbaum**. [Den fertigen Baum ansehen](?mode=hand&bt=a-b)

So liest du ihn: Du beginnst ganz oben und beantwortest jede Frage. **ja** geht nach links, **nein** nach rechts. Am Ende steht ein **Blatt** mit der Antwort.

[Ein Tier nach dem anderen durch den Baum schicken](?mode=testen)

## Beispiele, Merkmale, Beschriftung

Der Rechner kennt keine Tiere. Er bekommt **Beispiele** als Tabelle.

- Ein **Merkmal** ist eine Eigenschaft, nach der man fragen kann, etwa „Federn“.
- Die **Beschriftung** (das **Label**) ist die richtige Antwort, etwa „Vogel“.
- Eine **Klasse** ist eine der möglichen Antworten: Säugetier, Vogel oder Fisch.

[Die 12 Tiere zum Lernen](?mode=daten&da=train) · [Die 6 neuen Tiere](?mode=daten&da=test)

Vier Datensätze sind dabei. Die Eigenschaften der Tiere stimmen. Die anderen Daten sind erfunden.

| Beispiele | Frage an den Baum | Merkmale |
|---|---|---|
| Tiere | Säugetier, Vogel oder Fisch? | Federn, Eier, Wasser, fliegen, vier Beine |
| Schulweg | Bus oder Rad? | Temperatur, Regen, Wind |
| E-Mails | Spam oder erwünscht? | bekannter Absender, Gewinn, Link, Eile |
| Obst | Apfel oder Birne? | Breite, Höhe |

## Selbst einen Baum bauen

Ein Ast ist **sortenrein**, wenn darin nur noch eine Klasse liegt. Ein gemischter Ast braucht noch eine Frage. Tippe einen Ast an und wähle eine Frage.

- [Tiere selbst einteilen](?mode=hand)
- [Schulweg: eine Grenze für die Temperatur finden](?mode=hand&ds=wetter)
- [E-Mails: Spam erkennen](?mode=hand&ds=post)

Bei Messwerten lautet die Frage zum Beispiel: „Temperatur ≤ 12,5 °C?“ Mit den Knöpfen − und + änderst du die Grenze.

## Der Rechner lernt den Baum

Niemand tippt die Regeln ein. Das Verfahren arbeitet Schritt für Schritt:

Am Anfang liegen alle Beispiele oben. Jede mögliche Frage wird ausprobiert. Die Frage, nach der die Äste am reinsten sind, kommt in den Baum. Mit jedem gemischten Ast geht es genauso weiter. Ein sortenreiner Ast wird zum Blatt.

[Die erste Frage bewerten](?mode=lernen&st=0) · [Die beste Frage ist eingesetzt](?mode=lernen&st=1) · [Der fertige Baum](?mode=lernen&st=99)

Bei den Tieren teilen „Federn?“ und „Legt es Eier?“ gleich gut. Bei gleich guten Fragen gewinnt das Merkmal, das in der Tabelle weiter vorn steht. Darum steht „Federn?“ oben. Im Nein-Ast folgt „Legt es Eier?“. Zwei Fragen reichen.

Mit anderen Beispielen entsteht ein anderer Baum. [Lernen mit E-Mails](?mode=lernen&ds=post&st=99) · [Lernen ohne Vögel](?mode=lernen&oh=1&st=99)

## Training und Test

Ein Baum kann sich die Beispiele nur gemerkt haben. Ob er auch Neues richtig einordnet, zeigt erst ein Test.

- **Trainingsdaten:** Beispiele, aus denen der Baum gelernt wird.
- **Testdaten:** neue Beispiele, die beim Lernen nicht dabei waren.
- **Genauigkeit:** richtige Vorhersagen geteilt durch alle Vorhersagen.

[Test mit neuen Tieren](?mode=testen) · [Probe mit den Trainingsdaten](?mode=testen&dt=train&st=99)

Der Tierbaum ordnet alle 12 Trainingstiere richtig ein. Von den 6 neuen Tieren sind nur 4 richtig. Die Genauigkeit ist 4 : 6, also etwa 67 %.

| Tier | Baum sagt | richtig ist | Warum? |
|---|---|---|---|
| [Schnabeltier](?mode=testen&st=7) | Fisch | Säugetier | Es legt Eier und hat keine Federn. |
| [Guppy](?mode=testen&st=13) | Säugetier | Fisch | Er bringt lebende Junge zur Welt. |

Der Baum prüft nur die Merkmale, nach denen er fragt. Was ein Fisch ist, spielt für ihn keine Rolle.

## Die Vertauschungstafel

Die Genauigkeit sagt nicht, **welche** Fehler passieren. Das zeigt die **Vertauschungstafel** (Fachwort: Konfusionsmatrix). Jede Zeile ist die richtige Klasse, jede Spalte die Vorhersage. [Die Tafel am Ende des Tests](?mode=testen&st=99)

| richtig \ vorhergesagt | Säugetier | Vogel | Fisch |
|---|---|---|---|
| Säugetier | 2 | 0 | 1 |
| Vogel | 0 | 1 | 0 |
| Fisch | 1 | 0 | 1 |

Die Schräge von links oben nach rechts unten zeigt die Treffer.

## Überanpassung: Wenn der Baum auswendig lernt

Äpfel und Birnen werden nach Breite und Höhe unterschieden: 40 Früchte zum Lernen, 40 zum Testen. Die **Tiefe** sagt, wie viele Fragen auf einem Weg höchstens erlaubt sind.

| erlaubte Tiefe | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Fehler im Training | 20 | 6 | 3 | 3 | 0 | 0 | 0 |
| Fehler im Test | 20 | 8 | 2 | 2 | 6 | 6 | 6 |

[Tiefe 1: zu einfach](?mode=tiefe&td=1&pk=beide) · [Tiefe 2: gut](?mode=tiefe&td=2&pk=beide) · [Tiefe 4: auswendig gelernt](?mode=tiefe&td=4&pk=test)

Bei Tiefe 4 gibt es keinen Trainingsfehler mehr. Im Test sind es aber 6 statt 2. Der Baum hat Fragen für einzelne ungewöhnliche Früchte gebildet. Das heißt **Überanpassung**. Mehr Fragen machen den Baum also nicht immer besser.

## Für Fortgeschrittene (Oberstufe)

### Wie gemischt ist ein Ast?

In einem Ast hat jede Klasse einen Anteil p. Die Simulation bietet drei Maße. Jedes ist 0, wenn der Ast sortenrein ist.

| Maß | Formel | Beispiel 3 : 1 |
|---|---|---|
| Gini-Wert | 1 − (p₁² + p₂² + …) | 1 − (0,75² + 0,25²) = 0,375 |
| Entropie | −(p₁ · log₂ p₁ + p₂ · log₂ p₂ + …) | etwa 0,811 bit |
| Fehleranteil | 1 − größter Anteil | 0,25 |

Die Werte der beiden Äste werden nach ihrer Größe gewichtet gemittelt. Der **Informationsgewinn** ist der Wert vorher minus dieses Mittel. Im engeren Sinn heißt so der Gewinn bei der Entropie.

| Frage an alle 12 Tiere | Gini nachher (vorher 0,667) | Entropie nachher (vorher 1,585) |
|---|---|---|
| Federn? | 0,333 | 0,667 |
| Legt es Eier? | 0,333 | 0,667 |
| Viel im Wasser? | 0,533 | 1,209 |
| Vier Beine? | 0,533 | 1,268 |
| Fliegen? | 0,593 | 1,377 |

[Mit Gini](?mode=lernen&st=1&mx=gini) · [Mit Entropie](?mode=lernen&st=1&mx=entropy) · [Die Rechnung zu „Eier?“](?mode=lernen&st=1&fr=1)

### Greedy: nur der nächste Schritt

Das Verfahren wählt immer die beste **nächste** Frage und prüft nicht, was danach möglich wird. Es heißt **greedy** (gierig). Deshalb ist der Baum nicht immer der kleinste.

Ein Gedankenbeispiel: Eine Lampe leuchtet, wenn genau einer von zwei Schaltern an ist. Jede Frage nach einem einzelnen Schalter lässt beide Äste halb und halb gemischt. Der Gewinn ist 0. Das Verfahren in der Simulation hört dann auf, obwohl zwei Fragen alles trennen würden.

### Grenzen bei Messwerten

Bei Messwerten liegt jede Grenze in der Mitte zwischen zwei benachbarten Werten der Gruppe. Der Schulweg hat 10 verschiedene Temperaturen, also 9 mögliche Grenzen. Die Grenze 12,5 °C liegt zwischen 12 °C und 13 °C. [Alle Fragen zum Schulweg](?mode=lernen&ds=wetter&st=1)

- Jede Frage schneidet das Diagramm nur waagrecht oder senkrecht. Eine schräge Trennlinie wird zur Treppe. [Die Flächen beim Obst](?mode=tiefe&td=3&pk=train)
- Jenseits der gemessenen Werte gilt die letzte Regel weiter, auch bei 40 °C.
- Schon ein einzelnes neues Beispiel kann die Grenze verschieben.

### Warum „nur Fehler zählen“ nicht reicht

Bei den E-Mails bleiben im Nein-Ast 6 Spam-Mails und 2 erwünschte. Das Blatt macht dort 2 Fehler. Nach jeder weiteren Frage sind es immer noch 2 Fehler.

- [Mit dem Fehleranteil](?mode=lernen&ds=post&mx=errors&st=99): Nach einer Frage ist Schluss, 10 von 12 sind richtig.
- [Mit Gini](?mode=lernen&ds=post&mx=gini&st=99): Drei Fragen, 12 von 12 sind richtig.

Gini und Entropie belohnen auch eine Frage, die die Anteile nur verschiebt. Erst die nächste Frage zahlt sich dann aus.

### Validierungsdaten

Wer die Tiefe nach den Testfehlern wählt, nutzt die Testdaten schon zum Einstellen. Dann ist die Genauigkeit im Test zu optimistisch. Darum teilt man in der Praxis dreifach: **Training** zum Lernen, **Validierung** zum Wählen der Tiefe, **Test** erst ganz am Schluss. Die Ansicht „Zu tief?“ hat nur zwei Teile und zeigt den Zusammenhang vereinfacht.

Kleine Testmengen schwanken stark. Bei 6 Mails ändert eine einzige die Genauigkeit um etwa 17 Prozentpunkte. [Ein Baum mit nur einer Frage nach dem Gewinn](?mode=testen&ds=post&bq=eigen&bt=b&st=99) hat hier 5 von 6 richtig, der gelernte Baum nur 4. Bei den Trainingsdaten ist es umgekehrt.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema: **Daten** (Tabelle lesen), **Selbst bauen** (Ast antippen, Frage wählen), **Lernen lassen** (mit „Nächster Schritt“ Fragen bewerten und einsetzen), **Testen** (neue Beispiele laufen durch den Baum), **Zu tief?** (Tiefe ändern, Fehler vergleichen) und **Üben** (12 Aufgabenarten auf zwei Niveaus). [Zur ersten Aufgabe](?mode=ueben&qn=1)

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

Der Tierbaum: **Federn?** Ja: Vogel. Nein: **Legt es Eier?** Ja: Fisch. Nein: Säugetier.

**Grundniveau**

**1. Merkmale.** Welches Merkmal haben in den Trainingsdaten alle Vögel und kein anderes Tier? [Zur Tabelle](?mode=daten&da=train&_hide=1)

<details>
<summary>Lösung</summary>

**Federn.** Eier legen zwar auch alle Vögel, aber die Fische ebenfalls.
</details>

**2. Erst vorhersagen, dann prüfen.** Das Schnabeltier hat keine Federn und legt Eier. Was sagt der Tierbaum voraus? Stimmt das? [Zur Kontrolle](?mode=testen&st=5&_hide=1)

<details>
<summary>Lösung</summary>

Der Baum sagt **Fisch**. Richtig ist Säugetier.
</details>

**3. Erst vorhersagen, dann prüfen.** Der Guppy lebt im Wasser, hat keine Federn und legt keine Eier. Was sagt der Baum? [Zur Kontrolle](?mode=testen&st=11&_hide=1)

<details>
<summary>Lösung</summary>

Er sagt **Säugetier**, richtig ist Fisch. „Lebt im Wasser“ fragt dieser Baum nicht.
</details>

**4. Selbst bauen.** Trenne die 12 Tiere mit höchstens 2 Fragen. [Zur Simulation](?mode=hand&vs=0&_hide=1)

<details>
<summary>Lösung</summary>

Zum Beispiel zuerst „Federn?“, im Nein-Ast „Legt es Eier?“. Auch zuerst „Eier?“ und dann „Federn?“ im Ja-Ast klappt.
</details>

**5. Erst vorhersagen, dann prüfen.** Schulweg: Welche Frage trennt Bustage und Radtage am besten: Temperatur ≤ 12,5 °C, Regen oder Wind? [Zur Kontrolle](?mode=lernen&ds=wetter&st=1&_hide=1)

<details>
<summary>Lösung</summary>

**Temperatur ≤ 12,5 °C.** Im Ja-Ast sind 4 Bustage, im Nein-Ast 2 Bustage und 4 Radtage. „Regen?“ trennt nur 3 Bustage ab.
</details>

**6. Genauigkeit.** Ein Obstbaum mit Tiefe 2 macht bei 40 neuen Früchten 2 Fehler. Wie groß ist die Genauigkeit? [Zur Kontrolle](?mode=testen&ds=obst&mt=2&st=999&_hide=1)

<details>
<summary>Lösung</summary>

38 von 40 sind richtig, also **95 %**.
</details>

**Erhöhtes Niveau**

**7. Vertauschungstafel.** Der Tierbaum wird mit den 6 Testtieren geprüft. Fülle die Tafel aus. Welche Verwechslungen gibt es? [Zur Kontrolle](?mode=testen&st=99&_hide=1)

<details>
<summary>Lösung</summary>

Säugetier als Fisch: 1 (Schnabeltier). Fisch als Säugetier: 1 (Guppy). Die anderen 4 Tiere stehen auf der Schräge.
</details>

**8. Gini.** Bei den E-Mails liefert „Ist der Absender bekannt?“ im Ja-Ast 4 erwünschte Mails, im Nein-Ast 6 Spam-Mails und 2 erwünschte. Vorher waren es 6 und 6. Berechne den Gewinn. [Zur Kontrolle](?mode=lernen&ds=post&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Vorher 0,5. Ja-Ast 0. Nein-Ast 1 − 0,75² − 0,25² = 0,375. Mittel: 8/12 · 0,375 = 0,25. **Gewinn 0,25.**
</details>

**9. Entropie.** Berechne für „Federn?“ bei den 12 Tieren den Informationsgewinn. [Zur Kontrolle](?mode=lernen&mx=entropy&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Vorher log₂ 3 ≈ 1,585 bit. Ja-Ast (4 Vögel): 0. Nein-Ast (4 Säugetiere, 4 Fische): 1 bit. Mittel: 8/12 · 1 ≈ 0,667. **Gewinn ≈ 0,918 bit.**
</details>

**10. Erst vorhersagen, dann prüfen.** Beim Lernen fehlen alle Vögel. Was kann der Baum bei der Amsel höchstens sagen? [Zur Kontrolle](?mode=testen&oh=1&st=2&_hide=1)

<details>
<summary>Lösung</summary>

Nur Säugetier oder Fisch, **nie Vogel**. Hier fragt er „Legt es Eier?“ und sagt **Fisch**.
</details>

**11. Fehler zählen.** E-Mails, Maß „Fehleranteil“: Im Nein-Ast liegen 6 Spam-Mails und 2 erwünschte. Prüfe „Verspricht sie einen Gewinn?“: ja 4 Spam, nein 2 Spam und 2 erwünschte. Sinkt die Zahl der Fehler? [Zur Kontrolle](?mode=lernen&ds=post&mx=errors&st=3&_hide=1)

<details>
<summary>Lösung</summary>

**Nein.** Vorher 2 Fehler, nachher 0 + 2 = 2. Der Fehleranteil sieht keinen Vorteil, Gini schon (0,375 wird 0,25).
</details>

**12. Überanpassung.** Bei welcher Tiefe macht der Obstbaum die wenigsten Testfehler? Was passiert bei Tiefe 4? [Zur Kontrolle](?mode=tiefe&td=1&pk=beide&_hide=1)

<details>
<summary>Lösung</summary>

**Tiefe 2** (2 Fehler, Tiefe 3 ebenso, aber mit mehr Fragen). Bei Tiefe 4 sind es im Training 0, im Test 6 Fehler.
</details>

## Unplugged: Karten sortieren

Schreibt jedes Tier mit seinen Merkmalen auf eine Karte. Legt alle Karten auf einen Haufen. Eine Gruppe wählt eine Frage und teilt den Haufen in „ja“ und „nein“. Gemischte Haufen werden weiter geteilt. Fäden und Zettel zeigen am Boden den Baum. Zum Schluss kommen neue Karten dazu, die noch niemand gesehen hat. Zählt die Treffer.

## Grenzen des Modells

- Ein Baum findet **Zusammenhänge** in den Daten, keine **Ursachen**. „Bei Kälte Bus“ sagt nicht, warum.
- Einseitige Daten ergeben einseitige Regeln. Wurde früher ungerecht entschieden, übernimmt der Baum das.
- Die Datensätze sind winzig. Echte Verfahren lernen aus viel mehr Beispielen und Merkmalen.
- Oft werden viele Bäume zugleich genutzt, die gemeinsam abstimmen.
- Bei Entscheidungen über Menschen müssen Menschen Daten und Ergebnisse prüfen.

## Für Lehrkräfte

**Einsatz:** „Daten“ und „Selbst bauen“ mit den Tieren gehen ab etwa Klasse 5. „Lernen lassen“, „Testen“ und „Zu tief?“ passen zur Mittelstufe. Gini, Entropie und Validierung gehören in die Oberstufe.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Modellieren mit Daten, das Beschreiben eines Lernverfahrens, das Testen und Bewerten von Ergebnissen und das Nachdenken über Folgen.

**Verlauf:** Spiel „Wer bin ich?“, dann selbst bauen (Aufgaben 1 bis 4). Danach lernen lassen und testen (5 bis 7). Dann Überanpassung (12) und zum Schluss die Maße (8 bis 11).

**Fehlvorstellungen:**

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Jemand hat die Regeln eingetippt.“ | Sie entstehen aus den Beispielen. | [Lernen ohne Vögel](?mode=lernen&oh=1&st=99) |
| „Null Trainingsfehler heißt perfekt.“ | Erst der Test zeigt, was bei neuen Beispielen passiert. | [Tiefe 4](?mode=tiefe&td=4&pk=test) |
| „Mehr Fragen sind immer besser.“ | Tiefe 2 schlägt Tiefe 6 im Test. | [Tiefe 6](?mode=tiefe&td=6&pk=beide) |
| „Der Baum weiß, was ein Fisch ist.“ | Er prüft nur Merkmale. | [Guppy](?mode=testen&st=13) |
| „Er kann jede Klasse erkennen.“ | Was beim Lernen fehlt, sagt er nie voraus. | [Ohne Vögel](?mode=testen&oh=1&st=99) |
| „Der Rechner findet immer den besten Baum.“ | Er wählt nur den besten nächsten Schritt und kann zu früh aufhören. | [E-Mails mit dem Fehleranteil](?mode=lernen&ds=post&mx=errors&st=99) |

**Differenzierung:** Gruppen mit wenig Vorwissen bauen mit sichtbarer Aufteilung und bleiben bei den Tieren. Schnelle Gruppen vergleichen die drei Maße, suchen eigene Bäume und erfinden Beispiele, bei denen „greedy“ versagt.

**Merksatz:** Ein Entscheidungsbaum wird aus Beispielen gelernt. Ob er taugt, zeigen Daten, die er beim Lernen nicht gesehen hat.
