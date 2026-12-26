/**
 * Das elektromagnetische Spektrum vom Radio bis zur Gammastrahlung: Band und Vergleich, Wirkung
 * und Abschirmung, Geräte im Alltag, Hertz’scher Dipol, Modulation (AM/FM), Laufzeit und Übungen.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { glue, say, type Lang, type View } from './common';
import { REGION_INFO } from './data';
import { energyText, freqText, lengthText, timeText } from './fmt';
import { MATERIALS, rayEnergy, RAYS, type MatId, type RayId } from './effects';
import {
  C_LIGHT,
  dipoleLength,
  frequencyOf,
  GADGETS,
  isIonizing,
  photonEnergyEv,
  regionOf,
  TARGETS,
  travelTime,
  wavelengthOf,
  type GadgetId,
  type RegionId,
  type TargetId,
} from './model';
import { L, PARAMS } from './params';
import { drawDipoleView } from './scene-dipole';
import { drawEffectView, passText } from './scene-effects';
import { drawGadgetView } from './scene-gadgets';
import { drawModView } from './scene-mod';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { drawSpectrumView } from './scene-spectrum';
import { drawTravelView } from './scene-travel';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type SpecTask } from './tasks';
import { IMAGES, type ImageKey } from './tiles';

export default defineSimulation({
  id: 'em-spektrum',
  animated: true,
  images: IMAGES,
  animatedIf: (v) => v.mode === 'spektrum' || v.mode === 'dipol' || v.mode === 'laufzeit',
  layout: { aspect: 1.2, aspectNarrow: 0.6, aspectPhone: 0.6 },
  params: PARAMS,
  hint: (v) => {
    switch (v.mode) {
      case 'alltag':
        return L('Tippe ein Gerät an: Wo liegt es im Spektrum, und wie viel Energie trägt ein Photon?', 'Tap a device: where is it in the spectrum, and how much energy does a photon carry?');
      case 'laufzeit':
        return L('Drücke Start: Alle elektromagnetischen Wellen laufen mit Lichtgeschwindigkeit, rund 300 000 km pro Sekunde.', 'Press play: all electromagnetic waves travel at the speed of light, about 300 000 km per second.');
      case 'ueben':
        return L('Tippe eine Antwort an oder gib die Zahl ein und drücke „Prüfen“.', 'Tap an answer or enter the number and press “Check”.');
      case 'spektrum':
        return L('Tipp: Tippe auf das Band, einen Bereich oder eine Zeile der Tabelle. Werte und Grenzen sind gerundete Richtwerte.', 'Tip: tap the band, a region or a table row. Values and limits are rounded guide values.');
      case 'dipol':
        return L('Die Ladungen im Stab schwingen hin und her und senden eine Welle aus (Zeitlupe, idealer Dipol im Vakuum).', 'The charges in the rod oscillate and send out a wave (slow motion, ideal dipole in a vacuum).');
      case 'wirkung':
        return L('Wähle Strahlung und Stoff. Die Angaben sind grobe Richtwerte; Röntgen und Gamma sind mit dem Schwächungsgesetz gerechnet.', 'Choose radiation and material. The figures are rough guide values; X-rays and gamma are computed with the attenuation law.');
      default:
        return L('Der Ton (oben) wird der schnellen Trägerschwingung aufgeprägt (stark vereinfacht, Einheiten relativ).', 'The audio signal (top) is imprinted on the fast carrier (much simplified, relative units).');
    }
  },
  readouts: [
    { key: 'lambda', label: L('Wellenlänge', 'Wavelength') },
    { key: 'f', label: L('Frequenz', 'Frequency'), spoiler: true },
    { key: 'E', label: L('Energie eines Photons', 'Photon energy'), spoiler: true },
    { key: 'region', label: L('Bereich', 'Region'), spoiler: true },
    { key: 'dip', label: L('Dipol', 'Dipole'), spoiler: true },
    { key: 'mod', label: L('Was passiert?', 'What happens?'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  presets: [
    { id: 'green', label: L('Grünes Licht', 'Green light'), values: { mode: 'spektrum', lg: -6.3 } },
    { id: 'ukw', label: L('UKW-Radio (3 m)', 'FM radio (3 m)'), values: { mode: 'spektrum', lg: 0.5 } },
    { id: 'wlan', label: L('WLAN (12 cm)', 'Wi-Fi (12 cm)'), values: { mode: 'spektrum', lg: -0.9 } },
    { id: 'xray', label: L('Röntgen (0,1 nm)', 'X-ray (0.1 nm)'), values: { mode: 'spektrum', lg: -10 } },
    { id: 'dipol', label: L('UKW-Antenne', 'FM antenna'), values: { mode: 'dipol', fMHz: 100 } },
    { id: 'am', label: L('AM', 'AM'), values: { mode: 'mod', art: 'am' } },
    { id: 'fm', label: L('FM', 'FM'), values: { mode: 'mod', art: 'fm' } },
    { id: 'uv', label: L('UV-Licht (300 nm)', 'UV light (300 nm)'), values: { mode: 'spektrum', lg: -6.5 } },
    { id: 'waerme', label: L('Wärmestrahlung (10 µm)', 'Thermal radiation (10 µm)'), values: { mode: 'spektrum', lg: -5 } },
    { id: 'handyDipol', label: L('Handy-Antenne (900 MHz)', 'Phone antenna (900 MHz)'), values: { mode: 'dipol', fMHz: 900 } },
    { id: 'mikro', label: L('Mikrowellenherd', 'Microwave oven'), values: { mode: 'alltag', ger: 'mikro' } },
    { id: 'fernbed', label: L('Fernbedienung', 'Remote control'), values: { mode: 'alltag', ger: 'fernbed' } },
    { id: 'roentgen', label: L('Röntgen beim Arzt', 'X-ray at the doctor’s'), values: { mode: 'alltag', ger: 'roentgen' } },
    { id: 'mond', label: L('Funk zum Mond', 'Radio to the Moon'), values: { mode: 'laufzeit', ziel: 'mond' } },
    { id: 'sonne', label: L('Licht von der Sonne', 'Light from the Sun'), values: { mode: 'laufzeit', ziel: 'sonne' } },
    { id: 'gps', label: L('GPS-Signal', 'GPS signal'), values: { mode: 'laufzeit', ziel: 'gps' } },
    { id: 'mars', label: L('Funk zum Mars', 'Radio to Mars'), values: { mode: 'laufzeit', ziel: 'mars' } },
    { id: 'glasuv', label: L('UV-B hinter Fensterglas', 'UV-B behind window glass'), values: { mode: 'wirkung', str: 'uv', hind: 'glas' } },
    { id: 'koerperrx', label: L('Röntgen durch den Körper', 'X-rays through the body'), values: { mode: 'wirkung', str: 'xray', hind: 'koerper' } },
    { id: 'bleigamma', label: L('Gamma hinter Blei', 'Gamma behind lead'), values: { mode: 'wirkung', str: 'gamma', hind: 'blei' } },
    { id: 'handy', label: L('Handystrahlung im Körper', 'Phone radiation in the body'), values: { mode: 'wirkung', str: 'micro', hind: 'koerper' } },
    { id: 'himmel', label: L('Was erreicht die Erde?', 'What reaches the Earth?'), values: { mode: 'wirkung', str: 'uv', hind: 'luft' } },
    { id: 'amstoer', label: L('AM mit starker Störung', 'AM with strong interference'), values: { mode: 'mod', art: 'am', st: 0.8 } },
    { id: 'fmstoer', label: L('FM mit starker Störung', 'FM with strong interference'), values: { mode: 'mod', art: 'fm', st: 0.8 } },
    { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_spektrum'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const lang = ctx.lang as Lang;
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let phase = Math.PI / 3;
    /** Fortschritt des Signals 0…1 (dauert gut 3 s). */
    let travel = 0;
    let bandMap: ((px: number) => number) | null = null;
    let bandRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

    /* Übung */
    let task: SpecTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let invalid = false;
    const score = { right: 0, all: 0, streak: 0 };

    /* Laufzeit: Ist das Signal schon angekommen, startet „Abspielen“ es neu */
    const offClock = ctx.clock.onChange((playing) => {
      if (playing && p.mode === 'laufzeit' && travel >= 1) travel = 0;
    });

    function updateReadouts(): void {
      for (const k of ['lambda', 'f', 'E', 'region', 'dip', 'mod', 'info']) ctx.readout(k, null);
      const wave = (lam: number) => {
        ctx.readout('lambda', `λ ≈ ${lengthText(fmt, lam)}`);
        ctx.readout('f', `f = c / λ ≈ ${freqText(fmt, frequencyOf(lam))}`);
        ctx.readout('E', `E = h · f ≈ ${energyText(fmt, photonEnergyEv(lam))}`);
        const id: RegionId = regionOf(lam);
        const ion = isIonizing(lam) ? say({ lang }, 'ionisierend, kann Moleküle im Körper schädigen', 'ionising, can damage molecules in the body') : say({ lang }, 'nicht ionisierend', 'non-ionising');
        ctx.readout('region', `${REGION_INFO[id].name[lang === 'de' ? 0 : 1]} (${ion})`);
      };
      switch (p.mode) {
        case 'spektrum':
          wave(10 ** p.lg);
          break;
        case 'alltag': {
          const g = GADGETS[p.ger as GadgetId];
          wave(wavelengthOf(g.f));
          ctx.readout('info', glue(g.fact[lang]));
          break;
        }
        case 'dipol': {
          const f = p.fMHz * 1e6;
          ctx.readout('dip', say({ lang }, `λ = c / f ≈ ${lengthText(fmt, wavelengthOf(f))}, Dipol λ/2 ≈ ${lengthText(fmt, dipoleLength(f))}`, `λ = c / f ≈ ${lengthText(fmt, wavelengthOf(f))}, dipole λ/2 ≈ ${lengthText(fmt, dipoleLength(f))}`));
          break;
        }
        case 'mod':
          ctx.readout(
            'mod',
            p.art === 'am'
              ? say({ lang }, 'AM: Die Amplitude des Trägers folgt dem Ton (Hüllkurve). Störungen der Höhe landen im Ton.', 'AM: the amplitude of the carrier follows the audio (envelope). Disturbances of the height end up in the audio.')
              : say({ lang }, 'FM: Die Amplitude bleibt gleich, die Frequenz schwankt im Takt des Tons. Der Empfänger schneidet Störungen der Höhe ab; dafür braucht FM mehr Bandbreite.', 'FM: the amplitude stays constant, the frequency varies with the audio. The receiver cuts off disturbances of the height; in return FM needs more bandwidth.'),
          );
          break;
        case 'laufzeit':
          ctx.readout('mod', `t = s / c ≈ ${timeText(fmt, travelTime(TARGETS[p.ziel as TargetId].d))}`);
          ctx.readout('info', say({ lang }, `Funk, Licht und Röntgenstrahlung sind alle gleich schnell: c ≈ ${fmt.num(C_LIGHT / 1000, 0)} km/s. Deshalb sehen wir die Sonne so, wie sie vor gut 8 Minuten war.`, `Radio, light and X-rays all travel equally fast: c ≈ ${fmt.num(C_LIGHT / 1000, 0)} km/s. That is why we see the Sun as it was a good 8 minutes ago.`));
          break;
        case 'wirkung': {
          const ray = RAYS[p.str as RayId];
          const i = lang === 'de' ? 0 : 1;
          wave(ray.lambda);
          ctx.readout('E', `E ≈ ${energyText(fmt, rayEnergy(p.str as RayId))}`);
          ctx.readout('mod', `${ray.effect[i]}. ${MATERIALS[p.hind as MatId].name[i]}: ${passText({ lang, fmt }, p.hind as MatId, p.str as RayId)}.`);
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
      if (kind === 'reg') ctx.set({ lg: REGION_INFO[a as RegionId].lg });
      else if (kind === 'band') ctx.set({ lg: Math.round((bandMap?.(Number(a)) ?? p.lg) * 20) / 20 });
      else if (kind === 'ger') ctx.set({ ger: a as typeof p.ger });
      else if (kind === 'ziel') ctx.set({ ziel: a as typeof p.ziel });
      else if (kind === 'str') ctx.set({ str: a as typeof p.str });
      else if (kind === 'hind') ctx.set({ hind: a as typeof p.hind });
      else if (kind === 'opt') ctx.set({ qa: a });
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        if (p.mode === 'spektrum' && bandMap && px >= bandRect.x && px <= bandRect.x + bandRect.w && py >= bandRect.y && py <= bandRect.y + bandRect.h) return `band-${px}`;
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
      ctx.announce(`${res ? say({ lang }, 'Richtig!', 'Correct!') : say({ lang }, 'Noch nicht richtig.', 'Not yet right.')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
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
        if (changed.has('ziel') || changed.has('mode')) travel = 0;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        phase += dt * Math.PI;
        if (p.mode === 'laufzeit') {
          travel += Math.min(dt, 0.05) / 3;
          if (travel >= 1) {
            travel = 1;
            ctx.clock.pause();
          }
        }
        ctx.requestRender();
      },
      resetTime() {
        phase = Math.PI / 3;
        travel = 0;
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        bandMap = null;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt,
          dpr: surface.dpr,
          hidden: ctx.hidden && p.mode !== 'ueben',
          compact: surface.width < 560,
          hit: (id, r, label) => hits.push({ id, r, label }),
          image: (k) => ctx.images.get(k as ImageKey) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        switch (p.mode) {
          case 'spektrum':
            drawSpectrumView(v, r, { lg: p.lg, phase }, (map, rect) => {
              bandMap = map;
              bandRect = rect;
            });
            break;
          case 'alltag':
            drawGadgetView(v, r, { ger: p.ger as GadgetId });
            break;
          case 'dipol':
            drawDipoleView(v, r, { fMHz: p.fMHz, phase });
            break;
          case 'mod':
            drawModView(v, r, { art: p.art === 'fm' ? 'fm' : 'am', m: p.m, hub: p.hub, ton: p.ton, st: p.st });
            break;
          case 'laufzeit':
            drawTravelView(v, r, { ziel: p.ziel as TargetId, travel, phase });
            break;
          case 'wirkung':
            drawEffectView(v, r, { str: p.str as RayId, hind: p.hind as MatId });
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
