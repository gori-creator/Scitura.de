import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageStore } from '../src/sim-core/images';

/** Ersatz für das Bild-Element: merkt sich jede Anforderung. */
class FakeImage {
  static all: FakeImage[] = [];
  decoding = '';
  src = '';
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor() {
    FakeImage.all.push(this);
  }
}

const FILES = { car: 'wagen.webp', sky: 'himmel.webp', missing: 'gibt-es-nicht.webp' };

describe('ImageStore: Bilder erst laden, wenn sie gebraucht werden', () => {
  beforeEach(() => {
    FakeImage.all = [];
    vi.useFakeTimers();
    vi.stubGlobal('Image', FakeImage);
    vi.stubGlobal('window', { addEventListener: (_: string, fn: () => void) => fn(), requestIdleCallback: (fn: () => void) => fn() });
    vi.stubGlobal('document', { readyState: 'complete' });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('lädt nichts vorab', () => {
    new ImageStore('energieerhaltung', FILES, () => {});
    vi.advanceTimersByTime(60_000);
    expect(FakeImage.all).toHaveLength(0);
  });

  it('fordert ein Bild beim ersten get() genau einmal an', () => {
    const onLoad = vi.fn();
    const store = new ImageStore('energieerhaltung', FILES, onLoad);
    expect(store.get('car')).toBeNull();
    store.get('car');
    expect(FakeImage.all).toHaveLength(1);
    expect(FakeImage.all[0]!.src).toContain('wagen');
    FakeImage.all[0]!.onload?.();
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(store.get('car')).toBe(FakeImage.all[0]);
  });

  it('fordert fehlende Dateien nicht an', () => {
    const store = new ImageStore('energieerhaltung', FILES, () => {});
    expect(store.get('missing')).toBeNull();
    expect(FakeImage.all).toHaveLength(0);
  });

  it('versucht es nach einem Fehler erst nach einer Pause erneut', () => {
    const store = new ImageStore('energieerhaltung', FILES, () => {});
    store.get('sky');
    FakeImage.all[0]!.onerror?.();
    store.get('sky');
    expect(FakeImage.all).toHaveLength(1);
    vi.advanceTimersByTime(5000);
    store.get('sky');
    expect(FakeImage.all).toHaveLength(2);
  });
});
