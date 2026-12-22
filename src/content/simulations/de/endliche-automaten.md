---
description: "Endliche Automaten: Drehkreuz, Ampel und Getränkeautomat, Wörter prüfen, Übergangstabelle und Zustandsdiagramm, eigene Automaten entwerfen und für alle Wörter prüfen, Grenzen des Modells, Übungsaufgaben."
---

## Worum geht es?

Ein **Drehkreuz** am Schwimmbad ist gesperrt. Du wirfst eine Münze ein: Jetzt ist es frei. Du gehst durch: Es ist wieder gesperrt. Mehr muss das Drehkreuz nicht wissen.

Drei Wörter beschreiben das:

- Ein **Zustand** ist die Lage, in der sich das Gerät gerade befindet, zum Beispiel „gesperrt“ oder „frei“.
- Ein **Ereignis** ist etwas, das von außen geschieht, zum Beispiel „Münze“ oder „Drücken“.
- Ein **Übergang** sagt, in welchen Zustand das Gerät nach einem Ereignis wechselt. Er kann auch derselbe Zustand sein.

| Zustand | Ereignis | neuer Zustand |
|---|---|---|
| gesperrt | Münze | frei |
| gesperrt | Drücken | gesperrt |
| frei | Münze | frei |
| frei | Drücken | gesperrt |

Das Wichtigste: **Der Zustand ist das ganze Gedächtnis.** Das Drehkreuz weiß nicht, wie viele Münzen schon kamen oder wer durchgegangen ist. Es kennt nur „gesperrt“ oder „frei“. Gibt es nur endlich viele Zustände, heißt das Modell **endlicher Automat**.

## Alltagsautomaten

Viele Geräte lassen sich so beschreiben. In der Ansicht „Alltagsautomat“ löst du Ereignisse aus und siehst, wie Gerät und Diagramm gemeinsam den Zustand wechseln.

| Gerät | Zustände | Ereignisse | Was das Modell weglässt |
|---|---|---|---|
| Drehkreuz | gesperrt, frei | Münze, Drücken | Eine zweite Münze ist verloren: Zwei Zustände können nicht zählen. |
| Lampe mit Taster | aus, schwach, hell | Taste | langes Drücken zum Dimmen |
| Fußgängerampel | Autos Grün, Autos Gelb, Gehen, Rot-Gelb | Taste, Zeit um | mehr Phasen, etwa eine Räumzeit mit Rot für alle |
| Türcode 1 3 2 | nichts richtig, 1 richtig, 1 3 richtig, offen | 1, 2, 3 | ein echtes Schloss zählt Fehlversuche und sperrt |
| Getränkeautomat (1,50 €) | 0 €, 0,50 €, 1 €, bezahlt | 50 ct, 1 €, Nehmen | kein Rückgeld |
| Aufzug | Erdgeschoss, 1. Stock, 2. Stock | Hoch, Runter | Türen, Fahrzeit, Rufe aus anderen Stockwerken |

**Türcode mit Fehlversuch.** Die Tür öffnet, sobald die **letzten drei** Tasten 1, 3, 2 waren. Du tippst 1, 2, 1, 3: Nach der 1 ist „1 richtig“. Die 2 passt nicht, also wieder „nichts richtig“. Die nächste 1 und die 3 führen zu „1 3 richtig“. Mit einer 2 ist die Tür offen. Der Automat merkt sich also nicht die ganze Eingabe, sondern nur, wie weit der Code schon passt.

**Getränkeautomat.** Der Zustand ist der bezahlte Betrag. Zahlst du bei 1 € noch 1 € ein, steht er auf „bezahlt“. Die 0,50 € zu viel sind weg. Für Rückgeld bräuchte man einen Automaten, der auch etwas **ausgibt**.

**Modellieren heißt weglassen.** Ein Automat zeigt nur, was für die Frage wichtig ist. Schreibe dazu, was fehlt.

## Wörter prüfen

Jetzt heißen die Ereignisse **Zeichen**. Ein paar Begriffe:

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Alphabet** | die erlaubten Zeichen | {a, b} oder {0, 1} |
| **Wort** | eine Folge von Zeichen aus dem Alphabet | abba |
| **leeres Wort ε** | das Wort ohne Zeichen | ε |
| **Sprache** | eine Menge von Wörtern | alle Wörter, die auf a enden |

Ein Automat, der Wörter prüft, heißt **Akzeptor** oder **erkennender Automat**. Er hat:

- genau einen **Startzustand**, markiert mit einem **Startpfeil**,
- beliebig viele **Endzustände** (auch: **akzeptierende Zustände**), gezeichnet als **Doppelkreis**.

So prüft er ein Wort: Er beginnt im Startzustand und liest das Wort **von links nach rechts**, Zeichen für Zeichen. Jedes Zeichen führt über einen Pfeil zum nächsten Zustand.

**Akzeptiert** ist das Wort, wenn **nach dem letzten Zeichen** ein Endzustand erreicht ist. Zwischendurch in einem Endzustand zu sein, zählt nicht. Beim leeren Wort liest der Automat nichts: Es wird genau dann akzeptiert, wenn der Startzustand ein Endzustand ist.

Die Sprache eines Automaten ist die Menge aller Wörter, die er akzeptiert.

## Die Konvention dieser Seite: fehlende Pfeile

Nicht immer ist jeder Pfeil gezeichnet. Auf dieser Seite gilt:

**Fehlt ein Pfeil, geht der Automat in einen unsichtbaren Fehlerzustand. Von dort führt nichts mehr heraus. Das Wort wird nicht akzeptiert.**

Der Fehlerzustand heißt auch **Fangzustand** (englisch *trap state*, *sink state* oder *error state*). Er ist kein Endzustand.

Ein **vollständiger DEA** (deterministischer endlicher Automat) hat für **jeden Zustand und jedes Zeichen genau einen** Übergang. Manche Schulbücher verlangen das. Dann muss der Fehlerzustand mitgezeichnet werden: In der Ansicht „Entwerfen und prüfen“ tut das der Knopf **„Fehlerzustand ergänzen“**. Bei vollständigen Automaten **zählt der Fehlerzustand mit**. Beispiel „beginnt mit ab“: Ohne Fehlerzustand reichen 3 Zustände, vollständig sind es 4.

## Tabelle und Diagramm

Das **Zustandsdiagramm** zeigt Kreise und Pfeile. Die **Übergangstabelle** zeigt dasselbe in Zeilen und Spalten: Zeile = von welchem Zustand, Spalte = welches Zeichen, Eintrag = wohin. Kein Eintrag („–“) heißt: kein Pfeil. Steht an einem Pfeil „a, b“, so sind das **zwei** Übergänge.

Beispiel „enthält ab“, mit q0 als Startzustand und q2 als Endzustand:

| δ | a | b |
|---|---|---|
| → q0 | q1 | q0 |
| q1 | q1 | q2 |
| * q2 | q2 | q2 |

→ markiert den Startzustand, * einen Endzustand. Die Zustände merken sich: q0 „noch nichts“, q1 „zuletzt ein a“, q2 „ab gefunden“.

### Die formale Beschreibung

Ein Akzeptor ist ein **5-Tupel** (Q, Σ, δ, q0, F):

| Zeichen | Bedeutung | im Beispiel |
|---|---|---|
| Q | Menge der Zustände | {q0, q1, q2} |
| Σ | Alphabet (Sigma) | {a, b} |
| δ | Übergangsfunktion (Delta) | die Tabelle oben |
| q0 | Startzustand | q0 |
| F | Menge der Endzustände | {q2} |

δ(q1, b) = q2 bedeutet: In q1 führt das Zeichen b nach q2. Für das Wort baab gilt q0 → q0 → q1 → q1 → q2. Am Ende steht q2, also ist baab in der Sprache.

## Automaten entwerfen

Ein gutes Rezept beginnt mit einer Frage: **Was muss ich mir merken?** Die Zustände sind die Merkzettel.

1. Überlege, welche Informationen über das bisher Gelesene wichtig sind.
2. Für jede Antwort kommt ein Zustand. Gib ihm in Gedanken einen Namen.
3. Lege den Startzustand fest (noch nichts gelesen).
4. Zeichne für jeden Zustand jedes Zeichen als Pfeil: Was weiß ich danach?
5. Markiere die Endzustände: Wann wäre das Wort jetzt fertig richtig?
6. Teste mit kurzen Wörtern, auch mit ε.

Die Simulation vergleicht deinen Automaten mit der Sprache für **alle** Wörter, nicht nur für Stichproben. Ist er falsch, nennt sie ein kürzestes **Gegenbeispiel**: ein Wort, das falsch behandelt wird.

**Kleinste Zahl von Zuständen:**

| Sprache | Das muss gemerkt werden | Zustände |
|---|---|---|
| gerade Anzahl von a | gerade oder ungerade | 2 |
| enthält ab | nichts, zuletzt a, ab gefunden | 3 |
| Binärzahl durch 3 teilbar | Rest 0, 1 oder 2 | 3 |

**Binärzahlen und Reste.** Hängst du an eine Zahl eine Ziffer an, wird aus n die Zahl 2 · n + Ziffer. Für den Rest gilt dasselbe: neuer Rest = (2 · r + Ziffer) modulo 3. So reichen drei Zustände, egal wie lang die Zahl ist. Das leere Wort gilt hier als Zahl 0.

**Warum geht es nicht kleiner?** Zwei Wörter brauchen verschiedene Zustände, wenn es eine Fortsetzung gibt, bei der genau eines der beiden verlängerten Wörter zur Sprache gehört. Aufgabe 11 zeigt das.

## Grenzen endlicher Automaten

Endlich viele Zustände können **nicht unbegrenzt zählen**. Deshalb gibt es keinen endlichen Automaten für:

- **aⁿbⁿ:** erst einige a, dann genauso viele b.
- **Klammern:** jede öffnende Klammer braucht später eine schließende, in richtiger Reihenfolge. Auch **Palindrome** (vorwärts und rückwärts gleich) gehen nicht.
- **gleich viele a wie b:** Der Unterschied kann beliebig groß werden.

Für solche Sprachen braucht man ein Modell mit mehr Speicher, zum Beispiel den **Kellerautomaten**: einen Automaten mit einem Stapel. Er ist ein Ausblick und wird hier nicht behandelt.

**Und echte Computer?** Jeder Computer hat nur endlich viel Speicher. Im Prinzip hat er also endlich viele Zustände, aber unvorstellbar viele. Für solche Fragen ist ein Modell mit unbegrenztem Speicher meist nützlicher, etwa die Turingmaschine.

## Typische Fehlvorstellungen

| Fehlvorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Endzustand heißt, der Automat hält an.“ | Er liest weiter, solange Zeichen da sind. | „Wort prüfen“: [enthält ab, Wort abab](?mode=wort&wa=ab&w=abab) |
| „Einmal im Endzustand, also akzeptiert.“ | Es zählt nur der Zustand nach dem letzten Zeichen. | „Wort prüfen“: [endet auf a, Wort ab](?mode=wort&wa=enda&w=ab) |
| „Es darf nur einen Endzustand geben.“ | Es dürfen mehrere sein. | „Entwerfen und prüfen“: [höchstens zwei a](?mode=bauen&zl=max2), Lösung zeigen |
| „Der Startzustand kann kein Endzustand sein.“ | Doch: Dann wird ε akzeptiert. | „Wort prüfen“: [gerade Anzahl von a, leeres Wort](?mode=wort&wa=gerade&w=) |
| „Der Automat merkt sich das ganze Wort.“ | Er kennt nur seinen Zustand. | „Wort prüfen“: [Binärzahl 110110110110](?mode=wort&wa=bin3&w=110110110110) mit 3 Zuständen |
| „Mehr Zustände sind besser.“ | Gleiche Sprache, kleiner ist übersichtlicher. | „Entwerfen und prüfen“: [richtig, aber zu groß](?mode=bauen&zl=enda&cb=058010c4112j8010) |

## Modellgrenzen

- Die Automaten sind **deterministisch**: Zu jedem Zustand und Zeichen gibt es höchstens einen Pfeil. Nichtdeterministische Automaten kommen hier nicht vor.
- Sie geben nichts aus. Automaten mit Ausgabe sind ein eigenes Thema.
- Zeit spielt keine Rolle. „Zeit um“ ist bei der Ampel nur ein Ereignis.
- In der Sprache „Kommazahl“ steht **z** für eine beliebige Ziffer.
- Der Editor erlaubt höchstens 8 Zustände. Wörter haben höchstens 12 Zeichen.

## So benutzt du die Simulation

- **Alltagsautomat:** Gerät wählen, Ereignisse antippen. Der Verlauf zeigt jeden Schritt.
- **Wort prüfen:** Wort eingeben oder antippen, erst schätzen, dann Zeichen für Zeichen lesen. Mit „Regel verdecken“ errätst du die Sprache.
- **Tabelle und Diagramm:** zum Diagramm die Tabelle füllen oder zur Tabelle die Pfeile zeichnen.
- **Entwerfen und prüfen:** Zustand antippen, Zeichen antippen, Ziel antippen. Die Simulation prüft alle Wörter und zeigt ein Gegenbeispiel.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Drehkreuz: Münze, dann Drücken](?mode=alltag&ea=kreuz): Was passiert bei zwei Münzen?
2. [Fußgängerampel](?mode=alltag&ea=ampel&ev=TZ): Drücke die Taste noch einmal. Ändert sich etwas?
3. [Türcode mit Fehlversuch](?mode=alltag&ea=tuer&ev=1213): Welche Taste öffnet jetzt die Tür?
4. [Getränkeautomat](?mode=alltag&ea=trank&ev=ZE): Was passiert, wenn du noch Geld einwirfst?
5. [Enthält ab: Wort baab](?mode=wort&wa=ab&w=baab): Sage jeden Zustand vorher.
6. [Fehlerzustand](?mode=wort&wa=anfab&w=bab): Warum hilft das spätere ab nicht mehr?
7. [Eingabe prüfen: Kommazahl](?mode=wort&wa=komma&w=zz,z): Probiere zwei Kommas.
8. [Rätsel](?mode=wort&wa=drei&rv=1&w=abaa): Welche Sprache ist das?
9. [Tabelle zum Diagramm](?mode=tabelle&ri=tab&tn=3) und [Diagramm zur Tabelle](?mode=tabelle&ri=graph&tn=5).
10. [Entwerfen: gerade Anzahl von a](?mode=bauen&zl=gerade): Wie viele Zustände brauchst du?
11. [Freier Entwurf](?mode=bauen&zl=frei&al=ab): Baue einen Automaten und teste Wörter.
12. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs Arten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Schätze immer erst, dann prüfe mit der Simulation.

**Grundniveau**

**1. Drehkreuz.** Das Drehkreuz ist gesperrt. Dann geschieht: Münze, Drücken, Drücken, Münze, Münze. In welchem Zustand ist es danach? [Zur Kontrolle](?mode=alltag&ea=kreuz&_hide=1)

<details>
<summary>Lösung</summary>

gesperrt → (Münze) frei → (Drücken) gesperrt → (Drücken) gesperrt → (Münze) frei → (Münze) frei. Am Ende ist es **frei**. Die zweite Münze hat nichts bewirkt.

</details>

**2. Getränkeautomat.** Du zahlst nacheinander 1 € und 1 €. Welcher Zustand ist erreicht, und was passiert mit dem Geld? Mit welchen Münzfolgen kommst du mit genau 1,50 € zu „bezahlt“? [Zur Kontrolle](?mode=alltag&ea=trank&_hide=1)

<details>
<summary>Lösung</summary>

Nach dem ersten Euro ist er bei „1 €“, nach dem zweiten bei **„bezahlt“**. Die 0,50 € zu viel sind verloren, denn der Automat gibt kein Rückgeld. Genau 1,50 € sind: 50 ct und 1 €, 1 € und 50 ct oder dreimal 50 ct.

</details>

**3. Enthält ab.** Welche dieser Wörter akzeptiert der Automat: baab, bba, aaab, ε? [Zur Kontrolle](?mode=wort&wa=ab&w=bba&_hide=1)

<details>
<summary>Lösung</summary>

**baab** und **aaab** werden akzeptiert: Beide enthalten ab. **bba** endet in q1, **ε** bleibt in q0. Beide sind keine Endzustände.

</details>

**4. Erst schätzen, dann prüfen.** Der Automat „Binärzahl durch 3 teilbar“ liest 1001 und dann 1011. Schätze zuerst, ob er die Wörter akzeptiert. Prüfe dann Zeichen für Zeichen. [Zur Kontrolle](?mode=wort&wa=bin3&w=1001&_hide=1)

<details>
<summary>Lösung</summary>

1001 ist die Zahl 9. Die Reste nach jedem Zeichen: 1, 2, 1, 0. Am Ende Rest 0, also **akzeptiert**. 1011 ist die Zahl 11, Reste 1, 2, 2, 2. Am Ende Rest 2, also **nicht akzeptiert**.

</details>

**5. Papieraufgabe.** Zeichne zu dieser Tabelle das Zustandsdiagramm. Start ist q0, Endzustand ist q2. Welche der Wörter aab, abb und abab werden akzeptiert? Beschreibe die Sprache. Prüfe dein Diagramm im [freien Editor](?mode=bauen&zl=frei&al=ab&_hide=1).

| δ | a | b |
|---|---|---|
| → q0 | q1 | q0 |
| q1 | q1 | q2 |
| * q2 | q1 | q0 |

<details>
<summary>Lösung</summary>

aab: q0 → q1 → q1 → q2, **akzeptiert**. abb: q0 → q1 → q2 → q0, **nicht akzeptiert**. abab: q0 → q1 → q2 → q1 → q2, **akzeptiert**. Die Sprache: alle Wörter, die **auf ab enden**.

</details>

**Erhöhtes Niveau**

**6. 5-Tupel.** Beschreibe den Automaten „gerade Anzahl von a“ als (Q, Σ, δ, q0, F). [Zur Kontrolle](?mode=wort&wa=gerade&w=abab&_hide=1)

<details>
<summary>Lösung</summary>

Q = {q0, q1}, Σ = {a, b}, Startzustand q0, F = {q0}. δ(q0, a) = q1, δ(q0, b) = q0, δ(q1, a) = q0, δ(q1, b) = q1. q0 bedeutet „gerade viele a“, q1 „ungerade viele a“. abab hat zwei a und wird akzeptiert.

</details>

**7. Höchstens zwei a.** Entwirf einen Automaten für alle Wörter mit höchstens zwei a. Wie viele Zustände brauchst du ohne und mit Fehlerzustand? [Editor](?mode=bauen&zl=max2&_hide=1)

<details>
<summary>Lösung</summary>

Merkzettel: 0, 1 oder 2 a gelesen. Alle drei sind **Endzustände**. q0 –a→ q1 –a→ q2, das b bleibt jeweils in seinem Zustand, bei q2 fehlt der Pfeil für a. Das sind **3 Zustände**. Vollständig kommt der Fehlerzustand dazu: **4 Zustände**.

</details>

**8. Modellieren: Passwortregel.** Ein Passwort besteht aus Buchstaben und Ziffern. Es ist gültig, wenn es **mindestens drei Zeichen** hat und **mindestens eine Ziffer** enthält. Verwende a für „Buchstabe“ und b für „Ziffer“. Entwirf einen Automaten. Was lässt das Modell weg? [Freier Editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Lösung</summary>

Gemerkt wird die Länge (0, 1, 2, ab 3) und ob schon eine Ziffer kam. Ohne Ziffer ist es aber gleich, ob schon 2 oder mehr Zeichen da sind: Mit der ersten Ziffer ist das Passwort gültig. Deshalb reichen 6 Zustände:

| Zustand | bedeutet | bei a | bei b |
|---|---|---|---|
| → q0 | nichts gelesen | q1 | q3 |
| q1 | 1 Zeichen, keine Ziffer | q2 | q4 |
| q2 | ab 2 Zeichen, keine Ziffer | q2 | q5 |
| q3 | 1 Zeichen, mit Ziffer | q4 | q4 |
| q4 | 2 Zeichen, mit Ziffer | q5 | q5 |
| * q5 | ab 3 Zeichen, mit Ziffer | q5 | q5 |

Nur q5 ist Endzustand. Beispiele: aab und baa werden akzeptiert, aaa und ab nicht. Wer für „2 Zeichen“ und „ab 3 Zeichen ohne Ziffer“ zwei Zustände nimmt, hat 7: auch richtig, aber nicht am kleinsten. Weggelassen werden zum Beispiel Sonderzeichen, Groß- und Kleinschreibung, eine Höchstlänge und häufige unsichere Passwörter.

</details>

**9. Fehlersuche.** Dieser Automat soll alle Wörter erkennen, die auf ab enden. Er macht einen Fehler. Finde das **kürzeste** Gegenbeispiel und repariere den Automaten. [Fehlerhafter Automat](?mode=bauen&zl=frei&al=ab&cb=05b010c4012jb100&_hide=1)

<details>
<summary>Lösung</summary>

Das kürzeste Gegenbeispiel ist **abab**. Der Weg ist q0 → q1 → q2 → q0 → q0. Am Ende steht q0, obwohl abab auf ab endet. Falsch ist der Pfeil von q2 mit a: Er führt nach q0, muss aber nach **q1** führen, denn dieses a kann ein neues ab beginnen. Zur Kontrolle: [mit Auftrag „endet auf ab“](?mode=bauen&zl=endab&cb=05b010c4012jb100).

</details>

**10. Zwei Dinge merken.** Entwirf den Automaten für „gerade viele a, ungerade viele b“. Wie viele Zustände braucht man? Ist abbab in der Sprache? [Freier Editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Lösung</summary>

Gemerkt werden zwei Eigenschaften: a gerade oder ungerade, b gerade oder ungerade. Das sind 2 · 2 = **4 Zustände**. Start ist „a gerade, b gerade“, Endzustand „a gerade, b ungerade“. Jedes a wechselt die erste Eigenschaft, jedes b die zweite. abbab hat 2 a und 3 b, ist also **in der Sprache**.

</details>

**11. Warum nicht weniger?** Begründe, dass ein Automat für „endet auf ab“ mindestens 3 Zustände braucht. [Freier Editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Lösung</summary>

Betrachte die Wörter ε, a und ab. Sie müssen in drei verschiedenen Zuständen enden:

- ε und ab: ab ist in der Sprache, ε nicht.
- a und ab: ab ist in der Sprache, a nicht.
- ε und a: Hänge an beide ein b. ab ist in der Sprache, b nicht.

Würden zwei dieser Wörter im selben Zustand enden, so würde der Automat auch ihre Verlängerungen gleich behandeln. Das wäre falsch. Also braucht man **mindestens 3**, und 3 reichen (Aufgabe 5).

</details>

**12. Grenzen.** Warum gibt es keinen endlichen Automaten für aⁿbⁿ?

<details>
<summary>Lösung</summary>

Angenommen, ein Automat hat k Zustände. Lies a, aa, aaa und so weiter bis k + 1 Zeichen a. Zwei dieser Wörter, sagen wir i und j Zeichen a mit i ≠ j, landen im **selben Zustand**. Hänge an beide i Zeichen b an. Der Automat verhält sich ab da gleich, endet also in beiden Fällen im selben Zustand. Aber aⁱbⁱ gehört zur Sprache, aʲbⁱ nicht. Widerspruch: Der Automat behandelt eines falsch.

</details>

## Unplugged: ohne Rechner

**Der Raum als Automat.** Legt Blätter mit den Zuständen auf den Boden und klebt Pfeile aus Kreppband mit a und b dazwischen. Ein Kind ist der Automat. Die anderen rufen Buchstaben. Nach dem letzten Buchstaben prüfen alle: Steht es auf einem Endzustand (Doppelkreis)? Tauscht dann die Regel.

**Geheimsprache raten.** Eine Gruppe denkt sich eine Regel aus und zeichnet den Automaten. Die andere nennt Wörter und hört nur „ja“ oder „nein“.

## Für Lehrkräfte

**Einsatz:** Die Simulation passt zu Zustandsmodellen ab Klasse 5 bis 7 (Alltagsautomaten) und zur theoretischen Informatik in der Oberstufe (formale Sprachen, Akzeptoren).

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Allgemein formuliert fördert die Simulation das Modellieren von Abläufen mit Zuständen, das Darstellen in Diagrammen und Tabellen, das Argumentieren über Gleichwertigkeit und Grenzen sowie das Testen von Lösungen.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Zustand, Ereignis, Übergang | Alltagsautomaten, Aufgaben 1 und 2 |
| Sprachen | Wörter, Endzustände | „Wort prüfen“, Aufgaben 3 und 4 |
| Darstellen | Tabelle und Diagramm, 5-Tupel | Aufgaben 5 und 6 |
| Entwerfen | Merkzettel, Fehlersuche | Aufgaben 7 bis 10 |
| Vertiefung | Minimalität, Grenzen | Aufgaben 11 und 12 |

**Zur Konvention:** Verlangt das Lehrbuch vollständige Automaten, macht der Knopf „Fehlerzustand ergänzen“ den Fehlerzustand sichtbar.

**Differenzierung:** Die Aufgaben 1 bis 5 sind Grundniveau, 6 bis 12 erhöhtes Niveau. Zur Unterstützung dienen das schrittweise Lesen, der Tipp und die Lösung in „Entwerfen und prüfen“. Die Links tragen die Einstellungen und lassen sich direkt verteilen.
