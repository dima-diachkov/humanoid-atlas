import { readFileSync } from 'node:fs';
import { Mesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { describe, expect, it } from 'vitest';
import { wolfModel } from './wolf';
import { gearSection, toothBand, type Point } from './wolfSection';
import { driveBody, pitchRadius, teeth, turn, wolfPose, wolfReduction } from './wolfMotion';

const bytes = readFileSync('public' + wolfModel);
const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
const meshes = scene.children.filter((node): node is Mesh => node instanceof Mesh);
function section(name: string, z: number, low: number, high: number) {
  return gearSection(meshes.find(m => m.userData.source === name)!, z, low, high);
}

function countTeeth(points: Point[]) {
  const radii = points.map(p => p.radius);
  const mid = (Math.min(...radii) + Math.max(...radii)) / 2;
  return radii.filter((r, i) => r >= mid && radii.at(i - 1)! < mid).length;
}

function radiusAt(points: Point[], angle: number) {
  const theta = angle - turn * Math.floor((angle + Math.PI) / turn);
  let lo = 0, hi = points.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].angle < theta) lo = mid + 1;
    else hi = mid;
  }
  const a = points.at(lo - 1)!, b = points[lo % points.length];
  const start = a.angle - (lo === 0 ? turn : 0);
  const end = b.angle + (lo === points.length ? turn : 0);
  return a.radius + (b.radius - a.radius) * (theta - start) / (end - start || 1);
}

const stations = [
  ['sun-gear', 5.5, 48, 52, 'sun'], ['sun-gear', 16, 48, 52, 'sun'],
  ['internal-ring-gear-A', 16, 73, 76.4, 'output'], ['internal-ring-gear-B', 5.5, 73, 76.4, 'output'],
  ['front-plate', -5, 72, 75, 'plate'], ['back-plate', 27, 72, 75, 'plate'],
] as const;

function radialGap(planet: Point[], mate: Point[], index: number, pose: ReturnType<typeof wolfPose>,
  row: typeof stations[number][4], low: number, high: number) {
  const frame = pose.orbit - index * turn / 12;
  const relative = pose.spin - frame;
  const rotation = row === 'sun' ? pose.input : row === 'output' ? pose.output : 0;
  let gap = Infinity;
  for (const p of planet) {
    const x = pitchRadius * 1000 + p.radius * Math.cos(p.angle + relative);
    const y = p.radius * Math.sin(p.angle + relative);
    const radius = Math.hypot(x, y);
    if (row === 'sun' ? radius > high : radius < low) continue;
    const radial = radius - radiusAt(mate, Math.atan2(y, x) + frame - rotation);
    gap = Math.min(gap, row === 'sun' ? radial : -radial);
  }
  return gap;
}

describe('WOLF V1.1 kinematics', () => {
  it('satisfies all three rolling constraints for signed and multi-turn angles', () => {
    expect(wolfReduction).toBeCloseTo(31.5, 10);
    for (const input of [0, -turn, 0.07, 3.4, 17 * turn, 31.5 * turn]) {
      const { orbit, spin, output } = wolfPose(input);
      expect((input - orbit) * 96 + (spin - orbit) * 24).toBeCloseTo(0, 8);
      expect(-orbit * 156 - (spin - orbit) * 24).toBeCloseTo(0, 8);
      expect((output - orbit) * 144 - (spin - orbit) * 24).toBeCloseTo(0, 8);
      expect(output).toBeCloseTo(-input / 31.5, 10);
    }
  });

  it('assigns the rotor and magnets to the sun, the plates to ground and both rings to output', () => {
    const byBody = (key: string) => meshes.filter(m => driveBody(m.userData.source, m.userData.category) === key);
    expect(byBody('input')).toHaveLength(45);
    expect(byBody('planet')).toHaveLength(12);
    expect(byBody('output')).toHaveLength(4);
    expect(byBody('fixed')).toHaveLength(42);
    expect(driveBody('back-plate', 'plates')).toBe('hidden');
    expect(driveBody('stator', 'stator')).toBe('fixed');
    expect(driveBody('rotor', 'rotor')).toBe('input');
  });

  it('draws all 14 contact profiles with finite, indexed bands in the measured plane', () => {
    const gears = meshes.filter(m => ['sun', 'planets'].includes(m.userData.category) || m.userData.source === 'internal-ring-gear-A');
    expect(gears).toHaveLength(14);
    for (const gear of gears) {
      const band = toothBand(gear);
      expect(band.positions.every(Number.isFinite)).toBe(true);
      expect(band.indices.length).toBeGreaterThan(100);
      expect(band.indices.every(i => i * 3 < band.positions.length)).toBe(true);
    }
  });

  it('moves the output back twelve pitches per full orbit of the planet centers', () => {
    const pose = wolfPose(2.625 * turn);
    expect(pose.orbit).toBeCloseTo(turn, 10);
    expect(pose.output * 144 / turn).toBeCloseTo(-12, 10);
    expect((pose.spin - pose.orbit) * 24 / turn).toBeCloseTo(-156, 10);
  });

  it('detects profile overlap if only the ring is forced to −1/34 turn for one input turn', () => {
    const pose = wolfPose(turn);
    const forced = { ...pose, output: -turn / 34 };
    const forcedGaps: number[] = [];
    for (const [name, z, low, high, row] of stations) {
      if (row !== 'output') continue;
      const ring = section(name, z, low, high);
      for (let i = 1; i <= 12; i++) {
        const planet = section('planet-' + i, z, 9, 14);
        expect(radialGap(planet, ring, i, pose, row, low, high)).toBeGreaterThan(0);
        forcedGaps.push(radialGap(planet, ring, i, forced, row, low, high));
      }
    }
    expect(forcedGaps).toHaveLength(24);
    expect(Math.max(...forcedGaps)).toBeLessThan(0);
  });

  for (const [name, z, low, high, row] of stations) {
    it('counts teeth and samples all twelve meshes against ' + name + ' at z=' + z, () => {
      const mate = section(name, z, low, high);
      expect(countTeeth(mate)).toBe(teeth[row]);
      for (let i = 1; i <= 12; i++) {
        const planet = section('planet-' + i, z, 9, 14);
        expect(countTeeth(planet)).toBe(row === 'plate' ? teeth.end : teeth.planet);
        // One tooth period relative to the fixed plate covers one meshing cycle.
        for (let sample = 0; sample < 24; sample++) {
          const pose = wolfPose(sample / 24 * turn / (teeth.plate * wolfPose(1).orbit));
          const gap = radialGap(planet, mate, i, pose, row, low, high);
          // Coarse mesh sanity check only. No manufacturing clearance is inferred.
          expect(gap, 'planet ' + i + ', phase ' + sample).toBeGreaterThan(0);
          expect(gap).toBeLessThan(0.5);
        }
      }
    });
  }
});
