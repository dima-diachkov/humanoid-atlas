// Independent check against Anthrobotics' print files. No viewer code or GLB required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cache = 'node_modules/.cache/wolf/';
mkdirSync(cache, { recursive: true });
const sha = data => createHash('sha256').update(data).digest('hex');
async function load(name, digest) {
  const old = name.startsWith('old-');
  const revision = old ? '769e5e49b61449a0133f916e90e8e0f887ec2bc5' : '26ca0eb414373e41ee8bc55c2b1ed0537d941714';
  const file = cache + name + '.stl';
  if (!existsSync(file)) {
    const url = 'https://raw.githubusercontent.com/Anthrobotics/wolf-actuator/' + revision +
      '/CAD/stl/' + name.replace(/^old-/, '') + '.stl';
    const response = await fetch(url);
    if (!response.ok) throw Error(url + ' HTTP ' + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(sha(bytes), digest, name);
    writeFileSync(file, bytes);
  }
  const bytes = readFileSync(file);
  assert.equal(sha(bytes), digest, name);
  assert.equal(bytes.length, 84 + 50 * bytes.readUInt32LE(80));
  return bytes;
}

// Each binary STL triangle starts with a 12-byte normal. Intersect its edges
// with an axial plane in the part's own coordinates, in millimetres.
function section(data, z) {
  const segments = [];
  for (let t = 96; t < data.length; t += 50) {
    const points = [];
    for (let j = 0; j < 3; j++) {
      const a = t + j * 12, b = t + ((j + 1) % 3) * 12;
      const za = data.readFloatLE(a + 8), zb = data.readFloatLE(b + 8);
      if ((za < z) === (zb < z)) continue;
      const f = (z - za) / (zb - za);
      const coord = d => data.readFloatLE(a + d) * (1 - f) + data.readFloatLE(b + d) * f;
      points.push([coord(0), coord(4)]);
    }
    if (points.length === 2) segments.push(points);
  }
  return segments;
}

// A circle between the root and tip cuts both flanks of every tooth.
// Intersect the actual line segments, without sorting or resampling the outline.
function count(segments, radius, cx, cy) {
  let hits = 0;
  for (const [[x0, y0], [x1, y1]] of segments) {
    const x = x0 - cx, y = y0 - cy, dx = x1 - x0, dy = y1 - y0;
    const a = dx * dx + dy * dy, b = x * dx + y * dy, c = x * x + y * y - radius * radius;
    const d = b * b - a * c;
    if (d <= 0) continue;
    for (const t of [(-b - Math.sqrt(d)) / a, (-b + Math.sqrt(d)) / a]) {
      if (t >= 0 && t < 1) hits++;
    }
  }
  assert.ok(hits > 0 && hits % 2 === 0);
  return hits / 2;
}

async function measure(name, digest, planes, n = 1) {
  const data = await load(name, digest);
  const counts = [];
  for (const [z, r] of planes) {
    const segments = section(data, z);
    for (let i = 0; i < n; i++) {
      const angle = 2 * Math.PI * i / n;
      const offset = n === 1 ? 0 : 62.354;
      const values = [-0.15, 0, 0.15].map(dr =>
        count(segments, r + dr, offset * Math.cos(angle), offset * Math.sin(angle)));
      assert.ok(values.every(v => v === values[0]), name + ' inconsistent counts at Z=' + z);
      counts.push(values[0]);
    }
  }
  console.log(name, [...new Set(counts)], counts.length * 3, 'circles');
  return counts;
}

const [sun, secondSun] = await measure('sun-gear', '27597447db1d065e246295974332cebe79413ac934c3e352da73c51a36bc0e1d', [[5, 49.8], [16, 49.8]]);
const [ring] = await measure('internal-ring-gear-A', 'd3c61537b04e1b5c000e89dec4b0ecbc353001e253fe9f6f9cd2d3c4b6fcf6f5', [[-5, 75]]);
const [otherRing] = await measure('internal-ring-gear-B', 'cf2f33f13ba0690a74650c13285eb295d789e7d528ab16b0399d52776e1efb1c', [[5, 75]]);
const [plate] = await measure('front-plate', '194a5a88138cb4b9fc5cf08445f3d95d31e178f88742df1883b07f0138f6bd68', [[-5, 73.8]]);
const [back] = await measure('back-plate', 'f12ce1a9ae6f6b67d6362b4da37b960f2fe42a601366d018c1303d84f3482ea7', [[27, 73.8]]);
const [oldFront] = await measure('old-front-plate', '103c04b61442b76be5e9456b26cb851060de47bdec363b976a6ea6ce82386bc7', [[-5, 73.8]]);
const [oldBack] = await measure('old-back-plate', '7dd1f05fb2b90f61b696a1d12a81df690eefac24c315775be7c53a54e1a969a9', [[27, 73.8]]);
const planets = await measure('planet-gears', 'b8dcdeaeeae72af31a6029f55a0d9b7407416c3a0025977867feed9362656052',
  [[-5, 11.3], [5, 12.4], [16, 12.4], [27, 11.3]], 12);
assert.equal(sun, secondSun);
assert.equal(ring, otherRing);
assert.ok([back, oldFront, oldBack].every(n => n === plate));
assert.ok(planets.every(n => n === planets[0]));

// One orbit passes every fixed tooth. Equal center/end tooth counts mean
// the same number of pitches passes the sun and the output in the orbit frame.
const input = 1 + plate / sun;
const output = 1 - plate / ring;
console.log({ input, output, signedRatio: input / output });
assert.equal((plate + sun) * ring * 2, -63 * sun * (ring - plate));
