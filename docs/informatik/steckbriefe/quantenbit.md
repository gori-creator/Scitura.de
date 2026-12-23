# Quantenbits (Einführung) (quantenbit) – Standard

**Entwurf:** Die fachlichen Inhalte dieser Simulation sind als Entwurf gekennzeichnet und sollen vor dem Einsatz von einer Physik-Lehrkraft geprüft werden.

Klassenstufen: 11–13 · Länder: SN (LK LB 12A–12D, Wahlbereich Quanteninformatik) · Niveau: LK / GK-Vertiefung

Lernziele:
1. Ein klassisches Bit und ein Qubit unterscheiden; aus Amplituden Messwahrscheinlichkeiten berechnen.
2. Beschreiben, was bei einer Messung geschieht und was relative Häufigkeiten über Wahrscheinlichkeiten sagen.
3. Die Gatter X, Z, H anwenden und Interferenz an H·H erklären.
4. Zwei Qubits mit vier Amplituden beschreiben und Verschränkung von Produktzuständen unterscheiden.
5. Möglichkeiten und Grenzen von Quantencomputern nüchtern einordnen.

Fehlvorstellungen und ihre Widerlegung:
- „Ein Qubit ist gleichzeitig 0 und 1, und man bekommt beides.“ Jede einzelne Messung liefert genau 0 oder 1.
- „Superposition heißt nur, dass wir den Wert nicht kennen.“ Zweimal H führt sicher zum Anfang zurück, bei einer unbekannten Münze nicht.
- „Quantencomputer probieren alles gleichzeitig aus und lesen alle Ergebnisse ab.“ 8 Amplituden, eine Messung: nur 3 Bits.
- „Verschränkte Qubits schicken Nachrichten.“ Bobs Wahrscheinlichkeiten sind gleich, egal was Alice tut.
- „Quantencomputer sind bei allem schneller.“ Aufgabentabelle: nur bei besonderen Aufgaben.
- „Messen ändert nichts.“ Nach der Messung wirkt H anders.

Modell (Lernmodell): Ein Qubit ist ein Zustand a·|0⟩ + b·|1⟩ mit **reellen** Zahlen a, b und a² + b² = 1, dargestellt als Pfeil auf dem
Einheitskreis (a = cos θ, b = sin θ). Die vollständige Beschreibung braucht komplexe Amplituden (Bloch-Kugel, nur genannt); θ ist nicht der
Winkel auf der Bloch-Kugel. Messwahrscheinlichkeiten a² und b². Gatter: X (a, b) → (b, a); Z → (a, −b); H → ((a+b)/√2, (a−b)/√2).
Zwei Qubits: Amplituden c00, c01, c10, c11 (erstes Bit: Qubit 1, „Alice“; zweites: Qubit 2, „Bob“), CNOT vertauscht c10 und c11.
Produktzustand genau dann, wenn c00·c11 − c01·c10 = 0. Zufall reproduzierbar mit `seededRandom`.

Pseudocode (Messen):
```
p1 = b * b
if random() < p1:
    bit = 1
    a, b = 0, 1
else:
    bit = 0
    a, b = 1, 0
```
Gezählt wird: Messungen und Gatter.

Ansichten (mode): `bit` (klassisches Bit neben Pfeil) · `messen` (einzeln und viele Qubits) · `gatter` (bis zu 4 Gatter, alle Zustände) ·
`zwei` (vier Amplituden, Verschränkung) · `kann` (2ⁿ Amplituden, Suche, Störungen, Eignung) · `irrtum` (sechs Behauptungen) · `ueben` (12 Aufgabenarten).

Interaktion: Pfeil antippen oder Regler; Gatter als Knöpfe auf der Fläche (auch per Tastatur); Knöpfe „Messen“, „Neu vorbereiten“; Abspielen in `messen` und `gatter`.

Beispiele: 50:50, sichere 0, Vorzeichen, viele Messungen, H H, H Z H, X, Bell-Zustand, Produktzustand, 2^n, Suche, Störungen, Irrtümer, Üben.

Aufgaben: Grundniveau: Wahrscheinlichkeit aus Winkel und aus Amplituden, X, erneutes Messen, erwartete Anzahl, Bit oder Qubit.
Erhöhtes Niveau: Schaltungen, H nach Messung, Verschränkung erkennen, CNOT, Zahl der Amplituden, Bobs Wahrscheinlichkeit.

Prüfwerte (von Hand): θ = 30°: a² = 0,75, b² = 0,25. H|0⟩ = (0,707; 0,707). H Z H = X. CNOT(H|0⟩|0⟩) = (0,707; 0; 0; 0,707).
2^10 = 1024, 2^30 = 1 073 741 824. Suche in 10⁶ Einträgen: klassisch im Mittel 500 000, Grover-Verfahren etwa 785 Aufrufe.
(1 − 0,01)^100 ≈ 36,6 %.

Modellgrenzen: reelle Amplituden, ideale Gatter außer in „Störungen“, kein Aufbau echter Geräte, Suche und Faktorisieren nur beschrieben, keine Prognosen.

Datenschutz: keine Personendaten; Alice und Bob sind erfundene Namen.

Bilder: siehe `docs/BILDER-WUNSCHLISTE.md`, Runde 134; alles Veränderliche (Pfeile, Balken, Ziffern) ist gezeichnet.
