/**
 * Vorschaubilder beim Teilen (og:image) für Start-, Fach-, Info-, Katalog- und Kursseiten, je 1200 × 630
 * (Quelle `incoming/og/`, siehe docs/BILDER.md). Simulationen und Spiele haben eigene.
 */
import lehrkraefte from '../assets/og/lehrkraefte.jpg';
import mathematik from '../assets/og/mathematik.jpg';
import physik from '../assets/og/physik.jpg';
import start from '../assets/og/start.jpg';

const OG = { start, mathematik, physik, lehrkraefte } as const;

export type OgKind = keyof typeof OG;

/** Pfad des Vorschaubilds (für `ogImage` in BaseLayout). */
export function ogImage(kind: OgKind): string {
  return OG[kind].src;
}

/** Vorschaubild eines Fachs (Mathematik, Physik); andere Fächer bekommen das Startbild. */
export function ogImageForSubject(subject: string): string {
  return ogImage(subject === 'mathematik' || subject === 'physik' ? subject : 'start');
}
