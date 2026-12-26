/**
 * Modellfarben der Biologie, einheitlich in allen Simulationen. Abgeleitet aus den
 * Reihenfarben des Themas (hell und dunkel); echte Zellbestandteile sind meist farblos.
 */
import type { Theme } from '../theme';
import { mixColor } from '../view3d';

export interface BioColors {
  /** Zellplasma */
  cytoplasm: string;
  /** Zellmembran, Köpfe der Lipide */
  membrane: string;
  /** Zellwand der Pflanzenzelle */
  wall: string;
  nucleus: string;
  mitochondrion: string;
  chloroplast: string;
  vacuole: string;
  er: string;
  golgi: string;
  ribosome: string;
  /** Kanal- und Transportproteine */
  protein: string;
  water: string;
  /** gelöster Stoff (Salz, Zucker) */
  solute: string;
  /** Erbinformation: väterliche und mütterliche Herkunft */
  paternal: string;
  maternal: string;
}

export function bioColors(th: Theme): BioColors {
  const [blue, red, green, orange, violet, teal] = th.series as [string, string, string, string, string, string];
  const base = th.dark ? '#10161f' : '#ffffff';
  return {
    cytoplasm: mixColor(base, teal, th.dark ? 0.2 : 0.12),
    membrane: orange,
    wall: mixColor(green, th.dark ? '#d9d2a8' : '#8d8450', 0.45),
    nucleus: violet,
    mitochondrion: red,
    chloroplast: green,
    vacuole: blue,
    er: mixColor(violet, blue, 0.5),
    golgi: mixColor(orange, red, 0.45),
    ribosome: th.dark ? '#c3ccd9' : '#4b5668',
    protein: teal,
    water: blue,
    solute: orange,
    paternal: blue,
    maternal: red,
  };
}
