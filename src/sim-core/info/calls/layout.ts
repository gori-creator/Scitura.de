/** Anordnung eines Baums: Blätter nebeneinander, jeder Knoten mittig über seinen Kindern. */
export interface TreeNodeLike {
  id: number;
  parent: number;
  children: readonly number[];
}

export interface TreeLayout {
  /** Waagrechte Lage je Knoten in Spalten (0 … width − 1). */
  x: number[];
  /** Ebene je Knoten (0 = Wurzel). */
  level: number[];
  /** Zahl der Spalten (= Zahl der Blätter) und der Ebenen. */
  width: number;
  levels: number;
}

/** Knoten müssen so nummeriert sein, dass Eltern vor ihren Kindern stehen. */
export function layoutTree(nodes: readonly TreeNodeLike[]): TreeLayout {
  const x = nodes.map(() => 0);
  const level = nodes.map(() => 0);
  let width = 0;
  let levels = 0;
  for (const n of nodes) {
    level[n.id] = n.parent < 0 ? 0 : level[n.parent]! + 1;
    levels = Math.max(levels, level[n.id]! + 1);
  }
  const place = (id: number): void => {
    const kids = nodes[id]!.children;
    if (!kids.length) {
      x[id] = width++;
      return;
    }
    kids.forEach(place);
    x[id] = (x[kids[0]!]! + x[kids[kids.length - 1]!]!) / 2;
  };
  for (const n of nodes) if (n.parent < 0) place(n.id);
  return { x, level, width, levels };
}
