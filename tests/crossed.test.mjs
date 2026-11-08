import assert from 'node:assert/strict';
import test from 'node:test';
import { Gridmap } from '../src/gridmap.js';

function fixture(crossedCells) {
  const cells = [10, 40].map((value, index) => ({
    id: `book/${index + 1}`, label: String(index + 1), value, itemId: 'book',
    itemIndex: 0, sectionIndex: -1, width: 12, height: 12, centerX: index * 12 + 6, centerY: 6,
  }));
  const map = Object.assign(Object.create(Gridmap.prototype), {
    options: {
      theme: { text: '#ffffff', selectedMark: '#05060a', font: 'monospace' },
      colours: { book: '#7ab1cd' }, selectedColours: { book: '#9fe3ff' },
      markOpacity: 0.75, dotTint: 0, relativeMarkSize: true, markMaxSize: 0.4, crossedFillOpacity: 0.1,
    },
    model: { world: {}, items: [{ id: 'book', index: 0, cells }], cells, sections: [], layers: [] },
    state: { hover: null, selected: null, focus: { level: 'map' } }, disabled: new Set(),
    crossed: new Set(crossedCells), camera: { k: 1, cx: 0, cy: 0 }, medianValue: 10, referenceValue: 40, medianNumberSize: 1,
    frame: () => ({ k: 1 }), useNumbers: () => true, render() {},
  });
  const draws = [];
  const ctx = {
    beginPath() { this.path = []; }, arc() {}, moveTo(x, y) { this.path.push([x, y]); }, lineTo(x, y) { this.path.push([x, y]); },
    fill() { draws.push({ kind: 'fill', alpha: this.globalAlpha, colour: this.fillStyle }); },
    stroke() { draws.push({ kind: 'stroke', path: [...this.path], colour: this.strokeStyle }); },
    fillText(text) { draws.push({ kind: 'text', text }); },
    save() {}, restore() {}, setLineDash() {},
  };
  return { map, cells, ctx, draws };
}

test('a crossed cell loses its number and takes a faint wash and an X in its selected colour', () => {
  const { map, cells, ctx, draws } = fixture(['book/1']);
  const id = (v) => v;
  map.renderMarks(ctx, id, id, () => true);
  assert.deepEqual(draws.filter((d) => d.kind === 'text').map((d) => d.text), ['2']);
  draws.length = 0;
  map.renderCrossedFill(ctx, () => {}, () => true);
  assert.deepEqual(draws, [{ kind: 'fill', alpha: 0.1, colour: '#9fe3ff' }]);
  draws.length = 0;
  map.renderCrosses(ctx, id, id, () => true, () => 2);
  assert.equal(draws.length, 1);
  assert.equal(draws[0].colour, '#9fe3ff');
  assert.equal(draws[0].path.length, 4);
  // selected: a doubled wash and the same light X, never the dark selected mark
  map.state.selected = cells[0];
  draws.length = 0;
  map.renderCrossedFill(ctx, () => {}, () => true);
  assert.deepEqual(draws, [{ kind: 'fill', alpha: 0.2, colour: '#9fe3ff' }]);
  draws.length = 0;
  map.renderCrosses(ctx, id, id, () => true, () => 2);
  assert.equal(draws[0].colour, '#9fe3ff');
});

test('a disabled crossed cell keeps its look alone, but fades with a wholly disabled book', () => {
  const { map } = fixture(['book/1']);
  map.disabled = new Set(['book/1']);
  map.disabledCover = null;
  assert.equal(map.isCellDisabled('book/1'), true);
  assert.deepEqual(map.getDisabledCover().rects, []);
  map.disabled = new Set(['book/1', 'book/2']);
  map.disabledCover = null;
  assert.deepEqual(map.getDisabledCover().rects.map((rect) => rect.id), ['book']);
});

test('setCrossedCells replaces the set and isCellCrossed reads it', () => {
  const { map } = fixture([]);
  map.setCrossedCells(['book/2']);
  assert.equal(map.isCellCrossed('book/2'), true);
  assert.equal(map.isCellCrossed({ id: 'book/1' }), false);
  assert.deepEqual(map.options.crossedCells, ['book/2']);
});
