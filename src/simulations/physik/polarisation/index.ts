import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, Tv, View } from './common';
import { PRESETS } from './presets';
import { cinemaMessage, cinemaSummary, drawCinema, type CinemaState } from './scene-cinema';
import { drawHuygens, huygensMessage, huygensStart, huygensSummary, type HuygensState } from './scene-huygens';
import { drawLcd, lcdMessage, lcdSummary, type LcdState } from './scene-lcd';
import { drawMirror, mirrorMessage, mirrorSummary, SURFACES, type MirrorState, type SurfaceId } from './scene-mirror';
import { drawPol, polMessage, polSummary, type PolState } from './scene-pol';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawSky, skyMessage, skySummary, type SkyState } from './scene-sky';
import { drawWave, waveMessage, waveSummary, type WaveState } from './scene-wave';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PolTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Polarisation (Querwelle, Filterkette, Spiegelung, LCD, Himmel, 3D-Kino) und
 * Brechung im Wellenmodell (Huygens), dazu Übungsaufgaben.
 */
export default defineSimulation({
  id: 'polarisation',
  animated: true,
  animatedIf: (v) => v.mode === 'pol' || v.mode === 'huygens' || v.mode === 'welle' || v.mode === 'lcd',
  layout: { aspect: 1.2, aspectNarrow: 0.62, aspectPhone: 0.575 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'pol', label: L('Polarisationsfilter', 'Polarising filters') },
        { value: 'huygens', label: L('Brechung im Wellenmodell', 'Refraction in the wave model') },
        { value: 'welle', label: L('Querwelle oder Längswelle?', 'Transverse or longitudinal wave?') },
        { value: 'spiegel', label: L('Reflexion und Sonnenbrille', 'Reflection and sunglasses') },
        { value: 'lcd', label: L('LCD-Anzeige', 'LCD display') },
        { value: 'himmel', label: L('Blauer Himmel und Polfilter', 'Blue sky and polarising filter') },
        { value: 'kino', label: L('3D-Kino', '3D cinema') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'pol',
      display: 'menu',
    },
    {
      key: 'wt',
      type: 'choice',
      label: L('Welle', 'Wave'),
      options: [
        { value: 'quer', label: L('Querwelle (Licht, Seil)', 'transverse (light, rope)') },
        { value: 'laengs', label: L('Längswelle (Schall)', 'longitudinal (sound)') },
      ],
      default: 'quer',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'welle',
    },
    {
      key: 'wpol',
      type: 'boolean',
      label: L('Quelle schwingt in allen Richtungen (unpolarisiert)', 'source oscillates in all directions (unpolarised)'),
      default: true,
      visibleIf: (v) => v.mode === 'welle' && v.wt === 'quer',
    },
    { key: 'wf', type: 'number', label: L('Spalt/Filter drehen', 'Turn slit/filter'), min: 0, max: 180, step: 5, default: 90, unit: '°', visibleIf: (v) => v.mode === 'welle' },
    { key: 'ra', type: 'number', label: L('Einfallswinkel', 'Angle of incidence'), min: 0, max: 89, step: 1, default: 53, unit: '°', visibleIf: (v) => v.mode === 'spiegel' },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Oberfläche', 'Surface'),
      options: [
        { value: 'wasser', label: L('Wasser (n = 1,33)', 'water (n = 1.33)') },
        { value: 'glas', label: L('Glas (n = 1,5)', 'glass (n = 1.5)') },
        { value: 'diamant', label: L('Diamant (n = 2,42)', 'diamond (n = 2.42)') },
      ],
      default: 'wasser',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'spiegel',
    },
    { key: 'brille', type: 'boolean', label: L('Sonnenbrille aufsetzen', 'put on sunglasses'), default: false, visibleIf: (v) => v.mode === 'spiegel' },
    {
      key: 'gl',
      type: 'choice',
      label: L('Art der Brille', 'Kind of glasses'),
      options: [
        { value: 'pol', label: L('Polarisationsbrille', 'polarising') },
        { value: 'grau', label: L('nur grau getönt', 'grey tint only') },
      ],
      default: 'pol',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'spiegel' && v.brille === true,
    },
    { key: 'u', type: 'number', label: L('Spannung am Flüssigkristall', 'Voltage on the liquid crystal'), min: 0, max: 100, step: 5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'lcd' },
    { key: 'ziffer', type: 'number', label: L('Angezeigte Ziffer', 'Digit shown'), min: 0, max: 9, step: 1, default: 4, visibleIf: (v) => v.mode === 'lcd' },
    {
      key: 'hs',
      type: 'number',
      label: L('Blickrichtung: Winkel zur Sonne', 'View direction: angle to the sun'),
      min: 0,
      max: 180,
      step: 5,
      default: 90,
      unit: '°',
      visibleIf: (v) => v.mode === 'himmel',
    },
    { key: 'hon', type: 'boolean', label: L('Polfilter vor der Kamera', 'polarising filter in front of the camera'), default: true, visibleIf: (v) => v.mode === 'himmel' },
    { key: 'hf', type: 'number', label: L('Polfilter drehen', 'Turn the filter'), min: 0, max: 180, step: 5, default: 90, unit: '°', visibleIf: (v) => v.mode === 'himmel' && v.hon === true },
    { key: 'kt', type: 'number', label: L('Kopf neigen', 'Tilt your head'), min: -45, max: 45, step: 5, default: 0, unit: '°', visibleIf: (v) => v.mode === 'kino' },
    { key: 'kb', type: 'boolean', label: L('3D-Brille aufsetzen', 'put on 3D glasses'), default: true, visibleIf: (v) => v.mode === 'kino' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
    { key: 'th1', type: 'number', label: L('Winkel Polarisator', 'Angle of polariser'), min: 0, max: 180, step: 5, default: 0, unit: '°', visibleIf: (v) => v.mode === 'pol' },
    { key: 'mitte', type: 'boolean', label: L('drittes Filter in der Mitte', 'third filter in the middle'), default: false, visibleIf: (v) => v.mode === 'pol' },
    {
      key: 'th3',
      type: 'number',
      label: L('Winkel mittleres Filter', 'Angle of middle filter'),
      min: 0,
      max: 180,
      step: 5,
      default: 45,
      unit: '°',
      visibleIf: (v) => v.mode === 'pol' && v.mitte === true,
    },
    { key: 'th2', type: 'number', label: L('Winkel Analysator', 'Angle of analyser'), min: 0, max: 180, step: 5, default: 60, unit: '°', visibleIf: (v) => v.mode === 'pol' },
    {
      key: 'dg',
      type: 'choice',
      label: L('Diagramm über dem Winkel', 'Graph against the angle'),
      options: [
        { value: 'mitte', label: L('des mittleren Filters', 'of the middle filter') },
        { value: 'letzt', label: L('des Analysators', 'of the analyser') },
      ],
      default: 'mitte',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'pol' && v.mitte === true,
    },
    { key: 'real', type: 'boolean', label: L('reale Folie zum Vergleich', 'real film for comparison'), default: false, visibleIf: (v) => v.mode === 'pol' },
    { key: 'alpha', type: 'number', label: L('Einfallswinkel', 'Angle of incidence'), min: 5, max: 80, step: 1, default: 40, unit: '°', visibleIf: (v) => v.mode === 'huygens' },
    { key: 'n', type: 'number', label: L('Brechzahl n = c₁/c₂', 'Refractive index n = c₁/c₂'), min: 0.5, max: 2.5, step: 0.05, default: 1.5, visibleIf: (v) => v.mode === 'huygens' },
  ],
  hint: (v) =>
    v.mode === 'welle'
      ? L(
          'Ein Spalt lässt nur Schwingungen in seiner Richtung durch. Drehe ihn – bei einer Längswelle ändert sich nichts.',
          'A slit lets through only oscillations along it. Turn it – with a longitudinal wave nothing changes.',
        )
      : v.mode === 'spiegel'
        ? L(
            'Spiegelndes Licht ist teilweise polarisiert, beim Brewster-Winkel sogar vollständig. Setz die Sonnenbrille auf!',
            'Reflected light is partly polarised, at Brewster’s angle even completely. Put on the sunglasses!',
          )
        : v.mode === 'himmel'
          ? L(
              'Das Blau des Himmels ist Streulicht – und teilweise polarisiert, am stärksten 90° neben der Sonne. Dreh das Polfilter: Der Himmel wird dunkel, die Wolke bleibt hell.',
              'The blue of the sky is scattered light – and partly polarised, most strongly 90° away from the sun. Turn the filter: the sky goes dark, the cloud stays bright.',
            )
          : v.mode === 'kino'
            ? L(
                'Die Bilder für das linke und das rechte Auge sind senkrecht zueinander polarisiert. Neig den Kopf – dann sieht jedes Auge auch etwas vom falschen Bild.',
                'The images for the left and right eye are polarised at right angles. Tilt your head – then each eye also sees some of the wrong image.',
              )
            : v.mode === 'lcd'
              ? L(
                  'Zwischen gekreuzten Filtern dreht der Flüssigkristall das Licht. Mit Spannung hört er damit auf – das Segment wird dunkel.',
                  'Between crossed filters the liquid crystal twists the light. With voltage it stops – the segment goes dark.',
                )
              : v.mode === 'ueben'
                ? L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.')
                : v.mode === 'huygens'
                  ? L(
                      'Drücke Start: Jeder Punkt der Grenzfläche, den die Welle erreicht, sendet eine Elementarwelle aus. Ihre gemeinsame Tangente ist die neue Wellenfront.',
                      'Press play: every point of the boundary the wave reaches sends out a wavelet. Their common tangent is the new wave front.',
                    )
                  : L(
                      'Drehe den Analysator: Bei 90° zum Polarisator wird es dunkel. Was passiert, wenn du ein drittes Filter dazwischen stellst?',
                      'Turn the analyser: at 90° to the polariser it goes dark. What happens if you put a third filter in between?',
                    ),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;
    let task: PolTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    /** Feste Zeit bei reduzierter Bewegung und in Bildtests. */
    const start = () => (p.mode === 'huygens' ? huygensStart(Number(p.alpha)) : 0.6);
    const t = () => (prefersReducedMotion() ? start() : time);

    const pol = (): PolState => ({
      th1: Number(p.th1),
      th2: Number(p.th2),
      th3: Number(p.th3),
      mitte: Boolean(p.mitte),
      real: Boolean(p.real),
      overMiddle: p.dg !== 'letzt',
      t: t(),
      hidden: veiled(),
    });
    const wave = (): WaveState => ({
      kind: p.wt === 'laengs' ? 'laengs' : p.wpol ? 'unpol' : 'quer',
      angle: Number(p.wf),
      t: t(),
      hidden: veiled(),
    });
    const mirror = (): MirrorState => ({
      alpha: Number(p.ra),
      surface: (String(p.stoff) in SURFACES ? p.stoff : 'wasser') as SurfaceId,
      glasses: !p.brille ? 'none' : p.gl === 'grau' ? 'grau' : 'pol',
      hidden: veiled(),
    });
    const lcd = (): LcdState => ({ u: Number(p.u) / 100, digit: Number(p.ziffer), t: t(), hidden: veiled() });
    const sky = (): SkyState => ({ angle: Number(p.hs), filter: Boolean(p.hon), turn: Number(p.hf), hidden: veiled() });
    const cinema = (): CinemaState => ({ tilt: Number(p.kt), glasses: Boolean(p.kb), hidden: veiled() });
    const huygens = (): HuygensState => ({ alpha: Number(p.alpha), n: Number(p.n), t: t(), hidden: veiled() });

    function message(): string {
      switch (p.mode) {
        case 'welle':
          return waveMessage(tv, wave()).text;
        case 'spiegel':
          return mirrorMessage(tv, mirror()).text;
        case 'lcd':
          return lcdMessage(tv, lcd()).text;
        case 'himmel':
          return skyMessage(tv, sky()).text;
        case 'kino':
          return cinemaMessage(tv, cinema()).text;
        case 'huygens':
          return huygensMessage(tv, huygens()).text;
        case 'ueben':
          return tr('quizScore', { k: score.right, n: score.total, s: score.streak });
        default:
          return polMessage(tv, pol()).text;
      }
    }
    function result(): string | null {
      switch (p.mode) {
        case 'welle':
          return waveSummary(tv, wave());
        case 'spiegel':
          return mirrorSummary(tv, mirror());
        case 'lcd':
          return lcdSummary(tv, lcd());
        case 'himmel':
          return skySummary(tv, sky());
        case 'kino':
          return cinemaSummary(tv, cinema());
        case 'huygens':
          return huygensSummary(tv, huygens());
        case 'ueben':
          return null;
        default:
          return polSummary(tv, pol());
      }
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${p.mode}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind !== 'opt') return;
      ctx.set({ qa: a });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res) {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('mode') || changed.has('alpha') || changed.has('n')) time = start();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        time += Math.min(dt, 0.05) * (p.mode === 'huygens' ? 0.8 : 1);
      },
      resetTime() {
        time = start();
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          dpr: surface.dpr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        switch (p.mode) {
          case 'welle':
            drawWave(v, r, wave());
            break;
          case 'spiegel':
            drawMirror(v, r, mirror());
            break;
          case 'lcd':
            drawLcd(v, r, lcd());
            break;
          case 'himmel':
            drawSky(v, r, sky());
            break;
          case 'kino':
            drawCinema(v, r, cinema());
            break;
          case 'huygens':
            drawHuygens(v, r, huygens());
            break;
          case 'ueben':
            drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
            break;
          default:
            drawPol(v, r, pol());
        }
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
