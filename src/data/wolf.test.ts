import { readFileSync } from 'node:fs';
import { Box3, Mesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { describe, expect, it } from 'vitest';
import { kneeSources } from './kneeDrive';
import { openFace, spread, wolfCount, wolfGroups, wolfLicense, wolfModel, wolfSpec, wolfStep } from './wolf';

const data = readFileSync('public' + wolfModel);
const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
const bodies = scene.children.filter((node): node is Mesh => node instanceof Mesh);

describe('WOLF V1.1 STEP adaptation', () => {
  it('decodes all 245 named bodies and matches the component list', () => {
    expect(wolfCount).toBe(245);
    expect(bodies).toHaveLength(wolfCount);
    expect(new Set(bodies.map(node => node.name)).size).toBe(wolfCount);
    for (const group of wolfGroups) {
      expect(bodies.filter(node => node.userData.category === group.id), group.id).toHaveLength(group.count);
    }
    expect(bodies.reduce((n, node) => n + node.geometry.index!.count / 3, 0)).toBe(550312);
  });

  it('preserves the measured envelope and both crossed-roller rows in metres', () => {
    const size = new Box3().setFromObject(scene, true).getSize(new Vector3()).multiplyScalar(1000);
    expect(size.z).toBeCloseTo(67, 2);
    expect(size.x).toBeCloseTo(202.174, 2);
    expect(size.y).toBeCloseTo(202.174, 2);
    for (const [side, center] of [['A', -14.5], ['B', 36.5]] as const) {
      const row = bodies.filter(node => node.name.startsWith('bearing_' + side + '_roller_'));
      expect(row).toHaveLength(66);
      for (const roller of row) {
        const pos = new Box3().setFromObject(roller, true).getCenter(new Vector3()).multiplyScalar(1000);
        expect(pos.z).toBeCloseTo(center, 2);
        expect(Math.hypot(pos.x, pos.y)).toBeCloseTo(88.25, 1);
      }
    }
  });

  it('exposes the gear train and separates the two bearing stacks in opposite directions', () => {
    const open = bodies.filter(body => openFace(body.userData.source));
    expect(open.filter(body => body.userData.category === 'planets')).toHaveLength(12);
    expect(open.some(body => body.userData.source === 'back-plate')).toBe(false);
    expect(spread('bearing_A_roller_Part_61', 'rollers')).toBeLessThan(0);
    expect(spread('bearing_B_roller_Part_61', 'rollers')).toBeGreaterThan(0);
    expect(spread('planet-1_13', 'planets')).toBe(0);
  });

  it('keeps ShareAlike, source attribution and version-specific evidence with the model', () => {
    const notice = readFileSync('public' + wolfLicense, 'utf8').replaceAll('\r\n', '\n');
    expect(scene.userData.attribution).toContain(wolfStep);
    expect(scene.userData.attribution).toContain('CC BY-SA 4.0');
    expect(notice.startsWith(scene.userData.attribution)).toBe(true);
    expect(kneeSources.map(source => source.url)).toEqual(expect.arrayContaining([wolfSpec, wolfStep]));
  });
});
