import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { bounds, calculateKnee, caseIds, defaults, inRange, initialCalculator, kneeMethods, scenarios, strokeTime, torqueCsv, transmission,
  type CalculatorState, type Demand, type Drive, type Field, type Motion, type Robot } from '../data/kneeTorque';
import KneeTorquePlot from './KneeTorquePlot';
import './KneeCalculator.css';

type Props = { state: CalculatorState; update: (next: CalculatorState) => void };
const names: Record<Field, [string, string]> = {
  mass: ['Robot mass', 'kg'], payload: ['Payload', 'kg'], thigh: ['Thigh length', 'mm'], shank: ['Shank length', 'mm'],
  min: ['Minimum bend', '°'], max: ['Maximum bend', '°'], share: ['Leg load share', '%'], seconds: ['Stroke time', 's'],
  speed: ['Target peak speed', '°/s'], pause: ['Bottom pause', 's'], ratio: ['Reduction', ':1'], voltage: ['DC bus', 'V'], efficiency: ['Drive efficiency', '%'],
  arm: ['Linear lever arm', 'mm'],
};

function Entry({ field, value, change, label }: { field: Field; value: number; change: (n: number) => void; label?: string }) {
  const valid = inRange(field, value);
  const title = label ?? names[field][0];
  const [lo, hi] = bounds[field];
  return <label className="kt-entry">
    {title}
    <span>
      <input type="number" step="any" min={lo} max={hi} aria-label={title} aria-invalid={!valid}
        value={Number.isFinite(value) ? value : ''} onChange={event => change(event.target.valueAsNumber)} />
      <small>{names[field][1]}</small>
    </span>
    {!valid && <em>Enter {lo}–{hi}</em>}
  </label>;
}

function save(state: CalculatorState, d: Demand) {
  const url = URL.createObjectURL(new Blob([torqueCsv(state, d)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'knee-' + state.id + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function DriveComparison({ state, update, d }: Props & { d: Demand }) {
  const { drive } = state;
  const result = transmission(d, drive);
  const entry = (key: keyof Drive) => <Entry field={key} value={drive[key]}
    change={value => update({ ...state, drive: { ...drive, [key]: value } })} />;
  return (
    <section className="kt-drive">
      <div className="kt-title">
        <h2>Drive comparison</h2>
        <Link to="#architectures">Compare architectures →</Link>
      </div>
      <p>Same knee demand, ideal transmission. Peak torque and maximum speed can occur at different times.</p>
      <div className="kt-drive-grid">
        <div className="kt-fields">
          {entry('ratio')}{entry('arm')}{entry('voltage')}{entry('efficiency')}
          <label className="kt-entry">Cooling assumption
            <select value={state.cooling} onChange={e => update({ ...state, cooling: e.target.value })}>
              {['Unspecified', 'Passive', 'Forced air', 'Liquid'].map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        {result ? <div>
          <div className="kt-scroll">
            <table>
              <caption>Ideal motor or rod demand per knee</caption>
              <thead><tr><th>Architecture</th><th>Peak</th><th>RMS</th><th>Top speed</th></tr></thead>
              <tbody>
                {([['High ratio', 50], ['QDD', 4], ['Custom', drive.ratio]] as const).map(([name, ratio]) =>
                  <tr key={name}><th scope="row">{name} · {ratio}:1</th>
                    <td>{(name === 'Custom' ? result.peakIdeal : d.peak.torque / ratio).toFixed(2)} N·m</td>
                    <td>{(name === 'Custom' ? result.rmsIdeal : d.rms / ratio).toFixed(2)} N·m</td>
                    <td>{(name === 'Custom' ? result.rpm : d.maxSpeed * ratio * 30 / Math.PI).toFixed(1)} rpm</td>
                  </tr>)}
                <tr><th scope="row">Linear · {drive.arm} mm</th><td>{result.peakForce.toFixed(0)} N</td>
                  <td>{(d.rms * 1000 / drive.arm).toFixed(0)} N</td><td>{result.linearSpeed.toFixed(0)} mm/s</td></tr>
              </tbody>
            </table>
          </div>
          <p>Estimated positive-motion supply per knee at {drive.efficiency}% overall efficiency and {drive.voltage} V
            <strong> · {result.supplyWh.toFixed(4)} Wh · {result.busAmps.toFixed(2)} A peak</strong></p>
          <p>Excludes holding current, electronics overhead and regeneration. Cooling is recorded for sizing only. Thermal capacity needs motor data and a full duty cycle.</p>
        </div> : <p role="alert">Correct the drive inputs to see the comparison.</p>}
      </div>
    </section>
  );
}

export default function KneeCalculator({ state, update }: Props) {
  const { robot, id, cases } = state;
  const motion = cases[id];
  const results = useMemo(() => caseIds.map(key => ({ key, ...calculateKnee(robot, key, cases[key]) })), [robot, cases]);
  const { demand: d, error } = results.find(item => item.key === id)!;
  const setMotion = (next: Motion) => update({ ...state, cases: { ...cases, [id]: next } });
  const machine = (key: keyof Robot) => <Entry field={key} value={robot[key]}
    change={value => update({ ...state, robot: { ...robot, [key]: value } })} />;
  const movement = (key: keyof Motion, label?: string) => <Entry field={key} value={motion[key] ?? NaN} label={label}
    change={value => setMotion({ ...motion, [key]: value })} />;
  const hold = id === 'hold';
  const bySpeed = motion.speed !== undefined;
  const seconds = strokeTime(motion);
  const switchTiming = () => {
    const { min, max } = motion;
    const time = inRange('seconds', seconds) ? seconds : defaults[id].seconds;
    const desired = 1.875 * (max - min) / time;
    const next = { ...motion, seconds: +time.toFixed(5) };
    if (bySpeed) delete next.speed;
    else next.speed = inRange('speed', desired) ? +desired.toFixed(5) : 120;
    setMotion(next);
  };
  return (
    <div className="kt">
      <div className="kt-title">
        <div><div className="knee-panel__eyebrow">Engineering / Single knee · Sagittal plane</div><h1>Knee torque calculator</h1></div>
        <div className="kt-actions">
          <button onClick={() => update(initialCalculator)}>Reset all</button>
          <button disabled={!d} onClick={() => d && save(state, d)}>Export CSV ↓</button>
        </div>
      </div>
      <div className="kt-cases" role="group" aria-label="Motion scenario">
        {results.map(({ key, demand }) => (
          <button key={key} aria-pressed={id === key} onClick={() => update({ ...state, id: key })}>
            <span>{scenarios[key].label}</span>
            <small>{demand ? demand.peak.torque.toFixed(1) + ' N·m peak' : 'Check inputs'}</small>
          </button>
        ))}
      </div>
      <div className="kt-grid">
        <div className="kt-form">
          <div>
            <h2>Robot</h2>
            <div className="kt-fields">{machine('mass')}{machine('payload')}{machine('thigh')}{machine('shank')}</div>
            <p>Include structure and actuators in robot mass. Measure lengths between joint centers.</p>
          </div>
          <div>
            <div className="kt-title"><h2>{scenarios[id].label}</h2><button onClick={() => setMotion(defaults[id])}>Reset motion</button></div>
            <p>{scenarios[id].note}</p>
            <div className="kt-fields">
              {!hold && movement('min')}{movement('max', hold ? 'Knee bend' : undefined)}
              {hold ? movement('seconds', 'Hold time') : movement(bySpeed ? 'speed' : 'seconds')}
              {id === 'squat' && movement('pause')}
              {movement('share')}
            </div>
            {!hold && <div className="kt-timing">
              <button onClick={switchTiming}>{bySpeed ? 'Set stroke time' : 'Set peak speed'}</button>
              {d && <span>{seconds.toFixed(2)} s per stroke</span>}
            </div>}
            <p>0° is straight. Use 50% for equal support or 100% for one leg.</p>
          </div>
        </div>
        {d ? <section className="kt-results" aria-label="Single knee demand">
          <div className="kt-summary">
            <div>Peak torque<strong>{d.peak.torque.toFixed(1)} <small>N·m</small></strong></div>
            <div>RMS torque<strong>{d.rms.toFixed(1)} <small>N·m</small></strong></div>
            <div>Peak speed<strong>{(d.maxSpeed * 180 / Math.PI).toFixed(1)} <small>°/s</small></strong></div>
          </div>
          <KneeTorquePlot key={JSON.stringify([robot, id, motion])} d={d} robot={robot} />
          <div className="kt-foot">
            <span>Peak at <b>{d.peak.angle.toFixed(1)}°</b> · {d.peak.time.toFixed(2)} of {d.duration.toFixed(2)} s</span>
            <span>Hip travel <b>{(d.travel * 1000).toFixed(0)} mm</b></span>
          </div>
        </section> : <div className="kt-error" role="alert"><h2>Check the motion</h2><p>{error}</p></div>}
      </div>
      <p className="kt-limit">Illustrative estimate for one planted knee. The body moves vertically over the foot. Steps cover the loaded phase only. Impacts, balance and individual link inertia are excluded.</p>
      {d && <>
        <div className="kt-energy">
          <div>Peak driving power<b>{d.drivePower.toFixed(1)} W</b></div>
          <div>Peak braking power<b>{d.brakePower.toFixed(1)} W</b></div>
          <div>Work delivered<b>{d.work.toFixed(1)} J</b></div>
          <div>Work absorbed<b>{d.absorbed.toFixed(1)} J</b></div>
        </div>
        <DriveComparison state={state} update={update} d={d} />
      </>}
      <details className="kt-method">
        <summary>Equations, assumptions and sources</summary>
        <p>For thigh a and shank b in metres and knee bend q in radians, hip height h = √(a² + b² + 2ab cos q). The horizontal knee arm is r = ab sin q / h. The hip lies over the fixed ankle, with all mass concentrated at the hip.</p>
        <p>Leg force F = (robot mass + payload) × support fraction × (9.80665 + vertical hip acceleration). Required extension torque is F × r. Gravity alone uses zero acceleration. At a straight knee the ideal arm vanishes, but the leg still carries compression.</p>
        <p>Each stroke follows s(u) = 10u³ − 15u⁴ + 6u⁵ for normalized time u. Peak angular speed is 1.875 × bend range / stroke time. The squat uses two strokes and one pause. Each step uses one stroke. Mirrored steps have equal peak torque and opposite power.</p>
        <p>Power = −torque × flexion speed in rad/s. We integrate positive and negative work separately and compute RMS torque as √(∫τ²dt / duration) over the displayed window. Peaks use 1,000 intervals per stroke. CSV times include the endpoints of static holds.</p>
        <p>Rotary ratios divide torque and multiply speed. A constant linear arm converts torque to force and angular speed to rod speed. The 31.5:1 default comes from the <Link to="#actuator">WOLF CAD study</Link>. Example drives have no inferred load rating. Efficiency only affects the positive power estimate.</p>
        <p><a href={kneeMethods.statics} target="_blank" rel="noreferrer">Joint statics ↗</a> · <a href={kneeMethods.trajectory} target="_blank" rel="noreferrer">Time scaling ↗</a> · <a href={kneeMethods.rms} target="_blank" rel="noreferrer">RMS sizing ↗</a></p>
      </details>
    </div>
  );
}
