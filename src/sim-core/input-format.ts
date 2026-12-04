/**
 * Schreibweisen für Textfelder mit Zahlen (siehe `TextParam.inputFormat`).
 *
 * Im Link steht immer der Dezimalpunkt, damit geteilte Links in beiden
 * Sprachen gleich funktionieren. Auf deutschen Seiten zeigt das Feld
 * Dezimalkommas und nimmt Komma und Punkt an.
 */
import type { TextInputFormat } from './types';

/**
 * Liste von Zahlen, getrennt mit Semikolon („9.8; 10.1“ im Link,
 * „9,8; 10,1“ auf Deutsch).
 */
export const decimalListFormat: TextInputFormat = {
  show: (stored, lang) => (lang === 'de' ? stored.replace(/\./g, ',') : stored),
  store: (typed, lang) => (lang === 'de' ? typed.replace(/,/g, '.') : typed),
};

/**
 * Liste von Punkten. Im Link „x,y;x,y“ (Komma zwischen den Koordinaten,
 * Dezimalpunkt), auf Deutsch „x | y; x | y“ mit Dezimalkomma – wie Punkte
 * sonst auf der Seite geschrieben werden. Ein deutscher Eintrag ohne „|“
 * wird unverändert übernommen (alte Schreibweise „2.5,2“).
 */
export const pointListFormat: TextInputFormat = {
  show: (stored, lang) => {
    if (lang !== 'de') return stored;
    return stored
      .split(';')
      .map((part) => {
        const xy = part.split(',');
        if (xy.length !== 2) return part.trim();
        return `${xy[0]!.trim().replace('.', ',')} | ${xy[1]!.trim().replace('.', ',')}`;
      })
      .join('; ');
  },
  store: (typed, lang) => {
    if (lang !== 'de') return typed;
    return typed
      .split(';')
      .map((part) => {
        if (!part.includes('|')) return part.trim();
        const xy = part.split('|');
        if (xy.length !== 2) return part.trim();
        return `${xy[0]!.trim().replace(',', '.')},${xy[1]!.trim().replace(',', '.')}`;
      })
      .join(';');
  },
};
