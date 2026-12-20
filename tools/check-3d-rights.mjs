// Run against the actual static output before publishing. See docs/ASSET_RIGHTS.md.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist');
if (!existsSync(join(root, 'index.html'))) {
  throw new Error('Expected a built site with index.html. Run pnpm build first.');
}

// WebXR generic-hand at f4992299601614adbfefd398dc8e281556bb7444.
const hands = new Map([
  ['models/left-hand.glb', 'bc67783144944ea1cda54d9247885825ea5fb9d4651469fe7d00be517a5c2b87'],
  ['models/right-hand.glb', '291790c14f7f88a7f9bd35330c47392ed8e8d395ae6728f4bb7089f1bc1f2b96'],
]);
const notice = join(root, 'models/WebXR-LICENSE.txt');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const validNotice = existsSync(notice) &&
  sha256(readFileSync(notice, 'utf8').replaceAll('\r\n', '\n')) ===
    '0ef0c87e8ffdd0681f332dc3b39f284dee2166d1f853fabc3853884fe81a6f30';
const litePath = 'models/lite-v2-left-knee.glb';
const liteNotice = join(root, 'models/Lite-LICENSE.txt');
const validLiteNotice = existsSync(liteNotice) &&
  sha256(readFileSync(liteNotice, 'utf8').replaceAll('\r\n', '\n')) ===
    '9876efadd7f64d2ac72dcf0ac8276f7fe5fadf73b6e417897aab663a8909c0ad';
const assets = readdirSync(root, { recursive: true })
  .map(path => path.split(sep).join('/'))
  .filter(path => /\.(ply|splat|glb|gltf|stp|step|stl|obj|fbx|usdz?|usda|usdc|blend|3mf|dae|iges|igs|urdf)$/i.test(path))
  .sort();
let blocked = 0;
for (const path of assets) {
  let reason;
  if (path === litePath) {
    if (!validLiteNotice) reason = 'missing or changed Berkeley Lite license';
    else if (sha256(readFileSync(join(root, path))) !==
      'dddaeae53029af5f9225ffb78472fe75ce6c630c73c082f5ca07ec709cfc5c34') reason = 'unrecognized knee model';
  } else if (!hands.has(path)) reason = 'no clearance recorded';
  else if (hands.get(path) !== sha256(readFileSync(join(root, path)))) reason = 'unrecognized model content';
  else if (!validNotice) reason = 'missing or changed WebXR license';
  if (reason) {
    console.error(`HOLD ${path} — ${reason}`);
    blocked++;
  }
}
console.log(`3D files: ${assets.length}, cleared: ${assets.length - blocked}, on hold: ${blocked}`);
if (blocked) process.exitCode = 1;
