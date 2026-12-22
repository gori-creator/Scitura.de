/** Steuerung mit der Uhr der Simulation. Der Host teilt nur die Schrittmarke,
 * niemals die Abspielzeit. Pfeil hoch/runter und Enter bleiben der Zielauswahl. */
import type { Clock } from '../../clock';
import type { Surface, Rect } from '../../surface';
import type { Formatter } from '../../format';
import { withAlpha, roundRect } from '../../draw';
import { STROKE, span, move } from '../../motion';
import type { ChemTheme } from '../draw/atoms';
import { ReactionTimeline, section, type SampleOptions } from './timeline';
import type { ReactionSpec } from './types';

interface Host {
  clock: Clock;
  stage: HTMLElement;
  locked: boolean;
  requestRender(): void;
}
interface Panel {
  g: CanvasRenderingContext2D;
  th: ChemTheme;
  lang: 'de' | 'en';
  fmt: Formatter;
  hit: (id: string, r: Rect, label: string) => void;
}
const L = (de: string, en: string) => ({ de, en });
const speeds = [0.5, 1, 1.5, 2];
export class ReactionPlayer {
  timeline: ReactionTimeline;
  time = 0;
  loop = false;
  speed = 1;
  selected: number | null = null;
  private limit: number | null = null;
  private visible = true;
  private observer: IntersectionObserver;
  private unsubscribe: () => void;
  private scrub: Rect | null = null;
  private scale = 1;
  constructor(
    private host: Host,
    surface: Surface,
    spec: ReactionSpec,
    private active: () => boolean,
    private sync: (step: number) => void,
  ) {
    this.timeline = new ReactionTimeline(spec);
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = !!entry?.isIntersecting;
      if (!this.visible && active()) host.clock.pause();
    });
    this.observer.observe(host.stage);
    this.unsubscribe = host.clock.onChange((playing) => {
      if (!active()) return;
      if (playing) {
        this.selected = null;
        if (this.time >= this.timeline.duration) this.seek(0);
      }
      host.requestRender();
    });
    host.stage.addEventListener('keydown', this.key, true);
    const drag = (x: number) => {
      if (!this.scrub || !active() || host.locked) return;
      const { x: left, w } = this.scrub;
      this.jump(span(x / this.scale, left, left + w) * this.timeline.duration);
    };
    surface.addTarget({
      contains: (x, y) =>
        !!this.scrub &&
        active() &&
        !host.locked &&
        Math.abs(y / this.scale - this.scrub.y) < 21 &&
        x / this.scale >= this.scrub.x - 10 &&
        x / this.scale <= this.scrub.x + this.scrub.w + 10,
      pointerDown: (p) => {
        drag(p.px);
        return true;
      },
      pointerMove: (p) => drag(p.px),
      pointerUp: (p) => drag(p.px),
      hover: (p) => {
        if (p) surface.setCursor('ew-resize');
      },
      wheel: () => false,
    });
  }
  destroy() {
    this.unsubscribe();
    this.observer.disconnect();
    this.host.stage.removeEventListener('keydown', this.key, true);
  }
  private key = (e: KeyboardEvent) => {
    if (!this.active() || this.host.locked || e.target !== this.host.stage || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    const action = ({ ' ': 'toggle', ArrowLeft: 'prev', ArrowRight: 'step' } as Record<string, string>)[e.key];
    if (!action) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    this.action(action);
  };
  get step() {
    return section(this.timeline.spec.steps, this.time);
  }
  load(spec: ReactionSpec, step: number) {
    if (spec !== this.timeline.spec) this.timeline = new ReactionTimeline(spec);
    this.jump(spec.steps[step]!);
  }
  private seek(t: number) {
    const old = this.step;
    this.time = t;
    if (old !== this.step) this.sync(this.step);
  }
  jump(t: number) {
    this.host.clock.pause();
    this.selected = null;
    this.limit = null;
    this.seek(Math.max(0, Math.min(t, this.timeline.duration)));
    this.host.requestRender();
  }
  action(id: string) {
    if (this.host.locked) return;
    const { clock } = this.host;
    const marks = this.timeline.spec.steps;
    if (id.startsWith('pf-')) {
      const i = Number(id.slice(3));
      this.jump(this.timeline.profile[i]!.at);
      this.selected = i;
    } else if (id === 'prev' || id === 'step') {
      this.jump(marks[Math.max(0, this.step + (id === 'prev' ? -1 : 1))] ?? 0);
    } else if (id === 'all' || id === 'replay') {
      const i = id === 'all' || this.step === marks.length - 1 ? 0 : this.step;
      this.jump(marks[i]!);
      if (id === 'replay') this.limit = marks[i + 1]!;
      clock.play();
    } else if (id === 'toggle') clock.toggle();
    else if (id === 'loop') this.loop = !this.loop;
    else if (id === 'speed') this.speed = speeds[(speeds.indexOf(this.speed) + 1) % speeds.length]!;
    this.host.requestRender();
  }
  tick(dt: number) {
    if (!this.visible || document.hidden) {
      this.host.clock.pause();
      return;
    }
    const end = this.limit ?? this.timeline.duration;
    const t = this.time + dt * this.speed;
    if (t >= end && this.loop && this.limit === null) this.seek(t % end);
    else if (t >= end) {
      this.seek(end);
      this.limit = null;
      this.host.clock.pause();
    } else this.seek(t);
  }
  /** Bei reduzierter Bewegung nur Standbilder überblenden. */
  layers(options: SampleOptions) {
    if (!options.reduced && !document.documentElement.classList.contains('motion-paused'))
      return [{ state: this.timeline.sample(this.time, options), alpha: 1 }];
    const at = (t: number, alpha: number) => {
      const state = this.timeline.sample(t, options);
      state.subtitle = this.timeline.subtitleAt(this.time, true);
      return { state, alpha };
    };
    const ts = this.timeline.spec.frames.map((f) => f.at),
      i = section(ts, this.time),
      next = ts[i + 1];
    const k = next === undefined ? 0 : move(span(this.time, next - 0.65, next));
    return k && next !== undefined ? [at(ts[i]!, 1 - k), at(next, k)] : [at(ts[i]!, 1)];
  }
  /** Bedienleiste mit 42 px großen Tippflächen und durchgehend ziehbarer Zeitachse. */
  controls(v: Panel, r: Rect, scale: number) {
    const { g, th: t, lang, fmt } = v;
    const wide = r.w >= 500;
    const accent = t.series[0]!,
      playing = this.host.clock.playing;
    const y = r.y + r.h - 23;
    this.scale = scale;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const button = (id: string, x: number, symbol: string, name: string, on = false) => {
      const rect = { x: x - 21, y: y - 21, w: 42, h: 42 };
      v.hit(id, rect, name);
      roundRect(g, x - 18, y - 18, 36, 36, 18);
      g.fillStyle = withAlpha(accent, on ? 0.18 : 0.06);
      g.fill();
      g.fillStyle = on ? accent : t.text;
      g.font = '700 ' + (id === 'speed' ? 13 : 18) + 'px ' + t.font;
      if (id === 'toggle' || id === 'prev' || id === 'step') {
        g.save();
        g.translate(x, y);
        if (id === 'prev') g.scale(-1, 1);
        if (id === 'toggle' && playing) {
          g.fillRect(-6, -7, 4, 14);
          g.fillRect(2, -7, 4, 14);
        } else {
          g.beginPath();
          g.moveTo(-5, -7);
          g.lineTo(6, 0);
          g.lineTo(-5, 7);
          g.fill();
          if (id !== 'toggle') g.fillRect(6, -7, 2, 14);
        }
        g.restore();
      } else g.fillText(symbol, x, y, 34);
    };
    button('prev', r.x + 21, '', L('Schritt zurück', 'Previous step')[lang]);
    button('toggle', r.x + 63, '', playing ? 'Pause' : L('Abspielen', 'Play')[lang], true);
    button('step', r.x + 105, '', L('Schritt vor', 'Next step')[lang]);
    const speed = fmt.num(this.speed, 1) + '×';
    button('speed', r.x + r.w - 66, speed, L('Tempo ', 'Speed ')[lang] + speed, this.speed !== 1);
    button('loop', r.x + r.w - 22, '↻', L('Schleife', 'Loop')[lang] + (this.loop ? ' ✓' : ''), this.loop);
    const x = r.x + (wide ? 144 : 12),
      w = r.w - (wide ? 330 : 24),
      cy = y - (wide ? 0 : 45);
    this.scrub = { x, y: cy, w, h: 42 };
    const end = this.timeline.duration;
    g.lineCap = 'round';
    g.lineWidth = STROKE.thick;
    const line = (k: number, c: string) => {
      g.beginPath();
      g.moveTo(x, cy);
      g.lineTo(x + k * w, cy);
      g.strokeStyle = c;
      g.stroke();
    };
    line(1, withAlpha(t.muted, 0.3));
    line(this.time / end, accent);
    for (const time of [...this.timeline.spec.steps, this.time]) {
      const active = time === this.time;
      g.fillStyle = active ? accent : t.muted;
      g.beginPath();
      g.arc(x + (w * time) / end, cy, active ? 6 : 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = t.text;
    g.font = '600 12px ' + t.font;
    g.fillText(
      fmt.num(Math.floor(this.time), 0) + ' / ' + fmt.num(end, 0) + ' s',
      r.x + (wide ? r.w - 143 : (r.w + 38) / 2),
      y,
      Math.min(76, r.w - 216),
    );
    g.restore();
  }
  /** Die Punkte und der mitlaufende Marker verwenden dieselbe Zeitachse. */
  profile(v: Panel, r: Rect, labels: string[]) {
    const { g, th: t } = v,
      profile = this.timeline.profile;
    const energies = profile.map((p) => p.energy),
      min = Math.min(...energies),
      max = Math.max(...energies);
    const x = (time: number) => r.x + 13 + ((r.w - 26) * time) / this.timeline.duration;
    const y = (energy: number) => r.y + r.h - 14 - ((r.h - 28) * (energy - min)) / (max - min || 1);
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.5);
    g.lineWidth = STROKE.thin;
    g.beginPath();
    g.moveTo(r.x + 4, r.y + 4);
    g.lineTo(r.x + 4, r.y + r.h - 4);
    g.lineTo(r.x + r.w - 4, r.y + r.h - 4);
    g.stroke();
    g.strokeStyle = t.series[0]!;
    g.lineWidth = STROKE.normal;
    g.beginPath();
    for (let i = 0; i <= 150; i++) {
      const time = (i / 150) * this.timeline.duration;
      g.lineTo(x(time), y(this.timeline.energy(time)));
    }
    g.stroke();
    for (const [i, p] of profile.entries()) {
      const cx = x(p.at),
        cy = y(p.energy);
      g.fillStyle = t.bg;
      g.beginPath();
      g.arc(cx, cy, 4, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      v.hit('pf-' + i, { x: cx - 16, y: cy - 18, w: 32, h: 36 }, labels[i]!);
    }
    g.fillStyle = t.series[0]!;
    g.beginPath();
    g.arc(x(this.time), y(this.timeline.energy(this.time)), 6, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}
