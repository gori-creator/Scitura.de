/** Kurzschreibweise für zweisprachige Texte und benannte Zustände der Aufgaben. */
import { SQRT_HALF, type Pair, type Qubit } from './model';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });
export const same = (s: string): Txt => ({ de: s, en: s });

export interface Named<T> {
  name: string;
  state: T;
}

const h = SQRT_HALF;
export const KET_ZERO: Named<Qubit> = { name: '|0⟩', state: [1, 0] };
export const KET_ONE: Named<Qubit> = { name: '|1⟩', state: [0, 1] };
export const KET_PLUS: Named<Qubit> = { name: '(|0⟩ + |1⟩)/√2', state: [h, h] };
export const KET_MINUS: Named<Qubit> = { name: '(|0⟩ − |1⟩)/√2', state: [h, -h] };
export const BASIS_STATES = [KET_ZERO, KET_ONE, KET_PLUS, KET_MINUS];

export const ENTANGLED: Named<Pair>[] = [
  { name: '(|00⟩ + |11⟩)/√2', state: [h, 0, 0, h] },
  { name: '(|00⟩ − |11⟩)/√2', state: [h, 0, 0, -h] },
  { name: '(|01⟩ + |10⟩)/√2', state: [0, h, h, 0] },
  { name: '(|01⟩ − |10⟩)/√2', state: [0, h, -h, 0] },
  { name: '0,6·|00⟩ + 0,8·|11⟩', state: [0.6, 0, 0, 0.8] },
];

export const PRODUCTS: Named<Pair>[] = [
  { name: '|00⟩', state: [1, 0, 0, 0] },
  { name: '|11⟩', state: [0, 0, 0, 1] },
  { name: '(|00⟩ + |01⟩)/√2', state: [h, h, 0, 0] },
  { name: '(|00⟩ + |10⟩)/√2', state: [h, 0, h, 0] },
  { name: '(|01⟩ + |11⟩)/√2', state: [0, h, 0, h] },
  { name: '(|00⟩ − |01⟩)/√2', state: [h, -h, 0, 0] },
  { name: '(|00⟩ + |01⟩ + |10⟩ + |11⟩)/2', state: [0.5, 0.5, 0.5, 0.5] },
  { name: '(|00⟩ − |01⟩ + |10⟩ − |11⟩)/2', state: [0.5, -0.5, 0.5, -0.5] },
];
