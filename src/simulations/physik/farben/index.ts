import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  additiveMix,
  airMass,
  checkTask,
  colorName,
  coneFromMix,
  coneResponse,
  dropAngle,
  filterPasses,
  filterRgb,
  makeTask,
  matchMix,
  MAX_TASK,
  objectColorUnder,
  rainbowAngle,
  REFLECT,
  spectralWord,
  subtractiveMix,
  transmission,
  waterIndex,
  type ColorTask,
  type FilterId,
  type LightId,
  type ObjectId,
} from './model';
import { PARAMS, PRESETS } from './params';
import { drawEye, spectralLabel } from './scene-eye';
import { COMBOS, colorLabel, drawMix } from './scene-mix';
import { drawObjects, lightLabel, objectLabel, seenName } from './scene-object';
import { drawPixels, SCREEN_TARGETS } from './scene-pixel';
import { drawPrism, SECOND_NM, type SecondPrism } from './scene-prism';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawRain } from './scene-rain';
import { drawSky } from './scene-sky';
import { STRINGS } from './strings';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/**
 * Farben in neun Ansichten: Prisma mit Filter und Newtons Versuch, additive und
 * subtraktive Mischung, Bildschirm, Körperfarben, Farbensehen, Regenbogen, Himmel und Üben.
 */
export default defineSimulation({
  id: 'farben',
  animated: true,
  animatedIf: (v) => v.mode === 'regen' || v.mode === 'himmel',
  layout: { aspect: 1.1, aspectNarrow: 0.55, aspectPhone: 0.575 },
  images: IMAGES,
  params: PARAMS,
  hint: (v) =>
    v.mode === 'prisma'
      ? L(
          'Wähle einen Filter oder schicke nur eine Farbe durch ein zweites Prisma. Der Farbfächer ist zur Verdeutlichung aufgeweitet.',
          'Pick a filter or send just one colour through a second prism. The colour fan is widened for clarity.',
        )
      : v.mode === 'add'
        ? L('Drei farbige Scheinwerfer auf einer dunklen Wand. Wo sie sich überlappen, addiert sich das Licht.', 'Three coloured spotlights on a dark wall. Where they overlap, the light adds up.')
        : v.mode === 'sub'
          ? L('Drei Farbfilter vor weißem Licht. Jeder Filter schluckt einen Teil, übrig bleibt die Mischfarbe.', 'Three colour filters in front of white light. Each filter absorbs a part; what is left is the mixed colour.')
          : v.mode === 'pixel'
            ? L('Von Weitem siehst du eine Farbe, aus der Nähe nur rote, grüne und blaue Leuchtpunkte.', 'From afar you see one colour; close up only red, green and blue dots.')
            : v.mode === 'koerper'
              ? L('Ein Gegenstand kann nur das Licht zurückwerfen, das ihn auch trifft. Wähle Lampe und Gegenstand.', 'An object can only reflect the light that falls on it. Choose lamp and object.')
              : v.mode === 'auge'
                ? L('Jede Lichtfarbe reizt die drei Zapfenarten verschieden stark. Gleicher Reiz, gleiche gesehene Farbe.', 'Each colour of light stimulates the three kinds of cone differently. Same stimulus, same colour seen.')
                : v.mode === 'regen'
                  ? L('Jeder Tropfen wirkt wie ein kleines Prisma mit Spiegel. Verschiebe den Einfallspunkt: Beim Regenbogenwinkel drängen sich die Strahlen.', 'Each drop acts like a small prism with a mirror. Move the entry point: at the rainbow angle the rays crowd together.')
                  : v.mode === 'himmel'
                    ? L('Drücke „Sonnenuntergang“. Je länger der Weg durch die Luft, desto mehr Blau wird herausgestreut.', 'Press “Sunset”. The longer the path through the air, the more blue is scattered out.')
                    : L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the number and press “Check”.'),
  actions: [
    { id: 'sunset', label: L('Sonnenuntergang', 'Sunset'), primary: true, visibleIf: (v) => v.mode === 'himmel' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'mix', label: L('Farbe', 'Colour'), spoiler: true },
    { key: 'pass', label: L('Dazu', 'Also'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_prisma'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as Lang;
    const say = (de: string, en: string) => (lang === 'de' ? de : en);
    const words: Pick<View, 'lang'> = { lang };
    const v0 = words as View;
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let phase = 0;
    let elAnim: number | null = null;
    const elev = () => (elAnim === null ? p.el : elAnim);

    let task: ColorTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let invalid = false;
    const score = { right: 0, all: 0, streak: 0 };

    // Abspielen im Himmel: Sonnenuntergang (wie der Knopf)
    const offClock = ctx.clock.onChange((on) => {
      if (on && p.mode === 'himmel' && (elAnim === null || elAnim <= 0)) elAnim = prefersReducedMotion() ? 0 : p.el;
    });

    function updateReadouts(): void {
      for (const key of ['mix', 'pass', 'info']) ctx.readout(key, null);
      const pct = (x: number) => `${fmt.num(x * 100, 0)}\u00a0%`;
      const rgb = (c: readonly number[]) => `R ${pct(c[0]!)}, G ${pct(c[1]!)}, B ${pct(c[2]!)}`;
      switch (p.mode) {
        case 'prisma': {
          const f = p.filter as FilterId;
          const zp = p.zp as SecondPrism;
          if (zp !== 'off') {
            const name = ctx.t(zp);
            ctx.readout('mix', say(`Nach dem zweiten Prisma: nur ${name} (${SECOND_NM[zp]}\u00a0nm)`, `After the second prism: only ${name} (${SECOND_NM[zp]}\u00a0nm)`));
          } else if (f === 'none') ctx.readout('mix', say('Alle Farben erreichen den Schirm: weißes Licht.', 'All colours reach the screen: white light.'));
          else {
            const c = filterRgb(f);
            const list = [c[0] ? ctx.t('red') : '', c[1] ? ctx.t('green') : '', c[2] ? ctx.t('blue') : ''].filter(Boolean).join(say(' und ', ' and '));
            const name = colorLabel(v0, colorName(c));
            ctx.readout('mix', say(`Durch kommt nur ${list}; der Rest wird verschluckt. Schirm: ${name}.`, `Only ${list} gets through; the rest is absorbed. Screen: ${name}.`));
          }
          if (zp === 'off' && f !== 'none') {
            const share = [650, 540, 450].filter((l) => filterPasses(f, l)).length;
            ctx.readout('pass', say(`${share} von 3 Farbbereichen kommen durch.`, `${share} of 3 colour ranges get through.`));
          }
          break;
        }
        case 'add': {
          const c = additiveMix(p.r / 100, p.g / 100, p.b / 100);
          ctx.readout('mix', say(`${colorLabel(v0, colorName(c))}, Licht: ${rgb(c)}`, `${colorLabel(v0, colorName(c))}, light: ${rgb(c)}`));
          break;
        }
        case 'sub': {
          const c = subtractiveMix(p.c / 100, p.m / 100, p.y / 100);
          ctx.readout('mix', say(`${colorLabel(v0, colorName(c))}, übrig bleiben ${rgb(c)}`, `${colorLabel(v0, colorName(c))}, remaining ${rgb(c)}`));
          break;
        }
        case 'pixel': {
          const c = additiveMix(p.r / 100, p.g / 100, p.b / 100);
          ctx.readout('mix', say(`${colorLabel(v0, colorName(c))}, Bildpunkte: ${rgb(c)}`, `${colorLabel(v0, colorName(c))}, dots: ${rgb(c)}`));
          break;
        }
        case 'koerper': {
          const light = p.light as LightId;
          const name = (o: ObjectId) => seenName(v0, objectColorUnder(light, REFLECT[o])).toLowerCase();
          ctx.readout('mix', say(`Unter ${lightLabel(v0, light).replace(/es Licht$/, 'em Licht')}: Apfel ${name('apple')}, Blatt ${name('leaf')}, Banane ${name('banana')}.`, `Under ${lightLabel(v0, light)}: apple ${name('apple')}, leaf ${name('leaf')}, banana ${name('banana')}.`));
          ctx.readout('pass', say(`${objectLabel(v0, p.obj as ObjectId)}: ${seenName(v0, objectColorUnder(light, REFLECT[p.obj as ObjectId]))}`, `${objectLabel(v0, p.obj as ObjectId)}: ${seenName(v0, objectColorUnder(light, REFLECT[p.obj as ObjectId]))}`));
          ctx.readout('info', say('Ein Gegenstand wirft nur zurück, was im Licht steckt und was er nicht schluckt.', 'An object only reflects what is in the light and what it does not absorb.'));
          break;
        }
        case 'auge': {
          const c = coneResponse(p.lam);
          ctx.readout('mix', say(`Zapfenreize: L ${pct(c[0])}, M ${pct(c[1])}, S ${pct(c[2])}, gesehen: ${spectralLabel(v0, spectralWord(p.lam))}`, `cone stimuli: L ${pct(c[0])}, M ${pct(c[1])}, S ${pct(c[2])}, seen: ${spectralLabel(v0, spectralWord(p.lam))}`));
          if (p.mixe) {
            const mx = matchMix(p.lam);
            const cm = coneFromMix(mx[0], mx[1], mx[2]);
            ctx.readout('pass', say(`Bildschirm (${rgb(mx)}): L ${pct(cm[0])}, M ${pct(cm[1])}, S ${pct(cm[2])}`, `screen (${rgb(mx)}): L ${pct(cm[0])}, M ${pct(cm[1])}, S ${pct(cm[2])}`));
          }
          break;
        }
        case 'regen': {
          const b = p.rb / 100;
          ctx.readout('mix', say(`Größter Winkel: Rot ${fmt.fixed(rainbowAngle(660), 1)}°, Blau ${fmt.fixed(rainbowAngle(440), 1)}°`, `largest angle: red ${fmt.fixed(rainbowAngle(660), 1)}°, blue ${fmt.fixed(rainbowAngle(440), 1)}°`));
          ctx.readout('pass', say(`Dieser Strahl: Rot ${fmt.fixed(dropAngle(b, waterIndex(660)), 1)}°, Blau ${fmt.fixed(dropAngle(b, waterIndex(440)), 1)}°`, `this ray: red ${fmt.fixed(dropAngle(b, waterIndex(660)), 1)}°, blue ${fmt.fixed(dropAngle(b, waterIndex(440)), 1)}°`));
          if (!ctx.hidden) ctx.readout('info', say('Beim Regenbogenwinkel kommen besonders viele Strahlen zurück: Rot außen, Blau innen.', 'Particularly many rays return at the rainbow angle: red outside, blue inside.'));
          break;
        }
        case 'himmel': {
          const air = Boolean(p.air);
          ctx.readout('mix', air ? say(`Weg durch die Luft: ${fmt.num(airMass(elev()), 1)}-mal so lang wie bei senkrechter Sonne`, `path through the air: ${fmt.num(airMass(elev()), 1)} times as long as with the Sun overhead`) : say('Ohne Lufthülle wird nichts gestreut.', 'Without atmosphere nothing is scattered.'));
          ctx.readout('pass', say(`Von 450\u00a0nm (Blau) kommen ${fmt.num(100 * (air ? transmission(450, airMass(elev())) : 1), 0)}\u00a0% direkt an.`, `${fmt.num(100 * (air ? transmission(450, airMass(elev())) : 1), 0)}\u00a0% of the 450\u00a0nm (blue) light arrives directly.`));
          break;
        }
        default:
          ctx.readout('info', scoreText(lang, score));
      }
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${String(p.mode)}`));
      updateReadouts();
      ctx.requestRender();
    }

    function tap(id: string): void {
      if (ctx.locked) return;
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (kind === 'zp') ctx.set({ zp: a as typeof p.zp });
      else if (kind === 'combo') {
        const [x, y, z] = COMBOS[Number(a)]!;
        if (p.mode === 'sub') ctx.set({ c: x! * 100, m: y! * 100, y: z! * 100 });
        else ctx.set({ r: x! * 100, g: y! * 100, b: z! * 100 });
      } else if (kind === 'screen') {
        const t = SCREEN_TARGETS.find((s) => s.id === a)!;
        ctx.set({ r: t.rgb[0], g: t.rgb[1], b: t.rgb[2] });
      } else if (kind === 'obj') ctx.set({ obj: a as typeof p.obj });
      else if (kind === 'light') ctx.set({ light: a as typeof p.light });
      else if (kind === 'lam') ctx.set({ lam: Number(a) });
      else if (kind === 'rb') ctx.set({ rb: Number(a) });
      else if (kind === 'el') ctx.set({ el: Number(a) });
      else if (kind === 'air') ctx.set({ air: a === '1' });
      else if (kind === 'opt') ctx.set({ qa: a });
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let k = hits.length - 1; k >= 0; k--) {
          const { r } = hits[k]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[k]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      invalid = res === null;
      if (res === null) return;
      const solved = verdict === true;
      verdict = res;
      if (solved) return;
      tries++;
      if (tries === 1) {
        score.all++;
        if (res) score.right++;
        score.streak = res ? score.streak + 1 : 0;
      }
      ctx.announce(`${res ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          invalid = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          invalid = false;
        }
        if (changed.has('el') || changed.has('mode')) elAnim = null;
        refresh();
      },
      action(id) {
        if (id === 'sunset') {
          elAnim = prefersReducedMotion() ? 0 : p.el;
          ctx.clock.play();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        phase += dt;
        if (elAnim !== null) {
          elAnim = Math.max(0, elAnim - dt * 6);
          updateReadouts();
        }
        ctx.requestRender();
      },
      resetTime() {
        phase = 0;
        elAnim = null;
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt,
          dpr: surface.dpr,
          hidden: ctx.hidden && p.mode !== 'ueben',
          compact: surface.width < 560,
          hit: (id, r, label) => hits.push({ id, r, label }),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        switch (p.mode) {
          case 'prisma':
            drawPrism(v, r, { filter: p.filter as FilterId, zp: p.zp as SecondPrism });
            break;
          case 'add':
            drawMix(v, r, { sub: false, k: [p.r / 100, p.g / 100, p.b / 100] });
            break;
          case 'sub':
            drawMix(v, r, { sub: true, k: [p.c / 100, p.m / 100, p.y / 100] });
            break;
          case 'pixel':
            drawPixels(v, r, { r: p.r, g: p.g, b: p.b });
            break;
          case 'koerper':
            drawObjects(v, r, { light: p.light as LightId, obj: p.obj as ObjectId });
            break;
          case 'auge':
            drawEye(v, r, { lam: p.lam, mixe: Boolean(p.mixe) });
            break;
          case 'regen':
            drawRain(v, r, { rb: p.rb, phase: prefersReducedMotion() ? 0.5 : phase });
            break;
          case 'himmel':
            drawSky(v, r, { el: elev(), air: Boolean(p.air) });
            break;
          default:
            drawQuiz(v, r, { n: p.qn, task, answer: String(p.qa), verdict, invalid, tries, score });
        }
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
