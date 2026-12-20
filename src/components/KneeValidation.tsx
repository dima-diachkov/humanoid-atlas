import { saveKneeCsv } from './saveKneeCsv';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { kneeSources } from '../data/kneeDrive';
import { calculateKnee, scenarios, type CalculatorState } from '../data/kneeTorque';
import { catalog, cycle, cycleCsv, errors, measuredLoad, measuredPeak, modelLoad, reference, screen, type CatalogDrive, type Load } from '../data/kneeValidation';
import './KneeCalculator.css';
import './KneeValidation.css';

const url = (id: string) => kneeSources.find(s => s.id === id)!.url;
const fixed = (x: number) => x.toFixed(1);
const signed = (x: number) => (x > 0 ? '+' : '') + fixed(x);
const peakIndex = cycle.indexOf(measuredPeak);
const x = (t: number) => 44 + 580 * t / reference.duration;
const y = (v: number) => 18 + (100 - v) * 1.65;
const path = (key: 'predicted' | 'gravity' | 'measured') => cycle.map(p =>
  x(p.time).toFixed(2) + ',' + y(p[key]).toFixed(2)).join(' ');
const curves = { measured: path('measured'), gravity: path('gravity'), predicted: path('predicted') };

function Trial() {
  const [mode, setMode] = useState<'predicted' | 'gravity'>('predicted');
  const [index, setIndex] = useState(peakIndex);
  const p = cycle[index];
  const stats = errors(mode);
  const isModel = mode === 'predicted';
  return <>
    <div className="kt-title">
      <div><div className="knee-panel__eyebrow">Hardware evidence / Herbert · Right knee</div>
        <h1>Single-leg squat test</h1></div>
      <button onClick={() => saveKneeCsv('herbert-knee-cycle.csv', cycleCsv())}>Export comparison CSV ↓</button>
    </div>
    <p className="kv-intro">One supported squat by a 35.5 kg humanoid. Compare the published measurements with the calculator over the same 16 seconds.</p>
    <div className="kv-test">
      <section className="kv-plot" aria-label="Knee torque over time">
        <div className="kt-legend"><span>Herbert · digitized</span><span>{isModel ? 'Calculator' : 'Gravity at measured angle'}</span> N·m</div>
        <svg viewBox="0 0 644 247" role="img" aria-label={'Measured peak ' + fixed(measuredLoad.peak) + ' N·m and ' + fixed(stats.peak) + ' N·m estimated peak over 16 seconds'}>
          {[-20, 0, 25, 50, 75, 100].map(v => <g key={v}>
            <line x1="44" x2="624" y1={y(v)} y2={y(v)} stroke={v ? '#344e60' : '#8298a7'} />
            <text x="34" y={y(v) + 5} textAnchor="end">{v}</text>
          </g>)}
          {[0, 4, 8, 12, 16].map(t => <text key={t} x={x(t)} y="240" textAnchor="middle">{t}s</text>)}
          <polyline fill="none" stroke="#ffbf6a" strokeWidth="2.6" strokeDasharray="7 4" points={curves[mode]} />
          <polyline fill="none" stroke="var(--accent)" strokeWidth="2.6" points={curves.measured} />
          <line x1={x(p.time)} x2={x(p.time)} y1="13" y2="216" stroke="white" opacity=".65" />
          <circle cx={x(p.time)} cy={y(p.measured)} r="5" fill="var(--accent)" />
          <circle cx={x(p.time)} cy={y(p[mode])} r="5" fill="#ffbf6a" />
        </svg>
        <div className="kt-scrub"><button onClick={() => setIndex(peakIndex)}>Measured peak</button>
          <input type="range" min={0} max={cycle.length - 1} value={index} aria-label="Time in the recorded squat"
            aria-valuetext={p.time.toFixed(2) + ' seconds'} onChange={e => setIndex(e.target.valueAsNumber)} />
          <span>{p.time.toFixed(2)} s</span>
        </div>
        <div className="kt-readings">
          <div>Knee angle<b>{fixed(p.angle)}°</b></div><div>Recorded<b>{fixed(p.measured)} N·m</b></div>
          <div>Estimated<b>{fixed(p[mode])} N·m</b></div><div>Difference<b>{signed(p[mode] - p.measured)} N·m</b></div>
        </div>
      </section>
      <section className="kv-summary">
        <div className="kv-switch" role="group" aria-label="Prediction method">
          <button aria-pressed={isModel} onClick={() => setMode('predicted')}>Calculator</button>
          <button aria-pressed={!isModel} onClick={() => setMode('gravity')}>Measured angles</button>
        </div>
        <p>{isModel ? 'Reconstructed motion from 2° to 93°. Each stroke takes 5.5 s with a 5 s pause between strokes.' :
          'Gravity only at each recorded bend. This removes the assumed timing profile. Foot force is still unknown.'}</p>
        <table><thead><tr><th>N·m</th><th>Recorded</th><th>Estimate</th></tr></thead>
          <tbody><tr><th>Peak</th><td>{fixed(measuredLoad.peak)}</td><td>{fixed(stats.peak)}</td></tr>
          <tr><th>RMS</th><td>{fixed(measuredLoad.rms)}</td><td>{fixed(stats.rms)}</td></tr></tbody>
        </table>
        <div className="kv-error"><strong>{signed(stats.peakDelta)}%</strong> peak difference</div>
        <p>Mean absolute error {fixed(stats.mae)} N·m · RMSE {fixed(stats.rmse)} N·m. The two peaks can occur at different times.</p>
      </section>
    </div>
    <p className="kt-limit"><b>Partial validation.</b> The model overestimates this cycle. It puts the full mass above the ankle. Herbert has distributed mass and external support. Without synchronized ground forces we cannot isolate the cause or infer a general correction.</p>
    <details className="kt-method">
      <summary>Measurement source, assumptions and conflicting peak values</summary>
      <p>© 2015 Pierce &amp; Cheng, <a href={url('src-herbert')} target="_blank" rel="noreferrer">Frontiers in Robotics and AI · Fig. 14B ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We digitized the green knee position and blue knee torque curves from 18.30 to 34.30 s, resampled every 50 ms and reversed the torque sign to make extension positive. These are plot readings, not raw sensor logs.</p>
      <p>The authors report 51 N·m in the text and over 55 N·m in the caption. This cycle reaches about 52.6 N·m at paper time 30.2 s. A small gap to a catalog limit is inconclusive.</p>
      <p>Table 1 gives 35.5 kg. Figure 2 suggests 386 mm thigh and 373 mm shank. We assume 100% support, zero payload and a fixed ankle. Both comparisons use the same 321 time points and trapezoidal weighting. The time slider shows measured bend and signed estimate minus recording.</p>
    </details>
  </>;
}

function DriveRow({ drive, load }: { drive: CatalogDrive; load: Load }) {
  const result = screen(load, drive);
  const flags = [
    result.peakDelta < 0 && 'Peak exceeded',
    result.ratedDelta !== null && result.ratedDelta < 0 && 'RMS above rated',
    result.rpmDelta < 0 && (drive.speedKind === 'max' ? 'Above max speed' : 'Above rated speed'),
  ].filter(Boolean);
  return <tr>
    <th scope="row"><a href={url(drive.source)} target="_blank" rel="noreferrer">{drive.name} ↗</a>
      <small>{drive.voltage} V · {drive.kg} kg</small></th>
    <td>{drive.peak}<small>{signed(result.peakDelta)} N·m</small></td>
    <td>{drive.rated ?? 'Unknown'}<small>{result.ratedDelta === null ? '—' : signed(result.ratedDelta) + ' N·m'}</small></td>
    <td>{result.secondsOver === null ? '—' : result.secondsOver.toFixed(2) + ' s'}</td>
    <td>{fixed(drive.rpm)}<small>{drive.speedKind}</small></td>
    <td className={flags.length ? 'kv-warning' : ''}>{flags.join(' · ') || (drive.rated === null ? 'Rated torque unknown' : 'Verify duty cycle')}</td>
  </tr>;
}

export default function KneeValidation({ state }: { state: CalculatorState }) {
  const [selection, select] = useState('recorded');
  const { id, cases, robot } = state;
  const { demand, error } = calculateKnee(robot, id, cases[id]);
  const load = selection === 'recorded' ? measuredLoad : selection === 'model' ? modelLoad(reference) : demand && modelLoad(demand);
  return <div className="kt kv">
    <Trial />
    <section className="kt-drive">
      <div className="kt-title"><h2>Commercial actuator comparison</h2><Link to="#calculator">Edit calculator inputs →</Link></div>
      <div className="kv-switch" role="group" aria-label="Load for commercial actuator comparison">
        {[['recorded', 'Herbert · recorded'], ['model', 'Herbert · model'], ['custom', 'My ' + scenarios[id].label.toLowerCase()]].map(([key, title]) =>
          <button key={key} aria-pressed={selection === key} onClick={() => select(key)}>{title}</button>)}
      </div>
      {load ? <>
        <div className="kv-load">{fixed(load.peak)} N·m peak · {fixed(load.rms)} N·m RMS · {fixed(load.rpm)} rpm {selection === 'recorded' ? '(fastest 0.2 s average)' : 'peak'} · {load.samples.at(-1)!.time.toFixed(2)} s</div>
        <div className="kt-scroll" role="region" aria-label="Commercial actuator data" tabIndex={0}>
          <table><thead><tr><th>Joint output</th><th>Peak / max N·m</th><th>Rated N·m</th><th>Above rated</th><th>rpm</th><th>Review</th></tr></thead>
            <tbody>{catalog.map(d => <DriveRow key={d.name} drive={d} load={load} />)}</tbody>
          </table>
        </div>
        <p>Signed gaps subtract peak demand from peak capacity and RMS demand from rated torque. Above rated counts the total time that absolute torque exceeds the rating. It gives no allowable overload duration.</p>
        <p>Check torque and speed together, bus voltage, cooling, holding losses, repeated cycles and installed mass before selecting a drive. Each row uses its stated supply. Peak values and rated speeds are separate specifications. No product is qualified by this test.</p>
      </> : <p role="alert">{error} Edit calculator inputs to restore the comparison.</p>}
    </section>
  </div>;
}
