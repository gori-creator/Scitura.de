---
description: "Automaten mit Ausgabe: Mealy-Automat am Getränkeautomaten und an der Ampel, Automatentafel und Zustandsdiagramm, Ausgabewort bestimmen, Moore im Vergleich, eigene Automaten entwerfen, Aufgaben."
---

## Worum geht es?

Ein **Getränkeautomat** soll nicht nur wissen, wann genug bezahlt ist. Er soll auch etwas **tun**: ein Getränk auswerfen und Rückgeld geben. Ein **Automat mit Ausgabe** reagiert deshalb auf jede Eingabe doppelt:

1. Er wechselt in einen **Zustand** (er kann auch im selben bleiben).
2. Er **gibt etwas aus**.

Beim **Mealy-Automaten** steht die Ausgabe am **Übergang**. An jedem Pfeil des Zustandsdiagramms steht „Eingabe / Ausgabe“:

- `1 € / ε` heißt: Bei der Eingabe 1 € geschieht nach außen nichts.
- `1 € / G + R 50 ct` heißt: Bei der Eingabe 1 € gibt es ein Getränk und 50 ct Rückgeld.

Das Zeichen **ε** (Epsilon) steht für die **leere Ausgabe**. Es ist eine richtige Antwort des Automaten: „Ich gebe nichts aus.“

## Die Beschreibung als Tupel

Ein Mealy-Automat wird durch sechs Dinge beschrieben: $(Z, E, A, \delta, \lambda, z_0)$.

| Teil | Bedeutung | Beim Paritätsbit |
| --- | --- | --- |
| $Z$ | Menge der Zustände | {z0, z1} |
| $E$ | Eingabealphabet | {0, 1} |
| $A$ | Ausgabealphabet | {0, 1} |
| $\delta$ | Überführungsfunktion: Zustand und Eingabe → Folgezustand | $\delta(z0, 1) = z1$ |
| $\lambda$ | Ausgabefunktion: Zustand und Eingabe → Ausgabe | $\lambda(z0, 1) = 1$ |
| $z_0$ | Startzustand | z0 |

Es gibt **keine Endzustände**. Der Automat nimmt kein Wort an und lehnt keines ab. Er **übersetzt** eine Eingabefolge in eine Ausgabefolge. Hier ist er immer **vollständig**: In jedem Zustand gibt es zu jedem Eingabezeichen genau einen Pfeil.

## Automatentafel und Zustandsdiagramm

Beide zeigen dasselbe. In der Tafel steht in Zeile „Zustand“ und Spalte „Eingabe“ der Eintrag „Folgezustand / Ausgabe“:

| δ / λ | 0 | 1 |
| --- | --- | --- |
| z0 (gerade viele Einsen) | z0 / 0 | z1 / 1 |
| z1 (ungerade viele Einsen) | z1 / 1 | z0 / 0 |

In der Ansicht [Tafel und Diagramm](?mode=tafel&bm=paritaet&w=1101) tippst du eine Zelle oder einen Pfeil an: Beide heben sich hervor. Liest du `1101` Zeichen für Zeichen, entsteht das Ausgabewort `1001`.

## Der Getränkeautomat

Der Zustand ist das **Guthaben**. Bei 1,50 € gibt es drei Zustände: 0 ct, 50 ct und 1 €. Ein vierter Zustand „bezahlt“ ist nicht nötig: Sobald genug bezahlt ist, gibt der Automat am Übergang das Getränk aus und ist wieder bei 0 ct.

Zu jedem Zeitpunkt muss gelten:

$$\text{eingeworfen} = \text{Getränke} \cdot \text{Preis} + \text{Rückgeld} + \text{Guthaben}$$

Die Karte unter dem Diagramm zeigt zwei Dinge:

- [Verschiedene Münzfolgen, derselbe Zustand](?mode=getraenk&pr=150&ev=aa): Ob 50 ct und 50 ct oder einmal 1 € eingeworfen wurden, weiß der Automat nicht. **Der Zustand ist sein ganzes Gedächtnis.**
- [Ein Zustand, verschiedene Ausgaben](?mode=getraenk&pr=150&ev=bb): In z0 führen Pfeile mit ε, mit Getränk und mit Rückgeld. Die Ausgabe gehört also zum **Pfeil**, nicht zum Zustand.

## Die Ampel und der Moore-Automat

Die Eingaben der Fußgängerampel sind **Taster** und **Takt** (eine Zeiteinheit vergeht). Als Mealy-Automat steht am Pfeil, welche Lampe umschaltet; ändert sich nichts, ist die Ausgabe ε.

Beim **Moore-Automaten** hängt die Ausgabe nur vom **Zustand** ab: $\lambda(z)$. Jeder Zustand hat sein festes Lampenbild. Das passt zu einer Ampel besonders gut. Schalte in der Ansicht „Ampel“ zwischen [Mealy](?mode=ampel&ae=TZ&mr=0) und [Moore](?mode=ampel&ae=TZ&mr=1) um.

| | Mealy | Moore |
| --- | --- | --- |
| Ausgabe steht | am Übergang | am Zustand |
| hängt ab von | Zustand und Eingabe | nur vom Zustand |
| vor der ersten Eingabe | noch keine Ausgabe | Ausgabe des Startzustands |

## Ausprobieren

1. **Getränkeautomat:** [2 € für ein Getränk zu 1,50 €](?mode=getraenk&pr=150&ev=c). Wie viel kommt zurück? [Abbruch nach zwei Münzen](?mode=getraenk&pr=200&ev=abr).
2. **Ampel:** [Taster und drei Takte](?mode=ampel&ae=TZZZ&mr=0). Drücke den Taster noch einmal. Was wird ausgegeben?
3. **Bit-Invertierer:** [Ein einziger Zustand](?mode=tafel&bm=invert&w=10110) genügt.
4. **Jedes zweite Zeichen:** [Halb so lange Ausgabe](?mode=tafel&bm=zweite&w=abbaab).
5. **Verzögerung:** [Die Ausgabe hinkt einen Takt hinterher](?mode=tafel&bm=schieben&w=1101).
6. **Serienaddierer:** [3 + 1 bitweise addieren](?mode=tafel&bm=addierer&w=320). Der Zustand ist der Übertrag.
7. **Entwerfen:** [Baue den Paritätsautomaten selbst](?mode=bauen&zl=paritaet&w=1101). Die Simulation vergleicht ihn für **alle** Eingabewörter.
8. **Fehlersuche:** [Ein Pfeil ist falsch](?mode=bauen&zl=doppelt&cb=05b1020c41120jb1121&w=0110). Lass dir das kürzeste Gegenbeispiel abspielen.

## Entwerfen: So gehst du vor

1. Überlege, **was sich der Automat merken muss**. Für jede unterscheidbare Lage braucht er einen Zustand.
2. Setze die Zustände. Der erste ist der Startzustand.
3. Tippe einen Zustand an, dann ein Eingabezeichen, dann den Zielzustand.
4. Wähle die Ausgabe des Pfeils (auch ε ist möglich).
5. Ziehe alle Pfeile, bis der Automat vollständig ist.

Dein Automat steht vollständig im Link. So kannst du ihn weitergeben.

## Aufgaben

**Aufgabe 1.** Ein Getränk kostet 1,50 €. Jemand wirft 1 € und danach 2 € ein. Was gibt der Automat jeweils aus, und in welchem Zustand steht er?

<details><summary>Lösung anzeigen</summary>

Nach 1 €: Ausgabe ε, Zustand z2 (Guthaben 1 €). Nach 2 €: Getränk und 1,50 € Rückgeld, Zustand z0 (Guthaben 0 ct). Kontrolle: 3 € = 1,50 € + 1,50 € + 0 €.

</details>

[Aufgabe laden](?mode=getraenk&pr=150&ev=b&_hide=1)

**Aufgabe 2.** Der Paritätsautomat liest `10111`. Bestimme das Ausgabewort und den letzten Zustand.

<details><summary>Lösung anzeigen</summary>

Zustände: z0, z1, z1, z0, z1, z0. Ausgabewort: `11010`. Der letzte Zustand ist z0: Es waren gerade viele Einsen.

</details>

[Aufgabe laden](?mode=tafel&bm=paritaet&w=10111&_hide=1)

**Aufgabe 3.** Der Automat „jedes zweite Zeichen“ liest `babab`. Wie lautet das Ausgabewort, und warum ist es kürzer als die Eingabe?

<details><summary>Lösung anzeigen</summary>

Ausgabe je Schritt: ε, a, ε, a, ε. Das Ausgabewort ist `aa`. Die leere Ausgabe trägt nichts zum Wort bei.

</details>

[Aufgabe laden](?mode=tafel&bm=zweite&w=babab&_hide=1)

**Aufgabe 4.** Entwirf einen Automaten, der genau dann 1 ausgibt, wenn das Bit gleich dem vorigen ist. Beim ersten Bit gibt er 0 aus. Warum reichen zwei Zustände nicht?

<details><summary>Lösung anzeigen</summary>

Er braucht „Anfang“, „zuletzt 0“ und „zuletzt 1“. Im Anfangszustand gibt es noch kein voriges Bit: Sowohl bei 0 als auch bei 1 ist die Ausgabe 0. In „zuletzt 0“ ist die Ausgabe bei 0 dagegen 1, in „zuletzt 1“ ist sie bei 1 gleich 1.

</details>

[Aufgabe laden](?mode=bauen&zl=doppelt&w=0110)

**Aufgabe 5 (erhöhtes Niveau).** Addiere mit dem Serienaddierer 5 und 3. Gib die Bitpaare (niedrigstes Bit zuerst), die Ausgabe und die Zustände an. Reserviere eine Stelle für den letzten Übertrag.

<details><summary>Lösung anzeigen</summary>

5 = 0101, 3 = 0011. Paare von rechts: 11, 01, 10, 00. Zustände: z0, z1, z1, z1, z0. Ausgabe: 0, 0, 0, 1, also 1000 = 8 (vom höchsten Bit gelesen).

</details>

[Aufgabe laden](?mode=tafel&bm=addierer&w=3120&_hide=1)

**Aufgabe 6 (erhöhtes Niveau).** Kann ein endlicher Automat mit Ausgabe zwei beliebig lange Binärzahlen **multiplizieren**, Bit für Bit wie beim Addieren?

<details><summary>Lösung anzeigen</summary>

Nein. Beim Addieren genügt der Übertrag 0 oder 1. Beim Multiplizieren müssten beliebig viele frühere Bits gespeichert werden. Das geht mit endlich vielen Zuständen nicht.

</details>

## Ideen für den Unterricht

- **Rollenspiel:** Eine Person ist der Automat und hält eine Karte mit dem Zustand hoch. Die Klasse ruft Eingaben, der Automat antwortet nur mit der Ausgabe. Die anderen schreiben die Zustände mit.
- **Geräte erkunden:** Fahrkartenautomat, Parkschein, Lichtschalter mit Zeitschaltung: Eingaben, Ausgaben und Zustände sammeln, dann eine Tafel aufstellen.
- **Vorhersagen:** Vor jedem Schritt die Ausgabe ansagen lassen.
- **Partnerarbeit:** Automat entwerfen, Link teilen, die andere Gruppe sucht ein Gegenbeispiel.
- **Typische Fehlvorstellungen ansprechen:** „Die Ausgabe gehört zum Zustand.“ (Getränkeautomat, Zustand z0.) „Der Automat merkt sich alle Eingaben.“ (Zwei Münzfolgen, ein Zustand.) „Jeder Automat hat einen Endzustand.“ (Kein Doppelkreis, der Automat läuft weiter.) „Auf jede Eingabe kommt eine sichtbare Ausgabe.“ (ε.)

## Grenzen des Modells

- Echte Getränkeautomaten haben Sorten, einen begrenzten Wechselgeldvorrat und mehr Münzen.
- Die Ampel nimmt den Taster hier nur im Grundzustand an. Echte Anlagen haben weitere Zeiten und verschiedene Lampenfolgen.
- Ein endlicher Automat kann nicht unbegrenzt zählen.
