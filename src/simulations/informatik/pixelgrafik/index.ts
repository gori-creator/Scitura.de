import { defineSimulation, offscreenCanvas, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { inside, type View } from './common';
import {
  clampSize,
  decodeGray,
  decodeGrid,
  encodeGray,
  encodeGrid,
  formatById,
  FORMATS,
  grayLevel,
  parseBitRow,
  parseHex,
  quantizeRGB,
  rasterData,
  rasterize,
  resizeGrid,
  rowBits,
  sceneImage,
  setGray,
  setPixel,
  SOURCE_H,
  SOURCE_W,
  storage,
  toHex,
  WIDTHS,
  type BitGrid,
  type GrayGrid,
  type Pixels,
  type Raster,
} from './model';
import { BIT_PATTERNS, bitPattern, GRAY_PATTERNS, grayPattern, grayPatternGrid, patternGrid } from './patterns';
import { drawAufl, sizeText } from './scene-aufl';
import { drawBits } from './scene-bits';
import { drawGrau } from './scene-grau';
import { cellAt, type GridGeom } from './scene-grid';
import { drawQuiz } from './scene-quiz';
import { drawRgb } from './scene-rgb';
import { STRINGS } from './strings';
import { checkTask, makeTask, type PixTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'bits' | 'grau' | 'rgb' | 'aufl' | 'ueben';

/** Zeilen je Sekunde beim Aufbau „Bits → Bild“. */
const BUILD_SPEED = 1.6;

/** Bilder der Ansicht „Auflösung“ (Foto oder, falls es fehlt, die Szene). */
const PHOTOS = [
  { value: 'foto1', label: L('Papagei', 'Parrot') },
  { value: 'foto2', label: L('Obst', 'Fruit') },
  { value: 'foto3', label: L('Leuchtturm', 'Lighthouse') },
  { value: 'szene', label: L('Haus (gezeichnet)', 'House (drawn)') },
] as const;

const bitsPreset = (id: string) => ({ mode: 'bits' as const, mu: id, px: '', gw: bitPattern(id).rows[0]!.length, gh: bitPattern(id).rows.length, inv: false });
const grayPreset = (id: string, gb: '1' | '2' | '4' | '8') => ({ mode: 'grau' as const, gm: id, gp: '', gb });
const rgbPreset = (r: number, g: number, b: number) => ({ mode: 'rgb' as const, r, g, b, hx: toHex({ r, g, b }), kb: '8' as const });
const resPreset = (im: (typeof PHOTOS)[number]['value'], bw: string, ft: '1' | '3' | '24', fm = 'bild') => ({ mode: 'aufl' as const, im, bw, ft, fm });

/**
 * Pixel, Auflösung und Farben: Schwarz-Weiß-Bilder als Bits, Graustufen,
 * RGB-Farben mit Hexadezimalcode, Auflösung, Farbtiefe und Speicherbedarf.
 */
export default defineSimulation({
  id: 'pixelgrafik',
  animated: true,
  animatedIf: (v) => v.mode === 'bits',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bits', label: L('Schwarz-Weiß als Bits', 'Black and white as bits') },
        { value: 'grau', label: L('Graustufen', 'Greyscale') },
        { value: 'rgb', label: L('RGB-Farben', 'RGB colours') },
        { value: 'aufl', label: L('Auflösung und Speicher', 'Resolution and storage') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bits',
    },
    {
      key: 'mu',
      type: 'choice',
      label: L('Muster', 'Pattern'),
      options: BIT_PATTERNS.map((x) => ({ value: x.id, label: x.title })),
      default: 'smiley',
      display: 'menu',
      help: L('Ein Muster laden ersetzt das Bild.', 'Loading a pattern replaces the picture.'),
      visibleIf: (v) => v.mode === 'bits',
    },
    { key: 'gw', type: 'number', label: L('Breite in Pixeln', 'Width in pixels'), min: 4, max: 16, step: 1, default: 8, visibleIf: (v) => v.mode === 'bits' },
    { key: 'gh', type: 'number', label: L('Höhe in Pixeln', 'Height in pixels'), min: 4, max: 16, step: 1, default: 8, visibleIf: (v) => v.mode === 'bits' },
    {
      key: 'inv',
      type: 'boolean',
      label: L('Festlegung umkehren (1 = weiß)', 'Reverse the convention (1 = white)'),
      default: false,
      help: L('Die Bits bleiben gleich, nur ihre Bedeutung wechselt.', 'The bits stay the same, only their meaning changes.'),
      visibleIf: (v) => v.mode === 'bits',
    },
    {
      key: 'zi',
      type: 'boolean',
      label: L('Zahlen in die Pixel schreiben', 'Write numbers into the pixels'),
      default: false,
      visibleIf: (v) => v.mode === 'bits' || v.mode === 'grau',
    },
    { key: 'zn', type: 'number', label: L('Bitzeile für Zeile Nr.', 'Bit row for row no.'), min: 1, max: 16, step: 1, default: 1, visibleIf: (v) => v.mode === 'bits' },
    {
      key: 'zb',
      type: 'text',
      label: L('Bitzeile eingeben', 'Enter a bit row'),
      default: '',
      maxLength: 24,
      placeholder: L('z. B. 0011 1100', 'e.g. 0011 1100'),
      help: L('So viele Nullen und Einsen wie das Bild breit ist, dann „Zeile einsetzen“.', 'As many zeros and ones as the picture is wide, then “Insert row”.'),
      visibleIf: (v) => v.mode === 'bits',
    },
    {
      key: 'gm',
      type: 'choice',
      label: L('Bild', 'Picture'),
      options: GRAY_PATTERNS.map((x) => ({ value: x.id, label: x.title })),
      default: 'kugel',
      display: 'menu',
      visibleIf: (v) => v.mode === 'grau',
    },
    {
      key: 'gb',
      type: 'choice',
      label: L('Farbtiefe', 'Colour depth'),
      options: [
        { value: '1', label: L('1 Bit', '1 bit') },
        { value: '2', label: L('2 Bit', '2 bits') },
        { value: '4', label: L('4 Bit', '4 bits') },
        { value: '8', label: L('8 Bit', '8 bits') },
      ],
      default: '4',
      visibleIf: (v) => v.mode === 'grau',
    },
    { key: 'br', type: 'number', label: L('Pinsel (Grauwert)', 'Brush (grey value)'), min: 0, max: 255, step: 1, default: 0, visibleIf: (v) => v.mode === 'grau' },
    { key: 'r', type: 'number', label: L('Rot', 'Red'), min: 0, max: 255, step: 1, default: 255, visibleIf: (v) => v.mode === 'rgb' },
    { key: 'g', type: 'number', label: L('Grün', 'Green'), min: 0, max: 255, step: 1, default: 128, visibleIf: (v) => v.mode === 'rgb' },
    { key: 'b', type: 'number', label: L('Blau', 'Blue'), min: 0, max: 255, step: 1, default: 0, visibleIf: (v) => v.mode === 'rgb' },
    {
      key: 'hx',
      type: 'text',
      label: L('Hexadezimalcode', 'Hexadecimal code'),
      default: '#FF8000',
      maxLength: 7,
      placeholder: L('z. B. #FF8000', 'e.g. #FF8000'),
      help: L('Zwei Ziffern je Kanal: #RRGGBB.', 'Two digits per channel: #RRGGBB.'),
      visibleIf: (v) => v.mode === 'rgb',
    },
    {
      key: 'kb',
      type: 'choice',
      label: L('Bit je Kanal', 'Bits per channel'),
      options: [
        { value: '1', label: L('1', '1') },
        { value: '2', label: L('2', '2') },
        { value: '4', label: L('4', '4') },
        { value: '8', label: L('8', '8') },
      ],
      default: '8',
      visibleIf: (v) => v.mode === 'rgb',
    },
    { key: 'im', type: 'choice', label: L('Bild', 'Picture'), options: PHOTOS.map((x) => ({ value: x.value, label: x.label })), default: 'foto1', display: 'menu', visibleIf: (v) => v.mode === 'aufl' },
    {
      key: 'bw',
      type: 'choice',
      label: L('Auflösung', 'Resolution'),
      options: WIDTHS.map((w) => ({ value: String(w), label: L(`${w} × ${(w * 3) / 4}`, `${w} × ${(w * 3) / 4}`) })),
      default: '32',
      display: 'menu',
      visibleIf: (v) => v.mode === 'aufl',
    },
    {
      key: 'ft',
      type: 'choice',
      label: L('Farbtiefe', 'Colour depth'),
      options: [
        { value: '1', label: L('1 Bit: Schwarz-Weiß', '1 bit: black and white') },
        { value: '2', label: L('2 Bit: 4 Graustufen', '2 bits: 4 grey levels') },
        { value: '4', label: L('4 Bit: 16 Graustufen', '4 bits: 16 grey levels') },
        { value: '8', label: L('8 Bit: 256 Graustufen', '8 bits: 256 grey levels') },
        { value: '3', label: L('3 Bit: 8 Farben', '3 bits: 8 colours') },
        { value: '6', label: L('6 Bit: 64 Farben', '6 bits: 64 colours') },
        { value: '12', label: L('12 Bit: 4096 Farben', '12 bits: 4096 colours') },
        { value: '24', label: L('24 Bit: 16,8 Mio. Farben', '24 bits: 16.8 million colours') },
      ],
      default: '24',
      display: 'menu',
      visibleIf: (v) => v.mode === 'aufl',
    },
    {
      key: 'fm',
      type: 'choice',
      label: L('Speicher berechnen für', 'Calculate storage for'),
      options: [{ value: 'bild', label: L('dieses Bild', 'this picture') }, ...FORMATS.map((f) => ({ value: f.id, label: L(f.de, f.en) }))],
      default: 'bild',
      display: 'menu',
      visibleIf: (v) => v.mode === 'aufl',
    },
    { key: 'px', type: 'text', label: L('Pixel (Schwarz-Weiß)', 'Pixels (black and white)'), default: '', maxLength: 80, control: false },
    { key: 'gp', type: 'text', label: L('Pixel (Graustufen)', 'Pixels (greyscale)'), default: '', maxLength: 260, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'build', label: L('Zeile für Zeile zeichnen', 'Draw row by row'), primary: true, visibleIf: (v) => v.mode === 'bits' },
    { id: 'setrow', label: L('Zeile einsetzen', 'Insert row'), visibleIf: (v) => v.mode === 'bits' },
    { id: 'clear', label: L('Bild leeren', 'Clear picture'), visibleIf: (v) => v.mode === 'bits' || v.mode === 'grau' },
    { id: 'reload', label: L('Muster neu laden', 'Reload pattern'), visibleIf: (v) => v.mode === 'bits' || v.mode === 'grau' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bits'
      ? L('Pixel antippen oder mit gedrückter Taste ziehen. Neben jeder Zeile steht ihre Bitfolge.', 'Tap pixels or drag across them. Next to every row you see its bit sequence.')
      : v.mode === 'grau'
        ? L('Stufe unter dem Bild wählen und malen. Mit weniger Bit je Pixel gibt es weniger Graustufen.', 'Choose a level below the picture and paint. With fewer bits per pixel there are fewer grey levels.')
        : v.mode === 'rgb'
          ? L(
              'Regler für Rot, Grün und Blau verschieben oder einen Code eingeben. Wo sich die Kreise überlappen, addiert sich das Licht.',
              'Move the sliders for red, green and blue or enter a code. Where the circles overlap, the light adds up.',
            )
          : v.mode === 'aufl'
            ? L('Auflösung und Farbtiefe ändern und den Speicherbedarf vergleichen. Ein Pixel antippen zeigt seine Farbwerte.', 'Change resolution and colour depth and compare the storage size. Tap a pixel to see its colour values.')
            : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Bild', 'Picture') },
    { key: 'pixels', label: L('Pixel', 'Pixels') },
    { key: 'depth', label: L('Bit je Pixel', 'Bits per pixel') },
    { key: 'size', label: L('Speicher', 'Storage'), spoiler: true },
  ],
  presets: [
    { id: 'smiley', label: L('Smiley: 64 Pixel = 64 Bit = 8 Byte', 'Smiley: 64 pixels = 64 bits = 8 bytes'), values: bitsPreset('smiley') },
    { id: 'pfeil', label: L('Bitfolgen lesen: Pfeil', 'Reading bit sequences: arrow'), values: bitsPreset('pfeil') },
    { id: 'buchstabe', label: L('Buchstabe A in 5 × 7 Pixeln', 'Letter A in 5 × 7 pixels'), values: bitsPreset('buchstabe') },
    { id: 'umkehr', label: L('Gleiche Bits, umgekehrte Bedeutung', 'Same bits, reversed meaning'), values: { ...bitsPreset('herz'), inv: true } },
    { id: 'malen', label: L('Selbst malen', 'Draw your own'), values: bitsPreset('leer') },
    { id: 'verlauf2', label: L('Verlauf mit 2 Bit: 4 Stufen', 'Gradient with 2 bits: 4 levels'), values: grayPreset('verlauf', '2') },
    { id: 'kugel4', label: L('Kugel mit 4 Bit: 16 Stufen', 'Sphere with 4 bits: 16 levels'), values: grayPreset('kugel', '4') },
    { id: 'kugel1', label: L('Kugel mit 1 Bit: nur Schwarz und Weiß', 'Sphere with 1 bit: only black and white'), values: grayPreset('kugel', '1') },
    { id: 'gelb', label: L('Rot + Grün = Gelb', 'Red + green = yellow'), values: rgbPreset(255, 255, 0) },
    { id: 'weiss', label: L('Alle drei Farben = Weiß', 'All three colours = white'), values: rgbPreset(255, 255, 255) },
    { id: 'orange', label: L('Hexcode #FF8000', 'Hex code #FF8000'), values: rgbPreset(255, 128, 0) },
    { id: 'grob', label: L('Foto mit nur 16 × 12 Pixeln', 'Photo with only 16 × 12 pixels'), values: resPreset('foto1', '16', '24') },
    { id: 'tiefe1', label: L('Farbtiefe 1 Bit: Schwarz-Weiß', '1-bit colour depth: black and white'), values: resPreset('foto1', '128', '1') },
    { id: 'farben8', label: L('Nur 8 Farben (3 Bit)', 'Only 8 colours (3 bits)'), values: resPreset('foto2', '128', '3') },
    { id: 'fullhd', label: L('Speicher für ein Full-HD-Bild', 'Storage for a Full HD picture'), values: resPreset('foto3', '256', '24', 'fhd') },
    { id: 'kamera', label: L('Handykamera mit 12 Megapixeln', 'Phone camera with 12 megapixels'), values: resPreset('foto1', '256', '24', 'mp12') },
    { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let geom: GridGeom | null = null;
    let grid: BitGrid = patternGrid('smiley');
    let grayGrid: GrayGrid = grayPatternGrid('kugel');
    /** Aufbau „Bits → Bild“: gezeichnete Zeilen oder `null` (fertig). */
    let reveal: number | null = null;
    /** Farbe des laufenden Malzugs; `null` = es wird nicht gemalt. */
    let stroke: { value: number; last: string } | null = null;
    let sel: { x: number; y: number } | null = null;

    // Üben
    let task: PixTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const grayBits = () => Number(p.gb) || 8;
    const depth = () => Number(p.ft) || 24;

    function loadGrid(): void {
      const w = clampSize(Number(p.gw));
      const h = clampSize(Number(p.gh));
      grid = p.px ? decodeGrid(String(p.px), w, h) : resizeGrid(patternGrid(String(p.mu)), w, h);
    }
    function loadGray(): void {
      const pat = grayPattern(String(p.gm));
      grayGrid = p.gp ? decodeGray(String(p.gp), pat.w, pat.h) : grayPatternGrid(pat.id);
    }

    /* ---------------- Quelle und Rasterung ---------------- */
    const sources = new Map<string, { pixels: Pixels; canvas: HTMLCanvasElement; photo: boolean }>();
    let raster: { key: string; data: Raster; canvas: HTMLCanvasElement } | null = null;

    function toCanvas(w: number, h: number, data: Uint8ClampedArray): HTMLCanvasElement {
      const { canvas, g } = offscreenCanvas(w, h, 1);
      const img = g.createImageData(w, h);
      img.data.set(data);
      g.putImageData(img, 0, 0);
      return canvas;
    }
    /** Pixeldaten des gewählten Bildes; ohne Foto die gezeichnete Szene. */
    function source() {
      const key = String(p.im);
      const img = key === 'szene' ? null : ctx.images.get(key);
      const id = img ? key : 'szene';
      const known = sources.get(id);
      if (known) return known;
      let entry: { pixels: Pixels; canvas: HTMLCanvasElement; photo: boolean };
      if (img) {
        const { canvas, g } = offscreenCanvas(SOURCE_W, SOURCE_H, 1);
        g.drawImage(img, 0, 0, SOURCE_W, SOURCE_H);
        entry = { pixels: { w: SOURCE_W, h: SOURCE_H, data: g.getImageData(0, 0, SOURCE_W, SOURCE_H).data }, canvas, photo: true };
      } else {
        const pixels = sceneImage();
        entry = { pixels, canvas: toCanvas(pixels.w, pixels.h, pixels.data), photo: false };
      }
      sources.set(id, entry);
      return entry;
    }
    function currentRaster() {
      const src = source();
      const key = `${src.photo ? String(p.im) : 'szene'}|${p.bw}|${p.ft}`;
      if (raster?.key !== key) {
        const data = rasterize(src.pixels, Number(p.bw) || 32, depth());
        raster = { key, data, canvas: toCanvas(data.w, data.h, rasterData(data)) };
      }
      return raster;
    }

    /* ---------------- Malen ---------------- */
    function paint(cell: { x: number; y: number }, value: number): void {
      if (mode() === 'bits') {
        grid = setPixel(grid, cell.x, cell.y, value);
        ctx.set({ px: encodeGrid(grid) });
      } else {
        grayGrid = setGray(grayGrid, cell.x, cell.y, value);
        ctx.set({ gp: encodeGray(grayGrid) });
      }
      refresh();
    }
    const paintable = () => (mode() === 'bits' && reveal === null) || mode() === 'grau';
    const brushFor = (cell: { x: number; y: number }) => (mode() === 'bits' ? 1 - grid.bits[cell.y]![cell.x]! : Number(p.br));
    const painter: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => paintable() && cellAt(geom, x, y) !== null,
      pointerDown: (e) => {
        const c = paintable() ? cellAt(geom, e.px, e.py) : null;
        if (!c) return false;
        // Das erste Pixel bestimmt, ob der Zug setzt oder löscht
        stroke = { value: brushFor(c), last: `${c.x},${c.y}` };
        paint(c, stroke.value);
        return true;
      },
      pointerMove: (e) => {
        if (!stroke) return;
        const c = cellAt(geom, e.px, e.py);
        if (!c || stroke.last === `${c.x},${c.y}`) return;
        // Bei schnellem Ziehen die übersprungenen Zellen dazwischen mitmalen
        const [x0, y0] = stroke.last.split(',').map(Number) as [number, number];
        const steps = Math.max(Math.abs(c.x - x0), Math.abs(c.y - y0));
        for (let i = 1; i <= steps; i++) paint({ x: Math.round(x0 + ((c.x - x0) * i) / steps), y: Math.round(y0 + ((c.y - y0) * i) / steps) }, stroke.value);
        stroke.last = `${c.x},${c.y}`;
      },
      pointerUp: () => {
        stroke = null;
      },
      hover: (e) => surface.setCursor(e && paintable() && cellAt(geom, e.px, e.py) ? 'crosshair' : ''),
      wheel: () => false,
    };
    surface.addTarget(painter);

    /* ---------------- Tippen ---------------- */
    function tap(id: string): void {
      if (id === 'inv') ctx.set({ inv: !p.inv });
      else if (id.startsWith('lv')) ctx.set({ br: Number(id.slice(2)) });
      else if (id.startsWith('qc')) {
        const c = parseHex(id.slice(2))!;
        ctx.set({ r: c.r, g: c.g, b: c.b, hx: toHex(c) });
      } else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
      }
      refresh();
    }
    function pickPixel(c: { x: number; y: number }): void {
      sel = c;
      refresh();
    }
    surface.addTarget({
      contains: (x, y) => mode() === 'aufl' && cellAt(geom, x, y) !== null,
      pointerDown: (e) => {
        const c = mode() === 'aufl' ? cellAt(geom, e.px, e.py) : null;
        if (!c) return false;
        pickPixel(c);
        return true;
      },
      pointerMove: (e) => {
        const c = mode() === 'aufl' ? cellAt(geom, e.px, e.py) : null;
        if (c) pickPixel(c);
      },
      pointerUp: () => {},
      hover: () => {},
      wheel: () => false,
    });
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i]!.r, px, py)) return hits[i]!.id;
        return null;
      },
      onTap: tap,
    });

    /** Tastatur: jedes Pixel des Gitters ist erreichbar. */
    function gridKeys(): KeyTarget[] {
      const gm = geom;
      if (!gm || !paintable()) return [];
      const m = mode();
      const out: KeyTarget[] = [];
      for (let y = 0; y < gm.rows; y++)
        for (let x = 0; x < gm.cols; x++) {
          const black = m === 'bits' && (grid.bits[y]![x] === 1) === !p.inv;
          const value = m === 'bits' ? tr(black ? 'black' : 'white') : String(grayLevel(grayGrid.values[y]![x]!, grayBits()));
          out.push({
            id: `c${x}-${y}`,
            label: tr('cell', { x: x + 1, y: y + 1, v: value }),
            rect: { x: gm.x + x * gm.cell, y: gm.y + y * gm.cell, w: gm.cell, h: gm.cell },
            activate: () => paint({ x, y }, brushFor({ x, y })),
          });
        }
      return out;
    }

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    let note = '';
    function calcFormat() {
      const f = formatById(String(p.fm));
      const w = Number(p.bw) || 32;
      return f ? { w: f.w, h: f.h, label: ctx.lang === 'de' ? f.de : f.en, id: f.id } : { w, h: (w * 3) / 4, label: null, id: 'bild' };
    }
    function updateReadouts(): void {
      const m = mode();
      const v = viewFor();
      const size = (w: number, h: number, d: number) => {
        ctx.readout('pixels', ctx.fmt.num(w * h, 0));
        ctx.readout('depth', String(d));
        ctx.readout('size', sizeText(v, storage(w, h, d).bytes));
      };
      if (m === 'bits') {
        ctx.readout('info', note || (reveal !== null ? tr('rowNow', { k: Math.min(grid.h, Math.floor(reveal) + 1), n: grid.h, b: rowBits(grid, Math.min(grid.h - 1, Math.floor(reveal))) }) : bitTitle()));
        size(grid.w, grid.h, 1);
      } else if (m === 'grau') {
        ctx.readout('info', grayTitle());
        size(grayGrid.w, grayGrid.h, grayBits());
      } else if (m === 'rgb') {
        const kb = Number(p.kb) || 8;
        ctx.readout('info', note || toHex(quantizeRGB({ r: Number(p.r), g: Number(p.g), b: Number(p.b) }, kb)));
        ctx.readout('pixels', null);
        ctx.readout('depth', String(3 * kb));
        ctx.readout('size', null);
      } else if (m === 'aufl') {
        const c = calcFormat();
        ctx.readout('info', c.label ?? photoTitle());
        size(c.w, c.h, depth());
      } else {
        ctx.readout('info', tr('rdTask', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('pixels', null);
        ctx.readout('depth', null);
        ctx.readout('size', null);
      }
    }
    const photoTitle = () => {
      const id = source().photo ? String(p.im) : 'szene';
      return PHOTOS.find((x) => x.value === id)!.label[ctx.lang];
    };
    /** Eigene Größe statt der Größe des Musters: Dann passen Titel und Erklärung des Musters nicht mehr. */
    const resized = (pat = bitPattern(String(p.mu))) => grid.w !== pat.rows[0]!.length || grid.h !== pat.rows.length;
    function bitIdea(): string {
      if (!resized()) return bitPattern(String(p.mu)).idea[ctx.lang];
      const n = ctx.fmt.num(grid.w * grid.h, 0);
      return ctx.lang === 'de' ? `${n} Pixel, je Pixel ein Bit: ${n} Bit.` : `${n} pixels, one bit per pixel: ${n} bits.`;
    }
    function bitTitle(): string {
      const pat = bitPattern(String(p.mu));
      if (resized(pat)) return `${tr('freeTitle')} ${grid.w} × ${grid.h}`;
      return p.px && p.px !== encodeGrid(patternGrid(pat.id)) ? `${pat.title[ctx.lang]} ${tr('changed')}` : pat.title[ctx.lang];
    }
    function grayTitle(): string {
      const pat = grayPattern(String(p.gm));
      return p.gp && p.gp !== encodeGray(grayPatternGrid(pat.id)) ? `${pat.title[ctx.lang]} ${tr('changed')}` : pat.title[ctx.lang];
    }
    function canvasLabel(): void {
      const k = { bits: 'canvasBits', grau: 'canvasGray', rgb: 'canvasRgb', aufl: 'canvasRes', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    }
    function refresh(): void {
      updateReadouts();
      ctx.requestRender();
    }
    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        still: false,
        hideSize: ctx.isHidden('size'),
        compact: surface.width < 560,
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    loadGrid();
    loadGray();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neues Muster: Bild und Größe zurücksetzen (geteilte Links behalten ihre Werte)
          if (changed.has('mu')) {
            const pat = bitPattern(String(p.mu));
            ctx.set({ px: '', gw: pat.rows[0]!.length, gh: pat.rows.length });
            loadGrid();
          } else if (any('gw', 'gh')) {
            grid = resizeGrid(grid, clampSize(Number(p.gw)), clampSize(Number(p.gh)));
            ctx.set({ px: encodeGrid(grid) });
          }
          if (changed.has('gm')) {
            ctx.set({ gp: '' });
            loadGray();
          }
          if (changed.has('hx')) {
            const c = parseHex(String(p.hx));
            note = c ? '' : tr('hexBad');
            if (c) ctx.set({ r: c.r, g: c.g, b: c.b });
          } else if (any('r', 'g', 'b')) {
            note = '';
            ctx.set({ hx: toHex({ r: Number(p.r), g: Number(p.g), b: Number(p.b) }) });
          }
        }
        if (fresh) {
          loadGrid();
          loadGray();
        }
        if (fresh || any('mode', 'mu', 'gw', 'gh')) {
          reveal = null;
          note = '';
          ctx.clock.pause();
        }
        if (fresh || any('mode', 'im', 'bw')) sel = null;
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'build') {
          note = '';
          reveal = 0;
          ctx.clock.play();
        } else if (id === 'setrow') {
          const k = Math.min(grid.h, Math.max(1, Math.round(Number(p.zn))));
          const res = parseBitRow(String(p.zb), grid.w);
          if (res.bits) {
            res.bits.forEach((b, x) => (grid = setPixel(grid, x, k - 1, b)));
            ctx.set({ px: encodeGrid(grid), zn: k < grid.h ? k + 1 : 1, zb: '' });
            reveal = null;
            note = tr('rowOk', { k });
          } else note = res.badPos ? tr('rowBad', { c: res.badChar, p: res.badPos }) : tr('rowLen', { k: res.count, n: grid.w });
          ctx.announce(note);
        } else if (id === 'clear' || id === 'reload') {
          const empty = id === 'clear';
          note = '';
          reveal = null;
          if (mode() === 'bits') {
            if (empty) {
              grid = resizeGrid(patternGrid('leer'), grid.w, grid.h);
              ctx.set({ px: encodeGrid(grid) });
            } else {
              const pat = bitPattern(String(p.mu));
              ctx.set({ px: '', gw: pat.rows[0]!.length, gh: pat.rows.length });
              loadGrid();
            }
          } else if (empty) {
            grayGrid = { ...grayGrid, values: grayGrid.values.map((row) => row.map(() => 255)) };
            ctx.set({ gp: encodeGray(grayGrid) });
          } else {
            ctx.set({ gp: '' });
            loadGray();
          }
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'bits') {
          ctx.clock.pause();
          return;
        }
        if (reveal === null) reveal = 0;
        reveal += Math.min(dt, 0.1) * BUILD_SPEED;
        if (reveal >= grid.h) {
          reveal = null;
          ctx.clock.pause();
          ctx.announce(tr('announceBuilt', { n: grid.h }));
        }
        updateReadouts();
      },
      resetTime() {
        reveal = null;
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        geom = null;
        const v = viewFor();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'bits') {
          geom = drawBits(v, r, { grid, oneBlack: !p.inv, title: bitTitle(), idea: bitIdea(), reveal, digits: !!p.zi, mark: null });
        } else if (m === 'grau') {
          geom = drawGrau(v, r, { grid: grayGrid, bits: grayBits(), brush: Number(p.br), title: grayTitle(), idea: grayPattern(String(p.gm)).idea[ctx.lang], digits: !!p.zi, mark: null });
        } else if (m === 'rgb') {
          drawRgb(v, r, { color: { r: Number(p.r), g: Number(p.g), b: Number(p.b) }, bitsPerChannel: Number(p.kb) || 8 });
        } else if (m === 'aufl') {
          const src = source();
          const ras = currentRaster();
          geom = drawAufl(v, r, { raster: ras.data, rasterCanvas: ras.canvas, sourceCanvas: src.canvas, imageTitle: photoTitle(), photo: src.photo, calc: calcFormat(), sel });
        } else drawQuiz(v, r, { task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });

        const all: KeyTarget[] = [...gridKeys(), ...hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }))];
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
