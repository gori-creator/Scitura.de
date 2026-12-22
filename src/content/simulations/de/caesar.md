---
description: "Caesar-Verschlüsselung: Chiffrierscheibe, Ver- und Entschlüsseln, Brute Force, Buchstabenhäufigkeit, beliebige Substitution, Schlüsselraum, Prinzip von Kerckhoffs, Übungsaufgaben."
---

## Worum geht es?

Du willst einer Freundin eine Nachricht schicken. Unterwegs darf sie niemand lesen. Deshalb änderst du den Text so, dass Fremde ihn nicht verstehen. Deine Freundin kann ihn wieder zurückverwandeln.

Vier Begriffe beschreiben das:

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Klartext** | die lesbare Nachricht | HALLO |
| **Geheimtext** | die verschlüsselte Nachricht | KDOOR |
| **Schlüssel** | die geheime Einstellung | 3 |
| **Verfahren** | die Regel, nach der gerechnet wird | jeden Buchstaben um 3 Stellen verschieben |

Aus HALLO wird mit dem Schlüssel 3 der Geheimtext KDOOR. Wer den Schlüssel kennt, macht daraus wieder HALLO.

**Verschlüsseln ist nicht Codieren.** Beim **Codieren** stellst du dieselbe Information anders dar, zum Beispiel als Morsezeichen oder als Zahlen im Computer. Die Regel ist öffentlich und jeder darf sie anwenden. Nichts soll geheim bleiben. Beim **Verschlüsseln** sollen nur bestimmte Personen die Nachricht lesen können. Dazu braucht man einen geheimen Schlüssel.

Der römische Schriftsteller Sueton berichtet, dass Caesar in vertraulichen Briefen jeden Buchstaben um **drei Stellen** verschoben hat. Deshalb heißt das Verfahren **Caesar Cipher**, auf Deutsch Caesar-Verschlüsselung. Das lateinische Alphabet hatte damals weniger Buchstaben als unseres. Die Simulation rechnet mit den 26 Buchstaben A bis Z.

## Die Chiffrierscheibe

Eine **Chiffrierscheibe** besteht aus zwei Ringen. Außen steht das Klartextalphabet. Innen steht das Geheimtextalphabet. Du kannst den inneren Ring drehen. Der Schlüssel sagt, um wie viele Stellen er gedreht ist.

- **Verschlüsseln:** außen den Klartextbuchstaben suchen, innen ablesen.
- **Entschlüsseln:** innen den Geheimbuchstaben suchen, außen ablesen.

Unter dem A steht der Buchstabe, der den Schlüssel anzeigt. Bei Schlüssel 3 steht dort D. [Scheibe mit Schlüssel 3](?mode=scheibe&k=3&bu=E)

Nach Z geht es wieder mit A weiter. Mit dem Schlüssel 5 wird aus Y ein D. [Nach Z kommt A](?mode=scheibe&k=5&bu=Y)

## Rechnen mit Buchstaben

Jeder Buchstabe bekommt eine Nummer. Wir zählen ab **0**: A = 0, B = 1, C = 2 und so weiter bis Z = 25.

| A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |

| N | O | P | Q | R | S | T | U | V | W | X | Y | Z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |

Ist x die Nummer des Buchstabens und k der Schlüssel, so gilt:

**Verschlüsseln: (x + k) mod 26**

„mod 26“ heißt: Es zählt nur der Rest beim Teilen durch 26. Für uns bedeutet das: Ist die Summe 26 oder größer, ziehst du 26 ab.

Beispiel mit k = 5: Y hat die Nummer 24. 24 + 5 = 29, 29 − 26 = 3. Das ist D.

## Entschlüsseln

Beim Entschlüsseln gehst du zurück:

**Entschlüsseln: (y − k) mod 26**

y ist die Nummer des Geheimbuchstabens. Wird das Ergebnis negativ, addierst du 26. Beispiel mit k = 5: B hat die Nummer 1. 1 − 5 = −4, −4 + 26 = 22. Das ist W.

Entschlüsseln mit k ist dasselbe wie Verschlüsseln mit 26 − k. Ein Schlüssel von 3 wird also auch durch Weiterschieben um 23 rückgängig gemacht. [Entschlüsseln mit Schlüssel 3](?mode=text&di=ent&k=3&t=KDOOR)

## Den Text vorbereiten

Das Verfahren kennt nur die Buchstaben A bis Z. Deshalb wird der Text vorher vorbereitet:

- Alle Buchstaben werden groß geschrieben.
- **Ä wird zu AE, Ö zu OE, Ü zu UE, ß zu SS.** Akzente fallen weg.
- **Ziffern** werden nicht verschlüsselt. Sie bleiben lesbar.
- Leer- und Satzzeichen bleiben stehen.

Beispiel: Aus „Größe 38, schöne Füße“ wird GROESSE 38, SCHOENE FUESSE. Mit k = 4 entsteht KVSIWWI 38, WGLSIRI JYIWWI. Die 38 kann jeder lesen. [Umlaute und Ziffern](?mode=text&k=4&t=Gr%C3%B6%C3%9Fe%2038%2C%20sch%C3%B6ne%20F%C3%BC%C3%9Fe)

**Fünfergruppen.** Wortlängen verraten etwas: Ein Wort mit zwei Buchstaben ist oft ein häufiges kleines Wort. Deshalb schrieb man Geheimtexte oft ohne Satzzeichen in Gruppen zu fünf Buchstaben. [Treffen am Bach in Fünfergruppen](?mode=text&k=3&gr=1) Aus TREFFEN WIR UNS AM BACH? wird so WUHII HQZLU XQVDP EDFK.

Ein eigener Text darf höchstens 60 Zeichen lang sein. Längere Texte werden gekürzt.

**Datenschutz:** Der eingegebene Text steht **lesbar im geteilten Link**, auch dein Schlüsselwort. Gib deshalb nichts Privates ein. Caesar schützt keine echten Geheimnisse.

## Brute Force: alle Schlüssel probieren

Eve fängt einen Geheimtext ab. Sie kennt das Verfahren, aber nicht den Schlüssel. Sie probiert einfach jeden Schlüssel aus, bis ein sinnvoller Text entsteht. Das heißt **Brute Force** (auf Deutsch etwa „rohe Gewalt“, also alles durchprobieren).

Wie viele Schlüssel gibt es? Die Zahlen 0 bis 25 sind 26 Möglichkeiten. Der Schlüssel 0 ändert aber nichts. Es bleiben **25 brauchbare Schlüssel**. Diese Menge aller Schlüssel heißt **Schlüsselraum**.

25 Schlüssel sind wenig. Selbst von Hand ist das in kurzer Zeit geschafft. In der Ansicht „Knacken“ probierst du sie einzeln aus oder zeigst alle auf einmal. [Rätsel von Hand knacken](?mode=knacken&rn=1) oder [alle 25 Schlüssel auf einmal](?mode=knacken&rn=2&al=1)

Bei sehr kurzen Geheimtexten können mehrere Schlüssel ein echtes Wort ergeben. Ein längerer Text hat fast immer nur eine sinnvolle Lösung.

**Tipp Buchstabenhäufigkeit.** In deutschen Texten ist E mit Abstand am häufigsten, etwa 17 %. Die Simulation zeigt auf Wunsch zu jedem Schlüssel einen Balken: Je länger er ist, desto mehr sehen die Buchstaben nach Deutsch aus. Er ist ein Hinweis, kein Beweis. [Mit Häufigkeitstipp](?mode=knacken&rn=5&al=1&ht=1)

## Beliebige Substitution

Bei Caesar ist das Geheimtextalphabet nur verschoben. Man kann die Buchstaben aber auch **beliebig vertauschen**. Jeder Klartextbuchstabe bekommt genau einen Geheimbuchstaben, keiner kommt doppelt vor. Das heißt **monoalphabetische Substitution** (jeder Buchstabe wird immer durch denselben ersetzt).

Wie viele Tauschtabellen gibt es? Für A gibt es 26 Möglichkeiten, für B noch 25, für C noch 24 und so weiter:

**26 · 25 · 24 · … · 2 · 1 = 26! ≈ 4,03 · 10²⁶**

Das Ausrufezeichen heißt „Fakultät“. Die Zahl hat 27 Stellen. [Gemischtes Alphabet](?mode=tausch&sa=QKVZNBXDRHYCTPMAGWOLJFSUIE)

**Mit Schlüsselwort.** Eine Tabelle mit 26 Buchstaben merkt man sich schlecht. Ein **Schlüsselwort** hilft: Du schreibst zuerst das Wort ohne doppelte Buchstaben, dann die übrigen Buchstaben von A bis Z. Mit TIGER entsteht:

| Klartext | A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Geheimtext | T | I | G | E | R | A | B | C | D | F | H | J | K |

| Klartext | N | O | P | Q | R | S | T | U | V | W | X | Y | Z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Geheimtext | L | M | N | O | P | Q | S | U | V | W | X | Y | Z |

[Alphabet mit Schlüsselwort TIGER](?mode=tausch&sa=TIGERABCDFHJKLMNOPQSUVWXYZ&kw=TIGER)

**Trotzdem unsicher.** Alle 26! Tabellen zu probieren dauert viel zu lange. Eve braucht das aber nicht. Die Substitution ändert die **Häufigkeiten** nicht, sie benennt die Buchstaben nur um. Ist in einem längeren Geheimtext R am häufigsten, steht R wahrscheinlich für E. Dann rät Eve die nächsten häufigen Buchstaben und kurze Wörter. Diese Methode heißt **Häufigkeitsanalyse**.

**Merke:** Ein großer Schlüsselraum ist nötig, aber nicht genug.

## Zweimal verschlüsseln?

Verschlüsselst du erst mit 5 und dann mit 8, entsteht dasselbe wie mit dem **einen** Schlüssel 13. Die Verschiebungen addieren sich. Eve muss weiterhin nur 25 Schlüssel probieren. [Zweimal verschlüsseln: 5 und 8](?mode=sicher&th=doppelt&k=5&bu=A)

Ein besonderer Fall ist **ROT13**: der Schlüssel 13. Zweimal angewendet sind das 26 Stellen, also wieder der Klartext. Dasselbe Werkzeug verschlüsselt und entschlüsselt. ROT13 schützt nichts. Es verdeckt nur Text, den man nicht versehentlich lesen soll, zum Beispiel eine Lösung. [ROT13 an der Scheibe](?mode=scheibe&k=13&bu=H)

## Prinzip von Kerckhoffs

Der Kryptologe Auguste Kerckhoffs formulierte 1883 eine Regel, die bis heute gilt:

**Ein gutes Verfahren bleibt sicher, auch wenn alle es kennen. Geheim bleiben muss nur der Schlüssel.**

Warum? Ein Verfahren wird früher oder später bekannt. Es zu ändern ist mühsam. Ein neuer Schlüssel ist schnell gewählt. Außerdem können nur öffentliche Verfahren von vielen Fachleuten geprüft werden.

In der Ansicht „Wie sicher?“ siehst du, was Eve mit verschiedenem Wissen kann. [Eve kennt das Verfahren](?mode=sicher&th=kerck&vf=caesar&wi=verfahren)

**Moderne Verfahren** sind öffentlich und von vielen geprüft. Sie haben riesige Schlüsselräume und verändern den Text so stark, dass keine Häufigkeiten übrig bleiben. Sie werden zum Beispiel beim Abrufen von Webseiten genutzt. Die Simulation erklärt ihre Rechnungen nicht. [Schlüsselräume vergleichen](?mode=sicher&th=raum)

## So benutzt du die Simulation

- **Chiffrierscheibe:** Innere Scheibe ziehen, um den Schlüssel zu ändern. Einen Buchstaben antippen, um ihn zu übersetzen.
- **Ver- und Entschlüsseln:** eigenen Text eingeben, Richtung und Schlüssel wählen, mit „Nächster Buchstabe“ Schritt für Schritt verfolgen. Mit „Geheimtext knacken lassen“ wechselst du zu „Knacken“.
- **Knacken:** Schlüssel ausprobieren. Beim Rätsel drückst du „Das ist der Klartext“, wenn du sicher bist. Du kannst auch einen eigenen Geheimtext eingeben.
- **Beliebige Substitution:** zwei Felder antippen, ihre Geheimbuchstaben tauschen die Plätze. „Alphabet mischen“, „Schlüsselwort einsetzen“ und „Zurück zu Caesar“ helfen.
- **Wie sicher?:** Schlüsselräume vergleichen, zweimal verschlüsseln, „Was weiß Eve?“. Die Versuche pro Sekunde sind eine **Annahme**, die du ändern kannst.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Scheibe mit Schlüssel 3](?mode=scheibe&k=3&bu=E): Was wird aus E? Und aus X?
2. [Nachricht verschlüsseln](?mode=text&k=3): Verfolge sie Buchstabe für Buchstabe.
3. [Entschlüsseln mit Schlüssel 3](?mode=text&di=ent&k=3&t=YHQL%20YLGL%20YLFL): Welcher berühmte Satz steht da?
4. [Knacken: Rätsel 6](?mode=knacken&rn=6): Wie viele Schlüssel brauchst du?
5. [Eigener Geheimtext](?mode=knacken&gq=eigen&ct=KPL%20RHAGL): Knacke ihn und prüfe mit dem Häufigkeitstipp.
6. [Gemischtes Alphabet](?mode=tausch&sa=QKVZNBXDRHYCTPMAGWOLJFSUIE&t=BANANE): Wie oft kommt der Buchstabe für A vor?
7. [Zweimal verschlüsseln](?mode=sicher&th=doppelt&k=13&k2=13&bu=A): Was ergibt 13 und 13?
8. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Rechne oder schätze zuerst, dann prüfe mit der Simulation.

**Grundniveau**

**1. Verschlüsseln.** Verschlüssele BAUM mit dem Schlüssel 5. [Zur Kontrolle](?mode=text&k=5&t=BAUM&_hide=1)

<details>
<summary>Lösung</summary>

B → G, A → F, U → Z, M → R. Der Geheimtext ist **GFZR**. Mit Nummern: B = 1, 1 + 5 = 6 = G.

</details>

**2. Entschlüsseln.** Der Geheimtext WGLYPI wurde mit dem Schlüssel 4 erzeugt. Wie lautet der Klartext? [Zur Kontrolle](?mode=text&di=ent&k=4&t=WGLYPI&_hide=1)

<details>
<summary>Lösung</summary>

Jeden Buchstaben um 4 Stellen zurück: W → S, G → C, L → H, Y → U, P → L, I → E. Der Klartext ist **SCHULE**.

</details>

**3. Schlüssel finden.** Aus dem Klartextbuchstaben E wird B. Welcher Schlüssel wurde benutzt? Dreh die Scheibe, bis unter dem E das B steht: [Zur Kontrolle](?mode=scheibe&k=0&bu=E&_hide=1)

<details>
<summary>Lösung</summary>

E = 4, B = 1. 1 − 4 = −3. Das ist negativ, also 26 addieren: −3 + 26 = 23. Der Schlüssel ist **23**. Probe: 4 + 23 = 27, 27 − 26 = 1 = B.

</details>

**4. Text vorbereiten.** Bereite „Grüße an 3 Füße“ vor und verschlüssele mit k = 5. Was kann Eve trotzdem lesen? [Zur Kontrolle](?mode=text&k=5&t=Gr%C3%BC%C3%9Fe%20an%203%20F%C3%BC%C3%9Fe&_hide=1)

<details>
<summary>Lösung</summary>

Vorbereitet: **GRUESSE AN 3 FUESSE**. Geheimtext: **LWZJXXJ FS 3 KZJXXJ**. Die Ziffer 3 bleibt lesbar. Auch die Wortlängen 7, 2, 1 und 6 sieht Eve. Außerdem stehen XX an beiden Stellen, wo im Klartext SS steht.

</details>

**5. Knacken.** Ein abgefangener Text wurde mit Caesar verschlüsselt. Probiere Schlüssel aus, bis ein Satz entsteht. Nenne Klartext und Schlüssel. [Zur Kontrolle](?mode=knacken&rn=3&_hide=1)

<details>
<summary>Lösung</summary>

Der Geheimtext lautet TYU AQJPU ISXBQUVJ QKV TUC MQHCUD TQSX. Mit dem Schlüssel **16** entsteht **DIE KATZE SCHLAEFT AUF DEM WARMEN DACH**. Hilfreich ist das erste Wort TYU: Ein kurzes Wort am Anfang ist oft DIE, DER oder DAS.

</details>

**Erhöhtes Niveau**

**6. Zweimal verschlüsseln.** HALLO wird erst mit k = 19, dann mit k = 12 verschlüsselt. Welcher einzelne Schlüssel ergibt denselben Geheimtext? Welcher zweite Schlüssel hätte den Klartext zurückgegeben? [Zur Kontrolle](?mode=sicher&th=doppelt&k=19&k2=12&bu=H&_hide=1)

<details>
<summary>Lösung</summary>

19 + 12 = 31, 31 − 26 = **5**. Aus HALLO wird MFQQT, genau wie mit k = 5. Zurück zum Klartext führt der zweite Schlüssel **7**, denn 19 + 7 = 26.

</details>

**7. ROT13.** Verschlüssele HALLO WELT mit k = 13 und dann noch einmal. Begründe, welche Schlüssel dieselbe Rechnung zum Ver- und Entschlüsseln erlauben. [Zur Kontrolle](?mode=text&k=13&t=HALLO%20WELT&_hide=1)

<details>
<summary>Lösung</summary>

Mit k = 13 wird HALLO WELT zu **UNYYB JRYG**. Noch einmal angewendet steht wieder HALLO WELT da. Damit zweimal Verschlüsseln den Klartext liefert, muss 2 · k durch 26 teilbar sein. Zwischen 0 und 25 gilt das nur für **k = 0** (ändert nichts) und **k = 13**.

</details>

**8. Schlüsselwort.** Verschlüssele BAUM mit dem Schlüsselwort-Alphabet zu TIGER. [Zur Kontrolle](?mode=tausch&sa=TIGERABCDFHJKLMNOPQSUVWXYZ&kw=TIGER&t=BAUM&_hide=1)

<details>
<summary>Lösung</summary>

Alphabet: TIGERABCDFHJKLMNOPQSUVWXYZ. B → I, A → T, U → U, M → K, also **ITUK**. Das U bleibt gleich. Bei einer beliebigen Substitution ist das erlaubt.

</details>

**9. Schlüsselraum.** Ein Rechner probiert 10⁹ Schlüssel pro Sekunde (Annahme). Wie lange dauert es höchstens, alle 26! Tauschtabellen zu probieren? Warum ist die Substitution trotzdem unsicher? [Zur Kontrolle](?mode=sicher&th=raum&rt=9&_hide=1)

<details>
<summary>Lösung</summary>

26! ≈ 4,03 · 10²⁶. Geteilt durch 10⁹ sind das etwa 4,03 · 10¹⁷ Sekunden, also rund **1,3 · 10¹⁰ Jahre** (ein Jahr hat etwa 3,16 · 10⁷ Sekunden). Im Mittel reicht die Hälfte. Unsicher ist sie trotzdem, weil Eve die Häufigkeiten nutzt und gar nicht alles probieren muss.

</details>

**10. Häufigkeit nutzen.** Der Geheimtext KPL ILLYLU ZJOTLJRLU ZLOY SLJRLY stammt von einem deutschen Satz. Bestimme den Schlüssel ohne alle zu probieren. Kann diese Methode auch schiefgehen? Prüfe mit ERRE QEK QEQEW EREREW. [Zur Kontrolle](?mode=knacken&gq=eigen&ct=KPL%20ILLYLU%20ZJOTLJRLU%20ZLOY%20SLJRLY&ht=1&_hide=1)

<details>
<summary>Lösung</summary>

Am häufigsten ist L (9-mal). Steht L für E, ist k = 11 − 4 = **7**. Der Klartext lautet DIE BEEREN SCHMECKEN SEHR LECKER.

Beim zweiten Text ist E am häufigsten (8-mal). Stünde es für E, wäre k = 0, und das ergibt keinen Sinn. Richtig ist k = 4: **ANNA MAG MAMAS ANANAS**. Hier ist A häufiger als E. Kurze und ungewöhnliche Texte passen nicht zur Statistik.

</details>

**11. Kleines Alphabet.** Eine Sprache hat nur die Buchstaben A, B, C, D, E. Wie viele Tauschtabellen gibt es? Wie viele Caesar-Schlüssel, die etwas ändern? [Zum Vergleich: Tauschtabelle mit 26 Buchstaben](?mode=tausch&_hide=1)

<details>
<summary>Lösung</summary>

Tauschtabellen: 5 · 4 · 3 · 2 · 1 = 5! = **120**. Eine davon ändert nichts, also 119, die etwas ändern. Caesar mit 5 Buchstaben hat nur die Schlüssel 1 bis 4, also **4**. Jede Verschiebung ist eine der 120 Tabellen.

</details>

**12. Kerckhoffs.** Eine Gruppe sagt: „Unser Verfahren ist sicher, weil wir es geheim halten.“ Nimm Stellung. [Eve kennt nur den Geheimtext](?mode=sicher&th=kerck&vf=caesar&wi=nichts&_hide=1)

<details>
<summary>Lösung</summary>

Ein Geheimnis um das Verfahren hält selten lange. Mitglieder verlassen die Gruppe, Geräte gehen verloren, Geheimtexte werden untersucht. Ist das Verfahren bekannt, muss man alles neu erfinden. Außerdem hat niemand Unabhängiges es geprüft. Besser ist ein öffentliches, geprüftes Verfahren mit geheimem Schlüssel, der sich leicht wechseln lässt.

</details>

## Unplugged: Scheibe basteln

**Material:** zwei Pappkreise (einer etwas kleiner), eine Musterbeutelklammer, Stifte.

1. Teile beide Kreise in 26 gleiche Stücke. Jedes Stück ist etwa 13,8 Grad breit. Eine Vorlage mit Markierungen hilft.
2. Schreibe außen auf den großen Kreis A bis Z im Uhrzeigersinn, ebenso auf den kleinen.
3. Lege den kleinen Kreis in die Mitte und befestige beide mit der Klammer.
4. Drehe den kleinen Kreis, bis unter dem A des großen der Schlüsselbuchstabe steht.

**Ohne Basteln:** Zwei Streifen Papier mit dem Alphabet reichen. Schreibe den inneren Streifen zweimal hintereinander und verschiebe ihn.

**Spiel:** Paare schreiben eine kurze Nachricht, verschlüsseln sie und tauschen sie. Eine dritte Person ist Eve und darf alle Schlüssel probieren. Wie lange braucht sie?

## Für Lehrkräfte

**Einsatz:** Caesar eignet sich als Einstieg in die Kryptologie. Man braucht nur das Alphabet und etwas Addition. Die Rechnung mit mod 26 kann später folgen.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Allgemein formuliert fördert die Simulation das Anwenden und Analysieren von Algorithmen, das Darstellen von Daten, das Argumentieren über Sicherheit und das Bewerten von Schutzmaßnahmen im Umgang mit Daten.

**Verlauf:**

| Phase | Inhalt | Material |
|---|---|---|
| Einstieg | Wie schickt man eine geheime Nachricht? Begriffe klären | Chiffrierscheibe, Unplugged-Scheibe |
| Erarbeitung 1 | Verschlüsseln und entschlüsseln, Nummern | „Ver- und Entschlüsseln“, Aufgaben 1 bis 4 |
| Erarbeitung 2 | Angriff: Brute Force | „Knacken“, Aufgabe 5 |
| Vertiefung 1 | Substitution, Häufigkeiten | „Beliebige Substitution“, Aufgaben 8 bis 11 |
| Vertiefung 2 | Sicherheit, Kerckhoffs | „Wie sicher?“, Aufgaben 6, 7 und 12 |
| Sicherung | Vergleich der Verfahren | „Üben“ |

**Typische Fehlvorstellungen:**

| Fehlvorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Ein großer Schlüsselraum bedeutet sicher.“ | Die Substitution hat 26! Schlüssel und ist trotzdem über Häufigkeiten angreifbar. | [Schlüsselräume](?mode=sicher&th=raum) |
| „Zweimal verschlüsseln ist doppelt so sicher.“ | Zwei Verschiebungen sind wieder eine Verschiebung. | [Zweimal verschlüsseln](?mode=sicher&th=doppelt&k=4&k2=11&bu=A) |
| „Ein geheimes Verfahren ist das Beste.“ | Geheim bleiben muss nur der Schlüssel. | [Was weiß Eve?](?mode=sicher&th=kerck&vf=modern&wi=verfahren) |
| „Codieren und Verschlüsseln sind dasselbe.“ | Codieren ändert die Darstellung ohne Geheimnis. | Abschnitt „Worum geht es?“ |
| „Leerzeichen und Zahlen spielen keine Rolle.“ | Sie verraten Wortlängen und Werte. | [Ziffern und Wörter](?mode=text&k=4&t=TREFFEN%20UM%2015%20UHR) |
| „Der Schlüssel 26 macht es besonders geheim.“ | 26 Stellen verschieben ändert nichts, wie 0. | [Scheibe mit Schlüssel 0](?mode=scheibe&k=0) |

**Grenzen der Simulation:** Das Alphabet hat nur 26 Buchstaben. Die Häufigkeitswerte sind Durchschnitte aus Textsammlungen; kurze Texte weichen ab. Die Zahl der Versuche pro Sekunde ist eine Annahme. „Sicher“ in „Wie sicher?“ ist vereinfacht: Es ist kein praktikabler Angriff bekannt und der Schlüssel ist zufällig und lang genug.

**Differenzierung:** Die Aufgaben 1 bis 5 sind Grundniveau, 6 bis 12 erhöhtes Niveau. Zur Unterstützung dienen die Scheibe, die Nummern (A = 0) und die Schrittfolge. Stärkere Gruppen untersuchen die Häufigkeitsanalyse an eigenen Texten. Die Links tragen die Einstellungen und lassen sich direkt verteilen. Achte darauf, dass die Texte keine privaten Angaben enthalten.
