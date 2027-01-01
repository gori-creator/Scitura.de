/**
 * Optionale Bilder für Simulationen.
 *
 * Bilder liegen unter src/assets/sims/<simulations-id>/<datei>. Vite findet
 * beim Build nur die tatsächlich vorhandenen Dateien – fehlende Bilder führen
 * also nicht zu Fehlern; die Simulation zeichnet dann ihre Ersatzgrafik.
 */
const FILES = import.meta.glob('../assets/sims/**/*.{png,webp,jpg,jpeg,avif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/** Adresse eines Simulationsbildes oder `undefined`, wenn es (noch) fehlt. */
export function simAssetUrl(simId: string, file: string): string | undefined {
  return FILES[`../assets/sims/${simId}/${file}`];
}

/** Pause in ms, bevor ein fehlgeschlagenes Bild neu angefordert wird. */
const RETRY_AFTER = 5000;

/**
 * Lädt die Bilder einer Simulation.
 *
 * Ladezeit: Ein Bild wird erst angefordert, wenn die Simulation es zum ersten
 * Mal mit `get()` abfragt. Die Startansicht lädt also nur ihre eigenen Bilder,
 * weitere Ansichten und Beispiele laden ihre beim Öffnen. Bis ein Bild da ist,
 * zeichnet die Simulation ihre Ersatzgrafik. Vorab geladen wird nichts.
 *
 * Schlägt das Laden fehl (z. B. WLAN kurz weg), wird es beim nächsten `get()`
 * nach einer kurzen Pause noch einmal versucht.
 */
export class ImageStore {
  private loaded = new Map<string, HTMLImageElement>();
  private requested = new Set<string>();
  /** Fehlgeschlagene Bilder: ab wann (ms) ein neuer Versuch erlaubt ist. */
  private retryAt = new Map<string, number>();

  constructor(
    private readonly simId: string,
    private readonly files: Record<string, string>,
    private readonly onLoad: () => void,
  ) {}

  private request(key: string): void {
    if (this.requested.has(key) || Date.now() < (this.retryAt.get(key) ?? 0)) return;
    this.requested.add(key);
    const file = this.files[key];
    const url = file ? simAssetUrl(this.simId, file) : undefined;
    if (!url) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      this.loaded.set(key, img);
      this.onLoad();
    };
    img.onerror = () => {
      this.retryAt.set(key, Date.now() + RETRY_AFTER);
      this.requested.delete(key);
    };
    img.src = url;
  }

  /** Das geladene Bild oder `null` (noch nicht geladen bzw. nicht vorhanden); stößt das Laden an. */
  get(key: string): HTMLImageElement | null {
    const img = this.loaded.get(key);
    if (img) return img;
    if (typeof Image !== 'undefined') this.request(key);
    return null;
  }
}
