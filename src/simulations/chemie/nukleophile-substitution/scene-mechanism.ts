/** Die Bühne ergänzt den gemeinsamen Spieler um Teilgleichung, Bilanz
 * und den Bezug zum Geschwindigkeitsgesetz der Substitution. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawReaction, type ReactionPlayer, type ReactionView } from '../../../sim-core/chem';
import { formulaUnicode, label, measure, paragraph, wrap, type Lang, type View } from './common';
import { mechanismProfile, mechanismSteps, pathOf, rateLaw, sideCharge, stepBalanced, type Reaction } from './model';

const L = (de: string, en: string) => ({ de, en });
interface MechState {
  reaction: Reaction;
  partial: boolean;
  simple: boolean;
  rotation: number;
  view: ReactionView;
  player: ReactionPlayer;
  scale: number;
}

export function drawMechanism(v: View, r: Rect, s: MechState) {
  const { player, reaction } = s;
  const { g, th: t, lang } = v;
  const phone = r.w < 500,
    compact = r.h < 415;
  const pad = phone ? 10 : 16,
    controls = phone ? 94 : 50;
  const footer = r.h - controls - (phone ? Math.min(250, r.h * 0.36) : compact ? 108 : 134);
  const head = phone ? 76 : 50;
  const step = mechanismSteps(reaction)[player.step]!;
  const title = pathOf(reaction) + '  ·  ' + (player.step === 3 ? 'Σ' : String(player.step + 1) + '/3');
  const titleSize = phone ? 14 : 16;
  label(v, title, pad, 23, { size: titleSize, weight: 800, color: t.series[0] });
  const layers = player.layers({ view: s.view, rotation: s.rotation, reduced: v.still });
  {
    const sub = layers[0]!.state.subtitle;
    g.save();
    g.globalAlpha *= sub.alpha;
    const start = phone ? pad : pad + measure(v, title, titleSize, 800) + 15;
    paragraph(v, sub.text[lang], start, (phone ? 39 : 13) + sub.shift, r.w - start - pad, {
      size: phone ? 14 : 16,
      weight: 700,
      maxLines: 2,
    });
    g.restore();
  }
  for (const { state, alpha } of layers) {
    g.save();
    g.globalAlpha *= alpha;
    drawReaction(
      { g, theme: t, colors: v.colors, view: s.view, rotation: s.rotation, partial: s.partial },
      { x: pad, y: head, w: r.w - 2 * pad, h: footer - head - 6 },
      player.timeline.spec,
      state,
    );
    g.restore();
  }
  const graphW = phone ? r.w - 2 * pad : Math.max(207, r.w * 0.32);
  const graphX = r.w - pad - graphW,
    graphY = phone ? r.h - controls - 95 : footer + 4;
  const width = phone ? r.w - 2 * pad : graphX - 2 * pad;
  g.strokeStyle = withAlpha(t.muted, 0.22);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(pad, footer);
  g.lineTo(r.w - pad, footer);
  g.stroke();
  const stages = mechanismProfile(reaction);
  const names = stages.map((p) => p.label?.[lang] ?? L('Übergangszustand', 'Transition state')[lang]);
  label(v, v.tr('profileTitle'), graphX, graphY + 11, { weight: 700, size: 12, color: t.muted });
  const graphH = r.h - controls - graphY - 23;
  player.profile(v, { x: graphX, y: graphY + 23, w: graphW, h: graphH }, names);
  const eq = step.equation;
  let y = footer + 10;
  if (eq) {
    const text = formulaUnicode(eq);
    label(v, text, pad, y + 9, { size: Math.min(16, (16 * width) / measure(v, text, 16, 700)), weight: 700 });
    const q = (n: number) => v.fmt.signed(n, 0);
    const balance = v.tr('balanceShort', {
      ok: stepBalanced(step) ? '✓' : '✗',
      l: q(sideCharge(eq, 'left')),
      r: q(sideCharge(eq, 'right')),
    });
    label(v, balance, pad, y + 30, { color: t.series[2], size: 12, weight: 600 });
    y += 45;
  } else {
    label(v, step.title[lang], pad, y + 9, { size: 15, weight: 700 });
    y += 25;
  }
  const selected = player.selected;
  const explanation =
    selected === null
      ? step.text[lang]
      : names[selected] +
        ' · ' +
        v.tr(
          stages[selected]?.kind === 'ts'
            ? 'tsExplain'
            : selected === 0
              ? 'reactantsExplain'
              : selected === stages.length - 1
                ? 'productExplain'
                : 'intermediateExplain',
        );
  const space = (phone ? graphY : r.h - controls) - y - 4;
  const short =
    selected !== null
      ? names[selected]!
      : step.kind === 'sum'
        ? rateLaw(reaction)
        : step.kind === 'ts'
          ? v.tr('noEquationTs')
          : step.kind === 'approach'
            ? L('OH⁻ greift gegenüber dem Bromatom an.', 'OH⁻ attacks opposite the bromine atom.')[lang]
            : step.title[lang];
  const body = wrap(v, explanation, width, 12.5).length * 17 <= space ? explanation : short;
  paragraph(v, s.simple && selected === null ? short : body, pad, y, width, {
    size: 13,
    maxLines: Math.max(1, Math.floor(space / 17)),
    color: t.muted,
  });
  player.controls(v, { x: pad, y: r.h - controls, w: r.w - pad * 2, h: controls }, s.scale);
}

export function mechanismAnnouncement(lang: Lang, r: Reaction, step: number) {
  const st = mechanismSteps(r)[step]!;
  return st.title[lang] + '. ' + st.text[lang];
}
