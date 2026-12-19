export const rotaryLayouts = {
  'high-ratio-rotary': { title: 'Strain-wave drive', ratio: 50, direction: -1, color: '#ffac72', clue: 'Look for the amber elliptical wave generator inside the flexspline.' },
  qdd: { title: 'Quasi-direct drive', ratio: 4, direction: 1, color: '#69ded0', clue: 'Look for the three planet gears around the teal sun gear.' },
} as const;

// Exploding the assembly changes component spacing only. Both views share this pose.
export function rotaryMotion(architecture: keyof typeof rotaryLayouts, degrees: number) {
  const { ratio, direction } = rotaryLayouts[architecture];
  const outputAngle = degrees * Math.PI / 180;
  const inputAngle = direction * ratio * outputAngle;
  return { outputAngle, inputAngle, travel: Math.abs(degrees * ratio / 360) };
}
