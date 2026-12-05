import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Record vector operations as well as style changes so redraws can be compared
// without depending on a browser's text renderer or pixel antialiasing.
class TestPath {
  constructor(source) { this.commands = source === undefined ? [] : [source]; }
}
const pathMethods = ['moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arc',
  'arcTo','ellipse','rect','roundRect','closePath','addPath'];
for (const method of pathMethods) {
  TestPath.prototype[method] = function (...args) { this.commands.push([method,...args]); };
}

function drawing(piece) {
  const commands = [];
  let depth = 0, marks = 0;
  const context = {canvas:{width:piece.w,height:piece.h}};
  const methods = [...pathMethods,'beginPath','stroke','fill','clip','fillRect','strokeRect',
    'clearRect','translate','rotate','scale','transform','setTransform','setLineDash',
    'fillText','strokeText'];
  for (const method of methods) {
    context[method] = (...args) => {
      commands.push([method,...args]);
      if (['stroke','fill','fillRect','strokeRect','fillText','strokeText'].includes(method)) marks++;
    };
  }
  context.save = () => { depth++; commands.push(['save']); };
  context.restore = () => { assert.ok(depth > 0,'unbalanced restore'); depth--; commands.push(['restore']); };
  context.measureText = text => ({width:String(text).length * 6});
  const recorder = new Proxy(context,{
    set(target,key,value) { commands.push(['set',key,value]); target[key]=value; return true; }
  });
  piece.draw(recorder,piece.w,piece.h);
  assert.equal(depth,0,'draw must restore the incoming canvas state');
  assert.ok(marks,'draw emitted no marks');
  return JSON.stringify(commands,(_key,value) => {
    if (typeof value === 'number') assert.ok(Number.isFinite(value),'non-finite drawing coordinate');
    return value;
  });
}

const source = readFileSync(new URL('../js/basement-props.js',import.meta.url),'utf8');
const window = {};
vm.runInNewContext(source,{window,Path2D:TestPath},{filename:'basement-props.js'});
const pieces = window.BasementProps;
assert.ok(Array.isArray(pieces) && pieces.length,'missing basement pieces');
const ids = new Set(), families = new Map(), errors = [];
const roles = new Set(['wall','step','ramp','platform','obstacle','landmark','dressing']);
const positiveInt = n => Number.isInteger(n) && n > 0;

for (const p of pieces) {
  try {
    for (const key of ['id','name','height','role','note']) {
      assert.ok(typeof p[key] === 'string' && p[key].trim(),`missing ${key}`);
    }
    assert.ok(!ids.has(p.id),'duplicate id'); ids.add(p.id);
    assert.ok(roles.has(p.role),'unknown role');
    assert.equal(typeof p.draw,'function','missing draw');
    assert.equal(p.ppu,110,'pixels per unit');
    assert.ok(Array.isArray(p.cells) && p.cells.length === 2,'invalid footprint');
    const dressing = p.role === 'dressing';
    assert.ok(p.cells.every(n => dressing ? n === 0 : positiveInt(n)),'invalid collision footprint');
    const validHeight = {low:p.heightUnits >= 0 && p.heightUnits < .5,
      crate:p.heightUnits === 1,tall:p.heightUnits >= 2};
    assert.ok(Number.isFinite(p.heightUnits) && Object.hasOwn(validHeight,p.height) && validHeight[p.height],
      'heightUnits outside declared height class');
    assert.ok(positiveInt(p.w) && positiveInt(p.h),'invalid canvas dimensions');
    const margin = 4, topStrip = 18;
    const width = dressing ? p.artWidth : p.cells[0] * p.ppu;
    assert.equal(p.w,width + 2*margin,'width does not match footprint and margin');
    assert.equal(p.h,Math.round(p.heightUnits*p.ppu) + topStrip + 2*margin,'height does not match top and front faces');
    assert.ok(Array.isArray(p.anchor) && p.anchor.length === 2,'invalid anchor');
    assert.equal(p.anchor[0],margin,'front-left anchor x');
    assert.equal(p.anchor[1],p.h-margin,'floor anchor y');
    for (const axis of ['x','y']) assert.equal(typeof p.tiles?.[axis],'boolean',`missing tiles.${axis}`);
    if (p.tiles.x) {
      assert.ok(typeof p.family === 'string' && p.family,'joinable tile needs a family');
      const family = families.get(p.family) ?? {variants:new Set(),profile:[...p.cells,p.heightUnits,p.tiles.y]};
      assert.deepEqual([...p.cells,p.heightUnits,p.tiles.y],family.profile,'variant changes the tiling profile');
      assert.ok(!family.variants.has(p.variant),'duplicate variant in family');
      family.variants.add(p.variant); families.set(p.family,family);
    }
    const first = drawing(p);
    assert.ok(drawing(p) === first,'drawing changed on a second invocation');
  } catch (error) { errors.push(`${p?.id ?? '(unnamed)'}: ${error.message}`); }
}
for (const [name,{variants}] of families) {
  for (const variant of ['left','mid-a','mid-b','right']) {
    if (!variants.has(variant)) errors.push(`${name}: missing ${variant} variant`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Checked ${pieces.length} basement props and ${families.size} tiling families.`);
