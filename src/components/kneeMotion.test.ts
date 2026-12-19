import { describe, expect, it } from 'vitest';
import { rotaryMotion } from './kneeMotion';

describe('illustrative knee drive motion', () => {
  it.each([[0, '0.00', '0.00'], [1, '0.14', '0.01'], [60, '8.33', '0.67'], [85, '11.81', '0.94']] as const)(
    'matches the shared angle and both readouts at %d degrees',
    (degrees, high, qdd) => {
      const wave = rotaryMotion('high-ratio-rotary', degrees);
      const planetary = rotaryMotion('qdd', degrees);
      expect(wave.outputAngle).toBeCloseTo(degrees * Math.PI / 180);
      expect(planetary.outputAngle).toBe(wave.outputAngle);
      expect(wave.travel.toFixed(2)).toBe(high);
      expect(planetary.travel.toFixed(2)).toBe(qdd);
      expect(wave.inputAngle).toBeCloseTo(-wave.travel * 2 * Math.PI);
      expect(planetary.inputAngle).toBeCloseTo(planetary.travel * 2 * Math.PI);
    },
  );
});
