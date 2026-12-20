import { describe, expect, it } from 'vitest';
import { atTime, calculateKnee, caseIds, defaultDrive, defaultRobot as robot, defaults, gravity, initialCalculator, torqueCsv, transmission, type Scenario } from './kneeTorque';

const run = (id: Scenario) => calculateKnee(robot, id, defaults[id]).demand!;

describe('Knee torque estimates', () => {
  it('matches a hand calculation for a 90 degree bend with equal links', () => {
    const d = calculateKnee(robot, 'hold', { ...defaults.hold, max: 90 }).demand!;
    expect(d.peak.torque).toBeCloseTo(30 * gravity * 0.4 / Math.sqrt(2), 9);
    expect(d.rms).toBeCloseTo(d.peak.torque, 9);
    expect([d.work, d.absorbed, d.maxSpeed]).toEqual([0, 0, 0]);
  });
  it('returns zero gravitational leverage at full extension', () => {
    const d = calculateKnee(robot, 'hold', { ...defaults.hold, max: 0 }).demand!;
    expect(d.peak.arm).toBe(0);
    expect(d.rms).toBe(0);
    expect(d.peak.force).toBeCloseTo(30 * gravity);
  });
  it('preserves both link lengths with unequal links', () => {
    const d = calculateKnee({ ...robot, thigh: 440, shank: 360 }, 'squat', defaults.squat).demand!;
    for (const p of d.samples.filter((_, i) => i % 100 === 0)) {
      const kneeY = (p.height ** 2 + 0.36 ** 2 - 0.44 ** 2) / (2 * p.height);
      expect(Math.hypot(p.arm, kneeY)).toBeCloseTo(0.36, 9);
      expect(Math.hypot(p.arm, p.height - kneeY)).toBeCloseTo(0.44, 9);
    }
  });
  it('scales with payload and support fraction, including single-leg support', () => {
    const base = run('squat');
    const changed = calculateKnee({ ...robot, payload: 30 }, 'squat', { ...defaults.squat, share: 100 }).demand!;
    expect(changed.peak.torque).toBeCloseTo(3 * base.peak.torque);
    expect(changed.rms).toBeCloseTo(3 * base.rms);
  });
  it('balances gravitational work and separates lifting from braking', () => {
    const up = run('up'), down = run('down');
    const rise = 0.8 * (Math.cos(5 * Math.PI / 180) - Math.cos(37.5 * Math.PI / 180));
    expect(up.work).toBeCloseTo(60 * gravity * rise, 6);
    expect(up.absorbed).toBe(0);
    expect(down.absorbed).toBeCloseTo(up.work, 6);
    expect(down.drivePower).toBe(0);
    expect(down.peak.torque).toBeCloseTo(up.peak.torque);
    expect(down.peak.time + up.peak.time).toBeCloseTo(1);
  });
  it('integrates dwell time, with speed and acceleration zero at rest', () => {
    const d = run('squat');
    const noPause = calculateKnee(robot, 'squat', { ...defaults.squat, pause: 0 }).demand!;
    const bottom = atTime(d.samples, 1.35);
    expect(bottom.angle).toBeCloseTo(90);
    expect(bottom.speed).toBe(0);
    expect(bottom.acceleration).toBeCloseTo(0);
    expect(d.rms ** 2 * d.duration).toBeCloseTo(noPause.rms ** 2 * 2.4 + bottom.torque ** 2 * 0.3, 6);
    expect(d.maxSpeed * 180 / Math.PI).toBeCloseTo(125);
    expect(d.work - d.absorbed).toBeCloseTo(0);
    expect(d.peak.torque).toBeGreaterThan(bottom.torque);
  });
  it('checks the analytical hip acceleration against finite differences', () => {
    const d = run('up');
    for (const i of [70, 310, 690, 920]) {
      const fd = (d.samples[i + 1].height - 2 * d.samples[i].height + d.samples[i - 1].height) * 1e6;
      expect(d.samples[i].acceleration).toBeCloseTo(fd, 4);
    }
  });
  it('blocks invalid numbers, reversed angles and impossible stance motion', () => {
    for (const mass of [-1, 0, NaN, Infinity, 1001]) expect(calculateKnee({ ...robot, mass }, 'up', defaults.up).error).toBeTruthy();
    for (const edit of [{ max: 10 }, { max: 140 }, { share: 0 }, { seconds: -1 }, { pause: NaN }]) {
      expect(calculateKnee(robot, 'squat', { ...defaults.squat, ...edit }).error).toBeTruthy();
    }
    expect(calculateKnee(robot, 'squat', { ...defaults.squat, seconds: 0.15 }).error).toContain('contact');
  });
  it('uses ideal ratio conversion and motion-only energy, independently of cooling', () => {
    const d = run('up');
    const drive = transmission(d, defaultDrive)!;
    expect(drive.peakIdeal * 31.5).toBeCloseTo(d.peak.torque);
    expect(drive.peakForce * 0.04).toBeCloseTo(d.peak.torque);
    expect(drive.supplyWh * 3600 * 0.85).toBeCloseTo(d.work);
    expect(drive.busAmps * 48 * 0.85).toBeCloseTo(d.drivePower);
    expect(transmission(d, { ...defaultDrive, efficiency: 0 })).toBeNull();
    expect(transmission(d, { ...defaultDrive, voltage: NaN })).toBeNull();
  });
  it('accepts a peak speed in degrees per second and rejects unphysical poses', () => {
    const bySpeed = calculateKnee(robot, 'squat', { ...defaults.squat, speed: 125 }).demand!;
    expect(bySpeed.peak.torque).toBeCloseTo(run('squat').peak.torque, 9);
    expect(bySpeed.duration).toBeCloseTo(2.7);
    expect(calculateKnee(robot, 'up', { ...defaults.up, speed: 0 }).error).toBeTruthy();
    expect(calculateKnee(robot, 'up', { ...defaults.up, speed: 0.1 }).error).toContain('stroke time');
    expect(calculateKnee({ ...robot, shank: 100 }, 'squat', { ...defaults.squat, max: 135 }).error).toContain('below the ground');
  });
  it('exports the displayed squat with units, dwell endpoints and peak torque', () => {
    const d = run('squat');
    const lines = torqueCsv(initialCalculator, d).trim().split('\r\n');
    expect(lines[0]).toContain('extension_Nm,knee_power_W');
    expect(lines.length).toBe(2003);
    const rows = lines.slice(1).map(l => l.split(','));
    expect(rows[0].slice(0, 6)).toEqual(['squat', '60', '0', '400', '400', '50']);
    expect(Number(rows[1000][6])).toBeCloseTo(1.2);
    expect(Number(rows[1001][6])).toBeCloseTo(1.5);
    expect(Math.max(...rows.map(r => Number(r[14])))).toBeCloseTo(d.peak.torque, 6);
  });
  it('provides finite results and ordered timelines for all presets', () => {
    for (const id of caseIds) {
      const d = run(id);
      expect(d.samples.every((s, i) => Object.values(s).every(Number.isFinite) && (!i || s.time > d.samples[i - 1].time))).toBe(true);
      expect(d.rms).toBeLessThanOrEqual(d.peak.torque + 1e-8);
      expect(d.samples.at(-1)!.time).toBe(d.duration);
    }
  });
});
