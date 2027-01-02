import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { at, donors, GROUPS, leak, SAMPLES, slide, SPIN, STEPS, WHITES, type Kind } from './model';
import { drawGive, drawSmear, drawSpin, drawTaskPic, drawTest, drawWound } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['blut-zentrifugiert', 'blutausstrich', 'blutbeutel', 'blutroehrchen', 'erythrozyt-rund', 'pflaster'];
const num = <K extends string>(key: K, de: string, en: string, min: number, max: number, step: number, def: number) => ({ key, type: 'number' as const, label: L(de, en), min, max, step, default: def, control: false });

/**
 * Blut und Blutgruppen: Zentrifuge, Ausstrich, Wundverschluss, Testkarte, Verträglichkeit.
 * Abwehr und Antikörperbildung: `immunsystem`; Blutkörperchen in Salzlösung: `osmose`; Vererbung: `mendel`.
 */
export default defineSimulation({
  id: 'blut',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'trenn', label: L('Zentrifuge', 'Centrifuge') },
        { value: 'ausstrich', label: L('Blut unter dem Mikroskop', 'Blood under the microscope') },
        { value: 'wunde', label: L('Wunde schließt sich', 'A wound closes') },
        { value: 'test', label: L('Blutgruppe bestimmen', 'Find the blood group') },
        { value: 'spende', label: L('Spenden und empfangen', 'Giving and receiving') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'trenn',
    },
    num('t', 'Zeit', 'Time', 0, SPIN, 0.1, 0),
    num('hk', 'Zellanteil', 'Share of cells', 30, 55, 1, 45),
    num('teil', 'Schicht', 'Layer', -1, 2, 1, -1),
    { key: 'an', type: 'boolean', label: L('Zentrifuge läuft', 'Centrifuge running'), default: false, control: false },
    num('x', 'Lage quer', 'Position across', 0, 100, 0.2, 50),
    num('y', 'Lage längs', 'Position along', 0, 100, 0.2, 0),
    { key: 'fund', type: 'text', label: L('Gefunden', 'Found'), default: '', maxLength: WHITES, control: false },
    { key: 'zelle', type: 'text', label: L('Zelle', 'Cell'), default: '', maxLength: 5, control: false },
    num('s', 'Schritt', 'Step', 0, STEPS, 1, 0),
    { key: 'plaett', type: 'boolean', label: L('Blutplättchen', 'Platelets'), default: true, control: false },
    { key: 'ca', type: 'boolean', label: L('Calcium', 'Calcium'), default: true, control: false },
    num('probe', 'Probe', 'Sample', 1, 8, 1, 1),
    { key: 'tropf', type: 'text', label: L('Tropfen', 'Drops'), default: '000', maxLength: 3, control: false },
    num('tipp', 'Gruppe', 'Group', -1, 7, 1, -1),
    num('e', 'Empfänger', 'Recipient', 0, 7, 1, 2),
    num('k', 'Konserve', 'Blood bag', 0, 7, 1, 4),
    {
      key: 'art',
      type: 'choice',
      label: L('Art der Spende', 'Kind of donation'),
      options: [
        { value: 'zellen', label: L('Blutzellen', 'Blood cells') },
        { value: 'plasma', label: L('Plasma', 'Plasma') },
      ],
      default: 'zellen',
      control: false,
    },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'dreh', label: L('Zentrifuge starten', 'Start the centrifuge'), primary: true, visibleIf: is('trenn') },
    { id: 'schritt', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('wunde') },
    { id: 'probe', label: L('Nächste Probe', 'Next sample'), primary: true, visibleIf: is('test') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('trenn', 'ausstrich', 'wunde', 'test') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'trenn'
      ? L('Starte die Zentrifuge und tippe die Schichten an.', 'Start the centrifuge and tap the layers.')
      : v.mode === 'ausstrich'
        ? L('Ziehe am Bild oder an der kleinen Karte und tippe Zellen an.', 'Drag the picture or the small map and tap cells.')
        : v.mode === 'wunde'
          ? L('Geh Schritt für Schritt weiter. Nimm dann Plättchen oder Calcium weg.', 'Go on step by step. Then take away platelets or calcium.')
          : v.mode === 'test'
            ? L('Tropfe auf alle drei Felder und wähle die Blutgruppe.', 'Put drops on all three fields and choose the blood group.')
            : v.mode === 'spende'
              ? L('Wähle Empfänger und Konserve. Vergleiche Blutzellen und Plasma.', 'Choose recipient and bag. Compare blood cells and plasma.')
              : QUIZ_HINT,
  readouts: [
    { key: 'zellen', label: L('Zellanteil', 'Share of cells'), spoiler: true },
    { key: 'fund', label: L('Weiße Zellen gefunden', 'White cells found') },
    { key: 'austritt', label: L('Blutaustritt', 'Blood loss'), spoiler: true },
    { key: 'spender', label: L('Passende Spender', 'Suitable donors'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'frisch', label: L('Frisches Blut', 'Fresh blood'), values: { mode: 'trenn', t: 0, hk: 45, teil: -1 } },
    { id: 'getrennt', label: L('Getrennt', 'Separated'), values: { mode: 'trenn', t: 10, hk: 45, teil: 0 } },
    { id: 'suche', label: L('Weiße Zellen suchen', 'Search for white cells'), values: { mode: 'ausstrich', x: 50, y: 0, fund: '', zelle: '' } },
    { id: 'heil', label: L('Wunde wird dicht', 'Wound is sealed'), values: { mode: 'wunde', s: 4, plaett: true, ca: true } },
    { id: 'ohneca', label: L('Ohne Calcium', 'Without calcium'), values: { mode: 'wunde', s: 4, plaett: true, ca: false } },
    { id: 'karte', label: L('Testkarte lesen', 'Read a test card'), values: { mode: 'test', probe: 2, tropf: '111', tipp: -1 } },
    { id: 'null', label: L('0− spendet Zellen', '0− gives cells'), values: { mode: 'spende', e: 7, k: 0, art: 'zellen' } },
    { id: 'nullplasma', label: L('0− spendet Plasma', '0− gives plasma'), values: { mode: 'spende', e: 7, k: 0, art: 'plasma' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const field = slide();
    /** genaue Zeit beim Drehen; der Parameter hat nur eine Nachkommastelle */
    let spin = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => (mode === 'trenn' ? p.an : mode === 'wunde' || mode === 'spende'),
      tick(dt) {
        if (p.mode !== 'trenn' || !p.an) return;
        spin = Math.max(spin, p.t) + dt * 1.6;
        const t = Math.min(SPIN, Math.round(spin * 10) / 10);
        if (t !== p.t) ctx.set({ t });
        if (t >= SPIN) ctx.set({ an: false });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        const i = Number(k);
        if (id.startsWith('schicht-')) ctx.set({ teil: p.teil === i ? -1 : i });
        else if (id.startsWith('weiss-') && p.fund.includes(k)) ctx.set({ zelle: k });
        else if (id.startsWith('plaett-') || id === 'plaett') ctx.set({ plaett: !p.plaett });
        else if (id.startsWith('ca-') || id === 'ca') ctx.set({ ca: !p.ca });
        else if (id.startsWith('tropf-')) ctx.set({ tropf: [0, 1, 2].map((j) => (j === i || p.tropf[j] === '1' ? '1' : '0')).join('') });
        else if (id.startsWith('tipp-')) ctx.set({ tipp: i });
        else if (id.startsWith('emp-')) ctx.set({ e: i });
        else if (id.startsWith('kon-')) ctx.set({ k: i });
        else if (id.startsWith('art-')) ctx.set({ art: k as Kind });
      },
      readouts(mode) {
        ctx.readout('zellen', mode === 'trenn' ? `${p.hk} %` : null);
        ctx.readout('fund', mode === 'ausstrich' ? `${p.fund.length}/${WHITES}` : null);
        ctx.readout('austritt', mode === 'wunde' ? `${ctx.fmt.num(100 * leak(at(p.s, p.plaett, p.ca)), 0)} %` : null);
        ctx.readout('spender', mode === 'spende' ? `${ctx.fmt.num(donors(GROUPS[p.e]!, p.art as Kind), 1)} %` : null);
      },
      action(id) {
        if (id === 'dreh') {
          spin = 0;
          // ohne Animation (ruhige Darstellung) springt die Zentrifuge ans Ende
          if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) ctx.set({ t: SPIN, an: false });
          else ctx.set({ t: p.t >= SPIN ? 0 : p.t, an: true });
        } else if (id === 'schritt') ctx.set({ s: Math.min(STEPS, p.s + 1) });
        else if (id === 'probe') ctx.set({ probe: (p.probe % SAMPLES.length) + 1, tropf: '000', tipp: -1 });
        else if (id === 'zurueck') ctx.set(p.mode === 'trenn' ? { t: 0, hk: 45, an: false, teil: -1 } : p.mode === 'ausstrich' ? { fund: '', zelle: '', x: 50, y: 0 } : p.mode === 'wunde' ? { s: 0, plaett: true, ca: true } : { tropf: '000', tipp: -1 });
      },
      draw(v, r, mode) {
        const put = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'trenn') drawSpin(v, r, p.t, p.hk, p.teil, p.an, put);
        else if (mode === 'ausstrich')
          drawSmear(v, r, p.x, p.y, p.fund, p.zelle, put, (i) => {
            const c = field[i];
            const add = c?.kind === 'weiss' && !p.fund.includes(String(c.type));
            ctx.set({ zelle: String(i), ...(add ? { fund: [...p.fund, String(c.type)].sort().join('') } : {}) });
          });
        else if (mode === 'wunde') drawWound(v, r, p.s, p.plaett, p.ca);
        else if (mode === 'test') drawTest(v, r, p.probe, p.tropf, p.tipp);
        else drawGive(v, r, p.e, p.k, p.art as Kind);
      },
    });
  },
});
