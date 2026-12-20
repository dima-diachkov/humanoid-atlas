// Run against the actual static output before publishing. See docs/ASSET_RIGHTS.md.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
if (!existsSync(join(root, 'index.html'))) {
  throw new Error('Expected a built site with index.html. Run pnpm build first.');
}

// Pinned sources and modifications are recorded in docs/ASSET_RIGHTS.md.
const webxr = ['models/WebXR-LICENSE.txt', '0ef0c87e8ffdd0681f332dc3b39f284dee2166d1f853fabc3853884fe81a6f30'];
const approved = new Map([
  ['models/left-hand.glb', ['bc67783144944ea1cda54d9247885825ea5fb9d4651469fe7d00be517a5c2b87', ...webxr]],
  ['models/right-hand.glb', ['291790c14f7f88a7f9bd35330c47392ed8e8d395ae6728f4bb7089f1bc1f2b96', ...webxr]],
  ['models/lite-v2-left-knee.glb', ['dddaeae53029af5f9225ffb78472fe75ce6c630c73c082f5ca07ec709cfc5c34',
    'models/Lite-LICENSE.txt', '9876efadd7f64d2ac72dcf0ac8276f7fe5fadf73b6e417897aab663a8909c0ad']],
  ['models/wolf-v11.glb', ['a17a08b5397f3b61c2d9bddcaa26fa71dd8eae7d45b5c17d07b4e923ad0e7a2b',
    'models/WOLF-LICENSE.txt', 'f98a718b0e8d993038cc064584ef0fe75d5e9471ea70764c9f2371e16fcdc820']],
]);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const assets = readdirSync(root, { recursive: true })
  .map(path => path.split(sep).join('/'))
  .filter(path => /\.(ply|splat|glb|gltf|stp|step|stl|obj|fbx|usdz?|usda|usdc|blend|3mf|dae|iges|igs|urdf)$/i.test(path))
  .sort();
let blocked = 0;
for (const path of assets) {
  let reason;
  const entry = approved.get(path);
  if (!entry) reason = 'no clearance recorded';
  else {
    const [modelHash, notice, noticeHash] = entry;
    const license = join(root, notice);
    if (!existsSync(license) || sha256(readFileSync(license, 'utf8').replaceAll('\r\n', '\n')) !== noticeHash)
      reason = 'missing or changed ' + notice;
    else if (modelHash !== sha256(readFileSync(join(root, path)))) reason = 'unrecognized model content';
  }
  if (reason) {
    console.error(`HOLD ${path} — ${reason}`);
    blocked++;
  }
}
console.log(`3D files: ${assets.length}, cleared: ${assets.length - blocked}, on hold: ${blocked}`);
if (blocked) process.exitCode = 1;
