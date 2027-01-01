import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, aminoAcidOf, type BioView, type RnaBase } from '../../../sim-core/bio';
import { assess, cleanCodon, cleanTemplate, DEFAULT_TEMPLATE, exonsOf, geneOf, HBB_MRNA, matureLength, MAX_BASES, mutate, riboState, riboSteps, SICKLE_POS, transState, type MutKind, type SpliceVariant } from './model';
import { drawMutationView, verdictText } from './scene-mutation';
import { drawQuiz } from './scene-quiz';
import { drawSunView, type SunHit } from './scene-sonne';
import { drawSpliceView, SPLICE_STEPS } from './scene-spleiss';
import { drawTranscriptionView } from './scene-trans';
import { drawTranslationView } from './scene-translation';
import { drawWayView, WAY_STEPS } from './scene-weg';
import { STRINGS } from './strings';
import { checkTask, cleanSequence, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'weg' | 'trans' | 'lation' | 'sonne' | 'mut' | 'spleiss' | 'ueben';
const TIMED: readonly string[] = ['weg', 'trans', 'lation', 'spleiss'];
const timed = (v: { mode?: unknown; sb?: unknown }): boolean => TIMED.includes(String(v.mode)) && !(v.mode === 'trans' && v.sb === true);
/** Dauer eines Films in Sekunden */
const DURATION: Record<string, number> = { weg: 26, trans: 16, lation: 34, spleiss: 14 };

/**
 * Vom Gen zum Protein (Klasse 9–12): Überblick als Film, Transkription,
 * Translation am Ribosom, Code-Sonne, Mutationen, Spleißen und Aufgaben.
 */
export default defineSimulation({
  id: 'proteinbiosynthese',
  images: { cellRound: 'erythrozyt-rund.webp', cellSickle: 'erythrozyt-sichel.webp' },
  animated: true,
  animatedIf: timed,
  layout: { aspect: 1.6, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'weg', label: L('Überblick', 'Overview') },
        { value: 'trans', label: L('Transkription', 'Transcription') },
        { value: 'lation', label: L('Translation', 'Translation') },
        { value: 'sonne', label: L('Code-Sonne', 'Codon wheel') },
        { value: 'mut', label: L('Mutation', 'Mutation') },
        { value: 'spleiss', label: L('Spleißen', 'Splicing') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'weg',
    },
    { key: 't', type: 'number', label: L('Ablauf', 'Progress'), min: 0, max: 100, step: 0.5, default: 20, unit: '%', visibleIf: timed },
    {
      key: 'seq',
      type: 'text',
      label: L('Codogener Strang (3′→5′)', 'Template strand (3′→5′)'),
      default: DEFAULT_TEMPLATE,
      maxLength: MAX_BASES,
      visibleIf: (v) => v.mode === 'weg' || v.mode === 'trans' || v.mode === 'lation' || (v.mode === 'mut' && v.gen === 'bsp'),
    },
    { key: 'sb', type: 'boolean', label: L('mRNA selbst ergänzen', 'Complete the mRNA yourself'), default: false, visibleIf: (v) => v.mode === 'trans' },
    { key: 'er', type: 'text', label: L('ergänzte Basen', 'bases added'), default: '', maxLength: MAX_BASES, control: false },
    { key: 'c', type: 'text', label: L('Codon der mRNA', 'mRNA codon'), default: '', maxLength: 3, visibleIf: (v) => v.mode === 'sonne' },
    {
      key: 'a',
      type: 'choice',
      label: L('Alle Codons von', 'All codons of'),
      display: 'menu',
      options: [
        { value: '-', label: L('– keine Auswahl –', '– no selection –') },
        ...Object.entries(AMINO_ACIDS).map(([value, a]) => ({ value, label: L(a.de, a.en) })),
        { value: '*', label: L('Stopp', 'stop') },
      ],
      default: '-',
      visibleIf: (v) => v.mode === 'sonne',
    },
    {
      key: 'gen',
      type: 'choice',
      label: L('Gen', 'Gene'),
      options: [
        { value: 'hbb', label: L('β-Globin (Anfang)', 'β-globin (start)') },
        { value: 'bsp', label: L('eigener Strang', 'own strand') },
      ],
      default: 'hbb',
      visibleIf: (v) => v.mode === 'mut',
    },
    {
      key: 'art',
      type: 'choice',
      label: L('Art der Mutation', 'Kind of mutation'),
      display: 'menu',
      options: [
        { value: 'tausch', label: L('eine Base tauschen', 'substitute one base') },
        { value: 'ein', label: L('eine Base einfügen', 'insert one base') },
        { value: 'weg', label: L('eine Base entfernen', 'delete one base') },
        { value: 'ein3', label: L('drei Basen einfügen', 'insert three bases') },
        { value: 'weg3', label: L('drei Basen entfernen', 'delete three bases') },
      ],
      default: 'tausch',
      visibleIf: (v) => v.mode === 'mut',
    },
    { key: 'ort', type: 'number', label: L('Base Nummer', 'Base number'), min: 1, max: MAX_BASES + 3, step: 1, default: SICKLE_POS + 1, visibleIf: (v) => v.mode === 'mut' },
    {
      key: 'nb',
      type: 'choice',
      label: L('Neue Base', 'New base'),
      options: (['A', 'C', 'G', 'U'] as const).map((b) => ({ value: b, label: L(b, b) })),
      default: 'U',
      visibleIf: (v) => v.mode === 'mut' && v.art !== 'weg' && v.art !== 'weg3',
    },
    {
      key: 'org',
      type: 'choice',
      label: L('Zelle', 'Cell'),
      options: [
        { value: 'eu', label: L('Eukaryoten', 'eukaryotes') },
        { value: 'pro', label: L('Bakterien', 'bacteria') },
      ],
      default: 'eu',
      visibleIf: (v) => v.mode === 'spleiss',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Spleißvariante', 'Splice variant'),
      options: [
        { value: 'alle', label: L('alle Exons', 'all exons') },
        { value: 'ohne2', label: L('ohne Exon 2', 'without exon 2') },
        { value: 'ohne3', label: L('ohne Exon 3', 'without exon 3') },
      ],
      default: 'alle',
      visibleIf: (v) => v.mode === 'spleiss' && v.org === 'eu',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', maxLength: 40, visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) => {
    switch (v.mode as Mode) {
      case 'weg':
        return L('Spiele den Film ab oder ziehe den Regler „Ablauf“: Was bleibt im Zellkern, was verlässt ihn?', 'Play the film or drag the “Progress” slider: what stays in the nucleus, what leaves it?');
      case 'trans':
        return L('Spiele ab oder ergänze die mRNA selbst. Du kannst auch einen eigenen codogenen Strang eingeben.', 'Play, or complete the mRNA yourself. You can also enter your own template strand.');
      case 'lation':
        return L('Gehe mit „Schritt weiter“ durch die Translation oder tippe unten ein Codon an.', 'Go through translation with “Next step” or tap a codon at the bottom.');
      case 'sonne':
        return L('Tippe die Sonne von innen nach außen an. Ein Feld am Rand zeigt alle Codons dieser Aminosäure.', 'Tap the wheel from the inside out. A field on the rim shows all codons of that amino acid.');
      case 'mut':
        return L('Tippe eine Base der mRNA an und wähle die Art der Mutation. Sage das Ergebnis vorher.', 'Tap a base of the mRNA and choose the kind of mutation. Predict the result first.');
      case 'spleiss':
        return L('Spiele das Spleißen ab und vergleiche die Varianten.', 'Play the splicing and compare the variants.');
      default:
        return L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.');
    }
  },
  actions: [
    { id: 'back', label: L('Schritt zurück', 'Step back'), visibleIf: timed },
    { id: 'next', label: L('Schritt weiter', 'Next step'), primary: true, visibleIf: timed },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'weg', label: L('Der Weg vom Gen zum Protein', 'The path from gene to protein'), values: { mode: 'weg', t: 20 } },
    { id: 'pore', label: L('Die mRNA verlässt den Kern', 'The mRNA leaves the nucleus'), values: { mode: 'weg', t: 41 } },
    { id: 'trans', label: L('Transkription: die mRNA wächst', 'Transcription: the mRNA grows'), values: { mode: 'trans', t: 55 } },
    { id: 'selbst', label: L('mRNA selbst ergänzen', 'Complete the mRNA yourself'), values: { mode: 'trans', sb: true, er: '' } },
    { id: 'bindung', label: L('Ribosom: Peptidbindung', 'Ribosome: peptide bond'), values: { mode: 'lation', t: 41, seq: 'TACCTAAAGACGCCGATT' } },
    { id: 'stopp', label: L('Ribosom: Stopp und Freisetzung', 'Ribosome: stop and release'), values: { mode: 'lation', t: 84 } },
    { id: 'aug', label: L('Code-Sonne: AUG', 'Codon wheel: AUG'), values: { mode: 'sonne', c: 'AUG' } },
    { id: 'leu', label: L('Sechs Codons für Leucin', 'Six codons for leucine'), values: { mode: 'sonne', a: 'L' } },
    { id: 'sichel', label: L('Sichelzell-Hämoglobin', 'Sickle-cell haemoglobin'), values: { mode: 'mut', gen: 'hbb', art: 'tausch', ort: 20, nb: 'U' } },
    { id: 'stumm', label: L('Stumme Mutation: GAG → GAA', 'Silent mutation: GAG → GAA'), values: { mode: 'mut', gen: 'hbb', art: 'tausch', ort: 21, nb: 'A' } },
    { id: 'fruehstopp', label: L('Vorzeitiger Stopp: GAG → UAG', 'Premature stop: GAG → UAG'), values: { mode: 'mut', gen: 'hbb', art: 'tausch', ort: 19, nb: 'U' } },
    { id: 'raster', label: L('Leserasterverschiebung', 'Frameshift'), values: { mode: 'mut', gen: 'hbb', art: 'weg', ort: 8 } },
    { id: 'drei', label: L('Drei Basen mehr: ein Codon mehr', 'Three bases more: one codon more'), values: { mode: 'mut', gen: 'hbb', art: 'ein3', ort: 10, nb: 'A' } },
    { id: 'spleiss', label: L('Spleißen im Zellkern', 'Splicing in the nucleus'), values: { mode: 'spleiss', t: 45 } },
    { id: 'alternativ', label: L('Alternatives Spleißen', 'Alternative splicing'), values: { mode: 'spleiss', sp: 'ohne2', t: 100 } },
    { id: 'bakterien', label: L('Bakterien: alles gleichzeitig', 'Bacteria: all at once'), values: { mode: 'spleiss', org: 'pro', t: 80 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasWeg'));
    const p = ctx.params;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let sun: SunHit[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    /** Zeitpunkt beim Abspielen, feiner als der Schritt des Reglers */
    let playT: number | null = null;
    let wrong = '';
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const template = () => cleanTemplate(p.seq);
    const gene = () => geneOf(p.seq);
    const mutMrna = () => (p.gen === 'hbb' ? HBB_MRNA : gene().mrna);
    const mutation = () => mutate(mutMrna(), p.art as MutKind, p.ort - 1, p.nb as RnaBase);
    /** richtig ergänzte Basen (der gültige Anfang der Eingabe) */
    const typed = () => {
      const mrna = gene().mrna;
      const er = p.er.toUpperCase();
      let k = 0;
      while (k < er.length && er[k] === mrna[k]) k++;
      return k;
    };

    const activate = (id: string) => {
      const at = id.indexOf(':');
      const head = at < 0 ? id : id.slice(0, at);
      const rest = at < 0 ? '' : id.slice(at + 1);
      if (head === 't') {
        ctx.clock.pause();
        ctx.set({ t: Number(rest) });
      } else if (head === 'sun') ctx.set({ c: rest, a: '-' });
      else if (head === 'aa') ctx.set({ a: rest as typeof p.a, c: '' });
      else if (head === 'pos') ctx.set({ ort: Number(rest) + 1 });
      else if (head === 'kind') ctx.set({ art: rest as MutKind });
      else if (head === 'nb') ctx.set({ nb: rest as RnaBase });
      else if (head === 'org') ctx.set({ org: rest as 'eu' | 'pro' });
      else if (head === 'sp') ctx.set({ sp: rest as SpliceVariant });
      else if (head === 'base') {
        if (rest === 'restart') {
          wrong = '';
          ctx.set({ er: '' });
          ctx.requestRender();
          return;
        }
        const mrna = gene().mrna;
        const k = typed();
        if (k >= mrna.length) return;
        if (mrna[k] === rest) {
          wrong = '';
          ctx.set({ er: mrna.slice(0, k + 1) });
          ctx.announce(ctx.t('ok'));
        } else {
          wrong = rest;
          ctx.announce(ctx.t('no'));
        }
        updateReadouts();
        ctx.requestRender();
      } else if (head === 'key') {
        const cur = task.sequence ? cleanSequence(p.qa) : p.qa.trim();
        ctx.set({ qa: rest === '⌫' ? cur.slice(0, -1) : (cur + rest).slice(0, 24) });
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
    };

    new TapTarget(surface, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return sun.find((h) => h.test(x, y))?.id ?? null;
      },
      onTap: activate,
    });

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'ok' : 'no'));
    };

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let info: string;
      let key: string | null = null;
      if (mode === 'weg') {
        info = tr('rdWay', { t: ctx.fmt.num(p.t, 0) });
        key = tr('rdMrna', { s: gene().mrna });
      } else if (mode === 'trans') {
        const g = gene();
        const made = p.sb ? typed() : Math.floor(transState(p.t, g.mrna.length).made + 1e-6);
        info = tr('rdTrans', { n: made, m: g.mrna.length });
        key = tr('rdMrna', { s: g.mrna });
      } else if (mode === 'lation') {
        const g = gene();
        if (g.start < 0) info = ctx.t('rdNoStart');
        else {
          const st = riboState(p.t, g.chain.length || 1, g.stopped);
          info = tr('rdCodon', { k: Math.min(g.chain.length, st.k + 1), n: g.chain.length });
          key = tr('rdChain', { s: g.chain.slice(0, st.length).map((a) => AMINO_ACIDS[a].short).join('-') || '–' });
        }
      } else if (mode === 'sonne') {
        const c = cleanCodon(p.c);
        info = p.a !== '-' ? ctx.t('rdSunAa') : tr('rdSun', { c: c || '–' });
        if (p.a === '-' && c.length === 3) {
          const aa = aminoAcidOf(c);
          key = aa ? AMINO_ACIDS[aa][ctx.lang] : ctx.lang === 'de' ? 'Stopp' : 'stop';
        }
      } else if (mode === 'mut') {
        const m = mutation();
        info = tr('rdPos', { p: m.pos + 1 });
        key = verdictText({ lang: ctx.lang } as BioView, assess(mutMrna(), m), m, mutMrna()).title;
      } else if (mode === 'spleiss') {
        info = p.org === 'pro' ? (ctx.lang === 'de' ? 'Bakterium' : 'bacterium') : tr('rdSplice', { n: exonsOf(p.sp as SpliceVariant).length });
        key = p.org === 'pro' ? null : tr('rdLen', { n: matureLength(p.sp as SpliceVariant) });
      } else info = tr('rdScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { weg: 'canvasWeg', trans: 'canvasTrans', lation: 'canvasLation', sonne: 'canvasSonne', mut: 'canvasMut', spleiss: 'canvasSpleiss', ueben: 'canvasUeben' }[p.mode as Mode] ?? 'canvasWeg';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    const stepsFor = (): readonly number[] => {
      if (p.mode === 'weg') return WAY_STEPS;
      if (p.mode === 'spleiss') return SPLICE_STEPS;
      const g = gene();
      if (p.mode === 'trans') return [0, ...Array.from({ length: g.mrna.length + 1 }, (_, i) => Math.ceil((10 + (i / g.mrna.length) * 78) * 2) / 2), 100];
      return riboSteps(g.chain.length || 1, g.stopped);
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (changed.has('seq') && source === 'input') ctx.set({ er: '' });
        if (changed.has('seq') || changed.has('sb') || changed.has('er') || fresh) wrong = '';
        if (source !== 'sim' && (changed.has('t') || changed.has('mode'))) {
          playT = null;
          ctx.clock.pause();
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'back' || id === 'next') {
          ctx.clock.pause();
          const steps = stepsFor();
          const at = id === 'next' ? steps.find((s) => s > p.t + 0.25) : [...steps].reverse().find((s) => s < p.t - 0.25);
          playT = null;
          ctx.set({ t: at ?? (id === 'next' ? 100 : 0) });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        if (!timed(p)) return;
        // am Ende beginnt „Abspielen“ wieder von vorn
        if (playT === null) playT = p.t >= 100 ? 0 : p.t;
        playT = Math.min(100, playT + (h * 100) / DURATION[p.mode]!);
        ctx.set({ t: Math.round(playT * 2) / 2 });
        if (playT >= 100) {
          playT = null;
          ctx.clock.pause();
        }
      },
      resetTime() {
        time = 0;
        playT = null;
        if (timed(p)) ctx.set({ t: 0 });
      },
      render() {
        const g = surface.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 560)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        sun = [];
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: prefersReducedMotion(),
        };
        const mode = p.mode as Mode;
        const hidden = ctx.isHidden('key');
        // beim Abspielen mit dem genaueren Zeitpunkt zeichnen
        const t = playT ?? p.t;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'weg') drawWayView(v, r, { t, gene: gene(), hidden });
        else if (mode === 'trans') drawTranscriptionView(v, r, { t, template: template(), mrna: gene().mrna, hidden: hidden && !p.sb, build: p.sb, typed: typed(), wrong });
        else if (mode === 'lation') drawTranslationView(v, r, { t, gene: gene(), hidden });
        else if (mode === 'sonne') sun = drawSunView(v, r, { codon: p.a === '-' ? cleanCodon(p.c) : '', amino: p.a === '-' ? '' : p.a, hidden });
        else if (mode === 'mut') drawMutationView(v, r, { mrna: mutMrna(), gene: p.gen as 'hbb' | 'bsp', kind: p.art as MutKind, pos: p.ort - 1, base: p.nb as RnaBase, hidden });
        else if (mode === 'spleiss') drawSpliceView(v, r, { t, variant: p.sp as SpliceVariant, organism: p.org as 'eu' | 'pro', hidden });
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        g.restore();
        const targets = [...sun.map((h) => ({ id: h.id, label: h.label, r: h.rect })), ...hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, r: h.r }))];
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});



