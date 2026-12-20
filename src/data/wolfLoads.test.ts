import { describe, expect, it } from 'vitest';
import { kneeSources } from './kneeDrive';
import { wolfGroups } from './wolf';
import { bearingLoads, gearLoads, partStudy, rowSpanMm, wolfRefs, workingRadius } from './wolfLoads';
import { pitchRadius } from './wolfMotion';

describe('WOLF build and ideal loads', () => {
  it('covers every CAD category, drawing a boundary around purchased motor parts', () => {
    expect(Object.keys(partStudy).sort()).toEqual(wolfGroups.map(p => p.id).sort());
    for (const part of wolfGroups) {
      expect(partStudy[part.id].infill).toBe(part.family === '8318 motor' ? undefined :
        part.family === 'Printed gearing' ? 50 : 15);
    }
    expect(kneeSources.map(source => source.url)).toEqual(expect.arrayContaining(Object.values(wolfRefs)));
  });
  it('matches the measured center distance at all three meshes', () => {
    expect(workingRadius.sun * (1 + 24/96)).toBeCloseTo(pitchRadius, 10);
    expect(workingRadius.rings * (1 - 24/144)).toBeCloseTo(pitchRadius, 10);
    expect(workingRadius.plates * (1 - 24/156)).toBeCloseTo(pitchRadius, 10);
    expect(workingRadius.sun + workingRadius.rings).toBeCloseTo(2 * pitchRadius, 10);
  });
  it('balances reversing gearset torque and the tangential forces on one planet', () => {
    for (const torque of [0, 40.8, 80, 90, 120]) {
      const { motorNm, platesNm, perPlanet, forces } = gearLoads(torque, 12);
      expect(motorNm * 31.5).toBeCloseTo(torque, 9);
      expect(platesNm - motorNm).toBeCloseTo(torque, 9);
      expect(perPlanet.sun + perPlanet.rings).toBeCloseTo(perPlanet.plates, 9);
      expect(forces.rings * workingRadius.rings).toBeCloseTo(torque, 9);
      expect((perPlanet.rings - perPlanet.sun) * (workingRadius.rings - pitchRadius))
        .toBeCloseTo(perPlanet.plates * (workingRadius.plates - pitchRadius), 9);
    }
  });
  it('scales local loads without changing total torque', () => {
    const base = gearLoads(40.8, 12);
    expect(base.motorNm).toBeCloseTo(1.29524, 5);
    expect(base.perPlanet.rings).toBeCloseTo(45.44, 2);
    expect(base.perPlanet.plates).toBeCloseTo(47.60, 2);
    expect(gearLoads(40.8, 6).perPlanet.rings).toBeCloseTo(2 * base.perPlanet.rings);
    expect(gearLoads(40.8, 3).forces).toEqual(base.forces);
  });
  it('balances transverse reactions and offset moment, including an overhung load', () => {
    expect(bearingLoads(100, 0)).toEqual({ a: 50, b: 50, momentNm: 0 });
    expect(bearingLoads(100, 25.5).a).toBe(0);
    expect(bearingLoads(100, 51)).toEqual({ a: -50, b: 150, momentNm: 5.1 });
    for (const offset of [-75, -15, 0, 42]) {
      const { a, b, momentNm } = bearingLoads(210, offset);
      expect(a + b).toBeCloseTo(210);
      expect((b - a) * rowSpanMm / 2000).toBeCloseTo(momentNm);
    }
  });
  it('rejects invalid loads and planet counts', () => {
    for (const v of [0, 13, 1.5, NaN]) expect(() => gearLoads(10, v)).toThrow();
    for (const v of [-1, Infinity, NaN]) {
      expect(() => gearLoads(v, 12)).toThrow();
      expect(() => bearingLoads(v, 0)).toThrow();
    }
    expect(() => bearingLoads(10, Infinity)).toThrow();
  });
});
