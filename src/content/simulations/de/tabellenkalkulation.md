---
description: "Formeln mit Zellbezügen schreiben, mit und ohne $ kopieren, mit WENN entscheiden, Datenflüsse verfolgen und ein passendes Diagramm wählen."
---

## Rechnet die Tabelle selbst?

Am Pausenkiosk kostet eine Brezel 1,50 €. Du verkaufst 4 Stück. Die Tabelle soll das ausrechnen. Ändert sich die Anzahl, soll sich das Ergebnis mitändern.

Eine **Tabellenkalkulation** ist eine Tabelle, die rechnet. Sie besteht aus **Zellen**. Jede Zelle hat eine **Adresse**: erst die Spalte als Buchstabe, dann die Zeile als Zahl. `B2` liegt in Spalte B und Zeile 2.

In einer Zelle steht eine Zahl, ein Text oder eine **Formel**. Eine Formel beginnt mit `=`. Du siehst in der Zelle meist nur den **Wert**, also das Ergebnis der Formel.

`=B2*C2` bedeutet: Nimm den Wert aus `B2` mal den Wert aus `C2`. So ein Verweis auf eine andere Zelle heißt **Zellbezug**.

[Tabelle öffnen](?mode=tabelle&ts=kiosk&tz=D2) · [Formel kopieren](?mode=kopieren&kf=kiosk&kd=frei&kz=D4) · [Selbst schreiben](?mode=schreiben&wn=1) · [WENN](?mode=wenn&is=punkte&io=ge&ig=50&iz=3) · [Datenfluss](?mode=fluss&ff=versand&fs=0) · [Diagramm](?mode=diagramm&dd=geld&da=kreis&di=1) · [Üben](?mode=ueben&qn=1)

## Die sieben Ansichten

- **Tabelle:** Tippe eine Zelle an. Wähle bei „Beispiel“ Pausenkiosk, Weitsprung oder Wetter. Ändere den Inhalt im Feld „Inhalt der Zelle“. „Änderungen zurücknehmen“ stellt alles wieder her.
- **Kopieren:** Tippe eine leere Zelle an. Dorthin wird die Formel kopiert. Wähle bei „Fester Teil im zweiten Bezug“, was stehen bleibt. „In alle Zellen kopieren“ füllt alle Zellen, die die Formel brauchen.
- **Selbst schreiben:** Acht Aufträge. Schreibe die Formel in „Deine Formel“. „Lösung einsetzen“ zeigt eine mögliche Formel, „Nächster Auftrag“ geht weiter.
- **WENN:** Tippe eine Zeile an. Ändere „Vergleich“ und „Grenze“.
- **Datenfluss:** Wähle eine „Formel“. „Nächster Schritt“ schickt die Daten durch die Funktionen.
- **Diagramm:** Wähle „Daten“ und „Diagrammart“. Tippe einen Wert an und ändere ihn bei „Wert“.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Tabelle

Im Kiosk steht in jeder Zeile eine Ware. Der Betrag ist Preis mal Anzahl. Unten stehen zwei Summen.

| Zelle | Inhalt | Wert |
|---|---|---|
| `D2` | `=B2*C2` | 6,00 € |
| `D3` | `=B3*C3` | 8,00 € |
| `C6` | `=SUMME(C2:C5)` | 29 |
| `D6` | `=SUMME(D2:D5)` | 26,00 € |

`C2:C5` ist ein **Bereich**: alle Zellen von `C2` bis `C5`. Funktionen rechnen mit ganzen Bereichen.

`SUMME` addiert, `MITTELWERT` bildet den Durchschnitt. `MAX` und `MIN` finden die größte und die kleinste Zahl. `ANZAHL` zählt die Zahlen.

`MITTELWERT`, `MAX`, `MIN` und `ANZAHL` übergehen leere Zellen und Texte. Rechnest du dagegen direkt mit einer leeren Zelle, zählt sie als 0.

Es gilt **Punkt vor Strich**: `=2+3*4` ergibt 14, `=(2+3)*4` ergibt 20.

Ändere eine Zahl: Alle Formeln, die sie benutzen, rechnen sofort neu. Die Formeln selbst bleiben gleich.

Geht etwas schief, erscheint eine Meldung. `#DIV/0!`: Es wird durch 0 geteilt. `#WERT!`: Es wird mit Text gerechnet. `#BEZUG!`: Ein Bezug zeigt aus der Tabelle hinaus. `#ZIRKEL!`: Die Formel braucht ihr eigenes Ergebnis.

[Brezel: 5 statt 4](?mode=tabelle&ts=kiosk&tz=D2&ta=C2%3D5) · [Text statt Zahl](?mode=tabelle&ts=kiosk&tz=D3&ta=C3%3Ddrei) · [Weitsprung: bester Sprung](?mode=tabelle&ts=sport&tz=E2) · [Wetter: Mittelwert](?mode=tabelle&ts=wetter&tz=E1)

## Kopieren

Du willst `=B2*C2` nicht für jede Zeile neu tippen. Kopiere die Formel. Dabei **wandern die Bezüge mit**. Ein solcher Bezug heißt **relativ**.

Beispiel: Von `D2` zwei Zeilen tiefer nach `D4` wird daraus `=B4*C4`. Eine Spalte weiter nach `E2` wird daraus `=C2*D2`.

Manchmal soll ein Bezug stehen bleiben. Beim Rabatt steht der Faktor 0,8 nur in `E1`. Ein `$` hält den Teil fest, der direkt dahinter steht. Mit Geld hat das Zeichen hier nichts zu tun.

| Schreibweise | Was bleibt fest? |
|---|---|
| `E1` | nichts (relativ) |
| `$E1` | die Spalte |
| `E$1` | die Zeile |
| `$E$1` | Spalte und Zeile (absolut) |

Ohne `$` wird aus `=B2*E1` in Zeile 3 die Formel `=B3*E2`. `E2` ist leer, also kommt 0 heraus. Mit `$E$1` bleibt der Faktor, wo er ist.

Beim Einmaleins braucht man zwei halb feste Bezüge: `=$A2*B$1`. Die Zahl links kommt immer aus Spalte A, die Zahl oben immer aus Zeile 1.

[Preis mal Anzahl](?mode=kopieren&kf=kiosk&kd=frei&kz=D4) · [Rabatt: Es fehlt ein `$`](?mode=kopieren&kf=rabatt&kd=frei&kz=C3&kv=1) · [Rabatt: Zelle festgehalten](?mode=kopieren&kf=rabatt&kd=beide&kz=C3&kv=1) · [Einmaleins](?mode=kopieren&kf=reihe&kd=zeile&kz=D4&kv=1)

## Selbst schreiben

Jetzt schreibst du die Formeln selbst. Funktionsnamen darfst du auf Deutsch oder Englisch tippen. Zwischen den Angaben steht im Deutschen ein Semikolon.

Eine Zahl reicht nicht. Die Formel wird auch mit **anderen Daten** geprüft. Wer nur `=38` tippt, bekommt eine Meldung: Der Wert stimmt gerade, aber nicht mehr, wenn sich die Zahlen ändern. Benutze darum Zellbezüge.

[Auftrag 1](?mode=schreiben&wn=1) · [Nur die Zahl](?mode=schreiben&wn=5&wt=%3D38) · [Mit Bezügen](?mode=schreiben&wn=5&wt=%3DE1-B2*C2) · [Auftrag 8: Runden](?mode=schreiben&wn=8)

## WENN

Mit `WENN` trifft eine Zelle eine Entscheidung.

`=WENN(B2>=50;"ja";"nein")`

Zuerst kommt die **Bedingung**, dann der **Dann-Wert**, dann der **Sonst-Wert**. Texte stehen in Anführungszeichen.

| Punkte | Bedingung `>=50` | Ergebnis |
|---|---|---|
| 72 | wahr | ja |
| 50 | wahr | ja |
| 49 | falsch | nein |

Die Vergleiche heißen `=`, `<>` (ungleich), `<`, `<=`, `>` und `>=`. Achte auf die Grenze: Bei `>=` zählt 50 mit, bei `>` nicht. Jede Zelle prüft nur ihre **eigene Zeile**.

[Genau auf der Grenze](?mode=wenn&is=punkte&io=ge&ig=50&iz=3) · [Schirm mitnehmen?](?mode=wenn&is=regen&io=ge&ig=2&iz=4) · [Versandkosten](?mode=wenn&is=versand&io=ge&ig=30&iz=5)

## Datenfluss

Funktionen lassen sich **verketten**. Das Ergebnis der inneren Funktion ist die Eingabe der äußeren. Ein **Datenflussdiagramm** zeigt das mit Kästen und Pfeilen.

Bei `=WENN(SUMME(B2:B4)>=30;0;4)` passiert das der Reihe nach:

1. `SUMME` addiert 12, 5 und 8. Ergebnis: 25.
2. Der Vergleich prüft 25 ≥ 30. Ergebnis: falsch.
3. `WENN` wählt den Sonst-Wert. Ergebnis: 4.

Bei „eigene“ schreibst du selbst eine Formel. Das Bild fasst höchstens fünf Eingaben.

[Versand](?mode=fluss&ff=versand&fs=0) · [Rabatt](?mode=fluss&ff=rabatt&fs=0) · [Einkauf](?mode=fluss&ff=einkauf&fs=0) · [Eigene Formel](?mode=fluss&ff=eigen&fe=%3D%28B2%2BB3%29*C4&fs=0)

## Diagramm

Dieselben Zahlen kannst du verschieden zeichnen. Welche Art passt, hängt von der Frage ab.

**Säulen** eignen sich für Vergleiche, etwa ausgeliehene Bücher je Klasse. Eine **Linie** zeigt einen Verlauf, etwa die Temperatur im Lauf der Woche. Ein **Kreis** zeigt Anteile an einem Ganzen, etwa die Ausgaben im Monat.

Zwischen den Klassen 7a und 7b gibt es keine Zwischenwerte. Darum passt dort keine Linie.

Bei Säulen solltest du auf die Achse achten. Beginnt sie **nicht bei 0**, wirken kleine Unterschiede riesig. Probiere den Schalter „Achse beginnt bei 0“ aus.

[Ausgaben als Kreis](?mode=diagramm&dd=geld&da=kreis&di=1) · [Wetter als Linie](?mode=diagramm&dd=wetter&da=linie&di=1) · [Abgeschnittene Achse](?mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1)

Mehr zu Anteilen in Prozent beim [Prozentstreifen](../../../mathematik/zahlen-und-operationen/prozentstreifen/).

## Grenzen und Vertiefung

**Kleine Tabelle.** Hier gibt es wenige Funktionen, echte Programme haben Hunderte. Namen für Zellen, mehrere Tabellenblätter, Filter und Auswertungstabellen fehlen. Computer speichern Kommazahlen nicht immer ganz genau. Die Simulation zeigt höchstens zwei Stellen. **Andere Programme** schreiben Funktionen und Fehler manchmal etwas anders. Manche warnen bei einem Zirkelbezug, statt einen Fehler zu zeigen (Entwurf).

**Weiterlesen:** Große Datenmengen liegen oft in einer Datenbank: [Datenbanken abfragen mit SQL](../datenbanken-abfragen-mit-sql/). Tabellen kann man ordnen: [Sortierverfahren im Vergleich](../../datenstrukturen-algorithmen/sortieren/). `WENN` entspricht einer Verzweigung: [Programmieren Schritt für Schritt](../../algorithmen-programmierung/programmieren-schritt-fuer-schritt/) und [Struktogramm](../../algorithmen-programmierung/struktogramm/).

### Für Ältere: In Python nachbauen

Das Programm verschiebt Bezüge wie beim Kopieren. Ein `$` hält den Teil dahinter fest. Danach entscheidet es wie `WENN` über eine Liste. Es kennt nur die Spalten A bis Z.

```python
import re

def kopiere(formel, spalten, zeilen):
    def neu(t):
        fest_s, spalte, fest_z, zeile = t.groups()
        if not fest_s:
            spalte = chr(ord(spalte) + spalten)
        if not fest_z:
            zeile = str(int(zeile) + zeilen)
        return fest_s + spalte + fest_z + zeile
    return re.sub(r"(\$?)([A-Z])(\$?)(\d+)", neu, formel)

print(kopiere("=B2*C2", 0, 2))
print(kopiere("=B2*$E$1", 0, 2))
print(kopiere("=$A2*B$1", 2, 2))

# Wie WENN: jede Zeile entscheidet für sich
punkte = [72, 50, 49, 31, 88]
for zeile, wert in enumerate(punkte, start=2):
    ergebnis = "ja" if wert >= 50 else "nein"
    print(f"C{zeile}: {wert} -> {ergebnis}")
```

```text
=B4*C4
=B4*$E$1
=$A4*D$1
C2: 72 -> ja
C3: 50 -> ja
C4: 49 -> nein
C5: 31 -> nein
C6: 88 -> ja
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „In der Zelle steht das Ergebnis.“ | In der Zelle steht die Formel. Angezeigt wird ihr Wert. |
| „Ich kann das Ergebnis einfach eintippen.“ | Dann rechnet die Tabelle bei Änderungen nicht mit. |
| „Beim Kopieren bleibt die Formel gleich.“ | Relative Bezüge wandern mit. |
| „`$` hat etwas mit Geld zu tun.“ | Es hält Spalte oder Zeile fest. |
| „Eine leere Zelle wird beim Mittelwert als 0 gezählt.“ | `MITTELWERT` übergeht leere Zellen. |
| „`WENN` prüft alle Zeilen auf einmal.“ | Jede Zelle entscheidet für ihre eigene Zeile. |
| „Jedes Diagramm passt zu allen Daten.“ | Ein Kreis zeigt Anteile, eine Linie einen Verlauf. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Welcher Wert steht in `D3`? Schau auf die Formel und die Zellen. [Zur Aufgabe](?mode=tabelle&ts=kiosk&tz=D3&_hide=1)

<details><summary>Lösung</summary>

`=B3*C3` ist 0,80 € mal 10, also **8,00 €**.

</details>

**2. Ein Sprung fehlt.** Leas zweiter Sprung ist leer. Welcher Mittelwert steht in `F4`? [Zur Aufgabe](?mode=tabelle&ts=sport&tz=F4&_hide=1)

<details><summary>Lösung</summary>

(3,6 + 3,4) : 2 = **3,5**. `MITTELWERT` übergeht die leere Zelle.

</details>

**3. Spanne.** In `E5` steht die Spanne der Temperaturen. Rechne sie aus. [Zur Aufgabe](?mode=tabelle&ts=wetter&tz=E5&_hide=1)

<details><summary>Lösung</summary>

Höchster Wert 21, kleinster 12. 21 − 12 = **9**.

</details>

**4. Erst vorhersagen.** In `D2` steht `=B2*C2`. Die Formel wird nach `D5` kopiert. Wie lautet sie dort? [Zur Aufgabe](?mode=kopieren&kf=kiosk&kd=frei&kz=D5&_hide=1)

<details><summary>Lösung</summary>

`=B5*C5`. Beide Bezüge sind relativ und wandern drei Zeilen mit.

</details>

**5. Größer als 50.** Die Bedingung heißt jetzt `>50`. In wie vielen Zeilen steht „ja“? [Zur Aufgabe](?mode=wenn&is=punkte&io=gt&ig=50&iz=3&_hide=1)

<details><summary>Lösung</summary>

In **2 Zeilen** (72 und 88). Die 50 zählt bei `>` nicht mit.

</details>

**6. Rückgeld.** Jemand zahlt den Betrag in `E1` und kauft nur die Hefte. Schreibe die Formel für das Rückgeld in `E4`. [Zur Aufgabe](?mode=schreiben&wn=5&_hide=1)

<details><summary>Lösung</summary>

`=E1-B2*C2`. Das sind 50 − 3 · 4 = **38**.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** In `C2` steht `=B2*E1`. Die Formel wird bis `C5` kopiert. Was steht dann in `C3`, und warum? [Zur Aufgabe](?mode=kopieren&kf=rabatt&kd=frei&kz=C3&kv=1&_hide=1)

<details><summary>Lösung</summary>

In `C3` steht `=B3*E2`, der Wert ist **0**. Der Bezug auf den Faktor ist nach unten gewandert. `E2` ist leer.

</details>

**8. Welches Dollarzeichen?** Wie muss der zweite Bezug in `C2` heißen, damit er beim Kopieren nach unten stimmt? Prüfe deine Wahl mit „In alle Zellen kopieren“. [Zur Aufgabe](?mode=kopieren&kf=rabatt&kd=frei&kz=C4&_hide=1)

<details><summary>Lösung</summary>

`E$1` oder `$E$1`. Die Zeile 1 muss fest sein. `$E1` reicht nicht, denn dann wandert die Zeile.

</details>

**9. Einmaleins.** In `B2` steht `=$A2*B1`. Halte im zweiten Bezug das Richtige fest. Welcher Wert steht dann in `D4`? [Zur Aufgabe](?mode=kopieren&kf=reihe&kd=frei&kz=D4&_hide=1)

<details><summary>Lösung</summary>

Die Zeile muss fest: `=$A2*B$1`. In `D4` steht dann `=$A4*D$1`, also 6 · 4 = **24**.

</details>

**10. Versand.** Rechne die Formel Schritt für Schritt. Was kommt am Ende heraus? [Zur Aufgabe](?mode=fluss&ff=versand&fs=0&_hide=1)

<details><summary>Lösung</summary>

`SUMME` liefert 25. 25 ≥ 30 ist falsch. `WENN` liefert **4**.

</details>

**11. Gerundet.** Was liefert die Formel mit `MITTELWERT` und `RUNDEN`? Welche Funktion rechnet zuerst? [Zur Aufgabe](?mode=fluss&ff=mittel&fs=0&_hide=1)

<details><summary>Lösung</summary>

Zuerst `MITTELWERT`: (12 + 5 + 8) : 3 = 8,33… Danach `RUNDEN` auf eine Stelle: **8,3**.

</details>

**12. Erst vorhersagen.** Die Achse beginnt nicht bei 0. Wie viel Mal so hoch wie die niedrigste Säule sieht die höchste aus? Und wie viel Mal so groß ist der Wert wirklich? [Zur Aufgabe](?mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1&_hide=1)

<details><summary>Lösung</summary>

Die Achse beginnt bei 19. Sichtbar sind 8 und 2, also **4-mal** so hoch. Wirklich sind es 27 : 21, also etwa **1,3-mal** so groß.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Mit Tabellen planst du Taschengeld, Klassenfahrt oder Kiosk. Messwerte aus dem Unterricht wertest du schnell aus. Ändert sich eine Zahl, rechnet alles mit. Und du erkennst, wenn ein Diagramm mit abgeschnittener Achse täuscht.

## Unplugged

**Lebende Tabelle:** Legt ein Raster mit Zetteln auf den Boden. Beschriftet Spalten und Zeilen. Jede Person ist eine Zelle. Manche halten Zahlen, andere Formeln. Ändert eine Zahl. Wer muss neu rechnen?

**Formel wandert:** Schreibt `=B2*C2` auf ein Kärtchen. Legt es in Zeile 3, 4 und 5 und schreibt jedes Mal die neue Formel auf. Markiert danach einen Bezug mit `$` und wiederholt es.

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 9. Vorwissen sind die Grundrechenarten. Die Simulation bereitet Datenbanktabellen und Funktionen in Programmen vor.

**Lernziele:** Zellen mit Adresse benennen und Wert und Formel unterscheiden. Formeln mit Zellbezügen lesen und schreiben, auch mit `SUMME`, `MITTELWERT`, `MAX` und `MIN`. Vorhersagen, wie sich relative und absolute Bezüge beim Kopieren ändern. Mit `WENN` eine Entscheidung in einer Zelle treffen. Verkettete Funktionen als Datenfluss lesen und eine passende Diagrammart wählen.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (15 min): Lebende Tabelle, dann Aufgaben 1 bis 3. (2) Kopieren (25 min): Aufgaben 4 und 7 bis 9. (3) Eigene Formeln und WENN (20 min): Aufgaben 5 und 6, dann Aufträge in „Selbst schreiben“. (4) Datenfluss und Diagramm (20 min): Aufgaben 10 bis 12. (5) Abschluss (10 min): Üben.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Aufgaben 1 bis 6. Schnelle Gruppen erweitern das Python-Programm. **Typische Schwierigkeiten:** Wert und Formel werden verwechselt. Das `$` wird an der falschen Stelle gesetzt. Die Grenze bei `>` und `>=` wird übersehen.

**Hinweis zum Modell (Entwurf):** Alle Tabellen sind erfunden. Funktionsumfang und Fehlermeldungen sind vereinfacht. In echten Programmen können Namen und Verhalten etwas abweichen.
