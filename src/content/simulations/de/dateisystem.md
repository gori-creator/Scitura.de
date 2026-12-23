---
description: "Dateien im Ordnerbaum finden, absolute und relative Pfade lesen und gehen, Ordner verschieben, Verweise prüfen und Dateitypen an der Endung erkennen."
---

## Wo liegt meine Datei?

Du hast ein Foto gespeichert und findest es nicht mehr. Der Computer weiß genau, wo es liegt. Du kannst das auch lernen.

Eine **Datei** ist ein gespeicherter Inhalt mit einem Namen, zum Beispiel ein Foto oder ein Text. Ein **Ordner** hält Dateien und andere Ordner zusammen. So entsteht ein **Baum**: Von oben verzweigt er sich immer weiter. Ganz oben steht die **Wurzel**. Sie enthält alles andere und wird `/` geschrieben. Jeder andere Eintrag liegt in genau einem Ordner.

Ein **Pfad** ist eine Wegbeschreibung. Er nennt die Ordner der Reihe nach, getrennt durch `/`.

- Ein **absoluter** Pfad beginnt an der Wurzel, also mit `/`. Beispiel: `/schule/bio/bilder/hund.jpg`.
- Ein **relativer** Pfad beginnt in dem Ordner, in dem du gerade bist. Beispiel: `bilder/hund.jpg`. Zwei Punkte `..` heißen: einen Ordner nach oben.

[Ordner öffnen](?mode=baum&bt=schule&bs=b&bg=liste) · [Zwei Pfade vergleichen](?mode=pfad&bt=schule&ps=n&pz=h) · [Selbst gehen](?mode=gehen&gq=1) · [Ordner verschieben](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel) · [Dateitypen](?mode=typen&yi=1) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Ordnerbaum:** Wähle das „Beispiel“ Schule oder Spiel und die „Darstellung“ Liste oder Baum. Tippe einen Ordner an, um ihn zu öffnen. Daneben oder darunter stehen Pfad und Inhalt.
- **Pfade:** Tippe im Baum ein Ziel an. Mit „Antippen setzt“ wählst du stattdessen den Startordner. „Start in den Zielordner legen“ verschiebt den Start.
- **Selbst gehen:** Acht Aufträge. Setze den Pfad mit den Knöpfen zusammen oder schreibe ihn bei „Dein Pfad“. „Zurück“ nimmt einen Teil weg, „Pfad löschen“ beginnt neu, „Nächster Auftrag“ geht weiter.
- **Verschieben:** Wähle bei „Was?“ und „Wohin?“, was umzieht. Bei „Aktion“ wählst du verschieben oder kopieren, bei „Verweis im Dokument“ relativ oder absolut.
- **Dateitypen:** Zwölf Dateinamen. Tippe die passende Art an. „Nächste Karte“ geht weiter, „Antworten löschen“ beginnt neu.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Ordnerbaum

Im Beispiel „Schule“ liegen in der Wurzel die drei Ordner `schule`, `musik` und `fotos`. In `schule` liegen `mathe` und `bio`. Insgesamt sind es 8 Ordner und 10 Dateien.

Die **Tiefe** eines Eintrags ist die Zahl der Schritte von der Wurzel. Die Wurzel hat die Tiefe 0. `/schule/bio/bilder/hund.jpg` hat die Tiefe 4, denn der Pfad hat vier Namen.

Zwei Dateien dürfen gleich heißen, wenn sie in verschiedenen Ordnern liegen. Ihre Pfade sind dann verschieden. Im selben Ordner geht das nicht.

[Ordner bio](?mode=baum&bt=schule&bs=b&bg=liste) · [Alles als Baum](?mode=baum&bt=schule&bs=h&bg=baum) · [Ordner eines Spiels](?mode=baum&bt=spiel&bs=g&bg=baum)

## Pfade

Ein relativer Pfad hängt davon ab, wo du startest. Der absolute Pfad bleibt gleich.

| Startordner | relativer Pfad zu `hund.jpg` |
|---|---|
| `/schule/bio` | `bilder/hund.jpg` |
| `/schule/bio/bilder` | `hund.jpg` |
| `/musik/band` | `../../schule/bio/bilder/hund.jpg` |

So findest du einen relativen Pfad: Gehe mit `..` nach oben, bis zu dem Ordner, der Start und Ziel gemeinsam enthält. Gehe dann nach unten bis zum Ziel. Liegt das Ziel unter dem Start, brauchst du kein `..`.

Ein einzelner Punkt `.` heißt „hier“. In der Wurzel gibt es nichts darüber: Dort führt `..` wieder zur Wurzel.

[Nur abwärts](?mode=pfad&bt=schule&ps=b&pz=h) · [Quer durch den Baum](?mode=pfad&bt=schule&ps=n&pz=h) · [Nur aufwärts](?mode=pfad&bt=schule&ps=i&pz=s)

## Selbst gehen

Jeder Teil des Pfads ist ein Schritt im Baum. Du siehst sofort, wo du stehst. Gibt es einen Namen nicht, sagt die Simulation das. In einer Datei kannst du nicht weitergehen.

Achte darauf, ob der Auftrag einen relativen oder einen absoluten Pfad verlangt. Es gibt auch Umwege, die ankommen. Dann steht da, dass es noch kürzer geht.

[Auftrag 2 ausprobieren](?mode=gehen&gq=2&gt=bilder/hund.jpg) · [Ein Fehler zum Ansehen](?mode=gehen&gq=2&gt=katze.jpg) · [Auftrag 7 im Spiel](?mode=gehen&gq=7)

## Verschieben

Beim **Verschieben** zieht ein Eintrag um. Sein Pfad ändert sich, sein Inhalt nicht. Beim **Kopieren** bleibt das Original und eine zweite Datei entsteht.

Im Beispiel gibt es das Dokument `vortrag.html`. Darin steht ein **Verweis** auf das Bild `hund.jpg`. Ein Verweis nennt den Pfad zu einer anderen Datei. Ein relativer Verweis gilt ab dem Ordner, in dem das Dokument liegt.

| Was zieht um? | relativer Verweis | absoluter Verweis |
|---|---|---|
| der ganze Ordner `bio` | stimmt | kaputt |
| nur `vortrag.html` | kaputt | stimmt |
| nur `hund.jpg` | kaputt | kaputt |
| der Ordner `bilder` | kaputt | kaputt |

[Ordner bio](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel) · [Nur das Dokument](?mode=verschieben&vm=v&vt=m&va=verschieben&vl=rel) · [Absoluter Verweis](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=abs) · [Bild kopieren](?mode=verschieben&vm=h&vt=o&va=kopieren&vl=rel)

Beim Kopieren bleibt das Original unverändert. Kopierst du den ganzen Ordner `bio`, zeigt der relative Verweis der Kopie auf die Kopie des Bildes. Ein absoluter Verweis in der Kopie zeigt weiter auf das alte Bild.

## Dateitypen

Die **Endung** ist der Teil nach dem letzten Punkt, zum Beispiel `.jpg`. Sie sagt, welches Programm die Datei öffnen soll. Nur die letzte Endung zählt.

| Art | Beispiele für Endungen |
|---|---|
| Dokument | `.txt`, `.pdf`, `.docx`, `.html` |
| Bild | `.jpg`, `.png`, `.svg` |
| Ton | `.mp3`, `.wav` |
| Video | `.mp4`, `.webm` |
| Programm | `.exe`, `.py` |
| Archiv | `.zip` |

Ein **Archiv** packt viele Dateien in eine. Benennst du eine Datei um, ändert sich nur ihr Name. Aus `text.txt` wird durch `text.jpg` kein Bild.

Vorsicht bei `rechnung.pdf.exe`: Das ist ein Programm. Manche Systeme blenden die letzte Endung aus. Dann sieht man nur `rechnung.pdf`. Betrüger nutzen das. Öffne solche Anhänge nicht. [Die Karte ansehen](?mode=typen&yi=6) · Mehr dazu bei [Gefahren erkennen: Phishing und Schutzziele](../../kryptologie-und-sicherheit/phishing-und-schutzziele/).

## Grenzen und Vertiefung

**Andere Schreibweisen.** Die Simulation schreibt Pfade mit `/`, wie bei Linux, macOS und im Web. Windows trennt mit `\` und beginnt mit einem Laufwerk wie `C:`, zum Beispiel `C:\schule\bio\hund.jpg`. Die Idee ist dieselbe. Auf einer Webseite meint ein `/` am Anfang die Wurzel der Website, nicht die des ganzen Computers.

**Groß und klein.** Bei manchen Systemen sind `Hund.jpg` und `hund.jpg` zwei verschiedene Dateien, bei anderen nicht. Schreibe Namen darum immer gleich.

**Verknüpfungen.** Manche Systeme können eine Datei an zwei Stellen zeigen. Das zeigt die Simulation nicht.

**Schnelles Verschieben.** Bleibt eine Datei auf demselben Datenträger, ändert sich meist nur ihr Eintrag im Baum. Die Daten selbst bleiben liegen. Beim Kopieren werden sie normalerweise noch einmal geschrieben. Wie viel Platz sie brauchen, zeigt [Bit, Byte und Datenmengen](../datenmengen/).

**Handys** zeigen oft Alben und Listen statt Ordner. Trotzdem liegt dahinter ein Ordnerbaum.

**Andere Bäume.** Auch in Programmen gibt es Bäume, zum Beispiel [binäre Suchbäume](../../datenstrukturen-algorithmen/binaere-suchbaeume/).

### Für Ältere: In Python nachprüfen

Das Modul `posixpath` rechnet mit Pfaden, ohne dass es die Dateien geben muss. `join` hängt Teile an, `normpath` räumt `..` auf, `relpath` findet den relativen Pfad.

```python
import posixpath

def absolut(start, weg):
    return posixpath.normpath(posixpath.join(start, weg))

def relativ(start, ziel):
    return posixpath.relpath(ziel, start)

print(absolut("/schule/bio", "bilder/hund.jpg"))
print(absolut("/musik/band", "../../schule/mathe/formeln.pdf"))
print(absolut("/", ".."))
print(relativ("/schule/bio", "/schule/bio/bilder/hund.jpg"))
print(relativ("/musik/band", "/schule/mathe/formeln.pdf"))
```

```text
/schule/bio/bilder/hund.jpg
/schule/mathe/formeln.pdf
/
bilder/hund.jpg
../../schule/mathe/formeln.pdf
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Die Datei liegt einfach auf dem Computer.“ | Sie liegt an genau einem Platz im Baum. |
| „Der Pfad gehört fest zur Datei.“ | Nach dem Verschieben hat derselbe Inhalt einen neuen Pfad. |
| „Der relative Pfad ist überall gleich.“ | Er hängt vom Startordner ab. |
| „`..` geht zur Wurzel.“ | Es geht genau einen Ordner nach oben. |
| „Ein Ordner zieht um, also sind alle Verweise kaputt.“ | Relative Verweise innerhalb des Ordners stimmen weiter. |
| „Aus `.txt` wird durch Umbenennen ein Bild.“ | Der Inhalt bleibt Text. |
| „`rechnung.pdf.exe` ist ein Dokument.“ | Es ist ein Programm, denn nur die letzte Endung zählt. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Katze.** Wie lautet der absolute Pfad von `katze.jpg`? Wie viele Schritte sind es von der Wurzel? [Zur Aufgabe](?mode=baum&bt=schule&bs=k&bg=liste&_hide=1)

<details><summary>Lösung</summary>

`/schule/bio/bilder/katze.jpg`, also **4 Schritte**.

</details>

**2. Fotos zählen.** Wie viele Dateien liegen im Ordner `fotos`, auch tiefer im Baum? [Zur Aufgabe](?mode=baum&bt=schule&bs=o&bg=baum&_hide=1)

<details><summary>Lösung</summary>

**3 Dateien:** `strand.jpg` und `berge.jpg` im Unterordner `ferien` und `klasse.jpg`. Direkt in `fotos` liegen nur ein Ordner und eine Datei.

</details>

**3. Erst vorhersagen.** Du bist in `/schule/bio`. Ziel ist `hund.jpg`. Schreibe den absoluten und den relativen Pfad auf. [Zur Aufgabe](?mode=pfad&bt=schule&ps=b&pz=h&_hide=1)

<details><summary>Lösung</summary>

Absolut: `/schule/bio/bilder/hund.jpg`. Relativ: `bilder/hund.jpg`. Es geht nur abwärts, `..` kommt nicht vor.

</details>

**4. Zum Vortrag.** Gehe den Auftrag 3 selbst. Du bist im Ordner `bilder` und suchst `vortrag.html`. [Zur Aufgabe](?mode=gehen&gq=3&_hide=1)

<details><summary>Lösung</summary>

`../vortrag.html`. Erst einen Ordner nach oben zu `bio`, dort liegt die Datei.

</details>

**5. Zwei Karten.** Welche Art ist `urlaub.png`, welche ist `fotos.zip`? Die zweite ist die Karte 5. [Zur Aufgabe](?mode=typen&yi=2&_hide=1)

<details><summary>Lösung</summary>

`urlaub.png` ist ein **Bild**. `fotos.zip` ist ein **Archiv**: Darin stecken viele Dateien, zusammengepackt in einer.

</details>

**6. Kopie.** Das Bild `hund.jpg` wird nach `fotos` kopiert. Findet der relative Verweis in `vortrag.html` sein Bild noch? [Zur Aufgabe](?mode=verschieben&vm=h&vt=o&va=kopieren&vl=rel&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Beim Kopieren bleibt das Original in `bilder`. Der Verweis zeigt weiter darauf.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Start ist `/musik/band`, Ziel `hund.jpg`. Wie oft steht `..` im relativen Pfad? [Zur Aufgabe](?mode=pfad&bt=schule&ps=n&pz=h&_hide=1)

<details><summary>Lösung</summary>

**Zweimal:** `../../schule/bio/bilder/hund.jpg`. Der gemeinsame Ordner ist die Wurzel.

</details>

**8. Zu den Bergen.** Bearbeite den Auftrag 8: Von `/musik/band` zum Bild `berge.jpg`, relativ. [Zur Aufgabe](?mode=gehen&gq=8&_hide=1)

<details><summary>Lösung</summary>

`../../fotos/ferien/berge.jpg`. Zweimal nach oben, dann in `fotos` und `ferien`.

</details>

**9. Erst vorhersagen.** Der Ordner `bio` zieht nach `musik` um. Stimmt ein relativer Verweis danach? Und ein absoluter? Stelle danach „Verweis im Dokument“ um und prüfe. [Zur Aufgabe](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel&_hide=1)

<details><summary>Lösung</summary>

Der **relative** Verweis stimmt: Dokument und Bild ziehen zusammen um. Der **absolute** Verweis nennt den alten Ort und ist kaputt. Richtig wäre `/musik/bio/bilder/hund.jpg`.

</details>

**10. Nur das Dokument.** `vortrag.html` allein zieht nach `mathe` um. Stimmt der relative Verweis noch? Wie müsste er lauten? [Zur Aufgabe](?mode=verschieben&vm=v&vt=m&va=verschieben&vl=rel&_hide=1)

<details><summary>Lösung</summary>

**Nein.** In `mathe` gibt es keinen Ordner `bilder`. Richtig wäre `../bio/bilder/hund.jpg`.

</details>

**11. Zwei Fallen.** Ordne `rechnung.pdf.exe` ein. Ordne danach `hund.jpg.txt` auf Karte 7 ein. [Zur Aufgabe](?mode=typen&yi=6&_hide=1)

<details><summary>Lösung</summary>

`rechnung.pdf.exe` ist ein **Programm**: nicht öffnen. `hund.jpg.txt` ist ein **Dokument** (Text). Es zählt nur die letzte Endung.

</details>

**12. Weit nach oben.** Du bist in `/schule/bio/bilder`. Wie kommst du mit einem relativen Pfad zu `lied.mp3`? [Zur Aufgabe](?mode=pfad&bt=schule&ps=i&pz=a&_hide=1)

<details><summary>Lösung</summary>

`../../../musik/lied.mp3`. Dreimal nach oben bis zur Wurzel, dann in `musik`.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Wer Ordner ordnet, findet seine Sachen wieder. Webseiten verweisen mit Pfaden auf ihre Bilder. Ziehst du ein Projekt um, müssen diese Verweise noch stimmen. Auch Programme in Python lesen Dateien über Pfade. Und wer Endungen kennt, fällt auf gefährliche Anhänge seltener herein.

## Unplugged

**Klassenbaum:** Jede Person steht für einen Ordner oder eine Datei und hält ein Namensschild. Wer in einem Ordner liegt, legt der Person darüber eine Hand auf die Schulter. Eine weitere Person geht den Baum ab und ruft den absoluten Pfad.

**Wege beschreiben:** Zeichnet euren Schulrucksack als Baum. Eine Person nennt Start und Ziel, die andere schreibt den relativen Pfad mit `..` auf. Prüft gemeinsam, indem ihr den Weg mit dem Finger nachfahrt.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 8. Vorwissen ist nicht nötig. Die Simulation bereitet Bäume und Verweise in Webseiten vor.

**Lernziele:**

1. Erklären, dass Ordner und Dateien einen Baum mit einer Wurzel bilden.
2. Den absoluten Pfad einer Datei angeben und lesen.
3. Mit einem relativen Pfad, auch mit `..`, zu einer Datei gehen.
4. Vorhersagen, ob ein Verweis nach dem Verschieben oder Kopieren noch stimmt.
5. An der Endung den Dateityp erkennen und erklären, dass Umbenennen den Inhalt nicht ändert.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (15 min): Klassenbaum, dann Aufgaben 1 und 2.
2. Pfade (25 min): Aufgaben 3, 4, 7, 8 und 12.
3. Verschieben (25 min): erst vermuten, dann Aufgaben 6, 9 und 10.
4. Dateitypen (15 min): Aufgaben 5 und 11.
5. Abschluss (10 min): Üben.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Aufgaben 1 bis 6. Schnelle Gruppen rechnen mit dem Python-Programm eigene Pfade nach.

**Typische Schwierigkeiten:** Der Pfad wird für eine feste Eigenschaft der Datei gehalten. `..` wird als Sprung zur Wurzel verstanden. Der relative Verweis wird vom falschen Ordner aus gelesen. Die Endung wird für den Inhalt gehalten.

**Hinweis zum Modell:** Die beiden Ordnerbäume sind erfunden. Alle Namen sind klein und ohne Leerzeichen geschrieben. Die Schreibweise folgt Linux, macOS und dem Web.
