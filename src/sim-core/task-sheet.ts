/**
 * Aufgabenkarte für die Ansicht „Üben“: Frage, Antworten als antippbare Felder
 * (oder ein großes Antwortfeld bei Rechenaufgaben), Rückmeldung, Lösungsweg und
 * die Punkte der ersten zehn Versuche. Gemeinsam für alle Simulationen, deren
 * Aufgaben über den Text-Parameter der Antwort laufen.
 *
 *   const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
 *   // in render():
 *   if (mode() === 'ueben') return sheet.draw(W, H, { … });
 *   sheet.leave();
 */
import { drawCard, measureSubText, roundRect, subText, withAlpha, type SubTextStyle } from './draw';
import { TapTarget, type Rect, type Surface } from './surface';
import type { ParamValues, SimContext } from './types';

export interface TaskSheetState {
  /** Nummer der Aufgabe */
  n: number;
  /** Erhöhtes Niveau? */
  advanced: boolean;
  /** Zusatz hinter dem Niveau, z. B. „erst vermuten“ */
  note?: string;
  question: string;
  /** Antworten zum Antippen; ohne sie erscheint das Antwortfeld */
  choices?: readonly string[] | null;
  /** Einheit hinter der eingegebenen Zahl */
  unit?: string;
  /** Eigener Hinweis zur Eingabe statt „Antwort unten eingeben …“ */
  how?: string;
  /** Eingabe, wie sie im Feld steht */
  answer: string;
  /** Eingabe war keine Zahl */
  badInput: boolean;
  /** Ergebnis der letzten Prüfung */
  verdict: boolean | null;
  tries: number;
  solution: string;
  score: { right: number; all: number };
  /** Bild zur Aufgabe (Formel, Molekül, Foto …), wird in das Rechteck gezeichnet */
  figure?: ((r: Rect) => void) | null;
}

/**
 * Leerzeichen, an denen nicht umgebrochen werden soll, durch geschützte ersetzen:
 * zwischen Zahl und Einheit („108,7 J/(mol·K)“), Zahl und Formel („3 Al₂O₃“) und
 * innerhalb gruppierter Zahlen („37 000“), dazu kurze Angaben wie „I = 9,00 A“.
 */
export function keepTogether(value: string): string {
  return value
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/(\d) (?=(?:%|‰|°C|K|[kMGmµnp]?(?:g|m|s|L|J|W|V|A|N|Pa|mol|Hz|eV|bar)|min|h|cm|dm|mm|kmol)(?:[²³]|[/·][^ ]*)?(?=[\s.,;:)?!]|$))/g, '$1\u00a0')
    .replace(/(^|[\s(])(\d{1,2}) (?=(?:[A-Z][a-z]?)+[₀-₉(])/g, '$1$2\u00a0')
    .replace(/(^|[\s(])(\p{L}[\p{L}₀-₉]{0,2}) ([=≈]) (?=[−-]?\d)/gu, '$1$2\u00a0$3\u00a0');
}

/** Text an Leerzeichen und Zeilenumbrüchen auf eine Breite umbrechen. */
export function wrapLines(value: string, maxW: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of keepTogether(value).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxW) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

const TEXT = {
  de: {
    task: 'Aufgabe',
    basic: 'Grundniveau',
    advanced: 'erhöhtes Niveau',
    tap: 'Tippe eine Antwort an, dann „Prüfen“.',
    type: 'Gib deine Antwort unten ein, dann „Prüfen“.',
    answer: 'Deine Antwort',
    bad: 'Bitte eine Zahl eingeben.',
    ok: 'Richtig!',
    no: 'Noch nicht. Versuch es noch einmal.',
    solution: 'Lösungsweg',
    later: 'Erscheint hier nach dem Prüfen.',
    score: (r: number, n: number) => `${r} von ${n} richtig`,
  },
  en: {
    task: 'Task',
    basic: 'Basic level',
    advanced: 'Advanced level',
    tap: 'Tap an answer, then “Check”.',
    type: 'Enter your answer below, then “Check”.',
    answer: 'Your answer',
    bad: 'Please enter a number.',
    ok: 'Correct!',
    no: 'Not yet. Try again.',
    solution: 'Solution',
    later: 'Appears here after checking.',
    score: (r: number, n: number) => `${r} of ${n} correct`,
  },
};

/**
 * Antwort, die das Blatt zeigt: Nach „Richtig!“ bleibt die gelöste Antwort stehen, auch wenn
 * im Eingabefeld danach etwas anderes steht. Sonst erschiene eine falsche Antwort als richtig.
 */
export function shownAnswer(solved: string | null, s: Pick<TaskSheetState, 'answer' | 'verdict'>): { answer: string; solved: string | null } {
  if (s.verdict !== true) return { answer: s.answer, solved: null };
  const keep = solved ?? s.answer;
  return { answer: keep, solved: keep };
}

export class TaskSheet {
  /** gelöste Antwort der aktuellen Aufgabe */
  private solved: string | null = null;
  private hits: Rect[] = [];
  private hovered = -1;
  private owner = false;

  constructor(
    private readonly ctx: Pick<SimContext<ParamValues>, 'theme' | 'lang' | 'setKeyTargets'>,
    private readonly surface: Surface,
    private readonly onPick: (index: number) => void,
  ) {
    new TapTarget(surface, {
      hit: (x, y) => {
        const i = this.hits.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
        return i < 0 ? null : String(i);
      },
      onTap: (id) => this.onPick(Number(id)),
      onHover: (id) => (this.hovered = id === null ? -1 : Number(id)),
    });
  }

  /** Beim Zeichnen anderer Ansichten aufrufen: nimmt die Antwortfelder und ihre Tastaturziele weg. */
  leave(): void {
    this.hits = [];
    if (this.owner) this.ctx.setKeyTargets([]);
    this.owner = false;
  }

  /**
   * Zeichnet das Blatt. Mit `short` bleibt darunter Platz für ein eigenes Bild der Simulation. Passt der Text
   * dort nicht hinein, nimmt das Blatt die ganze Höhe `H`. Rückgabe: ob das Bild Platz hat.
   */
  draw(W: number, full: number, s: TaskSheetState, short?: number): boolean {
    const H = short ?? full;
    const given = shownAnswer(this.solved, s);
    this.solved = given.solved;
    const g = this.surface.g;
    const t = this.ctx.theme;
    const tx = TEXT[this.ctx.lang === 'en' ? 'en' : 'de'];
    const narrow = W < 600;
    const accent = t.series[s.advanced ? 4 : 0]!;
    const good = t.series[2]!;
    const bad = t.series[1]!;
    const pad = narrow ? 8 : 12;
    const inner = narrow ? 14 : 24;
    const style = (size: number, weight: number, color: string): SubTextStyle => ({ size, weight, color, family: t.font, align: 'left' });
    const lines = (v: string, w: number, st: SubTextStyle) => wrapLines(v, w, (x) => measureSubText(g, x, st));
    /** Zeilen ab der Oberkante `y`; gibt die Unterkante zurück */
    const put = (ls: string[], x: number, y: number, lh: number, st: SubTextStyle): number => {
      ls.forEach((l, i) => subText(g, l, x, y + lh * (i + 0.5), st));
      return y + lh * ls.length;
    };
    const panel = (r: Rect, fill: string, stroke: string, lw = 1, radius = 12, dash: number[] = []): void => {
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, radius);
      g.fillStyle = fill;
      g.fill();
      g.lineWidth = lw;
      g.strokeStyle = stroke;
      g.setLineDash(dash);
      g.stroke();
      g.restore();
    };

    drawCard(g, { x: pad, y: pad, w: W - 2 * pad, h: H - 2 * pad }, t, accent);
    const x0 = pad + inner;
    const fullW = W - 2 * x0;
    const bottom = H - pad - (narrow ? 12 : 18);

    // Kopfzeile: Nummer als Plakette, Niveau, Punkte der ersten zehn Versuche
    const headY = pad + (narrow ? 24 : 32);
    const numStyle = style(narrow ? 13 : 14, 750, accent);
    const head = `${tx.task} ${s.n}`;
    const headW = measureSubText(g, head, numStyle) + 22;
    panel({ x: x0, y: headY - 14, w: headW, h: 28 }, withAlpha(accent, t.dark ? 0.24 : 0.11), withAlpha(accent, 0), 0, 14);
    subText(g, head, x0 + 11, headY, numStyle);
    subText(g, (s.advanced ? tx.advanced : tx.basic) + (s.note ? ` · ${s.note}` : ''), x0 + headW + 10, headY, style(narrow ? 12 : 13, 550, t.muted));
    const done = Math.min(10, s.score.all);
    const right = Math.min(done, s.score.right);
    const dotY = narrow ? headY + 27 : headY;
    const dotX = narrow ? x0 + 5 : W - x0 - 9 * 17 - 5;
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.arc(dotX + i * 17, dotY, 5, 0, Math.PI * 2);
      g.fillStyle = i < done ? (i < right ? good : bad) : withAlpha(t.muted, 0.22);
      g.fill();
    }
    if (s.score.all > 0) {
      const st = style(12, 550, t.muted);
      const label = tx.score(s.score.right, s.score.all);
      subText(g, label, narrow ? dotX + 9 * 17 + 16 : dotX - 14 - measureSubText(g, label, st), dotY, st);
    }
    const top = dotY + (narrow ? 20 : 34);

    // Bild rechts (breit) oder unter der Frage (schmal)
    const figure = s.figure ?? null;
    const colW = figure && !narrow ? Math.round(fullW * 0.6) : fullW;
    if (figure && !narrow) {
      const r = { x: x0 + colW + 20, y: top, w: fullW - colW - 20, h: bottom - top };
      panel(r, withAlpha(t.series[0]!, t.dark ? 0.09 : 0.045), withAlpha(t.text, 0.07), 1, 14);
      g.save();
      figure({ x: r.x + 12, y: r.y + 12, w: r.w - 24, h: r.h - 24 });
      g.restore();
    }

    const choices = s.choices?.length ? s.choices : null;
    const solved = s.verdict === true || (s.verdict === false && s.tries >= 2);
    const status = s.badInput ? tx.bad : s.verdict === null ? (s.how ?? (choices ? tx.tap : tx.type)) : s.verdict ? tx.ok : tx.no;
    const statusColor = s.badInput || s.verdict === false ? bad : s.verdict ? good : t.muted;

    // Vier und mehr kurze Antworten stehen breit in zwei Spalten
    const half = (colW - 10) / 2;
    const cols = choices && choices.length >= 4 && !narrow && choices.every((v) => measureSubText(g, v, style(16, 560, t.text)) <= half - 72) ? 2 : 1;
    const tileW = cols === 2 ? half : colW;

    // Schriftgröße so wählen, dass alles hineinpasst; `tight` drückt erst die Felder zusammen
    const plan = (k: number, tight = false, pic = true) => {
      const q = style((narrow ? 17 : 20) * k, 680, t.text);
      const c = style((narrow ? 14.5 : 16) * k, 560, t.text);
      const sol = style((narrow ? 13 : 14.5) * k, 480, t.text);
      const st = style((s.verdict === null || s.badInput ? 13.5 : narrow ? 17 : 19) * k, s.verdict === null ? 560 : 780, statusColor);
      const qLines = lines(s.question, colW, q);
      const cLines = (choices ?? []).map((v) => lines(v, tileW - 68, c));
      const sLines = lines(solved ? s.solution : tx.later, colW - 32, sol);
      const stLines = lines(status, colW, st);
      const qLh = q.size * 1.34;
      const cLh = c.size * 1.3;
      const sLh = sol.size * 1.42;
      const stLh = st.size * 1.3;
      const figH = figure && narrow && pic ? Math.max(tight ? 96 : 110, 150 * k) : 0;
      const box = narrow ? 52 : 64 * k;
      const minTile = tight ? 12 : 24 * k;
      const tileMin = tight ? 36 : 44;
      const rows: number[] = [];
      cLines.forEach((ls, i) => (rows[Math.floor(i / cols)] = Math.max(rows[Math.floor(i / cols)] ?? tileMin, ls.length * cLh + minTile)));
      const answerH = choices ? rows.reduce((a, h) => a + h + 8, 0) : box + 12;
      const solH = 44 + sLines.length * sLh;
      const need = qLines.length * qLh + 14 + (figH ? figH + 12 : 0) + answerH + 6 + stLines.length * stLh + 12 + (solved || !choices ? solH : 0);
      return { q, c, sol, st, qLines, cLines, sLines, stLines, qLh, cLh, sLh, stLh, figH, box, rows, solH, need };
    };
    const room = bottom - top;
    let l = plan(1);
    if (l.need > room) l = plan(1, true);
    for (let k = 0.95; l.need > room && k >= 0.72; k -= 0.05) l = plan(k, true);
    // Auf dem Handy geht die Lösung vor: Reicht der Platz nicht, entfällt das Bild
    if (l.need > room && solved && l.figH) for (let k = 1; (k === 1 || l.need > room) && k >= 0.72; k -= 0.05) l = plan(k, true, false);
    if (short !== undefined && l.need > room) {
      this.surface.begin();
      this.draw(W, full, s);
      return false;
    }
    // Kurze Rechenaufgaben dürfen den Platz mit größerer Schrift nutzen
    if (!choices && !narrow) for (let k = 1.05; k <= 1.21 && plan(k).need < room * 0.86; k += 0.05) l = plan(k);
    const spare = Math.max(0, room - l.need);

    let y = put(l.qLines, x0, top, l.qLh, l.q) + 14;
    if (l.figH && figure) {
      const r = { x: x0, y, w: colW, h: l.figH + Math.min(60, spare * 0.4) };
      panel(r, withAlpha(t.series[0]!, t.dark ? 0.09 : 0.045), withAlpha(t.text, 0.07), 1, 12);
      g.save();
      figure({ x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 });
      g.restore();
      y += r.h + 12;
    }

    const picked = choices ? Number(given.answer.trim()) - 1 : -1;
    const hits: Rect[] = [];
    if (choices) {
      const grow = Math.min(narrow ? 10 : 20, (spare * 0.6) / l.rows.length);
      l.cLines.forEach((ls, i) => {
        const r = { x: x0 + (i % cols) * (tileW + 10), y, w: tileW, h: l.rows[Math.floor(i / cols)]! + grow };
        const on = i === picked;
        const color = on && s.verdict !== null ? (s.verdict ? good : bad) : accent;
        const hover = !on && this.hovered === i && s.verdict !== true;
        g.save();
        g.shadowColor = t.dark ? 'rgba(0,0,0,0.4)' : 'rgba(16,24,40,0.08)';
        g.shadowBlur = 8;
        g.shadowOffsetY = 2;
        roundRect(g, r.x, r.y, r.w, r.h, 12);
        g.fillStyle = t.dark ? '#1a2331' : '#ffffff';
        g.fill();
        g.restore();
        panel(r, withAlpha(color, on ? (t.dark ? 0.26 : 0.11) : hover ? 0.07 : 0.02), on ? color : withAlpha(hover ? color : t.text, hover ? 0.5 : 0.16), on ? 2 : 1);
        g.beginPath();
        g.arc(r.x + 28, r.y + r.h / 2, 14, 0, Math.PI * 2);
        g.fillStyle = on ? color : withAlpha(color, t.dark ? 0.24 : 0.12);
        g.fill();
        subText(g, String(i + 1), r.x + 28, r.y + r.h / 2 + 0.5, { ...style(14, 750, on ? (t.dark ? '#0f1620' : '#ffffff') : color), align: 'center' });
        put(ls, r.x + 54, r.y + (r.h - ls.length * l.cLh) / 2, l.cLh, l.c);
        hits.push(r);
        if (i % cols === cols - 1 || i === l.cLines.length - 1) y += r.h + 8;
      });
    } else {
      const r = { x: x0, y, w: Math.min(colW, narrow ? colW : 380), h: l.box };
      const value = given.answer.trim();
      const color = s.verdict === null ? accent : s.verdict ? good : bad;
      panel(r, withAlpha(color, t.dark ? 0.16 : 0.06), withAlpha(color, value ? 0.9 : 0.45), value ? 2 : 1.5, 12, value ? [] : [6, 5]);
      const lab = style(12.5, 600, t.muted);
      subText(g, tx.answer, r.x + 16, r.y + r.h / 2, lab);
      const free = r.w - 48 - measureSubText(g, tx.answer, lab);
      const big = style(narrow ? 22 : l.box * 0.44, 760, value ? color : withAlpha(t.muted, 0.6));
      // Einheit nicht doppelt zeigen, wenn sie schon mit eingetippt ist
      const typed = !!s.unit && value.trim().toLowerCase().endsWith(s.unit.toLowerCase());
      const shown = `${value || '?'}${s.unit && !typed ? ` ${/^10[⁻⁰¹²³]/.test(s.unit) ? '· ' : ''}${s.unit}` : ''}`;
      big.size = Math.max(13, Math.min(big.size, (big.size * free) / Math.max(1, measureSubText(g, shown, big))));
      subText(g, shown, r.x + r.w - 16, r.y + r.h / 2, { ...big, align: 'right' });
      y += r.h + 12;
    }
    y = put(l.stLines, x0, y + 6, l.stLh, l.st) + 12;

    // Lösungsweg: blass angekündigt, nach dem Prüfen ausgefüllt
    if (solved || (bottom - y >= l.solH && (!choices || bottom - y >= 70))) {
      const r = { x: x0, y, w: colW, h: choices ? l.solH : Math.max(l.solH, Math.min(l.solH + 70, bottom - y)) };
      panel(r, withAlpha(solved ? good : t.muted, t.dark ? 0.12 : 0.05), withAlpha(solved ? good : t.muted, 0.28), 1, 12, solved ? [] : [5, 5]);
      subText(g, tx.solution, r.x + 16, r.y + 20, style(13, 720, solved ? good : t.muted));
      put(l.sLines, r.x + 16, r.y + 33, l.sLh, solved ? l.sol : { ...l.sol, color: t.muted });
    }

    this.hits = s.verdict === true ? [] : hits;
    this.owner = true;
    this.ctx.setKeyTargets(this.hits.map((rect, i) => ({ id: `antwort${i + 1}`, label: `${i + 1}: ${choices![i]!}`, rect, activate: () => this.onPick(i) })));
    return true;
  }
}
