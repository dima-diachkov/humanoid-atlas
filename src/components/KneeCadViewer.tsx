import { Suspense, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, Matrix4, Mesh, Vector3 } from 'three';
import { Link } from 'react-router-dom';
import { materialDependencies } from '../data/kneeDrive';
import { flexionRadians, liteFolder, liteGlb, liteLinks, liteUrdf, maxFlexion, type LiteLink } from '../data/liteKnee';
import SceneBoundary from './SceneBoundary';
import { canRender3D } from './webGLSupport';
import './KneeCadViewer.css';

type Pose = { angle: number; exploded: boolean };
type Inspection = Pose & { selected: LiteLink; select: (part: LiteLink) => void; close: boolean };

function PitchGuide({ pitch, angle }: { pitch: number; angle: number }) {
  // Put the measurement plane just outside the left face of the joint, in metres.
  const radial = (a: number, radius: number): [number, number, number] =>
    [radius * Math.sin(a), -radius * Math.cos(a), 0.064];
  const arc = Array.from({ length: 49 }, (_, i) => radial(pitch * i / 48, 0.078));
  return (
    <group>
      <Line points={[[0, 0, -0.105], [0, 0, 0.105]]} color="#fff4d4" lineWidth={2} />
      <Line points={[radial(0, 0.1), radial(0, 0), radial(pitch, 0.1)]}
        color="#f4fcff" dashed dashSize={0.006} gapSize={0.004} lineWidth={1.5} />
      {angle > 0 && <Line points={arc} color="#ffd18d" lineWidth={2.5} />}
      <Html center position={[0, 0, 0.105]} zIndexRange={[4, 1]}><span className="cad-measure">+Y</span></Html>
      <Html center position={radial(pitch / 2, 0.092)} zIndexRange={[4, 1]}><span className="cad-measure">{angle}°</span></Html>
    </group>
  );
}

function Assembly({ angle, exploded, selected, select, close }: Inspection) {
  const { nodes } = useGLTF(liteGlb);
  const { width, height } = useThree(state => state.size);
  const pitch = flexionRadians(angle);
  const gap = exploded ? 0.145 : 0;
  // Fit in metres before mapping to the orthographic viewport. Never mutate the cached GLB.
  const layout = useMemo(() => {
    const bounds = new Box3();
    const parts = liteLinks.map((link, index) => {
      const mesh = nodes[link.id];
      if (!(mesh instanceof Mesh)) throw new Error('Missing link ' + link.id);
      const rotation = index === 0 ? 0 : pitch;
      const transform = new Matrix4().makeRotationZ(rotation)
        .multiply(new Matrix4().makeTranslation(0, (1 - index) * gap, 0));
      bounds.union(new Box3().setFromObject(mesh).applyMatrix4(transform));
      return { link, geometry: mesh.geometry, rotation };
    });
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3()).negate();
    const fit = Math.min(width / (size.x + 0.08), height / (size.y + 0.08));
    return { parts, center, fit };
  }, [nodes, pitch, gap, width, height]);

  return (
    <group scale={close ? Math.min(width, height) / 0.26 : layout.fit * 0.93}>
      <group position={close ? [0, 0, 0] : layout.center}>
        {close && <PitchGuide pitch={pitch} angle={angle} />}
        {layout.parts.map(({ link, geometry, rotation }, index) => (
          <group key={link.id} rotation-z={rotation}>
            <group position-y={(1 - index) * gap}>
              <mesh geometry={geometry} onClick={event => {
                event.stopPropagation();
                if (event.delta < 5) select(link);
              }}>
                <meshStandardMaterial color={link.color} metalness={0.22} roughness={0.46}
                  emissive={link.color} emissiveIntensity={selected === link ? 0.14 : 0} />
              </mesh>
              {!close && <Html center position={[...link.anchor]} zIndexRange={[4, 1]}>
                <button className="cad-pin" aria-label={'Inspect ' + link.label} aria-pressed={link === selected}
                  onClick={() => select(link)}>{index + 1}</button>
              </Html>}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function SideDiagram({ angle, exploded }: Pose) {
  const gap = exploded ? 100 : 0;
  return (
    <div className="cad-diagram">
      <svg viewBox="-200 -355 700 850" role="img" aria-label={'Side diagram of left knee at ' + angle + ' degrees'}>
        <path d={'M0 ' + (-205 - gap) + ' V0'} stroke={liteLinks[0].color} strokeWidth="66" />
        <g transform={'rotate(' + -angle + ')'}>
          <path d={'M0 ' + (80 + gap) + ' v260'} stroke={liteLinks[2].color} strokeWidth="53" />
          <path d="M0 0 V80" stroke={liteLinks[1].color} strokeWidth="58" />
          <circle r="43" fill="#192b3a" stroke={liteLinks[1].color} strokeWidth="15" />
        </g>
      </svg>
      <span>3D unavailable · schematic side view</span>
    </div>
  );
}

export default function KneeCadViewer() {
  const [selected, select] = useState<LiteLink>(liteLinks[1]);
  const [angle, setAngle] = useState(65);
  const [exploded, setExploded] = useState(false);
  const [close, setClose] = useState(false);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const material = materialDependencies.find(item => item.id === selected.materialId)!;
  const fallback = <SideDiagram angle={angle} exploded={exploded} />;
  const reset = () => {
    controls.current?.reset();
    setClose(false);
    setExploded(false);
    setAngle(65);
    select(liteLinks[1]);
  };

  return (
    <section className="cad-study">
      <header>
        <div><div className="knee-panel__eyebrow">Knee joint drive / CAD study 01</div>
          <h1>Berkeley Humanoid Lite V2</h1></div>
        <a href={liteGlb} download>Download GLB ↓</a>
      </header>
      <div className="cad-grid">
        <div className="cad-view">
          <div className="cad-toolbar">
            <div role="group" aria-label="Assembly view">
              <button aria-pressed={!exploded} onClick={() => { setExploded(false); setClose(false); }}>Assembly</button>
              <button aria-pressed={exploded} onClick={() => { setExploded(true); setClose(false); }}>Exploded</button>
            </div>
            {canRender3D && <button aria-pressed={close} onClick={() => { setClose(!close); setExploded(false); }}>Close-up</button>}
            <button onClick={reset}>Reset</button>
          </div>
          <div className="cad-stage" role="region" aria-label="Berkeley left knee model">
            <SceneBoundary fallback={fallback}>
              {canRender3D ? <Suspense fallback={<div className="cad-loading" role="status">Loading CAD geometry…</div>}>
                <Canvas orthographic camera={{ position: [365, 215, 1000], near: 1, far: 4000, zoom: 1 }}
                  dpr={[1, 2]} frameloop="demand" fallback={fallback}>
                  <hemisphereLight args={['#f5fbff', '#697999', 1.65]} />
                  <directionalLight position={[4, 6, 5]} intensity={2.25} />
                  <directionalLight position={[-5, 2, -3]} color="#a8d7ff" intensity={3.1} />
                  <directionalLight position={[-2, -4, 4]} color="#ffdfc8" intensity={0.7} />
                  <Assembly {...{ angle, exploded, close, selected, select }} />
                  <OrbitControls ref={controls} enablePan={false} minZoom={0.5} maxZoom={5} />
                </Canvas>
                <span className="cad-hint">Drag to orbit · Scroll or pinch to zoom</span>
              </Suspense> : fallback}
            </SceneBoundary>
          </div>
          <div className="cad-angle">
            <label htmlFor="knee-pitch">Knee flexion</label>
            <input id="knee-pitch" type="range" min="0" max={maxFlexion} value={angle}
              aria-valuetext={angle + ' degrees'} onChange={event => setAngle(Number(event.target.value))} />
            <output htmlFor="knee-pitch">{angle}°</output>
          </div>
        </div>
        <aside className="cad-info">
          <div className="knee-panel__eyebrow">Left leg / 03 links</div>
          <h2>Inspect a link</h2>
          <div className="cad-parts" role="group" aria-label="Select a CAD link">
            {liteLinks.map((part, index) => (
              <button key={part.id} aria-pressed={part === selected} onClick={() => select(part)}>
                <span style={{ background: part.color }}>{index + 1}</span>{part.label}
                <small>{part.mass.toFixed(2)} kg</small>
              </button>
            ))}
          </div>
          <code>{selected.id}</code>
          <p>{selected.description}</p>
          <a href={liteFolder.replace('/tree/', '/blob/') + '/meshes/visual/' + selected.id + '_visual.stl'}
            target="_blank" rel="noreferrer">View original STL ↗</a>
          <dl>
            <div><dt>Pitch range</dt><dd>0–{maxFlexion}°</dd></div>
            <div><dt>Axis in URDF</dt><dd>+Y</dd></div>
            <div><dt>Mesh bounds</dt><dd>{selected.boundsMm.join(' × ')} mm</dd></div>
          </dl>
          <p className="cad-note">{exploded ? 'Gaps are added for inspection. Reassemble to see the source offsets.' :
            'Masses come from the URDF. Bounds are rounded at zero flexion.'}</p>
        </aside>
      </div>
      <footer>
        <div>
          <h3>Geometry and motion</h3>
          <p>These simplified Onshape exports show the external geometry of the lite variant.
            The model omits gearbox internals. Joint limits describe the simulation.</p>
          <p><Link to="#actuator">Inspect a separate drive · WOLF V1.1 →</Link></p>
          <a href={liteFolder} target="_blank" rel="noreferrer">CAD files ↗</a>{' · '}
          <a href={liteUrdf} target="_blank" rel="noreferrer">Robot description ↗</a>{' · '}
          <a href="/models/Lite-LICENSE.txt" target="_blank" rel="noreferrer">MIT license</a>
        </div>
        <div>
          <h3>{material.name}</h3>
          <p>Colors identify links. The export does not specify material grades or manufacturing processes for this assembly.</p>
          <Link to="#materials">Explore general material and process options →</Link>
        </div>
      </footer>
    </section>
  );
}
