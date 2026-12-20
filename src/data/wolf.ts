const repo = 'https://github.com/Anthrobotics/wolf-actuator';
export const wolfSpec = repo + '/tree/ff5ad5cbe97612c7bc71535dc443d0813a7ca042';
export const wolfPrintFiles = repo + '/tree/26ca0eb414373e41ee8bc55c2b1ed0537d941714/CAD/stl';
export const wolfRelease = repo + '/releases/tag/v1.1';
export const wolfStep = repo + '/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/CAD/wolf-actuator-assembly.step';
export const wolfModel = '/models/wolf-v11.glb';
export const wolfLicense = '/models/WOLF-LICENSE.txt';
export const wolfGroups = [
  { id: 'sun', label: 'Sun gear', count: 1, color: '#f9b555', family: 'Printed gearing',
    note: 'The motor drives this hollow center gear. Its outer teeth engage the twelve surrounding planets.' },
  { id: 'planets', label: 'Planets', count: 12, color: '#60bcb4', family: 'Printed gearing',
    note: 'Twelve stepped planet gears sit between the sun and the two ring gears. WOLF uses no separate planet carrier or planet bearings.' },
  { id: 'rings', label: 'Ring gears', count: 2, color: '#7795b9', family: 'Printed gearing',
    note: 'Two internally toothed rings mesh with the planets. They turn together with the output shell. The fixed end plates have a different tooth count, producing the reduction.' },
  { id: 'rotor', label: 'Rotor', count: 2, color: '#7185a2', family: '8318 motor',
    note: 'The outer rotor and its body surround the stationary motor core. The rotor carries the magnets and drives the sun gear.' },
  { id: 'stator', label: 'Stator', count: 1, color: '#ced9e0', family: '8318 motor',
    note: 'The central stationary sleeve supports the radial motor elements. Individual steel laminations are absent from this export.' },
  { id: 'poles', label: 'Stator blocks', count: 40, color: '#cc7244', family: '8318 motor',
    note: 'The STEP names these radial blocks “cc”. They occupy the winding region. Wire turns and conductor material are unspecified.' },
  { id: 'magnets', label: 'Magnets', count: 40, color: '#9da7c3', family: '8318 motor',
    note: 'Forty magnet bodies line the inner face of the rotor. Their grade, polarity and bonding process are unspecified.' },
  { id: 'mount', label: 'Motor hardware', count: 3, color: '#8fa3b4', family: '8318 motor',
    note: 'The motor mounting plate, shaft and hex nut are separate bodies. The plate connects the motor to the back of the actuator.' },
  { id: 'rollers', label: 'Rollers', count: 132, color: '#d4e4ee', family: 'Crossed-roller bearings',
    note: 'Each end has 66 crossed rollers. Their alternating orientations allow the bearings to react to loads in multiple directions.' },
  { id: 'races', label: 'Races & cages', count: 6, color: '#657792', family: 'Crossed-roller bearings',
    note: 'An inner race, outer race and cage guide each set of rollers. These bodies come from the tessellated portion of the STEP file.' },
  { id: 'shell', label: 'Outer rings', count: 2, color: '#445975', family: 'Printed structure',
    note: 'The two outer housing rings enclose the gear train and support the bearing assemblies. They are distinct from the toothed rings.' },
  { id: 'plates', label: 'End plates', count: 2, color: '#90a9bc', family: 'Printed structure',
    note: 'The front and back plates hold the actuator fixed and mesh with the ends of the planets. The back plate provides the motor and encoder mounting interfaces.' },
  { id: 'encoder', label: 'Encoder mounts', count: 2, color: '#e39356', family: 'Printed structure',
    note: 'The encoder housing and magnet holder locate the sensing components. The encoder board and its sensing magnet are absent from this STEP.' },
] as const;
export type WolfGroup = typeof wolfGroups[number];
export type WolfId = WolfGroup['id'];
export const wolfCount = wolfGroups.reduce((total, g) => total + g.count, 0);

export function openFace(name: string) {
  return !/^(back-plate|encoder-|motor-mount-plate|outer-ring-B)/.test(name);
}

// Axial offsets in millimetres are inspection aids. Keep the two bearing stacks in source order.
export function spread(name: string, category: WolfId) {
  if (name.startsWith('bearing_')) return name.startsWith('bearing_B') ? 104 : -104;
  if (category === 'shell') return name.startsWith('outer-ring-B') ? 72 : -72;
  if (category === 'plates') return name.startsWith('back-plate') ? 158 : -158;
  if (category === 'encoder') return name.startsWith('encoder-housing') ? 207 : 182;
  if (category === 'rings') return name.startsWith('internal-ring-gear-A') ? 36 : -36;
  if (category === 'mount') return name.startsWith('motor-mount-plate') ? 132 : -130;
  if (category === 'sun') return -67;
  if (category === 'rotor' || category === 'magnets') return -15;
  if (category === 'poles' || category === 'stator') return 49;
  return 0;
}
