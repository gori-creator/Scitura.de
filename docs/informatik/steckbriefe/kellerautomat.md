# Kellerautomat (kellerautomat) – Standard

Klassenstufen: 12–13 · Länder: BW (LF9), HE (Q3.3), MV (Q6.1), NI (12–13 LF3.1), NW (Q3), RP (LF1), SN (LK6) · Niveau: LK / eA

## Lernziele

1. Den Aufbau eines deterministischen Kellerautomaten (DKA) als 7-Tupel beschreiben.
2. Die Arbeit mit dem Keller (LIFO) Zeichen für Zeichen ausführen und eine Regel (Zustand, Eingabe, oberstes Kellerzeichen) → (neuer Zustand, Kellerwort) lesen.
3. Für Klammerausdrücke, aⁿbⁿ und wcwᴿ Kellerautomaten verstehen, prüfen und selbst entwerfen.
4. Begründen, warum kein endlicher Automat aⁿbⁿ erkennt (Schubfachprinzip).
5. Grenzen des Kellerautomaten nennen (aⁿbⁿcⁿ) und auf die Turingmaschine verweisen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Vorstellung | Widerlegung |
| --- | --- |
| „Man kann in den Keller hineinschauen.“ | Nur das oberste Stück ist hell und beschriftet als lesbar; alles darunter ist abgedunkelt und in keiner Regel nutzbar. |
| „Gleich viele ( und ) reichen.“ | Beispiel `)(`: Die Zählung zeigt 1 : 1, der Automat bleibt beim ersten Zeichen stecken. |
| „Mit genug Zuständen schafft das auch ein endlicher Automat.“ | Ansicht „Grenzen“: Für jedes einstellbare k landen zwei Wörter aⁱ, aʲ im selben Zustand; das falsch behandelte Wort wird berechnet. |
| „Der Kellerautomat kann alles.“ | Zwei Versuche für aⁿbⁿcⁿ, jeweils mit kürzestem Gegenbeispiel. |
| „Leerer Keller heißt immer: angenommen.“ | Vereinbarung Endzustand; die Ansicht „Aufbau“ nennt die Alternative. |

## Modelle

Deterministischer Kellerautomat M = (Q, Σ, Γ, δ, q0, #, F). Regel δ(q, a, X) = (p, γ), γ mit oberstem Zeichen links; a darf ε sein, dann gibt es zu (q, X) keine Regel mit Eingabezeichen. Akzeptiert wird, wenn die Eingabe ganz gelesen ist und dabei ein Endzustand erreicht wird. Gezählt werden Übergänge (auch ε-Übergänge). Grenze: 200 Schritte, 40 Kellerzeichen.

## Ansichten

- `lauf`: Wort, Keller, nächste Regel und Zustandsdiagramm Schritt für Schritt.
- `selbst`: Je Zeichen „ablegen, wegnehmen, nichts, Fehler“ entscheiden, am Ende annehmen oder ablehnen.
- `grenze`: DEA mit k Zuständen bei aⁿbⁿ; Kellerautomat bei aⁿbⁿcⁿ.
- `eigen`: Regeln zusammenklicken, gegen eine Aufgabe testen, Gegenbeispiel.
- `aufbau`: 7-Tupel zum gewählten Beispiel, Vereinbarungen.
- `ueben`: 12 Aufgabenarten, zwei Niveaus.

## Interaktion

Zeichen antippen (Wort bauen), Schritt-Knöpfe und Abspielen, Entscheidungsknöpfe, Regelbaukasten; alles auch per Tastatur.

## Beispiele

Klammern, zwei Klammerarten, `)(`, aⁿbⁿ, wcwᴿ, gleich viele a und b, DEA mit k Zuständen, aⁿbⁿcⁿ-Versuch, eigene Regeln, Aufgabe.

## Aufgaben

Grundniveau: nächste Kelleraktion, Keller nach k Zeichen, angenommenes Wort, größte Kellerhöhe, Zustand nach k Zeichen, passende Regel. Erhöht: abgelehntes Wort, erkannte Sprache, Schritte zählen, Fehler aufdecken, Schubfachprinzip, Grenzen.

## Prüfwerte (von Hand)

- Klammern, `(())`: Keller nach `((` ist `((#`; 4 gelesene Zeichen + 1 ε-Übergang = 5 Schritte, angenommen.
- aⁿbⁿ, `aaabbb`: höchste Kellerhöhe 3 (ohne #), 7 Schritte, angenommen; `aab` abgelehnt, `abab` bleibt stecken.
- wcwᴿ: `abcba` angenommen, `abcab` abgelehnt.
- gleich viele: `abba` angenommen, `aab` abgelehnt.
- DEA, k = 4 (bis n = 1 richtig): a² und a³ landen im selben Zustand; `aabb` wird fälschlich abgelehnt.

## Kern-Bausteine

`src/sim-core/info/automaton` (nur benutzt: `layoutDfa`, `drawDfa`, `dfaFit`, `run`), `StepPlayer`, `monoFont`, `words`.

## Modellgrenzen

Höchstens 6 Zustände in eigenen Automaten; nichtdeterministische Kellerautomaten werden nur erwähnt; die Schrittgrenze gehört zur Simulation.

## Datenschutz und Daten

Alles wird im Browser berechnet; eigene Regeln stehen nur im Link.

## Bilder

Runde 107 in `docs/BILDER-WUNSCHLISTE.md`; vorhandene Fotos aus anderen Simulationen werden mitbenutzt. Keller, Regeln, Diagramme bleiben gezeichnet.
