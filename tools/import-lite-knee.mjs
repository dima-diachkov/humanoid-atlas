// Run from the repository root with Node 22. Sources are cached outside version control.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { Euler, Group, Matrix4, Mesh, MeshStandardMaterial, Scene, Vector3 } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const revision = 'adfa06d0a9eedae8fef732f78dcd4a36b15d8f21';
const repo = 'berkeley-humanoids/lite_description';
const cache = 'node_modules/.cache/lite-knee';
const root = 'lite_description/robots/lite/';
mkdirSync(cache, { recursive: true });
const sha = data => createHash('sha256').update(data).digest('hex');
async function source(path, expected) {
  const local = cache + '/' + basename(path);
  if (!existsSync(local)) {
    const response = await fetch('https://raw.githubusercontent.com/' + repo + '/' + revision + '/' + path);
    if (!response.ok) throw Error(path + ' HTTP ' + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (sha(bytes) !== expected) throw Error('Unexpected download: ' + path);
    writeFileSync(local, bytes);
  }
  const bytes = readFileSync(local);
  if (sha(bytes) !== expected) throw Error('Unexpected cached content: ' + local);
  return bytes;
}

const license = await source('LICENSE', '9876efadd7f64d2ac72dcf0ac8276f7fe5fadf73b6e417897aab663a8909c0ad');
const urdf = (await source(root + 'urdf/lite.urdf', '00bffebfc2b36fb1f9231e5ddbb5ece281785b848029648b43fc25198f758573')).toString();
// Only parse the specific, hash-verified export above. Its three joint origins have zero rotation.
function element(xml, tag, name) {
  const start = xml.indexOf('<' + tag + (name ? ' name="' + name + '"' : '>'));
  const end = xml.indexOf('</' + tag + '>', start);
  if (start < 0 || end < 0) throw Error('Missing ' + tag + ' ' + name);
  return xml.slice(start, end);
}
function origin(xml) {
  const [, xyz, rpy] = xml.match(/<origin xyz="([^"]+)" rpy="([^"]+)"/);
  const [roll, pitch, yaw] = rpy.split(' ').map(Number);
  return new Matrix4().makeRotationFromEuler(new Euler(roll, pitch, yaw, 'ZYX'))
    .setPosition(new Vector3(...xyz.split(' ').map(Number)));
}
const knee = element(urdf, 'joint', 'left_knee_pitch');
const yaw = element(urdf, 'joint', 'left_ankle_yaw');
const scene = new Scene();
scene.userData = { source: 'https://github.com/' + repo + '/tree/' + revision, license: license.toString() };
const pivot = new Group();
pivot.name = 'knee_flexion';
pivot.userData = { axis: [0, 0, 1], limitsRad: [0, 2.35619] };
scene.add(pivot);
// URDF X forward, Y left, Z up -> display -X, Z, Y. Bake visual offsets in the knee frame.
// Keep the secondary yaw at zero. Only the two distal meshes move with knee flexion.
const display = new Matrix4().set(-1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1);
const inputs = [
  ['left_hip_yaw', scene, origin(knee).invert(), 0xc3cfda, 'f9871b67bb05fd21972834595a0d367442bb7f9642b5f493725e42682da820d2'],
  ['left_knee_pitch', pivot, new Matrix4(), 0xf49454, '1d8ef78985dacd364aa0194d3ee73b524ee023ea3c786b723badcb8850df3f58'],
  ['left_ankle_yaw', pivot, origin(yaw), 0x619ba4, 'd31a8c41307471a55ba1a3e12fe8d5e692a2132836caa4db82220efed8d508c0'],
];
for (const [name, parent, frame, color, digest] of inputs) {
  const visual = element(element(urdf, 'link', name), 'visual');
  const path = visual.match(/filename="\.\.\/([^"]+)"/)[1];
  const bytes = await source(root + path, digest);
  const geometry = new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
  geometry.applyMatrix4(display.clone().multiply(frame).multiply(origin(visual)));
  const indexed = mergeVertices(toCreasedNormals(geometry, Math.PI / 5), 1e-7);
  const mesh = new Mesh(indexed, new MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.18 }));
  mesh.name = name;
  mesh.userData = { path, sha256: digest };
  parent.add(mesh);
  console.log(name, indexed.index.count / 3, 'triangles');
}

// GLTFExporter uses the browser FileReader interface for its two binary buffers.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const binary = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
writeFileSync('public/models/lite-v2-left-knee.glb', binary);
writeFileSync('public/models/Lite-LICENSE.txt', license);
console.log(binary.length, 'bytes', sha(binary));
