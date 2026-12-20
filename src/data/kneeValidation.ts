import { interval, start, trace } from './herbertTrace';
import { atTime, calculateKnee, type Demand } from './kneeTorque';

// Table 1 and Fig. 2 of Pierce & Cheng. Joint heights are approximate.
export const herbert = { mass: 35.5, payload: 0, thigh: 825 - 439, shank: 439 - 66 };
export const squat = { min: 2, max: 93, seconds: 5.5, pause: 5, share: 100 };

function referenceCycle() {
  const { demand, error } = calculateKnee(herbert, 'squat', squat);
  if (!demand) throw new Error(error);
  return demand;
}

export const reference = referenceCycle();
export const cycle = trace.map(([angle, measured], i) => {
  const time = i * interval;
  const model = atTime(reference.samples, time);
  // Evaluate the same static solver at each published angle without differentiating a plot twice.
  const { demand, error } = calculateKnee(herbert, 'hold', { ...squat, max: angle });
  if (!demand) throw new Error(error);
  return { time, paperTime: start + time, angle, measured, predicted: model.torque,
    modelAngle: model.angle, gravity: demand.peak.torque };
});

// Trapezoidal mean on the uniformly spaced digitized grid.
function mean(values: number[]) {
  return (values.reduce((sum, value) => sum + value, 0) - (values[0] + values[values.length - 1]) / 2)
    / (values.length - 1);
}
export const measuredPeak = cycle.reduce((a, b) => Math.abs(a.measured) >= Math.abs(b.measured) ? a : b);
export const measuredRms = Math.sqrt(mean(cycle.map(p => p.measured ** 2)));
export function errors(key: 'predicted' | 'gravity') {
  const residuals = cycle.map(p => p[key] - p.measured);
  const peak = Math.max(...cycle.map(p => Math.abs(p[key])));
  return { peak, bias: mean(residuals), mae: mean(residuals.map(Math.abs)),
    rmse: Math.sqrt(mean(residuals.map(v => v ** 2))),
    peakDelta: 100 * (peak / Math.abs(measuredPeak.measured) - 1),
    rms: Math.sqrt(mean(cycle.map(p => p[key] ** 2))) };
}

export type Load = { peak: number; rms: number; rpm: number; samples: { time: number; torque: number }[] };
export function modelLoad(d: Demand): Load {
  return { peak: d.peak.torque, rms: d.rms, rpm: d.maxSpeed * 30 / Math.PI, samples: d.samples };
}
export const measuredLoad: Load = {
  peak: Math.abs(measuredPeak.measured), rms: measuredRms,
  // Largest 200 ms secant, not an instantaneous encoder speed.
  rpm: Math.max(...cycle.slice(4).map((p, i) => Math.abs(p.angle - cycle[i].angle) / (4 * interval * 6))),
  samples: cycle.map(p => ({ time: p.time, torque: p.measured })),
};

export type CatalogDrive = {
  name: string; source: string; rated: number | null; peak: number; rpm: number;
  speedKind: 'rated' | 'max'; kg: number; voltage: string;
};
export const catalog: CatalogDrive[] = [
  { name: 'CubeMars AK10-9 V3.0 KV60', source: 'src-cubemars-output', rated: 18, peak: 53, rpm: 235, speedKind: 'rated', kg: 0.94, voltage: '48' },
  { name: 'CubeMars AK80-64 KV80', source: 'src-cubemars-output', rated: 48, peak: 120, rpm: 48, speedKind: 'rated', kg: 0.85, voltage: '48' },
  { name: 'maxon HEJ 90', source: 'src-maxon-hej-release', rated: null, peak: 140, rpm: 13 * 30 / Math.PI, speedKind: 'max', kg: 1.96, voltage: '30–60' },
  { name: 'MAB MA-p-100-30', source: 'src-mab-map10030', rated: 50, peak: 150, rpm: 96, speedKind: 'max', kg: 1.1, voltage: '48' },
  { name: 'CubeMars AKH70-48 V1.0 KV41', source: 'src-cubemars-akh', rated: 74, peak: 222, rpm: 28, speedKind: 'rated', kg: 1.396, voltage: '48' },
];

// Exact duration above either signed threshold for piecewise linear samples.
export function aboveRated(samples: Load['samples'], rating: number) {
  let seconds = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    for (const sign of [-1, 1]) {
      const first = a.torque * sign - rating, last = b.torque * sign - rating;
      if (first <= 0 && last <= 0) continue;
      const fraction = Math.min(first, last) >= 0 ? 1 : Math.max(first, last) / Math.abs(last - first);
      seconds += fraction * (b.time - a.time);
    }
  }
  return seconds;
}

export function screen(load: Load, drive: CatalogDrive) {
  return { peakDelta: drive.peak - load.peak, rpmDelta: drive.rpm - load.rpm,
    ratedDelta: drive.rated === null ? null : drive.rated - load.rms,
    secondsOver: drive.rated === null ? null : aboveRated(load.samples, drive.rated) };
}

export function cycleCsv() {
  return ['paper_s,elapsed_s,digitized_deg,digitized_extension_Nm,calculator_deg,calculator_Nm,gravity_at_digitized_angle_Nm',
    ...cycle.map(p => [p.paperTime, p.time, p.angle, p.measured, p.modelAngle, p.predicted, p.gravity]
      .map(n => n.toFixed(4)).join(','))].join('\r\n') + '\r\n';
}
