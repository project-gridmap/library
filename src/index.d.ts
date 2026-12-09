export type GridmapCellInput = {
  id?: string | number;
  label?: string;
  value?: number | null;
  meta?: Record<string, unknown>;
};

/** A named run of an item's cells, 1-based and inclusive. Shown when `showSections` is on. */
export type GridmapSectionInput = {
  label?: string;
  name?: string;
  shortLabel?: string;
  start: number;
  end: number;
};

export type GridmapItemInput = {
  id?: string;
  /** Optional named runs of cells. Gaps are filled with unlabelled sections; overlaps and out-of-range values are dropped or clamped. */
  sections?: GridmapSectionInput[];
  key?: string;
  label?: string;
  name?: string;
  shortLabel?: string;
  cells?: Array<GridmapCellInput | string | number>;
  cellCount?: number;
  cellsCount?: number;
  meta?: Record<string, unknown>;
};

export type GridmapGroupInput = {
  id?: string;
  label?: string;
  name?: string;
  items: GridmapItemInput[];
  meta?: Record<string, unknown>;
};

export type GridmapLayerInput = {
  id?: string;
  label?: string;
  name?: string;
  groups?: GridmapGroupInput[];
  items?: GridmapItemInput[];
  meta?: Record<string, unknown>;
};

export type GridmapData = {
  layers: GridmapLayerInput[];
  meta?: Record<string, unknown>;
};

export type GridmapRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type GridmapCell = GridmapRect & {
  index: number;
  id: string;
  label: string;
  value: number | null;
  meta: Record<string, unknown>;
  layerId: string;
  layerLabel: string;
  layerIndex: number;
  groupId: string;
  groupLabel: string;
  groupIndex: number;
  itemId: string;
  itemLabel: string;
  itemShortLabel: string;
  itemIndex: number;
  ordinal: number;
  /** Index into model.sections, or -1 when sections are off. */
  sectionIndex: number;
  centerX: number;
  centerY: number;
};

export type GridmapItem = GridmapRect & {
  index: number;
  id: string;
  label: string;
  shortLabel: string;
  meta: Record<string, unknown>;
  layerId: string;
  layerLabel: string;
  layerIndex: number;
  groupId: string;
  groupLabel: string;
  groupIndex: number;
  cellCount: number;
  cells: GridmapCell[];
  /** Empty unless sections are on and the item has some. */
  sections: GridmapSection[];
  /** Lines midway between neighbouring sections, for drawing partitions. */
  dividers: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  /** The padded rect the sections fill (null without sections). Section labels sit on its borders. */
  inner: GridmapRect | null;
  /** World-unit padding between the item's top border and `inner`. */
  sectionPadding: number;
  /** True when the frame is open: only the top (and the dividers) are drawn. */
  openFrame: boolean;
};

export type GridmapSection = GridmapRect & {
  index: number;
  uid: string;
  /** Empty for the unlabelled filler between named sections. */
  label: string;
  shortLabel: string | null;
  start: number;
  end: number;
  itemId: string;
  itemIndex: number;
  layerIndex: number;
  cellCount: number;
};

export type GridmapGroup = {
  index: number;
  uid: string;
  id: string;
  label: string;
  meta: Record<string, unknown>;
  layerId: string;
  layerLabel: string;
  layerIndex: number;
  items: GridmapItem[];
  bounds: GridmapRect;
  outline: Array<{ x1: number; y1: number; x2: number; y2: number; betweenGroups: boolean }>;
};

export type GridmapLayer = GridmapRect & {
  index: number;
  id: string;
  label: string;
  meta: Record<string, unknown>;
  groups: GridmapGroup[];
  items: GridmapItem[];
};

export type GridmapModel = {
  data: GridmapData;
  world: GridmapRect & { gutter?: number };
  layout?: string;
  /** Set on a model built for the 'fit' layout: its world's width / height. */
  fitRatio?: number;
  cellSide: number;
  layers: GridmapLayer[];
  groups: GridmapGroup[];
  items: GridmapItem[];
  sections: GridmapSection[];
  cells: GridmapCell[];
};

export type GridmapFocus = {
  level: 'map' | 'layer' | 'group' | 'item' | 'section' | 'cell';
  layer?: GridmapLayer;
  group?: GridmapGroup;
  item?: GridmapItem;
  section?: GridmapSection | null;
  cell?: GridmapCell;
};

export type GridmapTheme = {
  background: string;
  text: string;
  mutedText: string;
  faintText: string;
  /** Fallback chapter grid colour when borders are neutral or an item has no colour. */
  cellLine: string;
  /** Fallback item outline colour. Shared edges use the earlier item's colour when supplied. */
  itemLine: string;
  /** Fallback group boundary colour; otherwise inherits the owning item's colour. */
  groupLine: string;
  /** Fallback layer perimeter colour; otherwise follows its adjoining item's colour. */
  layerLine: string;
  /** Partitions between an item's sections, for items with no colour. */
  sectionLine: string;
  /** Section labels, for items with no colour. */
  sectionText: string;
  /** The selected cell is filled in its colour; its mark (number or dot) takes this. Default black. */
  selectedMark: string;
  /** Default '"IBM Plex Mono", ui-monospace, …': load IBM Plex Mono on the page to use it. */
  font: string;
  /** Weight of item names. Default 500 (Plex Mono Medium). */
  labelWeight: number;
  /** Weight of section labels. Default 400 (Plex Mono Regular). */
  sectionLabelWeight?: number;
  /** Behind labels. Defaults to the item's or section's tinted surface; on a transparent background, labels cut the lines behind them instead. */
  labelBackground: string | null;
  /** 0–1: neon bloom on coloured borders, labels, hover and selection, in whatever colours are supplied. 0 turns it off. Default 0. */
  glow: number;
};

/** How one part of the map takes the item colours. */
export type GridmapPartColour = {
  /** In the item's colour (true, default) or the theme's neutral for that part. */
  coloured?: boolean;
  /** 0–1 strength. Defaults: borders 1, backgrounds 0.08, sections 0.3, marks `markOpacity`, labels 0.88. */
  opacity?: number;
};

export type GridmapLayerPainter = (args: {
  ctx: CanvasRenderingContext2D;
  model: GridmapModel;
  state: {
    hover: GridmapCell | null;
    selected: GridmapCell | null;
    focus: Record<string, unknown>;
  };
  camera: { cx: number; cy: number; k: number; free: boolean };
  rect: (rect: GridmapRect) => void;
  toScreenX: (x: number) => number;
  toScreenY: (y: number) => number;
  colourOf: (entity: GridmapCell | GridmapItem, fallback?: string) => string;
  /** The radius, in screen px, the library gives this cell's dot at the current zoom: a size to draw marks by. */
  markRadius: (cell: GridmapCell) => number;
  map: Gridmap;
  theme: GridmapTheme;
}) => void;

export type GridmapCamera = { cx: number; cy: number; k: number };

export type GridmapCameraChange = GridmapCamera & {
  previous: GridmapCamera;
  /** 'user': a drag, pinch or scroll. 'focus': a jump to a focus. 'glide': a glideTo frame. 'api': setCamera. */
  source: 'user' | 'focus' | 'glide' | 'resize' | 'api';
};

export type GridmapGlideOptions = {
  /** Milliseconds. Default 1000; 0 jumps. Reduced motion always jumps. */
  duration?: number;
  /** Where the glide starts, default the current camera: e.g. the camera from before a jump the host has just made. */
  from?: GridmapCamera;
};

export type GridmapOptions = {
  container: HTMLElement;
  data: GridmapData;
  worlds?: Record<string, GridmapRect & { gutter?: number }>;
  /**
   * 'auto' (default): the portrait or landscape world, by the container's orientation.
   * 'fit': a world shaped like the container, snapped to the nearest of `fitRatios`, so the map fills it.
   * Any other value: that world from `worlds`.
   */
  layout?: 'auto' | 'fit' | string;
  /** World shapes (width / height) the 'fit' layout may use. Defaults to DEFAULT_FIT_RATIOS. Setting it only re-lays the map out (and resets the camera) when the shape changes, so `[model.fitRatio]` holds the current shape in place. */
  fitRatios?: number[];
  colours?: Record<string, string>;
  /** Optional tones for borders, labels and section partitions, keyed like colours. Surfaces and markers retain colours. */
  foregroundColours?: Record<string, string>;
  colourBy?: 'item' | 'group' | 'layer' | 'cell';
  showMarks?: boolean;
  markType?: 'number' | 'dot';
  markOpacity?: number;
  /** Resting dot opacity. Defaults to mark opacity × 17/14 (28% becomes 34%), clamped to 0–1. Number opacity is unchanged. */
  dotOpacity?: number;
  /** 0–1 item-colour tint in otherwise neutral dots. Default 0.12; 0 keeps them fully neutral. Does not tint numbers. */
  dotTint?: number;
  /**
   * Which parts take the item colours, and how strongly. Uncoloured parts use the theme's neutrals (itemLine,
   * sectionLine, text, mutedText). A dense map is calmer with colour on borders and labels only, e.g.
   * `{ sections: { opacity: 0.22 }, marks: { coloured: false, opacity: 0.28 } }`.
   */
  /** Backgrounds default to an 8% item tint; section surfaces repeat at 87.5%, 112.5% and 100% of that strength by default. */
  colourParts?: { backgrounds?: GridmapPartColour; borders?: GridmapPartColour; sections?: GridmapPartColour; marks?: GridmapPartColour; labels?: GridmapPartColour };
  /** Colours for the selected cell, keyed like `colours` (e.g. a brighter tier than the map's), else its colour. */
  selectedColours?: Record<string, string>;
  relativeMarkSize?: boolean;
  markMaxSize?: number;
  /** Open hand over the map, pointing hand over a pickable cell once cells are legible, closed hand while dragging (default true); false leaves the cursor alone. */
  grabCursor?: boolean;
  numberMinPx?: number;
  /** How a moved camera follows a container resize: 'auto' keeps the view's centre (the top edge for a toolbar's height change); 'screen' keeps everything where it is on screen as the edges move. Default 'auto'. */
  resizeAnchor?: 'auto' | 'screen';
  /** Maximum nominal cell size relative to the viewport's shorter side. Default 0.9. */
  maxCellViewportRatio?: number;
  itemLabels?: 'short' | 'full';
  /** Prioritise division names and book abbreviations in overview, revealing full book names through closer inspection. Default false. */
  semanticZoom?: boolean;
  history?: boolean;
  /** How much surrounding context fades during explicit focus. Default 0.16; hover does not add a veil. */
  focusOpacity?: number;
  /** Show each item's `sections`: dotted partitions in the item's colour, with small labels on their borders. Default false. */
  showSections?: boolean;
  /** 0–1 variation around the item surface opacity. Default 0.125: 7%, 9%, 8% at an 8% base. */
  sectionSurfaceVariation?: number;
  /** Gap between sections as a fraction of a cell's side. Default 0: sections touch. */
  sectionGap?: number;
  /** Padding inside an item, around its sections, as a fraction of a cell's side. It leaves room for section labels on the borders. Default 0.6. */
  sectionPadding?: number;
  /**
   * 'box' (default): a dotted frame around all of an item's sections, evenly padded.
   * 'open': padding only along the top, where the labels sit, and only the top edge and the dividers are drawn.
   */
  sectionFrame?: 'box' | 'open';
  /** Section label size in px. Default: 10, or 11 in containers up to 699 px wide. Larger labels need deeper `sectionPadding` before they show. */
  sectionLabelSize?: number;
  /** Ids of cells that can't be selected: veiled almost to nothing; a tap shows `labels.disabled` instead of selecting. */
  disabledCells?: string[];
  /** 0–1: how much of a disabled cell fades away (into the background, or erased when the background is transparent). Default 0.9: barely visible. */
  disabledOpacity?: number;
  /** Ids of cells already tried and missed: each keeps the ground and lines beneath it, takes a faint wash of its selected colour and an X in place of its mark. Selected, it keeps that look with a doubled wash and the selection outline (no solid fill); disabled, it is still refused but not faded, unless its whole book is disabled: then it fades with the book and only the X stays lit. */
  crossedCells?: string[];
  /** 0–1 strength of a crossed cell's wash. Default 0.1; 0 for none. */
  crossedFillOpacity?: number;
  theme?: Partial<GridmapTheme>;
  labels?: {
    item?: (item: GridmapItem, map: Gridmap) => string;
    /** Text for a named section's label. Defaults to the name and its cell range, e.g. "Genealogies (1-9)". */
    section?: (section: GridmapSection, map: Gridmap) => string;
    tooltip?: (cell: GridmapCell, map: Gridmap) => string;
    /** The message for a disabled cell, shown on hover and when tapped (defaults to the tooltip). */
    disabled?: (cell: GridmapCell, map: Gridmap) => string;
  };
  onReady?: (map: Gridmap) => void;
  onHoverCell?: (cell: GridmapCell | null, map: Gridmap) => void;
  onSelectCell?: (cell: GridmapCell, map: Gridmap) => void;
  /** A disabled cell was tapped; the selection is unchanged. */
  onSelectDisabledCell?: (cell: GridmapCell, map: Gridmap) => void;
  onFocusChange?: (focus: GridmapFocus, map: Gridmap) => void;
  /** The camera moved: by the user, a focus, a glide, a resize or setCamera. Fires for every drag and pinch frame. */
  onCameraChange?: (change: GridmapCameraChange, map: Gridmap) => void;
  onDestroy?: (map: Gridmap) => void;
  onDataChange?: (data: GridmapData, map: Gridmap) => void;
};

export const DEFAULT_WORLDS: Record<string, GridmapRect & { gutter: number }>;
export const DEFAULT_FIT_RATIOS: number[];
export const DEFAULT_SECTION_GAP: number;
export const DEFAULT_SECTION_PADDING: number;

/** The ratio nearest `aspect` (log scale), keeping `current` unless another is nearer by more than `slack`. */
export function pickFitRatio(aspect: number, ratios?: number[], current?: number | null, slack?: number): number;
/** A world of the given width / height ratio, for buildGridmapModel. */
export function fitWorld(ratio: number, gutter?: number): GridmapRect & { gutter: number };

/** An item's sections as a full ordered partition of its cells, or null if it has none. */
export function resolveSections(item: { cells: unknown[]; sections?: GridmapSectionInput[] }): Array<Required<Pick<GridmapSectionInput, 'start' | 'end'>> & { label: string; shortLabel: string | null }> | null;
export function normaliseGridmapData(data: GridmapData): GridmapData;
export function buildGridmapModel(
  data: GridmapData,
  world?: GridmapRect & { gutter?: number },
  options?: { sections?: boolean; sectionGap?: number; sectionPadding?: number; sectionFrame?: 'box' | 'open' },
): GridmapModel;
export function validateGridmapModel(model: GridmapModel): true;
export type GridmapCover = {
  rects: Array<GridmapItem | GridmapCell>;
  /** Indices of items whose every cell is covered. */
  items: Set<number>;
  /** Indices of layers whose every item is covered. */
  layers: Set<number>;
};

export function coverCells(model: GridmapModel, ids: Set<string>): GridmapCover;
export function cellAt(model: GridmapModel, x: number, y: number): GridmapCell | null;
export function itemsOf(layer: GridmapLayerInput): GridmapItemInput[];
export function createGridmap(options: GridmapOptions): Gridmap;

export class Gridmap {
  /** The map mounted in this element, an ancestor or (failing those) a descendant; null if none. */
  static from(element: Element | null | undefined): Gridmap | null;
  constructor(options: GridmapOptions);
  on(type: string, listener: (payload: unknown, map: Gridmap) => void): () => void;
  off(type: string, listener: (payload: unknown, map: Gridmap) => void): void;
  /** Draws on every render. `above: true` paints after the focus veil, so the layer stays bright where focus fades the map. */
  addLayer(layer: GridmapLayerPainter, options?: { above?: boolean }): () => void;
  getCamera(): GridmapCamera;
  /** Moves the camera; stops any glide. */
  setCamera(cx: number, cy: number, k: number): void;
  /** Focuses as setFocus does, easing the camera there. A user move, another focus or setCamera stops it. */
  glideTo(level: GridmapFocus['level'], value?: string | number | GridmapLayer | GridmapGroup | GridmapItem | GridmapSection | GridmapCell, options?: GridmapGlideOptions): boolean;
  /** Stops a glide where it is; true if one was moving. */
  cancelGlide(): boolean;
  isGliding(): boolean;
  setData(data: GridmapData): void;
  setColours(colours?: Record<string, string>): void;
  setConfig(config?: Partial<GridmapOptions>): void;
  getModel(): GridmapModel;
  getSelectedCell(): GridmapCell | null;
  getFocus(): GridmapFocus;
  setDisabledCells(ids?: Iterable<string>): void;
  isCellDisabled(idOrCell: string | GridmapCell): boolean;
  setCrossedCells(ids?: Iterable<string>): void;
  isCellCrossed(idOrCell: string | GridmapCell): boolean;
  setFocus(level: GridmapFocus['level'], value?: string | number | GridmapLayer | GridmapGroup | GridmapItem | GridmapSection | GridmapCell): boolean;
  focusMap(): boolean;
  focusLayer(idOrLayer: string | GridmapLayer): boolean;
  /** Focus an internal chapter group by its uid, model index, or section object. */
  focusSection(idOrSection: string | number | GridmapSection): boolean;
  /** Return to the immediate parent without changing selection. */
  focusParent(): boolean;
  focusGroup(idOrGroup: string | GridmapGroup): boolean;
  focusItem(idOrItem: string | GridmapItem): boolean;
  focusCell(idOrCell: string | GridmapCell): boolean;
  selectCell(idOrCell: string | GridmapCell): boolean;
  /** Clears the selection (no event); false if nothing was selected. */
  clearSelection(): boolean;
  /** Places the camera: world point (cx, cy) at the centre, at scale k (screen px per world unit). It stays put until the next focus. */
  setCamera(cx: number, cy: number, k: number): void;
  destroy(): void;
}

export interface GridmapChapter {
  verses: string[];
  id?: string;
  translation?: string;
  source?: string;
}

export interface ChapterReaderOptions {
  /** Returns the chapter's verses; reject with `retryAfterMs` to wait and retry, or any other error to offer Retry. */
  loadChapter: (cell: GridmapCell, context: { signal: AbortSignal }) => Promise<GridmapChapter>;
  /** Show chapter text at all. Default false. */
  revealContent?: boolean;
  /** Overview-relative zoom (1 = whole map) from which chapters reveal; 0 = automatic by available space. Default 0. */
  getRevealZoom?: () => number;
  /** How long a chapter must stay eligible before it loads, in ms. Default 240. */
  dwellMs?: number;
  /** Minimum spacing between requests, in ms. Default 0. */
  requestIntervalMs?: number;
  /** Called on every render with the overview-relative zoom. */
  onZoom?: (zoom: number) => void;
  /** Font for scripture text. Default `"IBM Plex Serif", Georgia, serif`; the library loads no fonts. */
  scriptureFont?: string;
}

export const DEFAULT_SCRIPTURE_FONT: string;
/** Turns the prime book's chapters into readable, paged passages when zoomed in. Returns a function that removes it. */
export function installChapterReader(map: Gridmap, options: ChapterReaderOptions): () => void;
