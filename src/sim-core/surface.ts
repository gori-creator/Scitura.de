import type { Lang } from '../i18n/config';
import type { ViewKeys } from './key-targets';
import type { Theme } from './theme';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Was eine Zeichenfläche vom Simulationskontext braucht. */
export interface SurfaceHost {
  readonly stage: HTMLElement;
  readonly lang: Lang;
  readonly theme: Theme;
  requestRender(): void;
  /** Tastatur für die Ansicht (von `View3D`/`Plot`; optional, z. B. in Tests nicht vorhanden). */
  setViewKeys?(keys: ViewKeys | null): void;
}

export interface SurfacePointer {
  id: number;
  /** Position in CSS-Pixeln relativ zur Zeichenfläche. */
  px: number;
  py: number;
  type: string;
  event: PointerEvent;
}

/** Ein Bereich der Zeichenfläche, der auf Zeiger reagiert (z. B. ein Koordinatensystem). */
export interface PointerTarget {
  contains(px: number, py: number): boolean;
  pointerDown(p: SurfacePointer): boolean;
  pointerMove(p: SurfacePointer): void;
  pointerUp(p: SurfacePointer): void;
  hover(p: SurfacePointer | null): void;
  wheel(px: number, py: number, deltaY: number): boolean;
  resize?(): void;
}

/** Zeichenflächen je Bühne (für das Zurücksetzen vor jedem Bild, siehe `resetSurfaces`). */
const surfacesByStage = new WeakMap<HTMLElement, Set<Surface>>();

/**
 * Zeichenzustand aller Flächen einer Bühne zurücksetzen. Der Host ruft das vor jedem
 * `render()` auf. Sonst bleibt z. B. `lineCap = 'round'` vom Ende des letzten Bildes am
 * Anfang des nächsten hängen: Das erste Bild sieht dann anders aus als alle folgenden,
 * und die Bildtests flackern je nachdem, wie oft vor dem Foto gezeichnet wurde.
 */
export function resetSurfaces(stage: HTMLElement): void {
  for (const surface of surfacesByStage.get(stage) ?? []) surface.resetState();
}

/**
 * Maßstab von logischen Pixeln (Zeichnung) zu CSS-Pixeln (Bühne). Elemente über
 * der Zeichnung, z. B. der Tastaturrahmen, brauchen ihn: Bei `autoZoom` und auf
 * dem Handy (stageShrink) ist er nicht 1.
 */
export function stageZoom(stage: HTMLElement): number {
  for (const surface of surfacesByStage.get(stage) ?? []) return surface.zoom;
  return 1;
}

/**
 * Canvas-Zeichenfläche: kümmert sich um scharfe Darstellung auf
 * hochauflösenden Displays, Größenänderungen und die Verteilung von
 * Maus-/Touch-/Stift-Eingaben an Koordinatensysteme.
 */
export class Surface {
  readonly canvas: HTMLCanvasElement;
  readonly g: CanvasRenderingContext2D;
  /** Logische Breite und Höhe (bei Zoom kleiner als die Fläche in CSS-Pixeln). */
  width = 0;
  height = 0;
  dpr = 1;
  /**
   * Zoom der ganzen Zeichnung: Bei großen Flächen wird alles (Schrift, Linien,
   * Abstände) gleichmäßig größer gezeichnet, ohne dass die Simulation ihre
   * festen Pixelmaße ändern muss. `width`/`height` und Zeigerkoordinaten sind
   * dann logische Werte. Einschalten mit `autoZoom(...)`.
   */
  zoom = 1;
  private zoomRule: { w: number; h: number; max: number } | null = null;
  private cssW = 0;
  private cssH = 0;

  private targets: PointerTarget[] = [];
  private active = new Map<number, PointerTarget>();
  private hovered: PointerTarget | null = null;
  private observer: ResizeObserver;
  private cleanup: (() => void)[] = [];

  constructor(readonly host: SurfaceHost, label?: string) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'sim-canvas';
    if (label) {
      this.canvas.setAttribute('role', 'img');
      this.canvas.setAttribute('aria-label', label);
    }
    host.stage.append(this.canvas);
    let set = surfacesByStage.get(host.stage);
    if (!set) surfacesByStage.set(host.stage, (set = new Set()));
    set.add(this);
    const g = this.canvas.getContext('2d');
    if (!g) throw new Error('Canvas 2D wird nicht unterstützt.');
    this.g = g;
    enforceMinFontSize(g);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host.stage);
    // Platz der Bühne mit beobachten: Ändert er sich, ändert sich auch die Verkleinerung (stageShrink)
    if (host.stage.parentElement) this.observer.observe(host.stage.parentElement);
    this.resize();
    this.bindPointer();
  }

  get theme(): Theme {
    return this.host.theme;
  }

  get lang(): Lang {
    return this.host.lang;
  }

  /**
   * Zoom einschalten: Ist die Fläche größer als `w` × `h` (Entwurfsgröße in
   * CSS-Pixeln), wird bis zum Faktor `max` vergrößert. Kleinere Flächen bleiben
   * unverändert (Faktor 1), das Handy-Layout ändert sich also nicht.
   */
  autoZoom(w: number, h: number, max = 1.6): void {
    this.zoomRule = { w, h, max };
    this.width = 0;
    this.resize();
  }

  /**
   * Grundzustand des Kontexts wie nach dem Anlegen (nur der Maßstab bleibt dpr × Zoom).
   * Einzeln gesetzt statt `g.reset()`, das ältere Safari-Versionen nicht kennen.
   */
  resetState(): void {
    const g = this.g;
    const s = this.dpr * this.zoom;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 1;
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    g.miterLimit = 10;
    g.setLineDash([]);
    g.lineDashOffset = 0;
    g.shadowColor = 'rgba(0, 0, 0, 0)';
    g.shadowBlur = 0;
    g.shadowOffsetX = 0;
    g.shadowOffsetY = 0;
    g.textAlign = 'start';
    g.textBaseline = 'alphabetic';
    g.imageSmoothingEnabled = true;
    if ('filter' in g) g.filter = 'none';
    g.fillStyle = '#000';
    g.strokeStyle = '#000';
  }

  /** Ganze Fläche löschen; zu Beginn jedes Frames aufrufen. */
  begin(): CanvasRenderingContext2D {
    const g = this.g;
    const s = this.dpr * this.zoom;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.fillStyle = this.theme.bg;
    g.fillRect(0, 0, this.width, this.height);
    return g;
  }

  addTarget(target: PointerTarget): void {
    this.targets.push(target);
  }

  setCursor(cursor: string): void {
    this.canvas.style.cursor = cursor;
  }

  destroy(): void {
    surfacesByStage.get(this.host.stage)?.delete(this);
    this.observer.disconnect();
    for (const fn of this.cleanup) fn();
    this.canvas.remove();
  }

  private resize(): void {
    const rect = this.host.stage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    // Ist die Bühne schmaler als ihr Platz (Handy hochkant: Bild höchstens ~70 % der
    // Bildschirmhöhe, siehe global.css), zeichnet die Simulation in voller Breite und
    // das Bild wird als Ganzes verkleinert. So bleibt ihr Layout gleich, nichts überlappt.
    const shrink = stageShrink(this.host.stage, width);
    const z = shrink < 1 ? shrink : this.zoomRule ? Math.max(1, Math.min(this.zoomRule.max, width / this.zoomRule.w, height / this.zoomRule.h)) : 1;
    if (width === this.cssW && height === this.cssH && dpr === this.dpr && z === this.zoom && this.width > 0) return;
    this.cssW = width;
    this.cssH = height;
    this.zoom = z;
    this.width = width / z;
    this.height = height / z;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    // Das Setzen der Canvas-Größe setzt den Kontext zurück: Grundmaßstab sofort wiederherstellen,
    // auch für Simulationen, die nur über Plot.begin()/View3D.begin() zeichnen (sonst halbe Größe bei dpr 2)
    this.g.setTransform(dpr * z, 0, 0, dpr * z, 0, 0);
    for (const target of this.targets) target.resize?.();
    this.host.requestRender();
  }

  private toPointer(event: PointerEvent): SurfacePointer {
    const rect = this.canvas.getBoundingClientRect();
    return {
      id: event.pointerId,
      px: (event.clientX - rect.left) / this.zoom,
      py: (event.clientY - rect.top) / this.zoom,
      type: event.pointerType,
      event,
    };
  }

  private targetAt(px: number, py: number): PointerTarget | null {
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const target = this.targets[i]!;
      if (target.contains(px, py)) return target;
    }
    return null;
  }

  private bindPointer(): void {
    const canvas = this.canvas;
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      handler: (event: HTMLElementEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ) => {
      canvas.addEventListener(type, handler, options);
      this.cleanup.push(() => canvas.removeEventListener(type, handler, options));
    };

    on('pointerdown', (event) => {
      if (event.button > 0) return;
      const p = this.toPointer(event);
      const target = this.targetAt(p.px, p.py);
      if (target?.pointerDown(p)) {
        this.active.set(p.id, target);
        canvas.setPointerCapture(p.id);
        event.preventDefault();
      }
    });

    on('pointermove', (event) => {
      const p = this.toPointer(event);
      const target = this.active.get(p.id);
      if (target) {
        target.pointerMove(p);
        return;
      }
      if (event.pointerType === 'touch') return;
      const under = this.targetAt(p.px, p.py);
      if (under !== this.hovered) this.hovered?.hover(null);
      this.hovered = under;
      if (under) under.hover(p);
      else this.setCursor('');
    });

    const end = (event: PointerEvent) => {
      const p = this.toPointer(event);
      const target = this.active.get(p.id);
      if (!target) return;
      this.active.delete(p.id);
      target.pointerUp(p);
      if (canvas.hasPointerCapture(p.id)) canvas.releasePointerCapture(p.id);
    };
    on('pointerup', end);
    on('pointercancel', end);
    on('pointerleave', () => {
      this.hovered?.hover(null);
      this.hovered = null;
    });

    on(
      'wheel',
      (event) => {
        // Nur mit Strg/⌘ (oder Trackpad-Pinch, das ctrlKey setzt) oder im
        // Vollbild zoomen – sonst würde das Scrollen der Seite blockiert.
        const fullscreen = !!this.host.stage.closest('.sim--fullscreen');
        if (!event.ctrlKey && !event.metaKey && !fullscreen) return;
        const rect = canvas.getBoundingClientRect();
        const px = (event.clientX - rect.left) / this.zoom;
        const py = (event.clientY - rect.top) / this.zoom;
        const target = this.targetAt(px, py);
        const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
        if (target?.wheel(px, py, delta)) event.preventDefault();
      },
      { passive: false },
    );
  }
}

/**
 * Klickbarer Bereich ohne Koordinatensystem (z. B. Türen, Karten, Knöpfe im
 * Canvas). `hit` liefert eine ID oder `null`; `onTap` wird beim Antippen mit
 * dieser ID aufgerufen.
 */
export class TapTarget implements PointerTarget {
  private hovered: string | null = null;

  constructor(
    private readonly surface: Surface,
    private readonly options: {
      hit: (px: number, py: number) => string | null;
      onTap: (id: string) => void;
      onHover?: (id: string | null) => void;
    },
  ) {
    surface.addTarget(this);
  }

  contains(px: number, py: number): boolean {
    return this.options.hit(px, py) !== null;
  }

  pointerDown(p: SurfacePointer): boolean {
    const id = this.options.hit(p.px, p.py);
    if (id === null) return false;
    this.options.onTap(id);
    this.surface.host.requestRender();
    return true;
  }

  pointerMove(): void {}

  pointerUp(): void {}

  hover(p: SurfacePointer | null): void {
    const id = p ? this.options.hit(p.px, p.py) : null;
    this.surface.setCursor(id ? 'pointer' : '');
    if (id !== this.hovered) {
      this.hovered = id;
      this.options.onHover?.(id);
      this.surface.host.requestRender();
    }
  }

  wheel(): boolean {
    return false;
  }
}

/** Kleinste Schriftgröße in den Zeichenflächen (px): darunter wird es am Beamer und auf dem Handy unleserlich. */
export const MIN_FONT_PX = 11;

/**
 * Hebt jede kleinere Angabe in `g.font` auf {@link MIN_FONT_PX} an. Gilt für alle
 * Simulationen, ohne dass jede ihre Größen einzeln prüfen muss; Messungen mit
 * `measureText` nutzen danach dieselbe Größe, Layouts bleiben also stimmig.
 */
export function enforceMinFontSize(g: CanvasRenderingContext2D): void {
  const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  if (!desc?.set || !desc.get) return;
  const set = desc.set;
  Object.defineProperty(g, 'font', {
    configurable: true,
    get: () => desc.get!.call(g),
    set: (value: string) => set.call(g, clampFontSize(value)),
  });
}

/**
 * Verhältnis der Bühnenbreite zur Breite ihres Platzes (Inhaltsbreite des Elternelements).
 * 1, wenn die Bühne die ganze Breite nutzt; kleiner, wenn das Layout sie schmaler stellt.
 */
export function stageShrink(stage: HTMLElement, width: number): number {
  const parent = stage.parentElement;
  if (!parent) return 1;
  const cs = getComputedStyle(parent);
  const room = parent.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  if (!(room > 0) || width >= room - 2) return 1;
  return width / room;
}

/** „600 9.5px Inter“ → „600 11px Inter“; größere Angaben bleiben unverändert. */
export function clampFontSize(font: string, min = MIN_FONT_PX): string {
  return font.replace(/(^|\s)(\d+(?:\.\d+)?)px/, (all, pre: string, size: string) => (Number(size) < min ? `${pre}${min}px` : all));
}

