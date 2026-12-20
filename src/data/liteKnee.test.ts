import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kneeSources, materialDependencies } from './kneeDrive';
import { flexionRadians, liteFolder, liteGlb, liteLinks, liteRevision, liteUrdf, maxFlexion, pitchLimit } from './liteKnee';

const asset = readFileSync('public' + liteGlb);
const gltf = JSON.parse(asset.toString('utf8', 20, 20 + asset.readUInt32LE(12)));

describe('Berkeley Lite V2 left leg', () => {
  it('keeps the original source and MIT permission notice in the download', () => {
    expect(asset.toString('ascii', 0, 4)).toBe('glTF');
    expect(asset.readUInt32LE(8)).toBe(asset.length);
    const notice = readFileSync('public/models/Lite-LICENSE.txt', 'utf8').replaceAll('\r\n', '\n');
    expect(gltf.scenes[0].extras.license).toBe(notice);
    expect(gltf.scenes[0].extras.source).toContain(liteRevision);
    expect(kneeSources.map(source => source.url)).toEqual(expect.arrayContaining([liteFolder, liteUrdf]));
  });

  it('retains three distinct CAD meshes, with only the distal pair on the pivot', () => {
    const pivot = gltf.nodes.find((node: { name: string }) => node.name === 'knee_flexion');
    expect(pivot.children.map((id: number) => gltf.nodes[id].name)).toEqual(['left_knee_pitch', 'left_ankle_yaw']);
    expect(pivot.extras).toEqual({ axis: [0, 0, 1], limitsRad: [0, pitchLimit] });
    expect(gltf.meshes).toHaveLength(3);
    let triangles = 0;
    for (const link of liteLinks) {
      const node = gltf.nodes.find((item: { name: string }) => item.name === link.id);
      expect(node.extras.path).toBe('meshes/visual/' + link.id + '_visual.stl');
      const primitive = gltf.meshes[node.mesh].primitives[0];
      const positions = gltf.accessors[primitive.attributes.POSITION];
      triangles += gltf.accessors[primitive.indices].count / 3;
      expect(positions.max.map((v: number, i: number) => Math.round((v - positions.min[i]) * 1000))).toEqual(link.boundsMm);
      expect(materialDependencies.some(item => item.id === link.materialId)).toBe(true);
    }
    expect(triangles).toBe(26704);
  });

  it('respects the exact URDF limit even though the slider rounds to whole degrees', () => {
    expect(maxFlexion).toBe(135);
    expect(flexionRadians(-1)).toBe(0);
    expect(flexionRadians(90)).toBeCloseTo(Math.PI / 2);
    expect(flexionRadians(135)).toBe(2.35619);
    expect(flexionRadians(180)).toBe(2.35619);
  });
});
