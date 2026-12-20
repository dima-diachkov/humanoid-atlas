import { describe, expect, it } from 'vitest';
import { kneeSources } from './kneeDrive';
import { calculateKnee, defaultRobot, defaults, gravity } from './kneeTorque';
import { aboveRated, catalog, cycle, cycleCsv, errors, herbert, measuredLoad, measuredPeak, modelLoad, reference, screen } from './kneeValidation';

describe('Herbert hardware comparison', () => {
  it('aligns the complete central window with the reference squat', () => {
    expect(cycle).toHaveLength(321);
    expect(cycle[0].paperTime).toBeCloseTo(18.3);
    expect(cycle.at(-1)!.paperTime).toBeCloseTo(34.3);
    expect(cycle.at(-1)!.time).toBe(reference.duration);
    expect(cycle.every((p, i) => Math.abs(p.time - i / 20) < 1e-10)).toBe(true);
    expect(cycle[0].angle).toBeLessThan(3);
    expect(cycle.at(-1)!.angle).toBeLessThan(4);
    expect(cycle[160].angle).toBeCloseTo(93, 0);
  });

  it('keeps reversed torque sign and the digitized peak separate from prose', () => {
    expect(measuredPeak.paperTime).toBeCloseTo(30.2);
    expect(measuredPeak.angle).toBeCloseTo(90.54);
    expect(measuredPeak.measured).toBeCloseTo(52.63);
    expect(Math.min(...cycle.map(p => p.measured))).toBeLessThan(-15);
    expect(measuredLoad.rms).toBeCloseTo(31.374, 3);
    expect(measuredLoad.rpm).toBeCloseTo(10.508, 3);
  });

  it('checks the static moment arm using triangle area at the observed peak', () => {
    const { angle, gravity: tau } = measuredPeak;
    const a = herbert.thigh / 1000, b = herbert.shank / 1000;
    const h = Math.hypot(a + b * Math.cos(angle * Math.PI / 180), b * Math.sin(angle * Math.PI / 180));
    const s = (a + b + h) / 2;
    const area = Math.sqrt(s * (s - a) * (s - b) * (s - h));
    expect(tau).toBeCloseTo(herbert.mass * gravity * 2 * area / h, 8);
  });

  it('compares independent peaks and pointwise residuals without fitting a scale', () => {
    const stats = errors('predicted');
    expect(stats.peak).toBeCloseTo(reference.peak.torque, 3);
    expect(stats.rms).toBeCloseTo(reference.rms, 3);
    expect(stats.peakDelta).toBeCloseTo(82.54, 2);
    expect(stats.mae).toBeCloseTo(40.27, 2);
    expect(stats.rmse).toBeCloseTo(46.27, 2);
    expect(errors('gravity').peak).toBeCloseTo(95.77, 2);
    expect(measuredPeak.predicted).toBeLessThan(stats.peak);
  });

  it('exports matching paper and model columns', () => {
    const rows = cycleCsv().trim().split('\r\n');
    expect(rows).toHaveLength(322);
    expect(rows.every(row => row.split(',').length === 7)).toBe(true);
    expect(rows[239]).toContain('30.2000,11.9000,90.5400,52.6300');
  });
});

describe('joint output screen', () => {
  it('resolves manufacturer evidence for all five configurations', () => {
    expect(new Set(catalog.map(d => d.name)).size).toBe(5);
    for (const d of catalog) {
      expect(kneeSources.find(s => s.id === d.source)?.kind).toBe('manufacturer');
      expect(d.peak).toBeGreaterThan(d.rated ?? 0);
    }
  });

  it('integrates both signs, exact thresholds and nonuniform pauses', () => {
    const points = [0, 1, 4, 5, 6].map((time, i) => ({ time, torque: [20, -20, -20, 10, 10][i] }));
    expect(aboveRated(points, 10)).toBeCloseTo(0.5 + 3 + 1 / 3);
    expect(aboveRated(points, 20)).toBe(0);
  });

  it('distinguishes rated torque from peak and unknown ratings', () => {
    const small = screen(measuredLoad, catalog[0]);
    expect(small.peakDelta).toBeCloseTo(0.37);
    expect(small.ratedDelta).toBeLessThan(-13);
    expect(small.secondsOver).toBeCloseTo(11.46);
    const maxon = screen(measuredLoad, catalog[2]);
    expect(maxon.ratedDelta).toBeNull();
    expect(maxon.secondsOver).toBeNull();
    expect(maxon.rpmDelta + measuredLoad.rpm).toBeCloseTo(13 * 30 / Math.PI);
  });

  it('uses the edited scenario and joint rpm without a second reduction', () => {
    const up = modelLoad(calculateKnee(defaultRobot, 'up', defaults.up).demand!);
    expect(screen(up, catalog[3]).peakDelta).toBeCloseTo(-10.7, 1);
    expect(screen(up, catalog[4]).peakDelta).toBeCloseTo(61.3, 1);
    expect(screen(up, catalog[4]).ratedDelta).toBeLessThan(0);
    expect(up.rpm).toBeCloseTo(20.3125);
    expect(screen(modelLoad(reference), catalog[4]).secondsOver).toBeGreaterThan(5);
  });
});
