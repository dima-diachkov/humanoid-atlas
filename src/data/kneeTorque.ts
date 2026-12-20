// Sagittal, fixed-foot model. Inputs use kg, mm, degrees, seconds and percent.
export const gravity = 9.80665;
const rad = Math.PI / 180;
export const kneeMethods = {
  statics: 'https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-2-statics-of-open-chains/',
  trajectory: 'https://modernrobotics.northwestern.edu/nu-gm-book-resource/9-1-and-9-2-point-to-point-trajectories-part-2-of-2/',
  rms: 'https://blog.orientalmotor.com/motor-sizing-basics-part-3-acceleration-torque-and-rms-torque',
};

export const scenarios = {
  hold: { label: 'Static hold', note: 'Hold a fixed bend without moving the hip.' },
  squat: { label: 'Squat', note: 'Lower, pause at the bottom, then rise.' },
  up: { label: 'Step up', note: 'Extend the supporting knee to lift the hip.' },
  down: { label: 'Step down', note: 'Bend the supporting knee to lower the hip.' },
};
export type Scenario = keyof typeof scenarios;
export const caseIds = Object.keys(scenarios) as Scenario[];
export type Robot = { mass: number; payload: number; thigh: number; shank: number };
export type Motion = { min: number; max: number; share: number; seconds: number; pause: number; speed?: number };
export const defaultRobot: Robot = { mass: 60, payload: 0, thigh: 400, shank: 400 };
export const defaults: Record<Scenario, Motion> = {
  hold: { min: 0, max: 45, share: 50, seconds: 2, pause: 0 },
  squat: { min: 10, max: 90, share: 50, seconds: 1.2, pause: 0.3 },
  up: { min: 10, max: 75, share: 100, seconds: 1, pause: 0 },
  down: { min: 10, max: 75, share: 100, seconds: 1, pause: 0 },
};

export const bounds = {
  mass: [1, 1000], payload: [0, 1000], thigh: [50, 1500], shank: [50, 1500],
  min: [0, 134], max: [0, 135], share: [1, 100], seconds: [0.1, 60], speed: [0.01, 3000], pause: [0, 60],
  ratio: [1, 500], efficiency: [1, 100], voltage: [1, 1000], arm: [1, 500],
} as const;
export type Field = keyof typeof bounds;
export function inRange(key: Field, value: number) {
  const [lo, hi] = bounds[key];
  return Number.isFinite(value) && value >= lo && value <= hi;
}

export type Sample = {
  time: number; angle: number; speed: number; height: number; arm: number; acceleration: number;
  force: number; gravityTorque: number; torque: number; power: number;
};
export type Demand = {
  samples: Sample[]; travel: number; peak: Sample; duration: number; rms: number; maxSpeed: number;
  drivePower: number; brakePower: number; work: number; absorbed: number;
};
export type Result = { error: string; demand?: never } | { error?: never; demand: Demand };

// q is positive in flexion. Extension torque and lifting power are positive.
// The triangle altitude to the vertical hip–ankle line equals −dh/dq.
function sample(a: number, b: number, mass: number, time: number, q: number, speed: number, alpha: number): Sample {
  const ab = a * b;
  const height = Math.sqrt(a * a + b * b + 2 * ab * Math.cos(q));
  const arm = ab * Math.sin(q) / height;
  const curvature = -(ab * Math.cos(q) + arm * arm) / height;
  const acceleration = curvature * speed * speed - arm * alpha;
  const force = mass * (gravity + acceleration);
  const torque = force * arm;
  return { time, angle: q / rad, speed, height, arm, acceleration, force, torque,
    gravityTorque: mass * gravity * arm, power: -torque * speed };
}

// The maximum slope of the quintic occurs at u = 1/2.
export function strokeTime(m: Motion) {
  return m.speed === undefined ? m.seconds : 1.875 * (m.max - m.min) / m.speed;
}

export function calculateKnee(robot: Robot, id: Scenario, motion: Motion): Result {
  const { min, max, share, pause } = motion;
  const seconds = id === 'hold' ? motion.seconds : strokeTime(motion);
  const inputs = { ...robot, ...motion };
  if ((Object.keys(inputs) as (keyof typeof inputs)[]).some(key => !inRange(key, inputs[key] ?? NaN))) {
    return { error: 'Enter a value within each indicated range.' };
  }
  if (id !== 'hold' && min >= max) return { error: 'Maximum bend must exceed minimum bend.' };
  if (!inRange('seconds', seconds)) return { error: 'Choose a peak speed that gives a stroke time between 0.1 and 60 seconds.' };
  if (robot.shank + robot.thigh * Math.cos(max * rad) < -1e-9) {
    return { error: 'The knee would move below the ground. Reduce the maximum bend or check the link lengths.' };
  }
  const mass = (robot.mass + robot.payload) * share / 100;
  const a = robot.thigh / 1000, b = robot.shank / 1000;
  const samples: Sample[] = [];
  let elapsed = 0;
  function segment(from: number, to: number, duration: number) {
    if (!duration) return;
    const steps = from === to ? 1 : 1000;
    for (let i = samples.length ? 1 : 0; i <= steps; i++) {
      const u = i / steps;
      const travel = (to - from) * rad;
      const s = u ** 3 * (10 + u * (-15 + 6 * u));
      const speed = travel * 30 * u ** 2 * (1 - u) ** 2 / duration;
      const alpha = travel * 60 * u * (1 - u) * (1 - 2 * u) / duration ** 2;
      samples.push(sample(a, b, mass, elapsed + u * duration, from * rad + travel * s, speed, alpha));
    }
    elapsed += duration;
  }
  if (id === 'hold') segment(max, max, seconds);
  else {
    if (id !== 'up') segment(min, max, seconds);
    if (id === 'squat') segment(max, max, pause);
    if (id !== 'down') segment(max, min, seconds);
  }

  let peak = samples[0], squared = 0, work = 0, absorbed = 0, maxSpeed = 0, drivePower = 0, brakePower = 0;
  for (const [i, p] of samples.entries()) {
    if (p.force < 0) return { error: 'This motion would lose ground contact. Increase stroke time or reduce the bend range.' };
    if (p.torque > peak.torque) peak = p;
    maxSpeed = Math.max(maxSpeed, Math.abs(p.speed));
    drivePower = Math.max(drivePower, p.power);
    brakePower = Math.max(brakePower, -p.power);
    if (!i) continue;
    const prev = samples[i - 1];
    const dt = p.time - prev.time;
    squared += dt * (prev.torque ** 2 + p.torque ** 2) / 2;
    work += dt * (Math.max(0, prev.power) + Math.max(0, p.power)) / 2;
    absorbed += dt * (Math.max(0, -prev.power) + Math.max(0, -p.power)) / 2;
  }
  const heights = samples.map(p => p.height);
  const travel = Math.max(...heights) - Math.min(...heights);
  return { demand: { samples, travel, peak, duration: elapsed, rms: Math.sqrt(squared / elapsed),
    maxSpeed, drivePower, brakePower, work, absorbed } };
}

// Interpolate by time, since a static pause has only two endpoints.
export function atTime(samples: Sample[], time: number): Sample {
  let lo = 0, hi = samples.length - 1;
  if (time <= samples[lo].time) return samples[lo];
  if (time >= samples[hi].time) return samples[hi];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].time < time) lo = mid;
    else hi = mid;
  }
  const p = samples[lo], next = samples[hi];
  const u = (time - p.time) / (next.time - p.time);
  const out = { ...p };
  for (const key of Object.keys(out) as (keyof Sample)[]) out[key] += (next[key] - p[key]) * u;
  return out;
}

export type Drive = { ratio: number; efficiency: number; voltage: number; arm: number };
export const defaultDrive: Drive = { ratio: 31.5, efficiency: 85, voltage: 48, arm: 40 };
export function transmission(d: Demand, drive: Drive) {
  const { ratio, efficiency, voltage, arm } = drive;
  if (!inRange('ratio', ratio) || !inRange('efficiency', efficiency) || !inRange('voltage', voltage) || !inRange('arm', arm)) return null;
  const eta = efficiency / 100;
  return {
    peakIdeal: d.peak.torque / ratio, rmsIdeal: d.rms / ratio,
    rpm: d.maxSpeed * ratio * 30 / Math.PI,
    peakForce: d.peak.torque * 1000 / arm, linearSpeed: d.maxSpeed * arm,
    busAmps: d.drivePower / eta / voltage, supplyWh: d.work / eta / 3600,
  };
}

export type CalculatorState = {
  id: Scenario; robot: Robot; cases: Record<Scenario, Motion>; drive: Drive; cooling: string;
};
export const initialCalculator: CalculatorState = {
  id: 'squat', robot: defaultRobot, cases: defaults, drive: defaultDrive, cooling: 'Unspecified',
};

export function torqueCsv(state: CalculatorState, d: Demand) {
  const { id, robot, cases } = state;
  const m = cases[id];
  const header = 'scenario,robot_kg,payload_kg,thigh_mm,shank_mm,support_pct,time_s,bend_deg,flexion_rad_s,hip_height_m,load_arm_m,hip_accel_m_s2,vertical_force_N,gravity_Nm,extension_Nm,knee_power_W';
  const lines = d.samples.map(p => [id, robot.mass, robot.payload, robot.thigh, robot.shank, m.share,
    ...[p.time, p.angle, p.speed, p.height, p.arm, p.acceleration, p.force, p.gravityTorque, p.torque, p.power]
      .map(value => value.toFixed(8))].join(','));
  return [header, ...lines].join('\r\n') + '\r\n';
}
