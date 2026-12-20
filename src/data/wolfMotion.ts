// Tooth counts measured on WOLF V1.1 cross-sections. All angles use the fixed plate frame.
export const teeth = { sun: 96, planet: 24, end: 24, plate: 156, output: 144 } as const;
export const pitchRadius = 0.062354; // metres from the drive axis to each planet bore
export const turn = 2 * Math.PI;
export const toothPitch = turn / teeth.sun;
export const wolfGuide = 'https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/WOLF%20Actuator%20Assembly%20and%20Usage%20Guide%20%5BV1.1%5D.pdf';

// No physical carrier. The orbit is the rotation of the line joining the two axes.
// Solve in the orbit frame first, then return absolute angles without wrapping them.
export function wolfPose(input: number) {
  const { sun, planet, end, plate, output } = teeth;
  const orbit = input * sun * end / (sun * end + plate * planet);
  const relativeSpin = -orbit * plate / end;
  return { input, orbit, spin: orbit + relativeSpin, output: orbit + relativeSpin * planet / output };
}

export const wolfReduction = Math.abs(1 / wolfPose(1).output);
export function planetCenter(name: string): [number, number, number] {
  const match = /^planet-(\d+)$/.exec(name);
  if (!match) throw Error('Unknown WOLF planet ' + name);
  const angle = -Number(match[1]) * turn / 12;
  return [pitchRadius * Math.cos(angle), pitchRadius * Math.sin(angle), 0];
}

export function driveBody(name: string, category: string) {
  if (category === 'planets') return 'planet';
  if (category === 'sun' || category === 'rotor' || category === 'magnets' ||
      name === 'motor-shaft' || name === 'motor-hex-nut') return 'input';
  if (category === 'rings' || category === 'shell') return 'output';
  if (category === 'stator' || category === 'poles' || name === 'front-plate') return 'fixed';
  return 'hidden';
}
