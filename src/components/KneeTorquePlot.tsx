import { memo, useEffect, useState } from 'react';
import { atTime, type Demand, type Robot, type Sample } from '../data/kneeTorque';

function Leg({ p, robot }: { p: Sample; robot: Robot }) {
  const a = robot.thigh / 1000, b = robot.shank / 1000;
  const scale = 180 / (a + b);
  const x = 70, y = 217;
  const kneeX = x + p.arm * scale;
  const kneeY = y - (p.height ** 2 + b ** 2 - a ** 2) / (2 * p.height) * scale;
  const hipY = y - p.height * scale;
  return (
    <svg className="kt-leg" viewBox="0 0 220 265" role="img" aria-label={'Side view, knee bent ' + p.angle.toFixed(1) + ' degrees'}>
      <path d="M22 229H197" stroke="#688196" />
      {Array.from({ length: 17 }, (_, i) => <path key={i} d={'M' + (30 + i * 10) + ' 229l-6 7'} stroke="#40546a" />)}
      <path d={'M' + x + ' 13V222'} stroke="#ffbf6a" strokeDasharray="4 4" />
      <path d="M47 227v-10l20-8 43 9 10 9Z" fill="#627f96" stroke="#c6d6e0" />
      <path d={`M${x} ${hipY}L${kneeX} ${kneeY}L${x} ${y}`} fill="none" stroke="#668299" strokeWidth="17" strokeLinejoin="round" />
      <path d={`M${x} ${hipY}L${kneeX} ${kneeY}L${x} ${y}`} fill="none" stroke="#b6cfdf" strokeWidth="9" strokeLinejoin="round" />
      <path d={`M${x} ${kneeY}H${kneeX}`} stroke="#ffbf6a" strokeWidth="2" strokeDasharray="3 2" />
      <path d={`M${x} ${hipY - 26}v20m-5-6l5 6 5-6`} stroke="#ffbf6a" fill="none" strokeWidth="2.5" />
      <path d={`M${x - 3} ${kneeY}h6m-3 -4v8`} stroke="#ffbf6a" />
      {[[x, hipY], [x, y], [kneeX, kneeY]].map(([cx, cy], i) => <g key={i}>
        <circle cx={cx} cy={cy} r={i === 2 ? 13 : 9} fill="#14293b" stroke={i === 2 ? '#6de4cd' : '#d5e6f2'} strokeWidth="3" />
        <circle cx={cx} cy={cy} r="3" fill={i === 2 ? '#6de4cd' : '#d5e6f2'} />
      </g>)}
      <text x="52" y={hipY + 4} textAnchor="end">Hip</text>
      <text x="52" y="215" textAnchor="end">Foot</text>
      <text x={kneeX + 17} y={kneeY + 4} fill="#6de4cd">{p.angle.toFixed(1)}°</text>
      <text x="110" y="255" fill="#ffbf6a" textAnchor="middle">Arm · {(p.arm * 1000).toFixed(0)} mm</text>
    </svg>
  );
}

const plotX = (t: number, d: Demand) => 44 + 386 * t / d.duration;
const plotY = (value: number, ceiling: number) => 181 - value / ceiling * 159;
const Curve = memo(function Curve({ d, ceiling }: { d: Demand; ceiling: number }) {
  const path = (key: 'torque' | 'gravityTorque') => d.samples.map((p, i) =>
    (i ? 'L' : 'M') + plotX(p.time, d).toFixed(2) + ' ' + plotY(p[key], ceiling).toFixed(2)).join('');
  const curve = path('torque');
  return (
    <g>
      {[0, 0.25, 0.5, 0.75, 1].map(f => {
        const y = plotY(ceiling * f, ceiling);
        const x = plotX(d.duration * f, d);
        return <g key={f}>
          <path d={`M44 ${y}H430M${x} 22V181`} stroke="#344b60" strokeWidth="0.8" />
          <text x="36" y={y + 4} textAnchor="end">{+(ceiling * f).toPrecision(3)}</text>
          <text x={x} y="203" textAnchor={f === 1 ? 'end' : 'middle'}>{+(d.duration * f).toFixed(3)}{f === 1 && ' s'}</text>
        </g>;
      })}
      <path d={curve + 'L430 181H44Z'} fill="#5edbc5" opacity=".11" />
      <path d={path('gravityTorque')} stroke="#ffbf6a" fill="none" strokeWidth="2" strokeDasharray="5 5" />
      <path d={curve} stroke="#6de4cd" fill="none" strokeWidth="2.6" />
      <circle cx={plotX(d.peak.time, d)} cy={plotY(d.peak.torque, ceiling)} r="4" fill="#6de4cd" />
    </g>
  );
});

export default function KneeTorquePlot({ d, robot }: { d: Demand; robot: Robot }) {
  const [time, setTime] = useState(d.peak.time);
  const [start, play] = useState<number | null>(null);
  const playing = start !== null;
  useEffect(() => {
    if (start === null) return;
    const began = performance.now();
    let handle = 0;
    const frame = (now: number) => {
      const current = start + Math.max(0, now - began) / 1000;
      setTime(Math.min(current, d.duration));
      if (current >= d.duration) play(null);
      else handle = requestAnimationFrame(frame);
    };
    handle = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(handle);
  }, [start, d.duration]);
  const p = atTime(d.samples, time);
  const largest = d.samples.reduce((v, s) => Math.max(v, s.gravityTorque), d.peak.torque);
  const interval = 10 ** Math.floor(Math.log10(Math.max(0.001, largest / 4)));
  const ceiling = Math.max(interval * 4, Math.ceil(largest / (4 * interval)) * 4 * interval);
  const x = plotX(time, d);
  const seek = (t: number) => { play(null); setTime(t); };
  return (
    <div className="kt-plot" aria-live="off">
      <div className="kt-visual">
        <Leg p={p} robot={robot} />
        <div className="kt-chart">
          <div className="kt-legend"><span>Torque · N·m</span><span>Gravity only</span></div>
          <svg viewBox="0 0 440 214" role="img" aria-label={'Knee torque over ' + d.duration.toFixed(2) + ' seconds'}>
            <Curve d={d} ceiling={ceiling} />
            <path d={`M${x} 16V181`} stroke="white" opacity=".8" />
            <circle cx={x} cy={plotY(p.torque, ceiling)} r="5" stroke="white" fill="#14293b" strokeWidth="2" />
          </svg>
          <div className="kt-scrub">
            {d.samples.length > 2 && <button onClick={() => play(playing ? null : time === d.duration || time === d.peak.time ? 0 : time)}>{playing ? 'Pause' : 'Play'}</button>}
            <input aria-label="Time in motion" type="range" min="0" max={d.duration} step={d.duration / 1000}
              value={time} onChange={e => seek(e.target.valueAsNumber)} />
            <span>{time.toFixed(2)} s</span>
            <button onClick={() => seek(d.peak.time)}>Peak</button>
          </div>
        </div>
      </div>
      <div className="kt-readings">
        <div>Vertical force<b>{p.force.toFixed(1)} N</b></div>
        <div>Gravity<b>{p.gravityTorque.toFixed(1)} N·m</b></div>
        <div>Inertia<b>{(p.torque - p.gravityTorque).toFixed(1)} N·m</b></div>
        <div>Torque now<b>{p.torque.toFixed(1)} N·m</b></div>
      </div>
    </div>
  );
}
