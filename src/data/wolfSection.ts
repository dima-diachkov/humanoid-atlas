import type { Mesh } from 'three';
import { planetCenter } from './wolfMotion';

export type Point = { angle: number; radius: number };

// Intersect the actual compressed triangles with an axial station. Select just the
// toothed rim, excluding other edges such as bolt holes. All distances below are mm.
export function gearSection(mesh: Mesh, z: number, low: number, high: number) {
  const name = mesh.userData.source;
  const [cx, cy] = name.startsWith('planet-') ? planetCenter(name) : [0, 0];
  const p = mesh.geometry.attributes.position;
  const indices = mesh.geometry.index!.array;
  const points: Point[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j], b = indices[i + (j + 1) % 3];
      const za = 1000 * p.getZ(a), zb = 1000 * p.getZ(b);
      if ((za < z) === (zb < z)) continue;
      const t = (z - za) / (zb - za);
      const x = 1000 * (p.getX(a) + t * (p.getX(b) - p.getX(a)) - cx);
      const y = 1000 * (p.getY(a) + t * (p.getY(b) - p.getY(a)) - cy);
      const radius = Math.hypot(x, y);
      if (radius > low && radius < high) points.push({ angle: Math.atan2(y, x), radius });
    }
  }
  return points.sort((a, b) => a.angle - b.angle);
}

// The measured flank is joined to a circular display boundary inside the gear web.
// Keep the original bore centers and phase, including the helix angle at z = 16 mm.
export function toothBand(mesh: Mesh) {
  const planet = mesh.userData.category === 'planets';
  const inner = mesh.userData.category === 'rings';
  const edge = inner ? 79 : planet ? 8 : 46.05;
  const points = inner ? gearSection(mesh, 16, 73, 76.4) :
    planet ? gearSection(mesh, 16, 9, 14) : gearSection(mesh, 16, 48, 52);
  const positions = new Float32Array(points.length * 6);
  const indices = new Uint16Array(points.length * 6);
  points.forEach(({ angle, radius }, i) => {
    const x = Math.cos(angle) / 1000, y = Math.sin(angle) / 1000;
    positions.set([x * radius, y * radius, 0, x * edge, y * edge, 0], i * 6);
    const a = i * 2, b = 2 * ((i + 1) % points.length);
    indices.set([a, b, a + 1, a + 1, b, b + 1], i * 6);
  });
  return { positions, indices };
}
