# Nichtdeterministische Automaten (nea-dea) – Standard

Klassenstufen: 12–13 · Länder: BY Inf13 1; HE Q3.2; NW Q3; SL H8; SN LK6 (aus `docs/INFORMATIK-PLAN.md` Nr. 32) · Niveau: GK/LK

## Lernziele

1. Einen **NEA** auf ein Wort anwenden und alle gleichzeitig aktiven Zustände bestimmen.
2. Begründen, wann ein NEA ein Wort akzeptiert: **Es gibt mindestens einen Weg**, der in einem Endzustand endet.
3. Zu einem NEA mit der **Powerset Construction** (Teilmengenkonstruktion) den DEA bauen, mit leerer Menge als Fangzustand.
4. NEA und DEA derselben Sprache vergleichen: gleiche Ausdruckskraft, verschiedene Zustandszahl (bis 2ⁿ).
5. Vertiefung: ε-Übergänge und ε-Hülle.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ein NEA würfelt.“ | Ansicht „Durchlaufen“: Alle Wege laufen gleichzeitig im Baum. „Weg würfeln“ liefert mal Erfolg, mal Sackgasse, die Antwort des NEA bleibt dieselbe. |
| „Ein gescheiterter Weg heißt: Das Wort wird nicht akzeptiert.“ | „Selbst raten“: Der eigene Weg scheitert, die Meldung zeigt, dass ein anderer Weg zum Ziel führt. |
| „NEAs erkennen mehr Sprachen als DEAs.“ | Zu jedem NEA baut die Simulation einen DEA; im Vergleich läuft dasselbe Wort in beiden, die Antwort stimmt immer überein. |
| „Der DEA hat immer 2ⁿ Zustände.“ | „endet auf ab“: 3 Zustände statt 8. Nur manche Sprachen (n-tes Zeichen von hinten) brauchen wirklich 2ⁿ. |
| „Die leere Menge ist kein Zustand.“ | ∅ steht als eigene Zeile in der Tabelle und als Fangzustand im DEA. |

## Verfahren und Modelle

- NEA (Z, E, δ, z₀, F) mit δ: Z × (E ∪ {ε}) → Menge von Zuständen, ein Startzustand, höchstens 5 Zustände, Eingabezeichen a und b.
- Lauf: aktive Menge M₀ = ε-Hülle({z₀}), Mᵢ = ε-Hülle(δ(Mᵢ₋₁, cᵢ)). Akzeptiert, wenn Mₙ einen Endzustand enthält.
- Baum aller Wege: je Ebene ein Zeichen; ein Knoten ohne Nachfolger ist eine Sackgasse. Wird der Baum zu breit, werden gleiche Zustände einer Ebene zusammengelegt (und so beschriftet).
- Powerset Construction: Breitensuche ab M₀, Zeichen in der Reihenfolge a, b; nur erreichbare Mengen. DEA-Zustände heißen A, B, C, …; Endzustand, wenn die Menge einen Endzustand des NEA enthält.
- Kleinste Zustandszahl des DEA: Verfahren aus `src/sim-core/info/automaton` (`minimalStates`, mit Fangzustand).

## Ansichten (`mode`)

- `lauf` – **Durchlaufen:** Wort Zeichen für Zeichen, alle aktiven Zustände leuchten, daneben der Baum aller Wege; „Selbst raten“ und „Weg würfeln“.
- `menge` – **Teilmengenkonstruktion:** Tabelle und wachsender DEA Schritt für Schritt; der NEA hebt die betroffene Menge hervor; „Selbst machen“ mit Rückmeldung.
- `vergleich` – **NEA und DEA:** dasselbe Wort in beiden, Zustandszahlen; beim n-ten Zeichen von hinten (n = 1 bis 4) Balken und ein Unterscheidungsbeispiel.
- `eigen` – **Eigener NEA:** Übergänge in der Tabelle antippen, Umwandlung in den DEA, Link.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus; zu jedem gezeichneten NEA steht die Übergangstabelle.

## Interaktion

Zeichen anhängen/löschen, Stelle im Eingabeband antippen, Zustand beim Raten antippen, Zielmenge aus Zustandsknöpfen zusammenstellen, Tabellenzellen des eigenen NEA antippen. Alles auch mit Tab, Pfeiltasten und Enter.

## Beispiele (`presets`)

Endet auf ab; enthält aba; raten und scheitern; Fangzustand ∅ (a, dann b); Suchhunde (Anfang und Ende a); ε-Übergänge (gerade a oder gerade b); drittletztes Zeichen a; viertletztes Zeichen (16 Zustände); Teilmengen selbst machen; eigener NEA; Üben.

## Aufgaben

Grundniveau: aktive Zustände nach einem Wort; welches Wort wird akzeptiert; Zahl der vollständigen Wege; Folgemenge; wahre Aussage über NEAs; Endzustände des DEA. Erhöht: Zahl der erreichbaren DEA-Zustände; n-tes Zeichen von hinten; richtige Tabellenzeile; ε-Hülle; Sprache des NEA; kürzestes akzeptiertes Wort.

## Prüfwerte (von Hand gerechnet)

- „endet auf ab“, `aab`: {q0} → {q0,q1} → {q0,q1} → {q0,q2}; akzeptiert. DEA: A={q0}, B={q0,q1}, C={q0,q2}; 3 Zustände.
- „a*b*“ mit ε, Wort `ba`: M₀={q0,q1}, nach b {q1}, nach a ∅; DEA: A={q0,q1}, B={q1}, ∅: 3 Zustände.
- n-tes Zeichen von hinten: NEA n+1, DEA 2ⁿ (2, 4, 8, 16).

## Verwendete Kern-Bausteine

`src/sim-core/info/automaton` (`layoutDfa`, `drawDfa`, `difference`, `minimalStates`, `words`); `drawDfa` behutsam erweitert um mehrere gleichzeitig aktive Zustände und mehrere benutzte Pfeile (ohne diese Angaben unverändert). NEA-Logik in `model.ts`. Dazu `monoFont`, `txt`, `StepRecorder`; `Surface`, `TapTarget`, `seededRandom`.

## Modellgrenzen, die genannt werden

- „Gleichzeitig“ ist eine Sprechweise: Ein NEA ist ein mathematisches Modell, keine Maschine, die sich vervielfältigt.
- Der DEA der Powerset Construction ist nicht immer der kleinste.
- Höchstens 5 NEA-Zustände und Wörter bis 8 Zeichen, damit alles sichtbar bleibt. Ein DEA mit mehr als 6 Zuständen wird als Raster von Mengen gezeigt statt als Diagramm.

## Datenschutz und Daten

Alle Automaten sind erfunden; der eigene NEA steht nur im Link.

## Bilder

Runde 106 in `docs/BILDER-WUNSCHLISTE.md`. Zustandsdiagramme, Bäume, Tabellen, Bänder und Zahlen bleiben gezeichnet; Fotos sind Kacheln mit Alltagsbezug (Labyrinth, Weggabelung, Suchhunde, Schlüsselbund, Zahlenschloss …).
