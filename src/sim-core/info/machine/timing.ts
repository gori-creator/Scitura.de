/**
 * Zeitleiste der Speicherzugriffe: Von-Neumann (ein Bus für Befehle und Daten)
 * gegen Harvard (zwei getrennte Wege). In beiden Fällen darf der nächste Befehl
 * schon geholt werden, während der vorige noch ausgeführt wird, sofern der Weg
 * frei ist. Nach einem Sprung steht die Adresse erst fest, wenn er fertig ist.
 */
import { busUse, type Cycle } from './cpu';
import { isJump } from './isa';

export type Architecture = 'neumann' | 'harvard';
export interface TimeBlock {
  /** Nummer des Befehls in der Liste. */
  index: number;
  kind: 'fetch' | 'data' | 'work';
  from: number;
  to: number;
}
export interface Timeline {
  blocks: TimeBlock[];
  /** Takte insgesamt. */
  total: number;
  /** Takte, in denen das Rechenwerk nichts zu tun hat. */
  idle: number;
}

export function timeline(cycles: readonly Cycle[], arch: Architecture, memoryTime: number, workTime: number): Timeline {
  const blocks: TimeBlock[] = [];
  let fetchFree = 0;
  let dataFree = 0;
  let execStart = 0;
  let execEnd = 0;
  let working = 0;
  cycles.forEach((c, index) => {
    const prev = cycles[index - 1];
    const afterJump = prev?.instruction.def ? isJump(prev.instruction.def.op) : false;
    // Ein geholter Befehl wartet, bis der vorige dran war: Es gibt nur ein Befehlsregister
    const f0 = Math.max(fetchFree, arch === 'neumann' ? dataFree : 0, afterJump ? execEnd : execStart);
    const f1 = f0 + memoryTime;
    fetchFree = f1;
    blocks.push({ index, kind: 'fetch', from: f0, to: f1 });
    execStart = Math.max(f1, execEnd);
    let t = execStart;
    if (busUse(c).data) {
      blocks.push({ index, kind: 'data', from: t, to: t + memoryTime });
      t += memoryTime;
      dataFree = t;
    }
    blocks.push({ index, kind: 'work', from: t, to: t + workTime });
    working += workTime;
    execEnd = t + workTime;
  });
  return { blocks, total: execEnd, idle: execEnd - working };
}
