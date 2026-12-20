import { useState } from 'react';
import { wolfGroups, type WolfGroup, type WolfId } from '../data/wolf';
import { wolfGuide, wolfReduction } from '../data/wolfMotion';
import { bearingLoads, gearLoads, partStudy, rowSpanMm, wolfRefs, workingRadius } from '../data/wolfLoads';
import './WolfEngineering.css';

function LinkOut({ href, children }: { href: string; children: string }) {
  return <a href={href} target="_blank" rel="noreferrer">{children} ↗</a>;
}

function Range({ label, unit, value, set, min = 0, max, step = 1 }: {
  label: string; unit: string; value: number; set: (value: number) => void; min?: number; max: number; step?: number;
}) {
  return (
    <label className="we-range">
      <span>{label}</span><strong>{value} {unit}</strong>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
        aria-valuetext={value + ' ' + unit} onChange={event => set(event.target.valueAsNumber)} />
    </label>
  );
}

const meshes = [
  ['sun', 'Sun gear', '#ffbc52'], ['rings', 'Output rings', '#ff8674'], ['plates', 'Fixed plates', '#72e1d3'],
] as const;

function GearForces() {
  const [torque, setTorque] = useState(40.8);
  const [sharing, setSharing] = useState(12);
  const { motorNm, platesNm, forces, perPlanet } = gearLoads(torque, sharing);
  const limit = gearLoads(120, 12).forces.plates;
  return (
    <>
      <Range label="Output torque" unit="N·m" value={torque} set={setTorque} max={120} step={0.1} />
      <div className="we-options" role="group" aria-label="Reference torque">
        <button aria-pressed={torque === 40.8} onClick={() => setTorque(40.8)}>40.8 · Prototype</button>
        <button aria-pressed={torque === 90} onClick={() => setTorque(90)}>90 · V1.2 peak</button>
      </div>
      <label className="we-share">Planets sharing the load
        <select value={sharing} onChange={e => setSharing(Number(e.target.value))}>
          {[12, 6, 3].map(n => <option key={n} value={n}>{n} of 12</option>)}
        </select>
      </label>
      <div className="we-plot">
        <div><span>Tangential force</span><span>All paths</span><span>Per planet</span></div>
        {meshes.map(([key, name, color]) => (
          <div key={key}>
            <span>{name}<i style={{ background: color, width: forces[key] / limit * 100 + '%' }} /></span>
            <span>{forces[key].toFixed(1)} N</span><strong>{perPlanet[key].toFixed(2)} N</strong>
          </div>
        ))}
      </div>
      <p>Ideal input <b>{motorNm.toFixed(2)} N·m</b> · Plate teeth react <b>{platesNm.toFixed(2)} N·m</b></p>
      <p className="cad-note">Each planet carries an equal share in this scenario. Both output rows together carry {perPlanet.rings.toFixed(2)} N per loaded planet, or {(perPlanet.rings / 2).toFixed(2)} N per row if split evenly. Individual tooth loads can differ.</p>
      <details>
        <summary>Force calculation and assumptions</summary>
        <p>At steady speed with no losses, motor torque is output torque divided by {wolfReduction.toFixed(1)}. Because output rotation reverses, motor torque and the resisting load add at the fixed teeth. The stator reaction offsets the motor contribution at the frame.</p>
        <p>Divide each torque by its working pitch radius. The sun, output and plate radii are {meshes.map(([id]) => (workingRadius[id] * 1000).toFixed(2)).join(', ')} mm respectively. Bars show sums of tangential force magnitudes across paths, on a common scale. They do not represent net side forces.</p>
        <p>Fewer loaded planets illustrate sensitivity to uneven sharing. The model omits dynamic amplification, friction, axial thrust and tooth contact stress. <LinkOut href={wolfRefs.sharing}>Load sharing research</LinkOut></p>
      </details>
    </>
  );
}

function BearingReactions() {
  const [force, setForce] = useState(100);
  const [offset, setOffset] = useState(0);
  const { a, b, momentNm } = bearingLoads(force, offset);
  const loadX = 160 + offset * 1.8;
  return (
    <>
      <Range label="Radial load" unit="N" value={force} max={500} set={setForce} />
      <Range label="Offset from midpoint" unit="mm" value={offset} min={-75} max={75} step={0.5} set={setOffset} />
      <svg className="we-beam" viewBox="0 0 320 118" role="img" aria-label="Radial force position relative to bearing rows A and B">
        <path d="M22 51H298" stroke="#698399" strokeWidth="6" />
        {force > 0 && <g transform={'translate(' + loadX + ' 0)'} fill="#ffbc52">
          <path d="M-1.6 6H1.6V33H6L0 44L-6 33H-1.6Z" />
        </g>}
        {([a, b]).map((reaction, i) => <g key={i} transform={'translate(' + (160 + (i - 0.5) * rowSpanMm * 1.8) + ' 0)'}>
          <rect y="43" x="-7" width="14" height="16" stroke="#b3c9dc" fill="#263e51" />
          {reaction !== 0 && <path d="M-1.5 90V73H-6L0 63L6 73H1.5V90Z"
            transform={reaction < 0 ? 'rotate(180 0 76.5)' : undefined} fill={reaction < 0 ? '#ff8674' : '#72e1d3'} />}
          <text y="107" textAnchor="middle" fill="currentColor">{i ? 'B' : 'A'}</text>
        </g>)}
        <text x="160" y="106" fill="currentColor" textAnchor="middle">{rowSpanMm} mm</text>
      </svg>
      <div className="we-reactions">
        <span>Row A <b>{a.toFixed(1)} N</b></span><span>Row B <b>{b.toFixed(1)} N</b></span>
        <span>Moment <b>{momentNm.toFixed(2)} N·m</b></span>
      </div>
      <p>{a < 0 || b < 0 ? 'The load lies outside the supports. One reaction reverses and the other exceeds the applied force.' :
        'A centered load divides equally. Move it toward B to increase the reaction there.'}</p>
      <p className="cad-note">Independent static example. A negative reaction points with the applied load. Arrow lengths are schematic.</p>
      <details>
        <summary>Support model and limits</summary>
        <p>The CAD roller centers lie at −14.5 and +36.5 mm. For radial force F applied at offset e toward B, the ideal row reactions are F/2 − F·e/51 and F/2 + F·e/51 with e in mm.</p>
        <p>Two simple supports approximate the assembly. Real crossed rollers also carry moments. Preload, stiffness, axial load and roller contact distribution are unknown. These reactions cannot predict bearing life.</p>
      </details>
    </>
  );
}

type Props = { part: WolfGroup; choose: (id: WolfId) => void; inspect?: () => void };
export default function WolfEngineering({ part, choose, inspect }: Props) {
  const [view, setView] = useState<{ id: WolfId; bearings: boolean }>();
  const bearings = view?.id === part.id ? view.bearings : part.id === 'rollers' || part.id === 'races';
  const setBearings = (next: boolean) => setView({ id: part.id, bearings: next });
  const data = partStudy[part.id];
  return (
    <section className="wolf-engineering" aria-labelledby="we-title" id="wolf-engineering" tabIndex={-1}>
      <div className="we-heading">
        <div className="knee-panel__eyebrow">WOLF V1.1 / Engineering study</div>
        <h2 id="we-title">Materials &amp; mechanical loads</h2>
      </div>
      <div className="we-grid">
        <div className="we-build">
          <div className="knee-panel__eyebrow">Component record</div>
          <div className="we-pick">
            <select aria-label="Study component" value={part.id} onChange={e => {
              const id = e.target.value as WolfId;
              choose(id);
              setView(undefined);
            }}>
              {wolfGroups.map(g => <option key={g.id} value={g.id}>{g.label} × {g.count}</option>)}
            </select>
            {inspect && <button onClick={inspect}>Isolate in CAD ↑</button>}
          </div>
          <h3>{data.infill ? 'Polymaker PolySonic PLA' : 'Eaglepower 8318 · 100 KV'}</h3>
          <div className="we-spec">{data.infill ? 'FDM · ' + data.infill + '% gyroid' + (data.infill === 15 ? ' (guide default)' : '') + ' · 6 walls' : 'Purchased assembly · Internal grades unspecified'}</div>
          <p>{data.process}</p>
          <h3>Load path</h3><p>{data.load}</p>
          <h3>What to inspect</h3><p>{data.check}</p>
          <LinkOut href={wolfGuide}>V1.1 build guide · pp. 4–20</LinkOut>
          <details>
            <summary>Print settings and material limits</summary>
            <p>The guide specifies a Bambu Lab P1S, 0.16 mm layers, a 0.20 mm first layer, six walls and gyroid infill. The sun, planets and two toothed rings use 50% infill. Other printed parts follow the 15% default unless overridden. SLS nylon and CNC are alternatives outside this build.</p>
            <p>Polymaker reports typical tensile strengths of 46.0 MPa in XY and 37.3 MPa in Z for classic-speed 0.20 mm coupons. Heat deflection is 52 °C at 1.8 MPa. Neither test defines a safe gear load or motor temperature.</p>
            <LinkOut href={wolfRefs.pla}>PLA data sheet</LinkOut> · <LinkOut href={wolfRefs.bearing}>Bearing assembly</LinkOut>
          </details>
        </div>
        <div className="we-analysis">
          <div className="knee-panel__eyebrow">Calculated loads / Static model</div>
          <div role="group" aria-label="Load study" className="we-modes">
            <button aria-pressed={!bearings} onClick={() => setBearings(false)}>Gear forces</button>
            <button aria-pressed={bearings} onClick={() => setBearings(true)}>Bearing reactions</button>
          </div>
          <div hidden={bearings}><GearForces /></div>
          <div hidden={!bearings}><BearingReactions /></div>
        </div>
      </div>
      <div className="we-evidence">
        <h3>What the tests establish</h3>
        <p>Anthrobotics reports about <b>40.8 N·m</b> at 10 A and 30 V on a PLA prototype. The V1.2 release links a <b>90 N·m peak</b> to revised bearing rings. The V1.1 figures of 80 N·m continuous and 120 N·m peak are theoretical. Test duration and temperature history are missing. Use these values for comparison only.</p>
        <LinkOut href={wolfRefs.tests}>Prototype tests</LinkOut> · <LinkOut href={wolfRefs.revision}>V1.2 bearing update</LinkOut>
      </div>
    </section>
  );
}
