/** Ansicht „Licht und Atom“: Absorption, spontane und stimulierte Emission an einem Atom. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, chips, dot, mainColor, packet, polyline, say, table, text, title, warnColor, arrow, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { emissionAngle, energyBook, interact, photonEnergy, TRANSITIONS, type Balance, type PhotonKind, type Process, type TransitionId } from './model';

export interface AtomState {
  process: Process;
  transition: TransitionId;
  kind: PhotonKind;
  /** Nummer des Versuchs (spontane Emission: Richtung). */
  trial: number;
  hidden: boolean;
}

export const balanceOf = (s: AtomState): Balance => interact(s.process, photonEnergy(TRANSITIONS[s.transition].nm), s.kind);

export const processName = (t: Pick<Tv, 'lang'>, p: Process): string =>
  p === 'abs' ? say(t, 'Absorption', 'Absorption') : p === 'spon' ? say(t, 'Spontane Emission', 'Spontaneous emission') : say(t, 'Stimulierte Emission', 'Stimulated emission');

/** Vorher/nachher: Jede Zahl gerundet, die Summen gehen auf. */
export function atomRows(t: Pick<Tv, 'lang' | 'fmt'>, s: AtomState): string[][] {
  const b = energyBook(balanceOf(s));
  const bal = balanceOf(s);
  const ev = (x: number): string => (s.hidden ? '?' : `${t.fmt.fixed(x, 2)} eV`);
  const count = (n: number): string => (s.hidden ? '?' : t.fmt.num(n, 0));
  const state = (up: boolean): string => (up ? say(t, 'angeregt', 'excited') : say(t, 'Grundzustand', 'ground state'));
  return [
    [say(t, 'Atom', 'Atom'), state(bal.before), s.hidden ? '?' : state(bal.after)],
    [say(t, 'Zahl der Photonen', 'Number of photons'), t.fmt.num(bal.photonsIn, 0), count(bal.photonsOut)],
    [say(t, 'Energie im Atom', 'Energy in the atom'), ev(b.atomIn), ev(b.atomOut)],
    [say(t, 'Energie im Licht', 'Energy in the light'), ev(b.lightIn), ev(b.lightOut)],
    [say(t, 'Summe', 'Total'), ev(b.totalIn), ev(b.totalOut)],
  ];
}

export function atomMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: AtomState): Message {
  const b = balanceOf(s);
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Was geschieht mit Atom und Licht?', 'Predict: what happens to the atom and the light?') };
  if (!b.happens)
    return {
      tone: 'no',
      text: say(
        t,
        `Das Photon (${t.fmt.fixed(b.photon, 2)} eV) passt nicht zum Abstand der Niveaus (${t.fmt.fixed(b.gap, 2)} eV). Es läuft unverändert weiter; das Atom merkt davon fast nichts.`,
        `The photon (${t.fmt.fixed(b.photon, 2)} eV) does not match the level spacing (${t.fmt.fixed(b.gap, 2)} eV). It passes on unchanged; the atom hardly notices.`,
      ),
    };
  if (s.process === 'abs') return { tone: 'ok', text: say(t, 'Das Atom nimmt das Photon auf und ist danach angeregt. Das Licht wird schwächer.', 'The atom takes up the photon and is excited afterwards. The light gets weaker.') };
  if (s.process === 'spon')
    return { tone: 'ok', text: say(t, `Ohne Anstoß, nach zufälliger Zeit und in zufällige Richtung (Versuch ${s.trial}: ${emissionAngle(s.trial)}°). Die Photonen vieler Atome haben keine feste Phase zueinander.`, `Without any push, after a random time and in a random direction (run ${s.trial}: ${emissionAngle(s.trial)}°). The photons of many atoms have no fixed phase relative to each other.`) };
  return {
    tone: 'ok',
    text: say(
      t,
      'Ein zweites Photon mit gleicher Energie, Richtung und Phase. Die Energie kommt aus dem angeregten Atom, nichts entsteht aus dem Nichts.',
      'A second photon with the same energy, direction and phase. The energy comes from the excited atom; nothing is created from nothing.',
    ),
  };
}

export function atomShots(v: Pick<View, 'lang'>, s: AtomState): Shot[] {
  const natural: Shot[] =
    s.process === 'spon'
      ? [
          { key: 'neon', caption: say(v, 'Neonröhre: spontane Emission', 'neon tube: spontaneous emission') },
          { key: 'natrium', caption: say(v, 'Natriumlampe: ein Übergang', 'sodium lamp: one transition') },
          { key: 'gluehlampe', caption: say(v, 'Glühlampe: viele Farben', 'bulb: many colours') },
          { key: 'sonne', caption: say(v, 'Sonne: spontan leuchtend', 'the Sun shines spontaneously') },
        ]
      : s.process === 'abs'
        ? [
            { key: 'prisma', caption: say(v, 'Spektrum: Lücken durch Absorption', 'spectrum: gaps by absorption') },
            { key: 'sonne', caption: say(v, 'Sonnenlicht wird teils verschluckt', 'sunlight is partly absorbed') },
            { key: 'wand', caption: say(v, 'Farben entstehen durch Absorption', 'colours come from absorption') },
            { key: 'leuchte', caption: say(v, 'Lichtquelle im Versuch', 'light source in an experiment') },
          ]
        : [
            { key: 'hene', caption: say(v, 'He-Ne-Laser', 'He–Ne laser') },
            { key: 'optiklaser', caption: say(v, 'Experimentierlaser', 'lab laser') },
            { key: 'rubin', caption: say(v, 'Rubinstab', 'ruby rod') },
            { key: 'pointer', caption: say(v, 'Laserpointer (aus)', 'laser pointer (off)') },
          ];
  return natural;
}

/** Ablauf eines Vorgangs in der Zeichnung; `phase` von 0 bis 1. */
function scene(v: View, rr: Rect, s: AtomState, phase: number): void {
  const g = v.g;
  const b = balanceOf(s);
  const cx = rr.x + rr.w * 0.6;
  const cy = rr.y + rr.h * 0.54;
  const R = Math.min(rr.h * 0.22, 38);
  const wl = 16 * (1.96 / b.photon);
  const inColor = badColor(v);
  const state = s.hidden ? b.before : phase < 0.52 ? b.before : b.after;

  // Energieschema links
  const lx = rr.x + 14;
  const lw = Math.min(110, rr.w * 0.24);
  const y2 = rr.y + rr.h * 0.3;
  const y1 = rr.y + rr.h * 0.8;
  polyline(v, [[lx, y1], [lx + lw, y1]], v.th.text, 2);
  polyline(v, [[lx, y2], [lx + lw, y2]], v.th.text, 2);
  text(v, say(v, 'angeregt', 'excited'), lx, y2 - 7, { color: v.th.muted });
  text(v, say(v, 'Grundzustand', 'ground state'), lx, y1 + 17, { color: v.th.muted });
  dot(v, lx + lw - 7, (state ? y2 : y1) - 6, 6, warnColor(v));
  if (b.happens && !s.hidden && phase >= 0.4 && phase < 0.65)
    arrow(v, lx + lw + 9, state === b.before ? (b.before ? y2 : y1) : b.before ? y2 : y1, lx + lw + 9, b.after ? y2 : y1, mainColor(v), 2);

  // Atom
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  for (const k of [0.6, 1]) {
    g.beginPath();
    g.arc(cx, cy, R * k, 0, Math.PI * 2);
    g.stroke();
  }
  if (state) {
    g.fillStyle = withAlpha(warnColor(v), 0.25);
    g.beginPath();
    g.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  dot(v, cx, cy, 7, mainColor(v));
  const orbit = phase * Math.PI * 4;
  const orbitR = R * (state ? 1 : 0.6);
  dot(v, cx + orbitR * Math.cos(orbit), cy - orbitR * Math.sin(orbit), 5, warnColor(v));

  const left = lx + lw + 28;
  const right = rr.x + rr.w - 30;
  if (s.hidden) {
    if (b.photonsIn) packet(v, left + 20, cy, 0, wl, inColor);
    return;
  }
  if (b.photonsIn) {
    const approach = Math.min(1, phase / 0.5);
    if (phase < 0.5 || !b.happens) packet(v, left + approach * (cx - left), cy, 0, wl, inColor);
    if (!b.happens && phase >= 0.5) packet(v, cx + ((phase - 0.5) / 0.5) * (right - cx), cy, 0, wl, inColor);
  }
  if (b.happens && phase >= 0.52) {
    const u = (phase - 0.52) / 0.48;
    if (s.process === 'stim') {
      const x = cx + 14 + u * (right - cx - 14);
      packet(v, x, cy - 9, 0, wl, inColor);
      packet(v, x, cy + 9, 0, wl, inColor);
    } else if (s.process === 'spon') {
      const a = (emissionAngle(s.trial) * Math.PI) / 180;
      const d = R + 10 + u * Math.min(rr.h * 0.4, rr.w * 0.3);
      const px = Math.max(rr.x + 20, Math.min(rr.x + rr.w - 20, cx + d * Math.cos(a)));
      const py = Math.max(rr.y + 30, Math.min(rr.y + rr.h - 16, cy - d * Math.sin(a)));
      packet(v, px, py, -a, wl, inColor, 7, 36);
    }
  }
  if (s.process === 'spon') {
    // Richtungen aller bisherigen Versuche als Striche um das Atom.
    g.save();
    g.strokeStyle = withAlpha(mainColor(v), 0.55);
    g.lineWidth = 2;
    for (let n = Math.max(1, s.trial - 23); n <= s.trial; n++) {
      const a = (emissionAngle(n) * Math.PI) / 180;
      g.beginPath();
      g.moveTo(cx + (R + 5) * Math.cos(a), cy - (R + 5) * Math.sin(a));
      g.lineTo(cx + (R + 12) * Math.cos(a), cy - (R + 12) * Math.sin(a));
      g.stroke();
    }
    g.restore();
  }
}

export function drawAtomView(v: View, r: Rect, s: AtomState, phase: number): void {
  title(v, say(v, 'Licht und ein Atom', 'Light and one atom'), r.w, s.hidden ? 'ΔE = ?' : `ΔE = ${v.fmt.fixed(balanceOf(s).gap, 2)} eV`);
  let y = r.y + 30;
  const labels = v.compact ? [say(v, 'Absorption', 'Absorption'), say(v, 'spontan', 'spontaneous'), say(v, 'stimuliert', 'stimulated')] : (['abs', 'spon', 'stim'] as const).map((id) => processName(v, id));
  y += chips(v, r.x + 8, y, r.w - 16, (['abs', 'spon', 'stim'] as const).map((id, i) => ({ id: `pr-${id}`, label: labels[i]!, aria: processName(v, id), active: s.process === id })), 3, 34) + 8;
  const p = page(v, r, y);
  const rows = atomRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'vorher', 'before'), say(v, 'nachher', 'after')];
  const picH = p.wide ? Math.min(300, (p.bottom - y) * 0.6) : Math.min(180, (p.limit - y) * 0.4);
  card(v, { x: p.left.x, y, w: p.left.w, h: picH });
  scene(v, { x: p.left.x, y, w: p.left.w, h: picH }, s, phase);
  const yt = y + picH + 8;
  if (p.wide) {
    table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.3, 1, 1], rowH: Math.min(30, (p.bottom - yt) / 6) });
    tail(v, p, y, atomMessage(v, s), atomShots(v, s));
  } else {
    const h = table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.45, 1, 1], rowH: 19 });
    tail(v, p, yt + h + 8, atomMessage(v, s), atomShots(v, s));
  }
}
