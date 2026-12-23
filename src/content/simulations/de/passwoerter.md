---
description: "Sichere Passwörter: Zeichenvorrat hoch Länge, Dauer des Ausprobierens, Wörterbuchangriff, Passwortsätze, Passwortmanager, Zwei-Faktor-Anmeldung, Übungsaufgaben."
---

## Worum geht es?

Ein Passwort schützt ein Konto, wie ein Schloss eine Tür schützt. Wer hineinwill, muss es **raten** oder **ausprobieren**, oder er bekommt es auf anderem Weg: durch Diebstahl bei einem Dienst oder durch eine gefälschte Seite. Diese Simulation zeigt, was ein Passwort stark macht und welche Gewohnheiten schützen.

**Wichtig: In dieser Simulation gibst du niemals ein eigenes Passwort ein.** Alle Beispiele sind erfunden und fest. Teste echte Passwörter **nie** auf irgendeiner Webseite, auch nicht bei einem „Passwort-Prüfer“. Du weißt nicht, was mit deiner Eingabe geschieht: Sie kann gespeichert, mitgelesen oder weitergegeben werden. Die Stärke lässt sich auch ohne Eingabe beurteilen: nach Länge, Zufall und Herkunft.

| Begriff | Bedeutung |
|---|---|
| **Zeichenvorrat** | die Zeichen, aus denen gewählt wird, z. B. 26 Kleinbuchstaben |
| **Länge** | wie viele Zeichen das Passwort hat |
| **Brute Force** | alle Möglichkeiten nacheinander ausprobieren |
| **Wörterbuchangriff** | zuerst bekannte Passwörter, Wörter und Muster probieren |
| **Passwortsatz** | mehrere zufällig gewählte Wörter hintereinander |
| **Passwortmanager** | Programm, das für jedes Konto ein eigenes Passwort speichert |
| **zweiter Faktor** | ein zusätzlicher Nachweis neben dem Passwort |
| **Phishing** | eine gefälschte Seite oder Nachricht, die Zugangsdaten abgreift |

## Wie viele Möglichkeiten gibt es?

Ein Zahlenschloss mit 4 Rädern und den Ziffern 0 bis 9 hat $10 \cdot 10 \cdot 10 \cdot 10 = 10^4 = 10\,000$ Einstellungen. Allgemein gilt für ein **zufällig** gewähltes Passwort:

$$\text{Möglichkeiten} = \text{Zeichenvorrat}^{\,\text{Länge}}$$

| Zeichen | Vorrat | Länge 4 | Länge 8 |
|---|---|---|---|
| Ziffern | 10 | 10 000 | 100 Millionen |
| Kleinbuchstaben | 26 | 456 976 | 210 Milliarden |
| dazu Großbuchstaben | 52 | 7,3 Millionen | 53 Billionen |
| dazu Ziffern | 62 | 15 Millionen | 220 Billionen |
| dazu Sonderzeichen | 94 | 78 Millionen | 6,1 Billiarden |

[Zahlenschloss gegen Buchstabenschloss](?mode=moeglich&zs=z&n=4&zs2=k&n2=4)

**Ein Zeichen mehr oder mehr Zeichenarten?** Jedes weitere Zeichen vervielfacht die Möglichkeiten mit dem ganzen Vorrat. Darum schlägt Länge fast immer Verschnörkelung: 12 zufällige Kleinbuchstaben haben ungefähr 16-mal so viele Möglichkeiten wie 8 Zeichen aus allen 94. [Kurz und kompliziert gegen lang](?mode=moeglich&zs=alle&n=8&zs2=k&n2=12)

**Falsche Vorstellung: doppelt so lang heißt doppelt so sicher.** Von 6 auf 12 Kleinbuchstaben werden aus 309 Millionen rund 95 Billiarden Möglichkeiten: 309 Millionen **mal** so viele. [Doppelt so lang](?mode=moeglich&zs=k&n=6&zs2=k&n2=12)

## Wie lange dauert das Ausprobieren?

Im **Mittel** findet man das Passwort, nachdem die **Hälfte** aller Möglichkeiten probiert ist. Die Zeit ist

$$t = \frac{\text{Möglichkeiten} : 2}{\text{Versuche pro Sekunde}}$$

Wie schnell ein Angreifer probieren kann, ist eine **Annahme** und hängt von der Lage ab:

| Lage | angenommene Versuche |
|---|---|
| Anmeldeseite, die nach Fehlern sperrt | 10 pro Stunde |
| Anmeldeseite ohne Bremse | 10 pro Sekunde |
| gestohlene Datenbank, langsames Hashverfahren | 10 000 pro Sekunde |
| gestohlene Datenbank, schnelles Hashverfahren | 10 Milliarden pro Sekunde |

Eine Anmeldeseite kann bremsen. Wurde aber die Datenbank gestohlen, probiert der Angreifer auf eigenen Rechnern, ohne Sperre. Dort stehen die Passwörter im besten Fall nur als **Hashwert** mit **Salt**, einer zufälligen Zutat je Konto. Wie das funktioniert, zeigt die Simulation „Hashwerte und digitale Signatur“.

[Anmeldeseite mit Sperre](?mode=dauer&zs=z&n=6&r=sperre) oder [gestohlene Datenbank](?mode=dauer&zs=alle&n=8&r=schnell) oder [16 Kleinbuchstaben](?mode=dauer&zs=k&n=16&r=schnell)

## Der Wörterbuchangriff

Menschen wählen selten zufällig. Angreifer nutzen das aus und probieren in einer **klugen Reihenfolge**:

1. eine **Liste häufiger Passwörter**,
2. **Wort plus Zahl** oder Zeichen (Sommer2025, Schatz!),
3. **ersetzte Buchstaben** (a → @, o → 0, e → 3),
4. erst danach **alle Zeichenfolgen**.

| Beispiel | Versuch |
|---|---|
| 123456 | 1 |
| Sommer2025 | rund 500 |
| P@ssw0rt | rund 9 000 |
| kx7q (zufällig, aber kurz) | rund 9 Millionen |
| r8#Lq2vW (zufällig, 8 Zeichen) | rund 1,2 Billiarden |

Die Zahlen gelten nur für die kleinen Listen dieses Lernmodells. Echte Angreifer haben viel größere Listen und mehr Regeln; die Reihenfolge bleibt aber gleich. [P@ssw0rt im Angriff](?mode=woerter&bsp=e5&r=seite&st=4)

**Falsche Vorstellung: „P@ssw0rt ist sicher, weil Sonderzeichen drin sind.“** Die Ersetzungen sind bekannt und werden mitprobiert.

**Falsche Vorstellung: „Passwörter muss man ständig wechseln.“** Wer jedes Mal nur die Zahl erhöht (Sommer2025 → Sommer2026), ist einen Versuch später wieder geknackt. Heute empfiehlt man: **wechseln bei Verdacht**, dann aber sofort und zu etwas Neuem. [Sommer2026 ansehen](?mode=woerter&bsp=e4&r=seite&st=3)

## Passwortsätze und Merksätze

Lange Passwörter sind schwer zu merken, ein **Passwortsatz** nicht: Man würfelt Wörter aus einer Liste, zum Beispiel „Anker-Wolke-Ofen-Pilz-Segel“. Bei einer Liste mit 7776 Wörtern (fünf Würfel je Wort) gilt

$$\text{Möglichkeiten} = \text{Listenlänge}^{\,\text{Anzahl der Wörter}} = 7776^5$$

Das sind rund 28 Trillionen. Gemeint ist die **Listenlänge hoch Anzahl der Wörter**, nicht umgekehrt. Entscheidend ist der **Zufall**: Ein selbst ausgedachter Satz, eine Liedzeile oder ein Zitat steht oft schon in Angriffslisten. [Würfeln](?mode=saetze&art=wuerfel&w=5&wl=7776&wn=1&st=99)

Ein **Merksatz** hilft, ein kurzes Passwort zu behalten: Aus „Mein Hund Bello frisst jeden Morgen 2 Würste!“ wird „MHBfjM2W!“. Nimm nie diesen Satz, denn er steht hier öffentlich. [Merksatz ansehen](?mode=saetze&art=merk&sz=1)

## Passwortmanager

Niemand merkt sich für 50 Konten 50 zufällige Passwörter. Ein **Passwortmanager** erzeugt sie und speichert sie verschlüsselt. Du merkst dir nur ein **Hauptpasswort**, am besten einen gewürfelten Passwortsatz, und schaltest dafür einen zweiten Faktor ein. Manche Browser und Betriebssysteme bringen einen Manager mit. [Manager ansehen](?mode=saetze&art=manager&wn=1)

## Ein Passwort für alles?

Wird **ein** Dienst gehackt, probieren Programme die gestohlenen Paare aus E-Mail-Adresse und Passwort bei vielen anderen Diensten. Wer überall dasselbe nimmt, verliert alles. Besonders kritisch ist das **E-Mail-Postfach**: Darüber lassen sich neue Passwörter für andere Konten anfordern.

- [Ein Passwort für alles, Spieleforum gehackt](?mode=konten&wv=gleich&dienst=spiele&tf=0&st=4)
- [Jedes Konto ein eigenes](?mode=konten&wv=eigen&dienst=spiele&tf=1&st=4)

**Falsche Vorstellung: „Ein starkes Passwort reicht für alle Konten.“** Die Stärke hilft nicht, wenn das Passwort bei einem Dienst gestohlen wurde.

**Falsche Vorstellung: „Mein Konto interessiert niemanden.“** Angriffe laufen automatisch. Ein unwichtiges Konto ist oft die Tür zu wichtigen.

## Zwei-Faktor-Anmeldung

Ein **Faktor** ist eine Art Nachweis:

| Faktor | Beispiel |
|---|---|
| **Wissen** | Passwort, PIN |
| **Besitz** | Smartphone mit Code-App, Sicherheitsschlüssel, Chipkarte |
| **biometrisches Merkmal** | Fingerabdruck, Gesicht |

Zwei-Faktor heißt **zwei verschiedene Arten**. Zwei Passwörter sind nur ein Faktor. Der Fingerabdruck wird auf dem eigenen Gerät geprüft und entsperrt dort die Bestätigung.

| Angriff | nur Passwort | Passwort und Code | Passwort und Fingerabdruck |
|---|---|---|---|
| Passwort gestohlen | Angreifer drin | abgewehrt | abgewehrt |
| Smartphone gestohlen, Passwort unbekannt | abgewehrt | abgewehrt | abgewehrt |
| Passwort und entsperrtes Smartphone | Angreifer drin | Angreifer drin | abgewehrt |
| Phishing in Echtzeit | Angreifer drin | Angreifer drin | Angreifer drin |

**Phishing in Echtzeit:** Eine gefälschte Seite reicht alles, was du eintippst oder bestätigst, sofort an die echte Seite weiter. Darum immer die **Adresse prüfen** und Anfragen ablehnen, die du nicht selbst ausgelöst hast.

**Passkeys** ersetzen das Passwort durch ein Schlüsselpaar auf dem Gerät. Die Anmeldung ist an die echte Adresse gebunden, deshalb funktioniert die Fälschung nicht. Das Prinzip der Schlüsselpaare zeigt die Simulation zur asymmetrischen Verschlüsselung.

[Code schützt](?mode=faktor&f2=code&an=pw&st=4) oder [Phishing trotz Code](?mode=faktor&f2=code&an=phishing&st=4)

## Ausprobieren

1. [Vergleiche zwei Schlösser](?mode=moeglich&zs=z&n=4&zs2=k&n2=4): Wie viele Zahlenräder braucht man, um mehr Möglichkeiten zu haben als mit 4 Buchstaben?
2. [Dauer bei 10 pro Sekunde](?mode=dauer&zs=z&n=4&r=seite): Schätze vorher.
3. [Wörterbuchangriff](?mode=woerter&bsp=e6&r=seite&st=1): In welcher Stufe fällt F3ri3n!?
4. [Würfeln](?mode=saetze&art=wuerfel&w=4&wl=2000&wn=2&st=1): Ziehe die Wörter einzeln.
5. [Konten mit zwei Passwörtern](?mode=konten&wv=zwei&dienst=laden&tf=0&st=1): Welche fallen mit?
6. [Anmeldung](?mode=faktor&f2=push&an=beides&st=1): Kommt der Angreifer hinein?
7. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

**Aufgabe 1.** Wie viele Möglichkeiten hat ein Schloss mit 3 Ziffernrädern?

<details><summary>Lösung anzeigen</summary>

10 · 10 · 10 = 1000.

</details>

[Aufgabe 1 in der Simulation](?mode=moeglich&zs=z&n=3&zs2=z&n2=4&_hide=1)

**Aufgabe 2.** Was hat mehr Möglichkeiten: 8 Zeichen aus 94 oder 12 Kleinbuchstaben?

<details><summary>Lösung anzeigen</summary>

94⁸ ≈ 6,1 · 10¹⁵, 26¹² ≈ 9,5 · 10¹⁶. Die 12 Kleinbuchstaben haben rund 16-mal so viele.

</details>

[Aufgabe 2 in der Simulation](?mode=moeglich&zs=alle&n=8&zs2=k&n2=12&_hide=1)

**Aufgabe 3.** Eine 4-stellige PIN wird mit 10 Versuchen pro Sekunde durchprobiert. Wie lange dauert das im Mittel?

<details><summary>Lösung anzeigen</summary>

10 000 : 2 = 5000 Versuche, geteilt durch 10 sind 500 Sekunden, also gut 8 Minuten.

</details>

[Aufgabe 3 in der Simulation](?mode=dauer&zs=z&n=4&r=seite&_hide=1)

**Aufgabe 4.** Warum ist „Sommer2026“ nach „Sommer2025“ keine gute Wahl?

<details><summary>Lösung anzeigen</summary>

Die Regel „Wort plus Jahreszahl“ probiert beide direkt nacheinander.

</details>

[Aufgabe 4 in der Simulation](?mode=woerter&bsp=e4&r=seite&st=1&_hide=1)

**Aufgabe 5.** Fünf Wörter aus einer Liste mit 7776 Wörtern: Schreibe die Zahl der Möglichkeiten als Potenz.

<details><summary>Lösung anzeigen</summary>

7776⁵. Nicht 5⁷⁷⁷⁶.

</details>

[Aufgabe 5 in der Simulation](?mode=saetze&art=wuerfel&w=5&wl=7776&wn=3&st=99&_hide=1)

**Aufgabe 6.** Zwei Passwörter (eines für Postfach und Lernplattform, eines für den Rest), kein zweiter Faktor, der Onlineshop wird gehackt. Welche Konten fallen?

<details><summary>Lösung anzeigen</summary>

Onlineshop, Spieleforum, Chat und Fotoalbum (alle mit demselben Passwort). Postfach und Lernplattform bleiben sicher.

</details>

[Aufgabe 6 in der Simulation](?mode=konten&wv=zwei&dienst=laden&tf=0&st=1&_hide=1)

**Aufgabe 7.** Wahr oder falsch: „Mit Zwei-Faktor-Anmeldung kann mir nichts mehr passieren.“

<details><summary>Lösung anzeigen</summary>

Falsch. Phishing in Echtzeit oder ein gestohlenes entsperrtes Gerät mit bekanntem Passwort können reichen.

</details>

[Aufgabe 7 in der Simulation](?mode=faktor&f2=code&an=phishing&st=1&_hide=1)

## Für Lehrkräfte

**Ablauf für eine Doppelstunde**

| Phase | Inhalt | Ansicht |
|---|---|---|
| Einstieg | Zahlenschloss am Fahrrad: Wie lange bräuchte ein Dieb? | „Anzahl Möglichkeiten“ |
| Erarbeitung 1 | Zeichenvorrat hoch Länge, Vergleich kurz und lang | „Anzahl Möglichkeiten“, „Angriffsdauer“ |
| Erarbeitung 2 | Kluge Reihenfolge beim Angriff | „Wörterbuchangriff“ |
| Anwendung | Gewohnheiten: Passwortsatz, Manager, eigenes Passwort je Konto | „Passwortsätze“, „Wiederverwenden“ |
| Vertiefung | Zweiter Faktor und seine Grenzen | „Zwei-Faktor-Anmeldung“ |
| Sicherung | Aufgaben | „Üben“ |

**Typische Fehlvorstellungen**, die die Simulation gezielt widerlegt:

- „P@ssw0rt ist sicher, weil Sonderzeichen drin sind.“
- „Kurz und kompliziert schlägt lang.“
- „Doppelt so lang heißt doppelt so sicher.“
- „Passwörter muss man ständig wechseln.“
- „Ein starkes Passwort reicht für alle Konten.“
- „Mein Konto interessiert niemanden.“

**Datenschutz im Unterricht:** Lassen Sie niemanden ein echtes Passwort laut sagen, aufschreiben oder in ein Programm tippen. Nutzen Sie nur die erfundenen Beispiele. Auch ein selbst ausgedachtes Übungspasswort sollte nirgends weiterverwendet werden.

**Ohne Rechner:** Jede Gruppe bekommt ein Zahlenschloss oder Kärtchen mit Ziffern und misst, wie viele Einstellungen sie in einer Minute schafft. Daraus wird die Zeit für das ganze Schloss geschätzt. Mit zwei Würfeln und einer Wortliste entstehen Passwortsätze.

**Differenzierung:** Die Aufgaben 1 bis 6 der Übung sind Grundniveau, 7 bis 12 erhöhtes Niveau. Für jüngere Klassen reichen Zahlenschloss, Wörterbuchangriff und die Regel „jedes Konto ein eigenes Passwort“.

**Grenzen der Simulation:** Die Listen sind klein, die Rechenleistungen sind Annahmen, die Konten und Regeln vereinfacht. Echte Dienste haben weitere Schutzmaßnahmen, und echte Angreifer weitere Wege. Die Simulation enthält keine Anleitung und kein Werkzeug zum Angreifen von Konten.
