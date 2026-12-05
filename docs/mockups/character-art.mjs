// Bake the review's transparent sprite sheet from the game's ink and costume artwork.
// Run with Node and an Edge or Chromium executable path as the first argument.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = process.argv[2];
if (!browser) throw new Error('Pass the path to Edge or Chromium.');

const source = readFileSync(new URL('../../js/world.js', import.meta.url), 'utf8');
function section(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  if (first < 0 || last < 0) throw new Error(`Could not find the art between ${start} and ${end}`);
  return source.slice(first, last);
}

const ink = section('const TAU=', 'const TEXS=');
const puppets = section('function compose(', '/* ================= THE ROOMS');
const harrow = section('const HAR=', '/* ---- the people of Saint John');

// Use the same seeds as build() for the player and attendant artwork.
const atlasProgram = `
${ink}
${puppets}
${harrow}
const cells = [
  [260,260,drawHead('side'),{cut:{b:214}},6], [190,220,drawHat,{},9],
  [260,220,drawSoftFace,{},70], [230,110,drawFarBrim,{border:4},71],
  [320,470,drawCoat('side'),{},1], [320,470,drawLining,{},71],
  [126,250,drawLeg('side'),{border:5},0], [126,250,drawTrouserPiece('thigh'),{border:5,cut:{b:92}},72],
  [126,250,drawTrouserPiece('shin'),{border:5,cut:{t:107,b:179}},73], [126,250,drawSideBoot,{border:5,cut:{t:189}},0],
  [90,126,drawUpperArm(true),{border:5,cut:{b:112}},10], [100,140,drawForearm(false),{border:5,cut:{t:18}},12],
  [100,140,drawForearm(true),{border:5,cut:{t:18}},13], [200,170,drawCase,{border:5},15],
  [230,100,drawScarf,{border:5},14], [200,214,drawAttHead,{cut:{b:186}},17],
  [200,214,(ctx,w,h)=>drawAttHead(ctx,w,h,true),{},17], [80,24,drawAttEyes,{border:0},18],
  [200,220,drawHarHead,{cut:{b:192}},42], [200,220,(ctx,w,h)=>drawHarHead(ctx,w,h,true),{cut:{b:192}},42],
  [80,24,drawHarEyes,{border:0},43], [260,260,drawAttBody,{},16],
  [240,480,drawHarBody,{},41],
  [260,260,drawNeck([[101,254],[102,182],[131,181],[132,254]]),{border:0},70],
  [200,214,drawNeck([[88,206],[89,156],[111,156],[112,206]]),{border:0},17],
  [200,220,drawNeck([[80,214],[82,159],[118,159],[120,214]]),{border:0},42],
];
const atlas = cv(340 * 6, 480 * Math.ceil(cells.length / 6));
const output = atlas.getContext('2d');
cells.forEach(([w,h,fn,options,order],index) => {
  const image = cv(w,h);
  compose({c:image,fn,border:6,grain:true,seed:101+7919*order,...options});
  output.drawImage(image,index%6*340,Math.floor(index/6)*480);
});
document.body.textContent = atlas.toDataURL();`;

const temp = realpathSync(tmpdir());
const scratch = realpathSync(mkdtempSync(join(temp, 'archivist-characters-')));
try {
  const page = join(scratch, 'bake.html');
  writeFileSync(page, `<!doctype html><html><body><script>try {${atlasProgram}} catch (e) { document.body.textContent = e.stack; }</script></body></html>`);
  const result = spawnSync(browser, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(scratch, 'chrome')}`, '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  const png = result.stdout?.match(/<body>data:image\/png;base64,([^<]+)<\/body>/)?.[1];
  if (!png) throw new Error(result.error?.message || result.stdout?.split('<body>')[1]?.slice(0, 500) || result.stderr);
  writeFileSync(new URL('./character-studies.png', import.meta.url), Buffer.from(png, 'base64'));
} finally {
  if (dirname(scratch) === temp) rmSync(scratch, { recursive: true, force: true, maxRetries: 4 });
}
