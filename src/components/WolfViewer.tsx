import { Suspense, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { DoubleSide, Euler, Mesh, Plane, Vector3 } from 'three';
import { Link } from 'react-router-dom';
import { openFace, spread, wolfCount, wolfGroups, wolfLicense, wolfModel, wolfSpec, wolfStep, type WolfGroup, type WolfId } from '../data/wolf';
import WolfEngineering from './WolfEngineering';
import WolfMotion, { MotionEvidence } from './WolfMotion';
import SceneBoundary from './SceneBoundary';
import { canRender3D } from './webGLSupport';
import './KneeCadViewer.css';
import './WolfViewer.css';
import './WolfMotion.css';

const modes = ['Motion', 'Open', 'Assembled', 'Section', 'Exploded'] as const;
type Mode = typeof modes[number];
type View = {
  mode: Mode; selection: WolfGroup; isolated: boolean; gap: number; cut: number;
  inspect: (id: WolfId) => void;
};

function WolfAssembly({ mode, selection, isolated, gap, cut, inspect }: View) {
  const { scene } = useGLTF(wolfModel);
  const { width, height } = useThree(state => state.size);
  const meshes = useMemo(() => scene.children.map(child => {
    if (!(child instanceof Mesh)) throw Error('Expected a WOLF mesh');
    const id = child.userData.category as WolfId;
    const source = child.userData.source as string;
    return { child, id, source, offset: spread(child.name, id) };
  }), [scene]);
  const exploded = mode === 'Exploded' && !isolated;
  const section = mode === 'Section' && !isolated;
  const rotation = useMemo(() => exploded ? new Euler(-0.3, 1.06, 0) :
    section ? new Euler(-0.95, -0.22, 0) : new Euler(-0.49, -0.27, 0.1), [exploded, section]);
  const fraction = exploded ? gap / 100 : 0;
  const fit = section ? Math.min(width / 238, height / 194) :
    Math.min(width / (245 + 324 * fraction), height / (235 + 65 * fraction));
  const size = isolated && ['mount', 'rotor', 'magnets', 'sun', 'stator', 'poles', 'encoder'].includes(selection.id)
    ? Math.min(width, height) / (selection.id === 'encoder' || selection.id === 'stator' ? 85 : 128) : fit;
  const planes = useMemo(() => section
    ? [new Plane(new Vector3(0, 1, 0).applyEuler(rotation), -cut * size)] : [], [section, cut, rotation, size]);

  return (
    <group rotation={rotation} scale={size * 1000}>
      <group position-z={-0.0135 - fraction * 0.024}>
        {meshes.map(({ child, id, source, offset }) => {
          if (isolated ? selection.id !== id : mode === 'Open' && !openFace(source)) return null;
          const active = selection.id === id;
          const color = child.material.color;
          return (
            <mesh key={child.name} geometry={child.geometry} quaternion={child.quaternion}
              position={[child.position.x, child.position.y, child.position.z + offset * fraction / 1000]}
              onClick={event => {
                if (event.delta >= 5 || planes.some(p => p.distanceToPoint(event.point) < 0)) return;
                event.stopPropagation();
                inspect(id);
              }}>
              <meshStandardMaterial color={color} metalness={0.28} roughness={0.44}
                emissive={color} emissiveIntensity={active && !isolated ? 0.32 : 0}
                clippingPlanes={planes} side={DoubleSide} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Fallback() {
  return (
    <div className="wolf-fallback">
      <strong>Interactive 3D unavailable</strong>
      <p>Use the parts list or download the assembly to inspect it in a CAD viewer.</p>
      <a href={wolfStep} target="_blank" rel="noreferrer">Original STEP ↗</a>
    </div>
  );
}

export default function WolfViewer() {
  const [mode, setMode] = useState<Mode>(canRender3D ? 'Motion' : 'Open');
  const [gap, setGap] = useState(85);
  const [cut, setCut] = useState(0);
  const [selection, select] = useState<WolfGroup>(wolfGroups[1]);
  const [isolated, isolate] = useState(false);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [failed, setFailed] = useState(false);
  const available = canRender3D && !failed;
  const changeMode = (next: Mode) => {
    setMode(next);
    isolate(false);
    controls.current?.reset();
  };
  const reset = () => {
    changeMode('Open');
    setGap(85);
    setCut(0);
    select(wolfGroups[1]);
  };
  const inspect = (id: WolfId) => select(wolfGroups.find(part => part.id === id)!);
  const jump = (id: string) => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  };
  const sections = mode === 'Section';
  const fallback = <Fallback />;
  const tabs = (
    <div role="group" aria-label="Actuator view">
      {modes.map(item => <button key={item} aria-pressed={!isolated && mode === item}
        onClick={() => changeMode(item)}>{item}</button>)}
    </div>
  );
  return (
    <section className="cad-study wolf" id="wolf-viewer" tabIndex={-1}>
      <header>
        <div>
          <div className="knee-panel__eyebrow">Actuator CAD / Study 02 · Anthrobotics</div>
          <h1>WOLF V1.1</h1>
          <p>Wolfrom planetary drive · Independent example, separate from the <Link to="#cad">Berkeley knee</Link>.</p>
        </div>
        <div className="we-actions">
          <button onClick={() => jump('wolf-engineering')}>Materials &amp; loads ↓</button>
          <a href={wolfModel} download>Download GLB ↓</a>
        </div>
      </header>
      {available && mode === 'Motion' ? (
        <SceneBoundary fallback={fallback} onError={() => setFailed(true)}>
          <WolfMotion tabs={tabs} />
        </SceneBoundary>
      ) : <div className="cad-grid">
        <div className="cad-view">
          {available && <div className="cad-toolbar">
            {tabs}
            <button onClick={reset}>Reset</button>
          </div>}
          <div className="cad-stage" role="region" aria-label="WOLF V1.1 actuator">
            {available ? <SceneBoundary fallback={fallback} onError={() => setFailed(true)}>
              <Suspense fallback={<div className="cad-loading" role="status">Loading {wolfCount} CAD parts…</div>}>
                <Canvas orthographic camera={{ position: [0, 0, 1100], near: 1, far: 4000, zoom: 1 }}
                  onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
                  dpr={[1, 1.75]} frameloop="demand" fallback={fallback}>
                  <hemisphereLight args={['#f5f9ff', '#697999', 1.4]} />
                  <directionalLight position={[3, 6, 4]} intensity={2.2} />
                  <directionalLight position={[-5, 1, -3]} color="#c0ddff" intensity={3} />
                  <directionalLight position={[-2, -4, 3]} color="#ffdfc8" intensity={0.8} />
                  <WolfAssembly {...{ mode, selection, isolated, gap, cut, inspect }} />
                  <OrbitControls ref={controls} enablePan={false} minZoom={0.5} maxZoom={6} />
                </Canvas>
                <span className="cad-hint">Drag to orbit · Scroll or pinch to zoom</span>
              </Suspense>
            </SceneBoundary> : fallback}
          </div>
          {available && (!isolated && (sections || mode === 'Exploded') ?
            <div className="cad-angle">
              <label htmlFor="wolf-range">{sections ? 'Cut plane' : 'Spacing'}</label>
              <input id="wolf-range" type="range" min={sections ? -95 : 0} max={sections ? 95 : 100}
                value={sections ? cut : gap} onChange={event => (sections ? setCut : setGap)(Number(event.target.value))} />
              <output htmlFor="wolf-range">{sections ? cut + ' mm' : gap + '%'}</output>
            </div> :
            <div className="wolf-caption">{isolated ? 'Isolated · ' + selection.label :
              mode === 'Open' ? 'Back plate, encoder mounts, motor mount plate and outer ring B hidden.' : 'Original STEP positions · Select a visible part to inspect it.'}</div>)}
        </div>
        <aside className="cad-info">
          <div className="knee-panel__eyebrow">{wolfGroups.length} groups / {wolfCount} bodies</div>
          <h2>{available ? 'Inspect a group' : 'Component list'}</h2>
          <div className="wolf-groups" role="group" aria-label="Actuator components">
            {wolfGroups.map(part => (
              <button key={part.id} aria-pressed={part === selection} onClick={() => {
                select(part);
                if (available) {
                  controls.current?.reset();
                  isolate(!(isolated && part === selection));
                }
              }}>
                <span style={{ background: part.color }} />{part.label}<small>{part.count}</small>
              </button>
            ))}
          </div>
          <div className="wolf-selection">
            <span>{selection.family}</span>
            <h3>{selection.label} × {selection.count}</h3>
            <p>{selection.note}</p>
            <button className="we-jump" onClick={() => jump('wolf-engineering')}>Material &amp; load path ↓</button>
            {available && <button aria-pressed={isolated} onClick={() => { controls.current?.reset(); isolate(!isolated); }}>
              {isolated ? 'Return to ' + mode.toLowerCase() + ' view' : 'Isolate ' + selection.label.toLowerCase()}
            </button>}
          </div>
        </aside>
      </div>}
      <MotionEvidence />
      <WolfEngineering part={selection} choose={inspect} inspect={available ? () => {
        changeMode('Assembled');
        isolate(true);
        jump('wolf-viewer');
      } : undefined} />
      <footer>
        <div><h3>WOLF V1.1 specifications</h3>
          <p>Anthrobotics lists a nominal 34:1 reduction, 202.3 mm diameter and 67 mm height. The GLB measures about 202.17 mm across and 67 mm high. Use the original CAD for fit checks.</p>
          <p>The bill of materials specifies an Eaglepower 8318 100 KV motor and printed gearing. Display colors identify groups. The export omits some fasteners and electronics.</p>
          <a href={wolfSpec} target="_blank" rel="noreferrer">Versioned specifications &amp; parts list ↗</a>
        </div>
        <div><h3>CAD source and reuse</h3>
          <p>WOLF by Anthrobotics, inspired by Robin Fröjd’s RFX gearbox. Humanoid Atlas converted the STEP geometry, grouped and colored the parts, and compressed the assembly. The adaptation retains the original license.</p>
          <a href={wolfStep} target="_blank" rel="noreferrer">Original STEP ↗</a>{' · '}
          <a href={wolfLicense} target="_blank" rel="noreferrer">CC BY-SA 4.0 notice</a>
        </div>
      </footer>
    </section>
  );
}
