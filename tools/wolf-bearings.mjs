// The WOLF AP242 file mixes B-reps with tessellated-only bearing parts.
// Read only the SHA-verified revision in import-wolf.mjs. Its strips are all single triangles.
export function bearingMeshes(step) {
  const values = s => s.replace(/[()\s]/g, '').split(',').map(Number);
  const coords = new Map();
  for (const [, id, count, data] of step.matchAll(/#(\d+)=COORDINATES_LIST\('',(\d+),\(\(([^;]+)\)\)\);/g)) {
    const xyz = values(data);
    if (xyz.length !== 3 * Number(count)) throw Error('Invalid coordinate count');
    coords.set(id, xyz);
  }
  const shells = new Map();
  for (const [, label, face] of step.matchAll(/TESSELLATED_SHELL\('([^']+)',\(#(\d+)\),\$\)/g)) shells.set(face, label);
  const result = [];
  for (const [, id, data] of step.matchAll(/#(\d+)=COMPLEX_TRIANGULATED_FACE\(([^;]+)/g)) {
    const row = data.replace(/\s/g, '');
    const [, ref, size] = row.match(/^'ConvergentBody',#(\d+),(\d+),/);
    const xyz = coords.get(ref);
    const normal = values(row.slice(row.indexOf('(('), row.indexOf(')),$')));
    const pointIds = values(row.slice(row.indexOf(')),$,(') + 6, row.lastIndexOf('),((')));
    const strips = row.slice(row.lastIndexOf('),((') + 4, -6).split('),(');
    if (strips.some(s => s.split(',').length !== 3) || normal.length !== 3 * Number(size) ||
        pointIds.length !== Number(size)) throw Error('Unexpected face encoding');
    const indices = strips.flatMap(s => s.split(',').map(n => Number(n) - 1));
    const label = shells.get(id);
    const kind = { 171: 'inner_race', 194: 'outer_race', 211: 'cage' }[ref] ?? 'roller';
    const positions = pointIds.flatMap(i => xyz.slice(3 * (i - 1), 3 * i));
    if (positions.length !== normal.length) throw Error('Invalid point lookup');
    // NAUO 22–90 and 95–163 all share their respective placements. Parent transforms are identity.
    for (const [side, degrees, z] of [['B', -45, 0.031], ['A', -15, -0.02]]) {
      const a = degrees * Math.PI / 180;
      result.push({ name: 'bearing_' + side + '_' + kind + '_' + label.replace(' ', '_'),
        source: label, positions, normal, indices, translation: [0, 0, z],
        rotation: [0, 0, Math.sin(a / 2), Math.cos(a / 2)], category: kind === 'roller' ? 'rollers' : 'races' });
    }
  }
  if (result.length !== 138) throw Error('Expected two 69-piece bearings');
  return result;
}
