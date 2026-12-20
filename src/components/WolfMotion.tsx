import { memo, Suspense, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { DoubleSide, Group, Mesh, MeshStandardMaterial } from 'three';
import { toothBand } from '../data/wolfSection';
import { wolfModel, wolfPrintFiles, wolfRelease } from '../data/wolf';
import { driveBody, pitchRadius, planetCenter, toothPitch, turn, wolfGuide, wolfPose, wolfReduction } from '../data/wolfMotion';

type DriveProps = {
  inputRef: RefObject<number>;
  held: RefObject<boolean>;
  rpm: number;
  tracking: boolean;
  profiles: boolean;
  report: (radians: number) => void;
  revision: number;
};

const amber = '#ffbc52';
const aqua = '#5cf2d5';
const coral = '#ff8674';

// These narrow index marks are visual aids, separate from the downloadable CAD.
function IndexMark({ x, z, width, color }: { x: number; z: number; width: number; color: string }) {
  return (
    <mesh position={[x, 0, z]}>
      <boxGeometry args={[width, 0.0032, 0.0007]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

function GearProfile({ mesh, color }: { mesh: Mesh; color: string }) {
  const { positions, indices } = useMemo(() => toothBand(mesh), [mesh]);
  return (
    <mesh position-z={0.016}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="index" args={[indices, 1]} />
      </bufferGeometry>
      <meshBasicMaterial color={color} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function DriveTrain({ inputRef, held, rpm, tracking, profiles, report, revision }: DriveProps) {
  const { scene } = useGLTF(wolfModel);
  const { size, invalidate } = useThree();
  const rotor = useRef<Group>(null);
  const output = useRef<Group>(null);
  const orbit = useRef<Group>(null);
  const frame = useRef<Group>(null);
  const sinceReport = useRef(0);
  const restart = useRef(true);
  const bodies = useMemo(() => {
    const groups = { input: [] as Mesh[], output: [] as Mesh[], fixed: [] as Mesh[], planet: [] as Mesh[] };
    for (const mesh of scene.children) {
      if (!(mesh instanceof Mesh)) throw Error('Expected WOLF mesh');
      const body = driveBody(mesh.userData.source, mesh.userData.category);
      if (body !== 'hidden') groups[body].push(mesh);
    }
    return groups;
  }, [scene]);

  useEffect(() => {
    restart.current = true;
    invalidate();
  }, [rpm, revision, tracking, invalidate]);

  useFrame((_, delta) => {
    // Demand rendering sleeps while paused. Never apply the whole idle interval on resume.
    if (rpm && !held.current && !restart.current) inputRef.current += Math.min(delta, 0.1) * turn * rpm / 60;
    const pose = wolfPose(inputRef.current);
    rotor.current!.rotation.z = pose.input;
    output.current!.rotation.z = pose.output;
    frame.current!.rotation.z = tracking ? -pose.orbit : 0;
    orbit.current!.rotation.z = pose.orbit;
    for (const pivot of orbit.current!.children) pivot.rotation.z = pose.spin - pose.orbit;
    sinceReport.current += delta;
    if (restart.current || sinceReport.current >= 0.08) {
      report(inputRef.current);
      sinceReport.current = 0;
    }
    restart.current = false;
    if (rpm) invalidate();
  });

  const draw = (child: Mesh) => {
    if (!(child.material instanceof MeshStandardMaterial)) throw Error('Expected WOLF material');
    const id = child.userData.category;
    if (profiles) {
      if (id === 'sun') return <GearProfile key={child.name} mesh={child} color={amber} />;
      if (child.userData.source === 'internal-ring-gear-A') return <GearProfile key={child.name} mesh={child} color={coral} />;
      if (id !== 'rotor' && id !== 'magnets' && id !== 'stator' && id !== 'poles') return null;
    }
    const color = id === 'rotor' ? '#e5a041' : id === 'rings' ? '#c9796a' : child.material.color;
    return (
      <mesh key={child.name} geometry={child.geometry} position={child.position} quaternion={child.quaternion}>
        <meshStandardMaterial color={color} metalness={0.22} roughness={0.46} />
      </mesh>
    );
  };
  const scale = profiles ? Math.min(size.width / 0.049, size.height / 0.048) :
    Math.min(size.width / (tracking ? 0.079 : 0.225), size.height / (tracking ? 0.069 : 0.227));
  return (
    <group scale={scale} rotation={tracking ? [0, 0, 0] : [-0.29, -0.15, 0]}>
      <group position={[tracking ? -pitchRadius : 0, 0, -0.011]}>
        <group ref={frame}>
          {bodies.fixed.map(draw)}
          <group ref={rotor}>
            {bodies.input.map(draw)}
            <group rotation-z={Math.PI / 2}><IndexMark x={0.044} z={0.0279} width={0.011} color={amber} /></group>
          </group>
          <group ref={output}>
            {bodies.output.map(draw)}
            <group rotation-z={Math.PI / 2}><IndexMark x={profiles ? 0.077 : 0.087} z={0.0226} width={profiles ? 0.003 : 0.019} color="#ffdfce" /></group>
          </group>
          <group ref={orbit}>
            {bodies.planet.map(child => {
              const name = child.userData.source;
              const center = planetCenter(name);
              return (
                <group key={name} position={center}>
                  {profiles ? <GearProfile mesh={child} color={name === 'planet-12' ? aqua : '#4a9d9c'} /> :
                  <mesh geometry={child.geometry} position={[-center[0], -center[1], 0]}>
                    <meshStandardMaterial color={name === 'planet-12' ? aqua : '#4a9d9c'} metalness={0.19} roughness={0.48} />
                  </mesh>}
                  {name === 'planet-12' && <IndexMark x={0.0097} z={profiles ? 0.0166 : 0.0345} width={0.0035} color="#ffffff" />}
                </group>
              );
            })}
          </group>
        </group>
      </group>
    </group>
  );
}

const MotionCanvas = memo(function MotionCanvas({ controlsRef, ...props }: DriveProps & { controlsRef: RefObject<ComponentRef<typeof OrbitControls> | null> }) {
  return (
    <Canvas orthographic camera={{ position: [0, 0, 1100], near: 1, far: 4000, zoom: 1 }}
      dpr={[1, 1.5]} frameloop="demand">
      <hemisphereLight args={['#f5f9ff', '#697999', 1.35]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <directionalLight position={[-5, 1, -3]} color="#c0ddff" intensity={3} />
      <directionalLight position={[-2, -4, 3]} color="#ffdfc8" intensity={0.8} />
      <DriveTrain {...props} />
      <OrbitControls ref={controlsRef} enableRotate={!props.profiles} enablePan={false} minZoom={0.65} maxZoom={5} />
    </Canvas>
  );
});

function degrees(angle: number) {
  const n = Math.round(angle * 36000 / turn) / 100;
  return (n > 0 ? '+' : '') + n.toFixed(2) + '°';
}

export default function WolfMotion({ tabs }: { tabs: ReactNode }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inputRef = useRef(0);
  // Stop the previous canvas frame synchronously, before React commits the new rpm.
  const held = useRef(false);
  const [reading, report] = useState(0);
  const [revision, refresh] = useState(0);
  const [tracking, track] = useState(false);
  const [showProfiles, setProfiles] = useState(true);
  const profiles = tracking && showProfiles;
  const [reverse, setReverse] = useState(false);
  const [speed, setSpeed] = useState(6);
  const [playing, play] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(true);
  const pose = wolfPose(reading);
  const sign = reverse ? -1 : 1;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const seek = (angle: number) => {
    held.current = true;
    play(false);
    inputRef.current = angle;
    report(angle);
    refresh(value => value + 1);
  };
  const reset = () => {
    seek(0);
    setReverse(false);
    setSpeed(6);
    setProfiles(true);
    track(false);
    controls.current?.reset();
  };

  return (
    <div className="cad-grid wolf-motion">
      <div className="cad-view">
        <div className="cad-toolbar">{tabs}<button onClick={reset}>Reset</button></div>
        <div className="cad-stage" ref={stage} role="region" aria-label="WOLF gear motion">
          <Suspense fallback={<div className="cad-loading" role="status">Loading WOLF drive…</div>}>
            <MotionCanvas inputRef={inputRef} held={held} rpm={playing && visible ? speed * sign : 0} tracking={tracking}
              profiles={profiles} revision={revision} report={report} controlsRef={controls} />
          </Suspense>
          {tracking && <button className="wolf-track wolf-section-toggle" aria-pressed={profiles}
            onClick={() => { controls.current?.reset(); setProfiles(!showProfiles); }}>
            {profiles ? 'Show 3D' : 'Tooth profiles'}
          </button>}
          <button className="wolf-track" aria-pressed={tracking}
            onClick={() => { controls.current?.reset(); track(!tracking); }}>
            {tracking ? 'Full drive' : 'Track planet'}
          </button>
          <span className="cad-hint">{profiles ? 'Tooth profiles · Z = 16 mm · Orbiting view' : tracking ? 'Orbiting view · Planet 12 centered' : 'Drag to orbit · Scroll or pinch to zoom'}</span>
        </div>
        <div className="wolf-transport" role="group" aria-label="Motion controls">
          <button className="wolf-play" onClick={() => { held.current = playing; play(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
          <button aria-pressed={reverse} onClick={() => setReverse(!reverse)}>Reverse</button>
          <label>Input
            <select aria-label="Rotor speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
              {[1, 3, 6, 12].map(value => <option key={value} value={value}>{value} rpm</option>)}
            </select>
          </label>
          <button onClick={() => seek(inputRef.current + sign * toothPitch)}>Step 1 tooth</button>
          <button onClick={() => seek(inputRef.current + sign * turn)}>Step 1 turn</button>
        </div>
      </div>
      <aside className="cad-info">
        <div className="knee-panel__eyebrow">Ideal kinematics · Fixed end plates</div>
        <h2>Drive motion</h2>
        <dl aria-live="off">
          <div><dt><i style={{ background: amber }} />Rotor &amp; sun</dt><dd>{degrees(pose.input)}</dd></div>
          <div><dt><i style={{ background: aqua }} />Planet spin</dt><dd>{degrees(pose.spin)}</dd></div>
          <div><dt><i className="wolf-orbit" />Planet orbit</dt><dd>{degrees(pose.orbit)}</dd></div>
          <div><dt><i style={{ background: coral }} />Output ring</dt><dd>{degrees(pose.output)}</dd></div>
        </dl>
        <p>Follow the white mark on the bright planet. It spins opposite the rotor while its center travels with the rotor. Angles use the fixed frame.</p>
        <div className="wolf-ratio">
          <strong>{wolfReduction.toFixed(1)}:1 · Reverse output</strong>
          <p>One rotor turn moves the output −11.43°. The STEP assembly and printable parts agree. Anthrobotics lists 34:1. Hardware verification is pending.</p>
        </div>
        <p className="cad-note">{profiles ? 'Colored bands trace the tooth outlines at one axial plane. Their inner and outer web edges are simplified.' :
            'Rear cover and bearings are hidden. The index marks are visual guides. Playback speed is illustrative.'}</p>
      </aside>
    </div>
  );
}

export function MotionEvidence() {
  return (
    <details className="wolf-evidence">
      <summary>31.5:1 or 34:1? Check the gear ratio</summary>
      <p><strong>Two independent counts agree.</strong> The STEP assembly and the original STL print files have a 96-tooth sun, 156-tooth fixed plates and 144-tooth output rings. Each of the 12 planets has 24 teeth on both its middle and end sections.</p>
      <p>During one orbit of the planet centers, the planets roll past 156 fixed teeth. The sun turns 1 + 156/96 = 2.625 times. The output ring falls behind by 12 tooth pitches, or 12/144 of a turn. That gives 2.625 × 12 = 31.5 rotor turns per reverse output turn.</p>
      <table>
        <caption>After one rotor turn with both end plates fixed</caption>
        <thead><tr><th scope="col">Ratio</th><th scope="col">Output</th><th scope="col">Tooth overlap in sampled pairs</th></tr></thead>
        <tbody>
          <tr><th scope="row">31.5:1 · CAD</th><td>−11.43°</td><td>0 of 24</td></tr>
          <tr><th scope="row">34:1 · Guide</th><td>−10.59°</td><td>24 of 24</td></tr>
        </tbody>
      </table>
      <p>Forcing only the rings to follow 34:1 shifts them by 0.84°, about a third of a tooth pitch. Their profiles then overlap all 12 planets on both rings in the sampled sections. This checks geometry only.</p>
      <p>Anthrobotics already listed 34:1 in V1.0 and reported unchanged gearing in V1.1. We found no published derivation or paired shaft measurements to explain the discrepancy. The negative angles indicate reversal in the model.</p>
      <a href={wolfGuide} target="_blank" rel="noreferrer">Assembly guide ↗</a>{' · '}
      <a href={wolfPrintFiles} target="_blank" rel="noreferrer">Printable gears ↗</a>{' · '}
      <a href={wolfRelease} target="_blank" rel="noreferrer">V1.1 release notes ↗</a>
    </details>
  );
}
