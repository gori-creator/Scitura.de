---
description: "Kellerautomat: Stapel, Kellerstartzeichen und Regeln Schritt für Schritt, Klammern, aⁿbⁿ und Spiegelwörter, warum ein endlicher Automat nicht reicht, eigene Regeln bauen und prüfen, Übungsaufgaben."
---

## Worum geht es?

Ist der Ausdruck `((a+b)·(c−d))` richtig geklammert? Zum Prüfen muss man sich merken, wie viele Klammern noch offen sind. Diese Zahl kann beliebig groß werden. Ein **endlicher Automat** hat aber nur endlich viele Zustände. Er bekommt deshalb ein Gedächtnis dazu: einen **Keller**.

Der Keller ist ein **Stapel**, wie ein Stapel Teller. Man kann nur

- oben etwas **ablegen**,
- das oberste Stück **wegnehmen**,
- und nur das **oberste Zeichen sehen**.

Was darunter liegt, wird erst sichtbar, wenn alles darüber weg ist. Ganz unten liegt am Anfang das **Kellerstartzeichen #**. Liegt # oben, weiß der Automat: Der Stapel ist sonst leer.

## Eine Regel lesen

Eine Regel schreibt man als `δ(q1, b, A) = (q2, ε)`. Das heißt: Im Zustand q1, mit b als nächstem Eingabezeichen und A oben im Keller, wechselt der Automat nach q2 und ersetzt das A durch nichts (ε). Er nimmt es also weg.

| Rechts vom Gleichheitszeichen | Wirkung auf den Keller (vorher A oben) |
|---|---|
| (p, AA) | ein weiteres A ablegen |
| (p, BA) | ein B oben auf das A legen |
| (p, A) | Keller bleibt gleich |
| (p, ε) | A wegnehmen |

Das Kellerwort wird mit dem **obersten Zeichen links** geschrieben. Steht anstelle des Eingabezeichens ε, so ist es ein **ε-Übergang**: Es wird nichts gelesen.

## Aufbau als Sieben-Tupel

M = (Q, Σ, Γ, δ, q0, #, F)

| Teil | Bedeutung |
|---|---|
| Q | endliche Menge der Zustände |
| Σ | Eingabealphabet |
| Γ | Kelleralphabet (mit #) |
| δ | Überführungsfunktion, die Regeln |
| q0 | Startzustand |
| # | Kellerstartzeichen |
| F | Menge der Endzustände |

[Aufbau am Beispiel aⁿbⁿ ansehen](?mode=aufbau&m=anbn)

**Vereinbarungen dieser Seite:**

- Der Automat ist **deterministisch**: Zu jeder Lage (Zustand, Eingabe, oberstes Kellerzeichen) passt höchstens eine Regel.
- Er **akzeptiert über den Endzustand**: Die Eingabe ist ganz gelesen und dabei wird ein Zustand aus F erreicht. Manche Bücher verlangen stattdessen einen **leeren Keller**.
- Gibt es keine Regel und ist noch Eingabe übrig, bleibt der Automat stecken. Das Wort wird nicht angenommen.

Nichtdeterministische Kellerautomaten können mehr (zum Beispiel Palindrome ohne Mittelzeichen erkennen) und erkennen genau die kontextfreien Sprachen.

## Die Beispiele

### Klammerausdrücke

Jede öffnende Klammer wird abgelegt, jede schließende nimmt eine weg. Am Ende darf nur noch # da sein.

Im Keller steht für jede offene Klammer ein Buchstabe: **A = offene runde Klammer**, bei zwei Klammerarten zusätzlich **B = offene eckige Klammer**. In den Regeln stehen Klammern als Eingabezeichen in Anführungszeichen, zum Beispiel `δ(q1, „(“, A) = (q1, AA)`: Eine weitere öffnende Klammer wird gelesen, ein zweites A kommt dazu.

[(())() ansehen](?mode=lauf&m=klammer&w=%28%28%29%29%28%29)

Gleich viele Klammern auf und zu reichen nicht: [`)(`](?mode=lauf&m=klammer&w=%29%28&k=1) hat je eine, trotzdem fehlt zur schließenden Klammer der Partner.

Bei **zwei Klammerarten** muss der Automat auch merken, **welche** Klammer offen ist. [`([)]` ansehen](?mode=lauf&m=zwei&w=%28%5B%29%5D&k=2)

### aⁿbⁿ

Je ein a legt ein A ab, je ein b nimmt eines weg. Liegt am Ende wieder # oben, stimmen die Anzahlen. [aaabbb](?mode=lauf&m=anbn&w=aaabbb) wird angenommen, [aab](?mode=lauf&m=anbn&w=aab) nicht und [abab](?mode=lauf&m=anbn&w=abab) bleibt stecken.

### Spiegelwort w c wᴿ

Vor dem c werden die Zeichen gestapelt. Nach dem c kommen sie in umgekehrter Reihenfolge wieder herunter. Genau das passt zum Rückwärtslesen. [abcba](?mode=lauf&m=spiegel&w=abcba)

### Gleich viele a und b

Hier dürfen a und b beliebig gemischt sein. Im Keller liegt der **Überschuss**: lauter A oder lauter B. [abbaba](?mode=lauf&m=gleich&w=abbaba)

## Warum reicht ein endlicher Automat nicht?

Ein endlicher Automat mit k Zuständen liest die Wörter ε, a, aa, … bis aᵏ. Das sind k + 1 Wörter, aber nur k Zustände. Nach dem **Schubfachprinzip** enden zwei davon, aⁱ und aʲ, im selben Zustand. Von dort an verhält sich der Automat für beide gleich. Hängt man bⁱ an, müsste er aⁱbⁱ annehmen und aʲbⁱ ablehnen. Das kann er nicht.

- [4 Zustände, mitzählen](?mode=grenze&gz=dea&zk=4&ds=genau): a² und a³ landen im selben Zustand, das Wort aabb wird fälschlich abgelehnt.
- [3 Zustände, im Kreis zählen](?mode=grenze&gz=dea&zk=3&ds=kreis)

Mehr Zustände verschieben die Grenze nur. Für **jedes** k findet man ein Gegenbeispiel.

## Auch der Kellerautomat hat Grenzen

Die Sprache aⁿbⁿcⁿ braucht zwei Vergleiche. Beim Vergleich von a und b wird der Keller aber leer, danach ist die Anzahl vergessen. Die Simulation zeigt zwei Versuche und jeweils das kürzeste falsch behandelte Wort: [a mit b vergleichen](?mode=grenze&gz=keller&tv=ceg&w=aabbc), [a mit c vergleichen](?mode=grenze&gz=keller&tv=beg&w=aabbc). Zwei Versuche sind noch kein Beweis; dass es **keinen** Kellerautomaten gibt, zeigt man mit dem Pumping-Lemma für kontextfreie Sprachen. Eine **Turingmaschine** schafft aⁿbⁿcⁿ.

## Typische Fehlvorstellungen

| Vorstellung | Richtig ist | Zum Nachprüfen |
|---|---|---|
| „Der Automat kann in den Keller hineinschauen.“ | Er sieht nur das oberste Zeichen. | [Keller mit AAA](?mode=lauf&m=anbn&w=aaabbb&k=3) |
| „Gleich viele Klammern auf und zu reichen.“ | Die Reihenfolge zählt. | [`)(`](?mode=lauf&m=klammer&w=%29%28&k=1) |
| „Mit genug Zuständen schafft es ein endlicher Automat.“ | Für jedes k gibt es ein Gegenbeispiel. | [8 Zustände](?mode=grenze&gz=dea&zk=8) |
| „Der Kellerautomat kann alles.“ | aⁿbⁿcⁿ erkennt er nicht. | [aⁿbⁿcⁿ](?mode=grenze&gz=keller&w=aabbcc) |
| „Ist die Eingabe zu Ende, wird immer angenommen.“ | Es zählt, ob ein Endzustand erreicht wird. | [aab](?mode=lauf&m=anbn&w=aab) |

## So benutzt du die Simulation

- **Schritt für Schritt:** Beispiel und Wort wählen, mit „Schritt“ weitergehen oder abspielen. Die nächste Regel ist hervorgehoben.
- **Selbst bedienen:** Du entscheidest für jedes Zeichen: ablegen, wegnehmen, nichts oder Fehler.
- **Grenzen:** endlicher Automat bei aⁿbⁿ und Kellerautomat bei aⁿbⁿcⁿ.
- **Eigene Regeln:** Regeln zusammenklicken. Alle kurzen Wörter werden geprüft, das kürzeste Gegenbeispiel wird genannt. Der Link enthält deine Regeln.
- **Aufbau:** die sieben Angaben eines Beispiels.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Klammern (()())](?mode=lauf&m=klammer&w=%28%28%29%28%29%29): Wie hoch wird der Keller?
2. [Zwei Klammerarten](?mode=selbst&m=zwei&w=%5B%28%29%28%29%5D): Bediene den Keller selbst.
3. [aⁿbⁿ selbst bedienen](?mode=selbst&m=anbn&w=aabb): Wann legst du ab, wann nimmst du weg?
4. [Spiegelwort aacaa](?mode=lauf&m=spiegel&w=aacaa): Warum ist das c wichtig?
5. [Gleich viele: bbaa](?mode=lauf&m=gleich&w=bbaa): Was liegt jetzt im Keller?
6. [Auftrag aⁿb²ⁿ](?mode=eigen&zl=anb2n): Wie kommt man auf „doppelt so viele“?
7. [Auftrag Klammern](?mode=eigen&zl=klammer): Vier Regeln genügen.

## Aufgaben

Schätze immer erst, dann prüfe mit der Simulation.

**Grundniveau**

**1. Keller verfolgen.** Was steht beim Automaten für aⁿbⁿ nach dem Lesen von aaab im Keller? [Zur Kontrolle](?mode=lauf&m=anbn&w=aaabbb&_hide=1)

<details>
<summary>Lösung</summary>

Nach aaa steht AAA# im Keller, das b nimmt ein A weg: **AA#**.

</details>

**2. Annehmen?** Welche Wörter nimmt der Klammerautomat an: `()()`, `(()`, `())(`? [Zur Kontrolle](?mode=lauf&m=klammer&w=%28%29%29%28&_hide=1)

<details>
<summary>Lösung</summary>

Nur **()()**. Bei `(()` bleibt eine Klammer offen. Bei `())(` fehlt für die zweite schließende Klammer der Partner.

</details>

**3. Übergänge zählen.** Wie viele Übergänge macht der Klammerautomat bei `(())`? [Zur Kontrolle](?mode=lauf&m=klammer&w=%28%28%29%29&_hide=1)

<details>
<summary>Lösung</summary>

**5**: vier gelesene Zeichen und ein ε-Übergang zurück in den Endzustand q0.

</details>

**4. Spiegelwort.** Warum wird abcab nicht angenommen? [Zur Kontrolle](?mode=lauf&m=spiegel&w=abcab&_hide=1)

<details>
<summary>Lösung</summary>

Nach abc liegt B oben. Als Nächstes kommt a. Zu (q1, a, B) gibt es keine Regel, der Automat bleibt stecken.

</details>

**5. Regel erklären.** Was bewirkt `δ(q1, a, A) = (q1, AA)`? [Zur Kontrolle](?mode=aufbau&m=anbn&_hide=1)

<details>
<summary>Lösung</summary>

Im Zustand q1 wird ein a gelesen, oben liegt A. Das A wird durch AA ersetzt, es kommt also **ein A dazu**. Der Zustand bleibt q1.

</details>

**6. Selbst bauen.** Baue einen Automaten für die korrekt geklammerten Wörter. [Editor](?mode=eigen&zl=klammer&_hide=1)

<details>
<summary>Lösung</summary>

Zum Beispiel: (q0, „(“, #) → (q1, A#), (q1, „(“, A) → (q1, AA), (q1, „)“, A) → (q1, ε), (q1, ε, #) → (q0, #). Endzustand ist q0.

</details>

**Erhöhtes Niveau**

**7. Fehlersuche.** Diese Regeln sollen aⁿbⁿ erkennen. Finde das kürzeste Gegenbeispiel und den Fehler. [Fehlerhafter Automat](?mode=eigen&zl=anbn&cb=03~0a%231A%23.1aA1AA.1bA2.2bA2A.2_%233%23&_hide=1)

<details>
<summary>Lösung</summary>

Kürzestes Gegenbeispiel ist **aabb**. Die Regel (q2, b, A) behält das A, statt es wegzunehmen. Richtig ist (q2, b, A) → (q2, ε).

</details>

**8. Doppelt so viele.** Entwirf Regeln für aⁿb²ⁿ. [Editor](?mode=eigen&zl=anb2n&_hide=1)

<details>
<summary>Lösung</summary>

Je a **zwei** A ablegen, je b ein A wegnehmen: (q0, a, #) → (q1, AA#), (q1, a, A) → (q1, AAA), (q1, b, A) → (q2, ε), (q2, b, A) → (q2, ε), (q2, ε, #) → (q3, #). Endzustände q0 und q3.

</details>

**9. Schubfachprinzip.** Ein endlicher Automat hat 6 Zustände. Wie viele der Wörter ε, a, aa, … braucht man, damit sicher zwei im selben Zustand enden? [Zur Kontrolle](?mode=grenze&gz=dea&zk=6&_hide=1)

<details>
<summary>Lösung</summary>

**7** Wörter, nämlich ε bis a⁶.

</details>

**10. Zustände zählen.** Wie viele Zustände braucht ein vollständiger endlicher Automat mindestens, um genau aⁿbⁿ mit n ≤ 3 zu erkennen? [Zur Kontrolle: k erhöhen](?mode=grenze&gz=dea&zk=4&_hide=1)

<details>
<summary>Lösung</summary>

**8**: vier Zustände zum Zählen der a (0 bis 3), drei für die noch fehlenden b und ein Fehlerzustand. Mit wachsendem n wächst die Zahl unbegrenzt.

</details>

**11. Grenze des Kellers.** Erkläre, warum ein Kellerautomat aⁿbⁿcⁿ nicht erkennt. [Versuch ansehen](?mode=grenze&gz=keller&w=aabbcc&_hide=1)

<details>
<summary>Lösung</summary>

Um die Zahl der b mit der Zahl der a zu vergleichen, nimmt er die gespeicherten Zeichen weg. Danach weiß er nicht mehr, wie viele es waren, und kann die c nicht mehr vergleichen. (Das ist die Idee, der Beweis benutzt das Pumping-Lemma.)

</details>

**12. Akzeptanz umbauen.** Ein Buch verlangt einen leeren Keller statt eines Endzustands. Was ändert man beim Klammerautomaten? [Automat](?mode=aufbau&m=klammer&_hide=1)

<details>
<summary>Lösung</summary>

Man ergänzt eine Regel, die am Ende auch das # wegnimmt, etwa (q0, ε, #) → (q0, ε). Weil es zu (q0, „(“, #) schon eine Regel gibt, ist der Automat dann aber nicht mehr deterministisch. Üblich ist deshalb ein **Endzeichen** hinter der Eingabe.

</details>

## Unplugged: ohne Rechner

**Becherkeller.** Eine Person liest ein Klammerwort Zeichen für Zeichen vor. Eine zweite stapelt für jede öffnende Klammer einen Becher und nimmt für jede schließende einen weg. Bei zwei Klammerarten braucht man zwei Becherfarben.

**Zettelstapel.** Schreibt ein Wort auf und legt jeden Buchstaben als Zettel auf einen Stapel. Nehmt die Zettel wieder ab: Das Wort erscheint rückwärts.

## Für Lehrkräfte

**Einsatz:** theoretische Informatik in der Oberstufe, nach endlichen Automaten und Grammatiken, vor der Turingmaschine.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Modellieren mit formalen Automaten, Analysieren vorgegebener Überführungsfunktionen, Entwerfen und Testen eigener Regeln, Argumentieren über Grenzen.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Stapel, Klammern | Selbst bedienen, Aufgaben 1 und 2 |
| Formalisieren | Regeln, Tupel | Aufbau, Aufgaben 3 bis 5 |
| Entwerfen | eigene Regeln | Aufgaben 6 bis 8 |
| Grenzen | endlicher Automat, aⁿbⁿcⁿ | Aufgaben 9 bis 11 |
| Vertiefen | Akzeptanzarten | Aufgabe 12 |

**Zur Konvention:** Lehrbücher unterscheiden sich in der Reihenfolge der Tupel, im Namen des Kellerstartzeichens (oft Z₀ oder ⊥) und in der Akzeptanz. Prüfen Sie die Schreibweise des eigenen Buchs.
