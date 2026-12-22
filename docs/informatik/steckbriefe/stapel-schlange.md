# Stapel und Schlange (stapel-schlange) – Normal

Klassenstufen: 11–13 · Länder: BW BF2, LF2; HB Q2, Q8; HE Q1.4; NI 12–13 LF1.3; NW Q1; SL H4; SN LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `stapel-schlange`

## Lernziele

1. Stapel (LIFO) und Schlange (FIFO) an ihren Zugriffsregeln unterscheiden; `push`, `pop`, `top` und `enqueue`, `dequeue`, `front` anwenden.
2. Die Ausgabereihenfolge einer Folge von Operationen vorhersagen und entscheiden, welche Reihenfolgen ein Stapel erzeugen kann.
3. Eine Klammerprüfung mit einem Stapel ausführen und die drei Fehlerarten unterscheiden.
4. Rückgängig und Wiederholen mit zwei Stapeln erklären.
5. Wartezeiten bei Schlange und Stapel vergleichen und begründen, warum ein Drucker eine Schlange benutzt.
6. Beide Strukturen mit einem Feld und mit einer verketteten Liste umsetzen; den Ringpuffer und seinen Vorteil erklären.
7. Für einen Zweck die passende Struktur auswählen.

## Vereinbarungen

- Gezeichnet steht der oberste Wert des Stapels **oben**, der vorderste Wert der Schlange **links**.
- `pop` und `dequeue` geben den entnommenen Wert zurück. Auf einer leeren Struktur sind sie ein Fehler.
- Klammerarten: `( )`, `[ ]`, `{ }`. Alle anderen Zeichen werden übersprungen.
- Drucker: Eine Seite dauert eine Minute (Annahme). Ein begonnener Auftrag wird zu Ende gedruckt. Wartezeit = Beginn − Ankunft.
- Umsetzung: Das Feld hat 6 Plätze. Beim Ringpuffer ist `a` der Index des vordersten Werts, `n` die Zahl der Werte; der nächste freie Platz ist `(a + n) % 6`.
- Die Liste hat bei der Schlange zusätzlich den Zeiger `ende` auf den letzten Knoten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „An jeden Wert im Stapel kommt man heran.“ | „Stapel und Schlange“: Antippen gelingt nur oben bzw. vorn. |
| „Ein Stapel dreht die Reihenfolge immer nur um.“ | „Rangieren“: Wer zwischendurch herausnimmt, erzeugt auch andere Reihenfolgen, aber nicht alle. |
| „Für die Klammerprüfung genügt es, die Klammern zu zählen.“ | „Klammern prüfen“: `( [ ) ]` hat gleich viele von jeder Art und ist trotzdem falsch. |
| „Nach einer neuen Aktion kann man alte Schritte wiederholen.“ | „Rückgängig“: Der Wiederholen-Stapel ist danach leer. |
| „Der Stapel ist für den Drucker genauso gut, die Wartezeit ist ja gleich.“ | „Drucker“: Beim Stapel kann der erste Auftrag am längsten warten. |
| „Beim Herausnehmen aus der Schlange müssen alle nachrücken.“ | „Umsetzung“: Im Ringpuffer wandert nur der Anfang. |

## Ansichten (`mode`)

- `grund` – **Stapel und Schlange:** gleiche Werte in beide legen, Werte antippen und herausnehmen, Reihenfolgen vergleichen.
- `rangieren` – **Rangieren:** Wagen über ein Stapelgleis in eine Zielreihenfolge bringen oder begründet sagen, dass es nicht geht.
- `klammern` – **Klammern prüfen:** Zeichen für Zeichen selbst entscheiden: push, pop, weiter oder Fehler.
- `undo` – **Rückgängig:** Bild aus Formen mit zwei Stapeln; Aufträge mit möglichst wenigen Klicks.
- `drucker` – **Drucker:** Druckaufträge nach Schlange oder Stapel abarbeiten, Wartezeiten vergleichen.
- `umsetzung` – **Umsetzung:** Stapel und Schlange in Feld und Liste, den richtigen Platz antippen, Programm dazu.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 1, 2, 3 hineingelegt: Stapel gibt 3, 2, 1, Schlange gibt 1, 2, 3.
- Von den 6 Reihenfolgen dreier Wagen ist nur 3, 1, 2 unmöglich; bei vier Wagen sind 14 von 24 möglich.
- `([)]` bricht am 3. Zeichen ab, `(()` ist erst am Ende falsch, `())` am 3. Zeichen.
- Ring mit 6 Plätzen, a = 4, n = 3: Der nächste Wert kommt an Index (4 + 3) % 6 = 1.
- Schlange im Feld mit Nachrücken: n − 1 Verschiebungen je `dequeue`, im Ring 0.

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Test im Interpreter), Code-Feld.

## Modellgrenzen, die genannt werden

- Echte Drucker und Betriebssysteme kennen Vorrang (Prioritäten); das wird nur erwähnt.
- Programme speichern beim Rückgängigmachen oft Änderungen statt ganzer Bilder.
- Python hat für Schlangen eine eigene Struktur (`deque`); hier wird der Aufbau selbst gezeigt.

## Bilder

4 Fotos aus anderen Simulationen übernommen, 10 neue und das Titelbild bestellt: Runde 47 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken. Bis dahin gezeichnete Ersatzgrafiken.
