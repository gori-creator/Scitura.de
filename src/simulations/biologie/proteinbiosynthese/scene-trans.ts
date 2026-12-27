/**
 * Ansicht „Transkription“: Die RNA-Polymerase öffnet die DNA und wandert am
 * codogenen Strang (unten, links 3′) entlang; die mRNA wächst am 3′-Ende.
 */
import { ease, mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, complementDna, drawNucleotide, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { chip, end, glossy } from './common';
import { transState } from './model';

export interface TransViewState {
  t: number;
  template: string;
  hidden: boolean;
  /** selbst ergänzen */
  build: boolean;
  /** bisher richtig gesetzte Basen */
  typed: number;
  wrong: string;
  mrna: string;
}

const FLANK = 'GCATTAGCCGATCGTAAGCT';

export function drawTranscriptionView(v: BioView, r: Rect, s: TransViewState): void {
  const c: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 };
  const accent = v.th.series[0]!;
  card(v, c, accent);
  let y = cardTitle(v, c, T(v, 'Transkription im Zellkern', 'Transcription in the nucleus'), accent, T(v, 'Transkription', 'Transcription'));
  const n = s.template.length;
  const st = s.build ? { made: s.typed, open: 1, release: s.typed >= n ? 1 : 0 } : transState(s.t, n);
  const narrow = c.w < 560;

  let title: string;
  let text: string;
  if (s.build) {
    if (st.made >= n) {
      title = T(v, 'Fertig!', 'Done!');
      text = T(v, 'Die mRNA ist vollständig. Sie ist zum codogenen Strang komplementär und trägt U statt T.', 'The mRNA is complete. It is complementary to the template strand and has U instead of T.');
    } else {
      title = T(v, 'Ergänze die mRNA', 'Complete the mRNA');
      text = s.wrong
        ? T(v, `${s.wrong} passt nicht. Schau auf die Base im codogenen Strang: A paart mit U, T mit A, G mit C, C mit G.`, `${s.wrong} does not fit. Look at the base of the template strand: A pairs with U, T with A, G with C, C with G.`)
        : T(v, 'Welche Base paart mit der markierten Base im codogenen Strang? Tippe unten auf A, C, G oder U.', 'Which base pairs with the highlighted base of the template strand? Tap A, C, G or U below.');
    }
  } else if (st.open < 1) {
    title = T(v, 'Die DNA wird geöffnet', 'The DNA is opened');
    text = T(v, 'Die RNA-Polymerase bindet vor dem Gen (am Promotor) und trennt die beiden DNA-Stränge ein Stück weit.', 'RNA polymerase binds in front of the gene (at the promoter) and separates the two DNA strands for a short stretch.');
  } else if (st.made < n) {
    title = T(v, 'Die mRNA wächst', 'The mRNA grows');
    text = T(v, 'Der codogene Strang wird von 3′ nach 5′ gelesen. Die mRNA wächst von 5′ nach 3′: Neue Nukleotide kommen am 3′-Ende dazu.', 'The template strand is read from 3′ to 5′. The mRNA grows from 5′ to 3′: new nucleotides are added at the 3′ end.');
  } else {
    title = T(v, 'Fertig', 'Finished');
    text = T(v, 'Die mRNA löst sich, die DNA schließt sich wieder. Sie bleibt im Kern und kann erneut abgeschrieben werden.', 'The mRNA is released and the DNA closes again. It stays in the nucleus and can be copied again.');
  }
  label(v, title, c.x + 16, y + 6, { size: 14.5, weight: 700, color: accent });
  paragraph(v, text, c.x + 16, y + 18, c.w - 32, { size: 13.5, maxH: narrow ? 78 : 40 });
  y += narrow ? 102 : 64;

  const bottomBar = s.build ? 60 : 52;
  const sceneH = c.y + c.h - bottomBar - y;
  const g = v.g;
  const pitch = Math.max(24, Math.min(46, c.w / (narrow ? 10 : 14), sceneH / 9));
  const h = pitch * 0.72;
  const gap = Math.min(pitch * 1.5, sceneH * 0.12);
  const mid = y + sceneH * (narrow ? 0.54 : 0.6);
  const template = s.template;
  const coding = complementDna(template);
  /** Ort der Polymerase in Basen */
  const poly = s.build ? st.made : st.made > 0 ? st.made : -2.5 + 2.5 * ease.outCubic(st.open);
  // Kamera: folgt der Polymerase, kurze Gene bleiben mittig
  const fits = (n + 4) * pitch <= c.w;
  const camAt = fits ? (n - 1) / 2 : Math.max(c.w / pitch / 2 - 2, Math.min(n + 1 - c.w / pitch / 2, poly));
  const xOf = (i: number): number => c.x + c.w / 2 + (i - camAt) * pitch;
  const bubble = (i: number): number => {
    const d = i - (poly - 0.8);
    const reach = d < 0 ? 3.4 : 2.2;
    const o = Math.max(0, Math.min(1, (reach - Math.abs(d)) / 1.4));
    return o * o * (3 - 2 * o) * st.open * (1 - st.release);
  };
  const from = Math.floor(camAt - c.w / pitch / 2) - 1;
  const to = Math.ceil(camAt + c.w / pitch / 2) + 1;
  const topY = (i: number): number => mid - h - bubble(i) * gap;
  const botY = (i: number): number => mid + h + bubble(i) * gap * 0.55;

  g.save();
  g.beginPath();
  g.rect(c.x + 6, y - 2, c.w - 12, sceneH + 4);
  g.clip();
  roundRect(g, c.x + 8, y, c.w - 16, sceneH, 14);
  g.fillStyle = withAlpha(bioColors(v.th).nucleus, v.th.dark ? 0.16 : 0.09);
  g.fill();

  // Polymerase (hinter den Strängen)
  const px = xOf(poly - 0.8);
  const pr = pitch * 3.1;
  const pc = mixColor(bioColors(v.th).protein, v.th.bg, v.th.dark ? 0.35 : 0.3);
  const pAlpha = Math.min(1, st.open * 2) * (1 - st.release);
  if (pAlpha > 0.01) {
    g.save();
    g.globalAlpha *= pAlpha;
    g.beginPath();
    g.ellipse(px, mid - st.release * pitch * 2, pr, Math.min(pr * 0.84, sceneH * 0.34), 0, 0, Math.PI * 2);
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 16;
    g.shadowOffsetY = 5;
    g.fillStyle = glossy(v, pc, px, mid, pr, 0.92);
    g.fill();
    g.restore();
    label(v, T(v, 'RNA-Polymerase', 'RNA polymerase'), Math.max(c.x + 70, Math.min(c.x + c.w - 70, px)), Math.min(y + sceneH - 14, mid + Math.min(pr * 0.84, sceneH * 0.34) + (narrow ? 34 : 14)), { size: 12.5, weight: 700, align: 'center', halo: true });
  }

  // DNA-Stränge
  const back = [v.th.dark ? '#8fa0bd' : '#5d6b85', v.th.dark ? '#c0a77e' : '#8a6b3f'];
  const strand = (yOf: (i: number) => number, color: string): void => {
    g.strokeStyle = color;
    g.lineWidth = Math.max(5, pitch * 0.2);
    g.lineCap = 'round';
    g.beginPath();
    for (let i = from; i <= to; i += 0.25) {
      if (i === from) g.moveTo(xOf(i), yOf(i));
      else g.lineTo(xOf(i), yOf(i));
    }
    g.stroke();
  };
  strand(topY, back[0]!);
  strand(botY, back[1]!);
  for (let i = from; i <= to; i++) {
    const gene = i >= 0 && i < n;
    const flank = FLANK[((i % FLANK.length) + FLANK.length) % FLANK.length]!;
    const below = gene ? template[i]! : flank;
    const above = gene ? coding[i]! : complementDna(flank);
    const alpha = gene ? 1 : 0.4;
    drawNucleotide(g, v.th, above as 'A', xOf(i), topY(i), { pitch, height: h, dir: 1, backbone: back[0]!, alpha, blank: !gene });
    drawNucleotide(g, v.th, below as 'A', xOf(i), botY(i), { pitch, height: h, dir: -1, backbone: back[1]!, alpha, blank: !gene });
  }
  if (s.build && st.made < n) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    roundRect(g, xOf(st.made) - pitch / 2 + 1, botY(st.made) - h - 4, pitch - 2, h + 12, 6);
    g.stroke();
  }

  // mRNA: am 3′-Ende gepaart, der ältere Teil löst sich nach oben
  const count = Math.min(n, Math.ceil(st.made - 1e-6));
  const free = Math.max(y + 24, mid - gap - h * 2 - pitch * 2.3);
  const pos = (i: number): { x: number; y: number; a: number } => {
    const age = st.made - i - 1;
    const lift = ease.inOutCubic(Math.max(0, Math.min(1, (age - 1.4) / 2.6)));
    const paired = botY(i) - 2 * h;
    let yy = paired + (free - paired) * Math.max(lift, st.release);
    const a = Math.min(1, st.made - i);
    yy -= (1 - a) * pitch;
    return { x: xOf(i), y: yy, a };
  };
  const rna = v.th.series[4]!;
  if (count > 0) {
    g.strokeStyle = rna;
    g.lineWidth = Math.max(5, pitch * 0.22);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(pos(0).x - pitch * 0.5, pos(0).y);
    for (let i = 0; i < count; i++) g.lineTo(pos(i).x, pos(i).y);
    g.stroke();
    for (let i = 0; i < count; i++) {
      const p = pos(i);
      if (s.hidden) {
        drawNucleotide(g, v.th, s.mrna[i] as 'A', p.x, p.y, { pitch, height: h, dir: 1, backbone: rna, alpha: 0.25 * p.a, blank: true });
        label(v, '?', p.x, p.y + h * 0.55, { size: Math.min(16, pitch * 0.5), weight: 700, align: 'center' });
      } else drawNucleotide(g, v.th, s.mrna[i] as 'A', p.x, p.y, { pitch, height: h, dir: 1, backbone: rna, alpha: p.a });
    }
    end(v, pos(0).x - pitch * 0.9, pos(0).y, true);
    end(v, pos(count - 1).x + pitch * 0.8, pos(count - 1).y - 2, false);
    label(v, 'mRNA', Math.max(c.x + 34, pos(0).x), pos(0).y - 17, { size: 13, weight: 700, color: rna, halo: true, align: 'center' });
  }
  g.restore();

  // Beschriftung der Stränge
  // Strangenden: über bzw. unter dem Rückgrat, damit sie keine Base verdecken
  const l = c.x + 20;
  const rx = c.x + c.w - 20;
  end(v, l, mid - h - 13, true);
  end(v, rx, mid - h - 13, false);
  end(v, l, mid + h + 14, false);
  end(v, rx, mid + h + 14, true);
  label(v, T(v, 'nicht-codogener Strang', 'coding strand'), c.x + c.w - 20, mid - gap - h * 2 - 12, { size: 12, align: 'right', color: v.th.muted, halo: true });
  label(v, T(v, 'codogener Strang (wird gelesen)', 'template strand (is read)'), c.x + c.w - 20, mid + gap * 0.55 + h * 2 + 18, { size: 12, align: 'right', color: v.th.muted, halo: true });

  const by = c.y + c.h - bottomBar + 6;
  if (s.build) {
    const bases = ['A', 'C', 'G', 'U'];
    const w = Math.min(70, (c.w - 160) / 4);
    bases.forEach((b, i) => chip(v, { x: c.x + 16 + i * (w + 8), y: by + 4, w, h: 40 }, b, `base:${b}`, false, accent, `${T(v, 'Base', 'base')} ${b}`, 17));
    chip(v, { x: c.x + c.w - 108, y: by + 4, w: 92, h: 40 }, T(v, 'von vorn', 'restart'), 'base:restart', false, accent);
  } else {
    const done = s.mrna.slice(0, Math.floor(st.made + 1e-6));
    const shown = s.hidden ? '?'.repeat(done.length) : done;
    const triplets = shown.match(/.{1,3}/g)?.join(' ') ?? '…';
    label(v, T(v, 'mRNA bisher', 'mRNA so far'), c.x + 16, by + 9, { size: 12, color: v.th.muted });
    let size = 17;
    const full = `5′-${triplets}-3′`;
    g.font = `700 ${size}px ${v.th.font}`;
    while (size > 10 && g.measureText(full).width > c.w - 32) {
      size -= 0.5;
      g.font = `700 ${size}px ${v.th.font}`;
    }
    label(v, full, c.x + 16, by + 30, { size, weight: 700 });
  }
}
