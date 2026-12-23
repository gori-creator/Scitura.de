# Nebenläufigkeit und Synchronisation (synchronisation) – Standard

Klassenstufen: 11–13 (der Plan nennt 12–13; erweitert, weil SH BK2 und AD2 in Jahrgang 11 liegen) · Länder: BY Inf12 5; SH BK2, AD2 (aus `docs/INFORMATIK-PLAN.md`, Nr. 74) · Thema: `betriebssystem` · Niveau: Oberstufe (Grundniveau und erhöhtes Niveau)

Prozesse, Zeitscheiben und Scheduling-Strategien stehen in der Simulation „Prozesse und Scheduling“ und werden hier nicht wiederholt.

## Lernziele

1. Eine Zuweisung an eine gemeinsame Variable als mehrere Schritte (lesen, rechnen, schreiben) beschreiben und eine verlorene Aktualisierung erklären.
2. Kritische Abschnitte erkennen und durch Sperre bzw. Monitor gegenseitig ausschließen.
3. Einen Semaphor (Zähler mit P und V) zur Zugangsbegrenzung und zur Abstimmung von Erzeuger und Verbraucher verwenden.
4. Eine Verklemmung am Betriebsmittelgraphen erkennen, die vier Bedingungen nennen und eine Abhilfe begründen.
5. Nebenläufig und parallel unterscheiden und den Preis zu großer Sperren abschätzen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Eine Zeile Programm ist ein einziger Schritt.“ | „Wettlauf“ und Irrtum 1: `konto = konto + 10` läuft in drei Schritten, dazwischen kommt der andere Thread. |
| „Wenn es beim Testen klappt, ist es richtig.“ | Irrtum 2: von 20 Verzahnungen sind genau 2 richtig; ein Test sieht nur eine davon. |
| „Mehr Threads sind immer schneller.“ | „Vergleich“ und Irrtum 3: Verwaltungsaufwand und kritischer Abschnitt. |
| „Eine Sperre nur beim Schreiben genügt.“ | „Sperre“ (Variante „nur beim Schreiben“) und Irrtum 4. |
| „Eine Verklemmung löst sich von selbst.“ | Irrtum 5: im Verklemmungszustand gibt es keinen Folgezustand. |
| „Semaphor und Sperre sind dasselbe.“ | Irrtum 6: Zähler mit mehreren Plätzen, Freigabe auch durch andere Threads. |

## Modelle

Kleine Maschine mit zwei Threads; Anweisungen `lock`, `unlock`, `read`, `add`, `write`, `work`. Alle Abläufe werden vollständig durchsucht (Zustandsraum). Ein Schritt ist unteilbar; echte Rechner können noch feiner verzahnen und Speicherzugriffe umordnen.

Semaphor (gewählte Zählweise): Der Zähler wird nie negativ; `P` wartet bei 0, `V` weckt zuerst die wartende Schlange (FIFO) und erhöht sonst den Zähler. Andere Bücher zählen Wartende als negative Werte; das steht im Lernmaterial.

```
monitor Konto:
    stand = 100
    def buchen(betrag):
        alt = stand
        stand = alt + betrag
```

(Python-nahe Schreibweise; `monitor` ist kein Python-Wort.)

Vergleich: 24 Zeiteinheiten Arbeit, davon ein wählbarer Anteil im kritischen Abschnitt, auf 1 bis 8 Threads verteilt; jeder Thread kostet 2 Einheiten Verwaltung. Gezählt werden Zeiteinheiten.

## Ansichten (mode)

Wettlauf · Sperre und Monitor · Semaphor (Parkhaus; Erzeuger und Verbraucher) · Verklemmung (Betriebsmittelgraph; speisende Philosophen) · Vergleich · Irrtümer · Üben.

## Interaktion

Knöpfe „Schritt A“ und „Schritt B“, Auto kommt bzw. fährt, Ablegen bzw. Holen, Teller antippen (auch per Tastatur); Regler und Auswahlfelder; der Ablauf steht als Text im Link.

## Aufgaben (12 Arten)

Grundniveau: Endstand, verlorene Aktualisierung, wer darf weiter, Semaphorzähler, Pufferfüllung, Grundbegriffe. Erhöht: Zahl der Verzahnungen, Wartende, Verklemmung möglich, verletzte Bedingung, speisende Philosophen, Mindestzeit mit kritischem Abschnitt.

## Prüfwerte (von Hand)

- 3 und 3 Schritte: C(6, 3) = 20 Verzahnungen; richtig nur AAABBB und BBBAAA; 9 enden mit A allein, 9 mit B allein.
- Start 100, +10 und +10: richtig 120, sonst 110.
- 5 Philosophen: höchstens 2 essen gleichzeitig.
- 24 Einheiten, 100 % gesperrt, 4 Threads, 4 Kerne: 2 Einheiten Verwaltung (gleichzeitig), dann 24 nacheinander: 26; 1 Thread: 26. 0 % gesperrt: 2 + 6 = 8.

## Kern-Bausteine

`defineSimulation`, `Surface`, `TapTarget`, `seededRandom`, `roundRect`, `drawCard`, `count`/`fill` aus `sim-core/info`. Kein neuer Kern-Code.

## Modellgrenzen

Zwei Threads bei Konto und Betriebsmitteln; unteilbare Schritte; keine Speichermodelle, keine Prioritäten; Semaphor mit FIFO-Schlange (in Wirklichkeit nicht immer garantiert); Zeitmodell ohne Umschaltkosten beim Warten.

## Datenschutz und Daten

Alle Beträge und Abläufe sind erfunden. Personen kommen nur als Namensschilder (Thread A, Thread B) vor.

## Bilder

Vorhandene Fotos wiederverwendet, neue in Runde 129 (`docs/BILDER-WUNSCHLISTE.md`, `docs/BILDER.md`). Konto, Sperren, Graphen, Parkplätze, Puffer, Gabeln und Zeitleisten sind gezeichnet.
