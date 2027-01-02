import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { animal } from './draw';
import { CELLS, CLAIMS, expression, fate, kept, MARKS, N_MAX, openness, orangeShare, founders, READS, STAGES, type CellType } from './model';
import { CELL, EVIDENCE_NAME, GENE } from './names';
import { drawBees } from './scene-biene';
import { drawChrom } from './scene-chrom';
import { drawCat } from './scene-katze';
import { drawClaims } from './scene-sicher';
import { drawDivision } from './scene-teil';
import { drawFactors } from './scene-tf';
import { drawCells } from './scene-zellen';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  animal(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.15, w: r.w - 28, h: r.h * 0.7 });
};

/**
 * Epigenetik: gleiche DNA in verschiedenen Zellen, Chromatin, Transkriptionsfaktoren,
 * Weitergabe bei der Teilung, Schildpattkatze, Honigbienen und die Frage, was gesichert ist.
 * Lac-Operon: `genregulation`; Ablauf von Transkription und Translation: `proteinbiosynthese`.
 */
export default defineSimulation({
  id: 'epigenetik',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: Object.fromEntries(['schildpattkatze', 'bienenkoenigin', 'honigbiene', 'maus-gelb', 'maus-braun'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zellen', label: L('Gleiche DNA', 'Same DNA') },
        { value: 'chrom', label: L('Chromatin', 'Chromatin') },
        { value: 'tf', label: L('Transkriptionsfaktoren', 'Transcription factors') },
        { value: 'teilung', label: L('Weitergabe bei der Teilung', 'Passed on at cell division') },
        { value: 'katze', label: L('Schildpattkatze', 'Tortoiseshell cat') },
        { value: 'biene', label: L('Königin oder Arbeiterin?', 'Queen or worker?') },
        { value: 'sicher', label: L('Gesichert?', 'Is it certain?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zellen',
    },
    { key: 'zelle', type: 'choice', label: L('Zelle', 'Cell'), options: CELLS.map((c) => ({ value: c, label: CELL[c] })), default: 'muskel', visibleIf: is('zellen') },
    { key: 'me', type: 'number', label: L('Methylgruppen an der DNA', 'Methyl groups on DNA'), min: 0, max: MARKS, step: 1, default: 2, visibleIf: is('chrom') },
    { key: 'ac', type: 'number', label: L('Acetylgruppen an Histonen', 'Acetyl groups on histones'), min: 0, max: MARKS, step: 1, default: 5, visibleIf: is('chrom') },
    { key: 'akt', type: 'boolean', label: L('Aktivator', 'Activator'), default: true, visibleIf: is('tf') },
    { key: 'rep', type: 'boolean', label: L('Repressor', 'Repressor'), default: false, visibleIf: is('tf') },
    { key: 'enh', type: 'boolean', label: L('Enhancer vorhanden', 'Enhancer present'), default: true, visibleIf: is('tf') },
    { key: 'n', type: 'number', label: L('Zellteilungen', 'Cell divisions'), min: 0, max: N_MAX, step: 1, default: 3, visibleIf: is('teilung') },
    { key: 'enz', type: 'boolean', label: L('Erhaltungsenzym arbeitet', 'Maintenance enzyme works'), default: true, visibleIf: is('teilung') },
    { key: 'zeit', type: 'number', label: L('Entwicklungsstufe', 'Stage of development'), min: 0, max: STAGES, step: 1, default: STAGES, visibleIf: is('katze') },
    { key: 'seed', type: 'number', label: L('Katze Nr.', 'Cat no.'), min: 1, max: 99, step: 1, default: 7, visibleIf: is('katze') },
    { key: 'futter', type: 'boolean', label: L('Dauerhaft Gelée royale', 'Royal jelly all the time'), default: false, visibleIf: is('biene') },
    { key: 'dnmt', type: 'boolean', label: L('Enzym Dnmt3 aktiv', 'Enzyme Dnmt3 active'), default: true, visibleIf: is('biene') },
    { key: 'a', type: 'number', label: L('Aussage', 'Statement'), min: 1, max: CLAIMS.length, step: 1, default: 1, visibleIf: is('sicher') },
    { key: 'g', type: 'text', label: L('Einschätzung', 'Judgement'), default: '', maxLength: 2, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'weiter', label: L('Nächste Aussage', 'Next statement'), primary: true, visibleIf: is('sicher') }, { id: 'wurf', label: L('Neue Katze', 'New cat'), primary: true, visibleIf: is('katze') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'zellen'
      ? L('Tippe eine Zelle an: Welches Gen wird abgelesen?', 'Tap a cell: which gene is read?')
      : v.mode === 'chrom'
        ? L('Setze Methyl- und Acetylgruppen mit − und +.', 'Add methyl and acetyl groups with − and +.')
        : v.mode === 'tf'
          ? L('Schalte Aktivator, Repressor und Enhancer um.', 'Toggle activator, repressor and enhancer.')
          : v.mode === 'teilung'
            ? L('Ziehe die Zahl der Teilungen im Diagramm und schalte das Enzym aus.', 'Drag the number of divisions in the chart and switch off the enzyme.')
            : v.mode === 'katze'
              ? L('Gehe die Stufen durch und würfle neue Katzen.', 'Go through the stages and roll new cats.')
              : v.mode === 'biene'
                ? L('Ändere Futter und Enzym.', 'Change food and enzyme.')
                : v.mode === 'sicher'
                  ? L('Schätze ein, wie sicher die Aussage ist.', 'Judge how certain the statement is.')
                  : QUIZ_HINT,
  readouts: [
    { key: 'gen', label: L('Abgelesen', 'Read'), spoiler: true },
    { key: 'mrna', label: L('mRNA (Modell)', 'mRNA (model)'), spoiler: true },
    { key: 'anteil', label: L('Methylierung übrig', 'Methylation left'), spoiler: true },
    { key: 'zellen', label: L('Zellen mit aktivem „orange“', 'Cells with active “orange”'), spoiler: true },
    { key: 'biene', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'urteil', label: L('Einordnung', 'Judgement'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'muskel', label: L('Muskelzelle', 'Muscle cell'), values: { mode: 'zellen', zelle: 'muskel' } },
    { id: 'nerv', label: L('Nervenzelle', 'Nerve cell'), values: { mode: 'zellen', zelle: 'nerv' } },
    { id: 'dicht', label: L('Verdichtet', 'Condensed'), values: { mode: 'chrom', me: 7, ac: 1 } },
    { id: 'offen', label: L('Offen', 'Open'), values: { mode: 'chrom', me: 1, ac: 7 } },
    { id: 'schleife', label: L('Schleife', 'Loop'), values: { mode: 'tf', akt: true, rep: false, enh: true } },
    { id: 'repressor', label: L('Mit Repressor', 'With repressor'), values: { mode: 'tf', akt: true, rep: true, enh: true } },
    { id: 'mit', label: L('Teilung mit Enzym', 'Division with enzyme'), values: { mode: 'teilung', n: 8, enz: true } },
    { id: 'ohne', label: L('Teilung ohne Enzym', 'Division without enzyme'), values: { mode: 'teilung', n: 3, enz: false } },
    { id: 'wahl', label: L('Die Wahl des X', 'The choice of X'), values: { mode: 'katze', zeit: 2, seed: 7 } },
    { id: 'katze', label: L('Fertige Katze', 'Finished cat'), values: { mode: 'katze', zeit: 5, seed: 7 } },
    { id: 'koenigin', label: L('Gelée royale', 'Royal jelly'), values: { mode: 'biene', futter: true, dnmt: true } },
    { id: 'dnmt', label: L('Dnmt3 ausgeschaltet', 'Dnmt3 switched off'), values: { mode: 'biene', futter: false, dnmt: false } },
    { id: 'enkel', label: L('Vererbt an Enkel?', 'Passed to grandchildren?'), values: { mode: 'sicher', a: 4 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const wurf = () => ctx.set({ seed: p.seed >= 99 ? 1 : p.seed + 1 });
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode !== 'ueben',
      update(changed, source) {
        if (source === 'input' && changed.has('a') && p.g !== '') ctx.set({ g: '' });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zelle-')) ctx.set({ zelle: k as CellType });
        else if (id === 'me-plus') ctx.set({ me: Math.min(MARKS, p.me + 1) });
        else if (id === 'me-minus') ctx.set({ me: Math.max(0, p.me - 1) });
        else if (id === 'ac-plus') ctx.set({ ac: Math.min(MARKS, p.ac + 1) });
        else if (id === 'ac-minus') ctx.set({ ac: Math.max(0, p.ac - 1) });
        else if (id === 'sw-akt') ctx.set({ akt: !p.akt });
        else if (id === 'sw-rep') ctx.set({ rep: !p.rep });
        else if (id === 'sw-enh') ctx.set({ enh: !p.enh });
        else if (id.startsWith('zeit-')) ctx.set({ zeit: Number(k) });
        else if (id === 'wurf') wurf();
        else if (id === 'futter') ctx.set({ futter: !p.futter });
        else if (id === 'dnmt') ctx.set({ dnmt: !p.dnmt });
        else if (id.startsWith('ev-')) ctx.set({ g: k });
        else if (id.startsWith('a-')) ctx.set({ a: Number(k), g: '' });
      },
      action(id) {
        if (id === 'weiter') ctx.set({ a: (p.a % CLAIMS.length) + 1, g: '' });
        else if (id === 'wurf') wurf();
      },
      readouts(mode) {
        const pct = (x: number) => `${ctx.fmt.num(x * 100, x > 0 && x < 0.1 ? 1 : 0)} %`;
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        ctx.readout('gen', mode === 'zellen' ? GENE[READS[p.zelle as CellType]][lang] : null);
        ctx.readout('mrna', mode === 'chrom' ? pct(openness(p.me, p.ac)) : mode === 'tf' ? pct(expression(p.akt, p.rep, p.enh)) : null);
        ctx.readout('anteil', mode === 'teilung' ? pct(kept(p.n, p.enz)) : null);
        ctx.readout('zellen', mode === 'katze' && p.zeit >= 2 ? pct(orangeShare(founders(p.seed))) : null);
        const out = fate(p.futter, p.dnmt);
        ctx.readout('biene', mode === 'biene' ? (out === 'koenigin' ? L('Königin', 'queen') : out === 'arbeiterin' ? L('Arbeiterin', 'worker') : L('viele Königinnen', 'many queens'))[lang] : null);
        ctx.readout('urteil', mode === 'sicher' && p.g !== '' ? EVIDENCE_NAME[CLAIMS[p.a - 1]!][lang] : null);
      },
      draw(v, r, mode) {
        if (mode === 'zellen') drawCells(v, r, p.zelle as CellType);
        else if (mode === 'chrom') drawChrom(v, r, p.me, p.ac);
        else if (mode === 'tf') drawFactors(v, r, p.akt, p.rep, p.enh);
        else if (mode === 'teilung') drawDivision(v, r, p.n, p.enz, (n) => ctx.set({ n }));
        else if (mode === 'katze') drawCat(v, r, p.zeit, p.seed);
        else if (mode === 'biene') drawBees(v, r, p.futter, p.dnmt);
        else drawClaims(v, r, p.a, p.g);
      },
    });
  },
});
