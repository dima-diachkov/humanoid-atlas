// Offline conversion after download. See docs/wolf-actuator.md for the pinned tool installation.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Color } from 'three';
import { bearingMeshes } from './wolf-bearings.mjs';

const requireTool = createRequire(new URL('../node_modules/.cache/step-tools/import.cjs', import.meta.url));
const { Document, NodeIO } = requireTool('@gltf-transform/core');
const { EXTMeshoptCompression, KHRMeshQuantization } = requireTool('@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptDecoder } = requireTool('meshoptimizer');
const revision = '776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea';
const repo = 'https://github.com/Anthrobotics/wolf-actuator';
const file = 'wolf-actuator-assembly.step';
const cache = 'node_modules/.cache/wolf/';
mkdirSync(cache, { recursive: true });
const sha = data => createHash('sha256').update(data).digest('hex');
async function input(name, path, digest) {
  const local = cache + name;
  if (!existsSync(local)) {
    const response = await fetch('https://raw.githubusercontent.com/Anthrobotics/wolf-actuator/' + revision + '/' + path);
    if (!response.ok) throw Error(path + ' HTTP ' + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (sha(bytes) !== digest) throw Error('Unexpected input ' + path);
    writeFileSync(local, bytes);
  }
  const bytes = readFileSync(local);
  if (sha(bytes) !== digest) throw Error('Check cached input ' + name);
  return bytes;
}
const step = await input(file, 'CAD/' + file, 'b352183e1bd0d55c403a6f406c3b2886a3b1b374b47cf32bcb69d4277d252e35');
const license = await input('LICENSE', 'LICENSE', '7abe19ec9bb73b36141b999b861d24ad855e808bafe0f81e84cce28556f6c297');
const attribution = [
  'WOLF Actuator V1.1 by Anthrobotics. Original design inspired by the RFX gearbox by Robin Fröjd.',
  repo + '/blob/' + revision + '/CAD/' + file,
  'Humanoid Atlas adaptation: triangulated STEP solids, restored tessellated bearings, grouped, recolored and compressed as GLB.',
  'Original and adaptation: CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/',
].join('\n');
const cacheFile = cache + 'occ.json';
let solids;
if (existsSync(cacheFile) && sha(readFileSync(cacheFile)) === 'b555443667f001fa9cf94c1026ff2a3ab77b6511e131dde0a9ae5e97528c63a6') {
  solids = JSON.parse(readFileSync(cacheFile, 'utf8'));
} else {
  const occt = await requireTool('occt-import-js')();
  solids = occt.ReadStepFile(step, { linearUnit: 'millimeter', linearDeflectionType: 'absolute_value',
    linearDeflection: 0.065, angularDeflection: 0.32 });
  if (!solids.success || solids.meshes.length !== 107) throw Error('Unexpected STEP solid count');
  writeFileSync(cacheFile, JSON.stringify(solids));
}
const colors = {
  sun: '#f9b555', planets: '#60bcb4', rings: '#7795b9', rotor: '#7185a2', stator: '#ced9e0',
  poles: '#cc7244', magnets: '#9da7c3', mount: '#8fa3b4', races: '#657792', rollers: '#d4e4ee',
  shell: '#445975', plates: '#90a9bc', encoder: '#e39356',
};
function group(name) {
  if (name.startsWith('planet-')) return 'planets';
  if (name.startsWith('internal-ring-')) return 'rings';
  if (name.startsWith('outer-ring-')) return 'shell';
  if (name.startsWith('encoder-')) return 'encoder';
  if (name.startsWith('rotor')) return 'rotor';
  if (name.startsWith('motor-')) return 'mount';
  return { 'sun-gear': 'sun', 'front-plate': 'plates', 'back-plate': 'plates',
    magnet: 'magnets', cc: 'poles', stator: 'stator' }[name];
}

const parts = solids.meshes.map((m, index) => ({
  source: m.name, category: group(m.name), name: m.name + '_' + index,
  positions: m.attributes.position.array.map(v => v / 1000), normal: m.attributes.normal.array, indices: m.index.array,
})).concat(bearingMeshes(step.toString()));
const doc = new Document();
const scene = doc.createScene('WOLF V1.1').setExtras({ attribution, stepSha256: sha(step) });
doc.getRoot().setDefaultScene(scene);
const buffer = doc.createBuffer();
const access = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
const mats = new Map(Object.entries(colors).map(([id, color]) => [id, doc.createMaterial(id)
  .setBaseColorFactor([...new Color(color).toArray(), 1]).setMetallicFactor(0.24).setRoughnessFactor(0.42)]));
const shared = new Map();
for (const part of parts) {
  const { name, source, category, positions, indices, normal } = part;
  if (!mats.has(category) || indices.some(i => i < 0 || i * 3 >= positions.length)) throw Error('Invalid mesh ' + name);
  const key = part.rotation ? source : name;
  if (!shared.has(key)) {
    const pos = Float32Array.from(positions, v => Math.round(v * 1e6) / 1e6);
    const normals = Int16Array.from(normal, v => Math.round(v * 32767));
    const Index = positions.length / 3 < 65535 ? Uint16Array : Uint32Array;
    const prim = doc.createPrimitive().setMaterial(mats.get(category))
      .setAttribute('POSITION', access('VEC3', pos))
      .setAttribute('NORMAL', access('VEC3', normals).setNormalized(true))
      .setIndices(access('SCALAR', Index.from(indices)));
    shared.set(key, doc.createMesh(key).addPrimitive(prim));
  }
  const node = doc.createNode(name).setMesh(shared.get(key)).setExtras({ source, category });
  if (part.rotation) node.setRotation(part.rotation).setTranslation(part.translation);
  scene.addChild(node);
}
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
doc.createExtension(KHRMeshQuantization).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const glb = await io.writeBinary(doc);
const roundtrip = await io.readBinary(glb);
if (roundtrip.getRoot().listNodes().length !== 245) throw Error('Lost parts during export');
const notice = attribution + '\n\n' + license.toString().replaceAll('\r\n', '\n').trimEnd() + '\n';
writeFileSync('public/models/wolf-v11.glb', glb);
writeFileSync('public/models/WOLF-LICENSE.txt', notice);
console.log(glb.length, 'bytes', sha(glb), 'notice', sha(notice));
