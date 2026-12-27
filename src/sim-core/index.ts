/**
 * Öffentliche Schnittstelle für Simulationen. Neue Simulationen importieren
 * nur von hier:
 *
 *   import { defineSimulation, Surface, Plot } from '../../sim-core';
 */
export { defineSimulation } from './types';
export { decimalListFormat, pointListFormat } from './input-format';
export type {
  ActionDef,
  BooleanParam,
  ChoiceParam,
  DynamicText,
  NumberParam,
  ParamDef,
  ParamValues,
  Preset,
  ReadoutDef,
  ReadoutValue,
  SimContext,
  SimInstance,
  SimulationDefinition,
  TextInputFormat,
  UpdateSource,
  ValuesOf,
} from './types';
export { Surface, TapTarget, type Rect } from './surface';
export type { KeyTarget } from './key-targets';
/**
 * Für Einbettungen außerhalb der Simulationsseite (Achterbahn auf der Startseite,
 * src/scripts/home/energy-stage.ts): Parameterwerte, Farbschema und Tastaturbedienung
 * wie im Host, ohne dessen Bedienfeld.
 */
export { KeyTargetLayer } from './key-targets';
export { defaultValues, sanitize } from './params';
export { onThemeChange, readTheme } from './theme';
export { Plot, type AxesOptions, type Handle, type PlotOptions } from './plot';
export { Clock, FixedStepper } from './clock';
export { bindUnits, Formatter, formatNumber, formatPiFraction, formatSig, groupThousands, MINUS, NBSP, NNBSP, roundHalfUp, sigDecimals, toleranceDigits, withUnit } from './format';
export { joinThousands } from './answer';
export * as term from './formula';
/** Bewegungssystem für Reaktionsanimationen (Kurven, drei Effekte, Zeitleiste auf anime.js), siehe docs/BEWEGUNG.md */
export * as motion from './motion';
export * from './numeric';
export { ease, mixPoint, prefersReducedMotion, seededRandom, softwareRendering, Tween, type Easing } from './anim';
export {
  contrastRatio,
  drawArrowHead,
  drawCard,
  drawPerson,
  type PersonOptions,
  drawImageFit,
  measureSubText,
  parseSubText,
  roundRect,
  roundRectPath,
  softShadow,
  subText,
  text,
  textOn,
  withAlpha,
  type SubTextPart,
  type SubTextOptions,
  type SubTextStyle,
} from './draw';
export { ImageStore, simAssetUrl } from './images';
export { drawImageDimmed, invertedImage, offscreenCanvas, scaledSprite, tintedSprite, type SpriteOptions, type TintOptions } from './sprites';
export { drawPersonPhoto, personPhotoMap, type PersonPhotoOptions, type PhotoMap } from './person-photo';
export { drawPhotoRow, drawPhotoTile, type PhotoRowItem, type PhotoTheme, type PhotoTileBox, type PhotoTileOptions } from './photo-tile';
export { TaskSheet, keepTogether, wrapLines, type TaskSheetState } from './task-sheet';
export { drawLabStand, type LabStandOptions } from './lab-stand';
export {
  BATTERY_IMG,
  BULB_IMG,
  bulbSprites,
  drawBulbPhoto,
  RESISTOR_RING_COLORS,
  RESISTOR_RING_GOLD,
  RESISTOR_RING_SILVER,
  unlitBulbPixels,
  type BulbDrawOptions,
} from './circuit-photos';
export {
  Camera3D,
  closestOnLine,
  convexHull2D,
  foldNet,
  intersectRayPlane,
  lightIntensity,
  mesh3d,
  meshTopology,
  mixColor,
  parseColor,
  pointInPolygon,
  shade,
  vec3,
  View3D,
  type AxesStyle3D,
  type FaceStyle3D,
  type GridStyle3D,
  type Handle3D,
  type LabelStyle3D,
  type Layer3D,
  type LineStyle3D,
  type Mesh3D,
  type NetFace3D,
  type MeshStyle3D,
  type PointStyle3D,
  type Projected,
  type Projection,
  type Vec2,
  type Vec3,
  type View3DOptions,
} from './view3d';
