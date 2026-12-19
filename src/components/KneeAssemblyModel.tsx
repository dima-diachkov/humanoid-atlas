import { Component, useMemo, useState, type ReactNode } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Quaternion, Shape, Vector3 } from 'three';
import { kneeSources, type KneeArchitectureId } from '../data/kneeDrive';
import KneeDiagram from './KneeDiagram';
import { rotaryLayouts, rotaryMotion } from './kneeMotion';
import './KneeAssemblyModel.css';

const linearParts = {
  motor: { name: 'Motor', description: 'Turns the screw. The rear clevis pins the drive to the thigh and lets it tilt as the joint moves.', source: 'src-ewellix-casm' },
  screw: { name: 'Screw and rod', description: 'The screw converts motor rotation into axial travel. The rod extends or retracts along the line between the two mounting pins.', source: 'src-ewellix-casm' },
  lever: { name: 'Shank lever', description: 'Transfers rod force to the shank. The perpendicular distance from the knee axis to the rod determines the lever arm at each angle.', source: 'src-humanoid-parallel' },
  bearing: { name: 'Knee pivot', description: 'Supports the thigh and shank at their common axis and allows the shank to rotate. Bearing selection depends on joint loads and packaging.', source: 'src-humanoid-parallel' },
} as const;

const highRatioParts = {
  motor: { name: 'Motor', description: 'The coaxial motor drives the wave generator. A large reduction converts many motor turns into a smaller knee rotation.', source: 'src-harmonic-fha-mini' },
  transmission: { name: 'Strain-wave reducer', description: 'An elliptical wave generator deflects the flexible spline inside the fixed circular spline. Their tooth-count difference produces the reduction. This view simplifies the tooth contact and flexing.', source: 'src-harmonic-fha-mini' },
  output: { name: 'Output flange', description: 'The flexspline drives the coaxial output flange, which is attached to the shank in this assembly.', source: 'src-harmonic-fha-mini' },
  bearing: { name: 'Knee bearing', description: 'The output bearing supports the rotating flange and transfers external loads to the housing.', source: 'src-harmonic-fha-mini' },
} as const;

const qddParts = {
  motor: { name: 'Torque motor', description: 'A wide motor provides more of the output torque directly, allowing the drive to use a lower reduction ratio.', source: 'src-mit-cheetah' },
  transmission: { name: 'Planetary stage', description: 'The motor drives the sun gear. The planets orbit inside a fixed ring and drive the carrier. The gear layout here is an illustrative 4:1 stage.', source: 'src-mit-cheetah' },
  output: { name: 'Output carrier', description: 'The carrier follows the orbit of the planet gears and turns the output flange and shank.', source: 'src-mit-cheetah' },
  bearing: { name: 'Knee bearing', description: 'A bearing supports the shank-side output at the knee axis and carries external loads into the housing.', source: 'src-mit-cheetah' },
} as const;

const architectureParts = { 'linear-linkage': linearParts, 'high-ratio-rotary': highRatioParts, qdd: qddParts };
function supportsWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

const canRender3D = supportsWebGL();

type Part = keyof typeof linearParts | keyof typeof highRatioParts;
type PartInfo = { name: string; description: string; source: string };
type Point = [number, number, number];

const thighPin = new Vector3(0.52, 1.53, 0);
const shankPin = new Vector3(0.63, -0.5, 0);
const up = new Vector3(0, 1, 0);
const kneeAxis = new Vector3(0, 0, 1);
const metal = '#a3b5c3';
const frame = '#4d6176';
const dark = '#273747';
const accent = '#ffae6c';

function Block({ position, size, color = metal }: { position: Point; size: Point; color?: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={0.45} roughness={0.36} />
    </mesh>
  );
}

function Cylinder({ position, radius, length, color = metal, across = false, sides = 48 }: {
  position: Point; radius: number; length: number; color?: string; across?: boolean; sides?: number;
}) {
  return (
    <mesh position={position} rotation={across ? [Math.PI / 2, 0, 0] : undefined}>
      <cylinderGeometry args={[radius, radius, length, sides]} />
      <meshStandardMaterial color={color} metalness={0.52} roughness={0.33} />
    </mesh>
  );
}

function Rails({ lower }: { lower?: boolean }) {
  const direction = lower ? -1 : 1;
  return (
    <group>
      {[-0.2, 0.2].map((z) => (
        <group key={z}>
          <Block position={[-0.16, direction * 0.91, z]} size={[0.38, 1.68, 0.1]} color={frame} />
          <Block position={[-0.14, direction * 1.22, z + Math.sign(z) * 0.055]} size={[0.18, 0.76, 0.018]} color={metal} />
          <Block position={[-0.13, direction * 0.38, z]} size={[0.55, 0.32, 0.1]} color={frame} />
          {[0.42, 0.73, 1.49].map((y) => (
            <Cylinder key={y} position={[-0.16, direction * y, z + Math.sign(z) * 0.064]} radius={0.042} length={0.032} across sides={6} />
          ))}
        </group>
      ))}
      <Block position={[-0.16, direction * 1.72, 0]} size={[0.38, 0.08, 0.45]} color={dark} />
    </group>
  );
}

type AssemblyProps = {
  angle: number; exploded: boolean; selected: Part; onSelect: (part: Part) => void;
};

function LinearAssembly({ angle, exploded, selected, onSelect }: AssemblyProps) {
  const radians = angle * Math.PI / 180;
  const end = shankPin.clone().applyAxisAngle(kneeAxis, radians);
  const axis = end.clone().sub(thighPin);
  const length = axis.length();
  const rotation = new Quaternion().setFromUnitVectors(up, axis.normalize());
  const select = (part: Part) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(part);
  };
  const finish = (part: Part, base: string) => selected === part ? accent : base;

  return (
    <group>
      <Rails />
      <Block position={[0.19, 1.53, 0]} size={[0.65, 0.22, 0.26]} color={frame} />
      <group rotation={[0, 0, radians]}>
        <Rails lower />
        <group position={[0, 0, exploded ? 0.78 : 0]} onClick={select('lever')}>
          <Block position={[0.28, -0.5, 0]} size={[0.66, 0.22, 0.18]} color={finish('lever', frame)} />
          <Cylinder position={[0.63, -0.5, 0]} radius={0.132} length={0.25} color={finish('lever', metal)} across />
          <Cylinder position={[0.63, -0.5, 0]} radius={0.065} length={0.32} color={dark} across />
        </group>
      </group>
      <group position={[exploded ? -0.55 : 0, 0, 0]} onClick={select('bearing')}>
        <Cylinder position={[0, 0, 0]} radius={0.295} length={0.49} color={finish('bearing', frame)} across />
        <Cylinder position={[0, 0, 0.26]} radius={0.243} length={0.09} color={finish('bearing', metal)} across />
        <Cylinder position={[0, 0, 0.32]} radius={0.122} length={0.065} color={dark} across />
        <Cylinder position={[0, 0, 0]} radius={0.08} length={0.65} color={metal} across />
        {Array.from({ length: 8 }, (_, index) => {
          const theta = index * Math.PI / 4;
          return <Cylinder key={index} position={[Math.cos(theta) * 0.184, Math.sin(theta) * 0.184, 0.318]} radius={0.025} length={0.027} color={dark} across sides={6} />;
        })}
      </group>
      <group position={thighPin} quaternion={rotation}>
        <group position={[exploded ? 0.42 : 0, exploded ? -0.24 : 0, 0]} onClick={select('motor')}>
          <Cylinder position={[0, 0, 0]} radius={0.108} length={0.3} color={metal} across />
          <Cylinder position={[0, 0.26, 0]} radius={0.18} length={0.33} color={finish('motor', dark)} />
          <Cylinder position={[0, 0.11, 0]} radius={0.191} length={0.045} color={finish('motor', metal)} />
          <Cylinder position={[0, 0.43, 0]} radius={0.192} length={0.051} color={finish('motor', metal)} />
          {[0.17, 0.22, 0.27, 0.32, 0.37].map((y) => (
            <Cylinder key={y} position={[0, y, 0]} radius={0.187} length={0.016} color={finish('motor', frame)} />
          ))}
          <Block position={[0, 0.2, 0.185]} size={[0.1, 0.12, 0.075]} color={dark} />
        </group>
        <group position={[exploded ? -0.18 : 0, 0, 0]} onClick={select('screw')}>
          <Cylinder position={[0, 0.68, 0]} radius={0.112} length={0.49} color={finish('screw', frame)} />
          <Cylinder position={[0, 0.91, 0]} radius={0.13} length={0.078} color={finish('screw', metal)} />
          <Cylinder position={[0, (0.72 + length) / 2, 0]} radius={0.061} length={length - 0.72} color={finish('screw', metal)} />
          <Cylinder position={[0, length, 0]} radius={0.091} length={0.27} color={finish('screw', metal)} across />
        </group>
      </group>
    </group>
  );
}

function Ring({ radius, tube, z, color, ghost = false }: { radius: number; tube: number; z: number; color: string; ghost?: boolean }) {
  return (
    <mesh position={[0, 0, z]}>
      <torusGeometry args={[radius, tube, 12, 72]} />
      <meshStandardMaterial color={color} metalness={0.45} roughness={0.35} transparent={ghost} opacity={ghost ? 0.32 : 1} depthWrite={!ghost} />
    </mesh>
  );
}

const gearExtrusion = { depth: 0.1, bevelEnabled: false };

function Gear({ teeth, pitch, color }: { teeth: number; pitch: number; color: string }) {
  const shape = useMemo(() => {
    const outline = new Shape();
    const toothDepth = pitch / teeth;
    for (let point = 0; point < teeth * 4; point += 1) {
      const theta = point * Math.PI / (teeth * 2);
      const onTip = point % 4 === 1 || point % 4 === 2;
      const radius = pitch + toothDepth * (onTip ? 1 : -1.2);
      const x = radius * Math.cos(theta);
      const y = radius * Math.sin(theta);
      if (point === 0) outline.moveTo(x, y);
      else outline.lineTo(x, y);
    }
    outline.closePath();
    return outline;
  }, [pitch, teeth]);

  return (
    <mesh>
      <extrudeGeometry args={[shape, gearExtrusion]} />
      <meshStandardMaterial color={color} metalness={0.4} roughness={0.38} />
    </mesh>
  );
}

function RotaryAssembly({ angle, exploded, selected, onSelect, qdd }: AssemblyProps & { qdd: boolean }) {
  const layout = rotaryLayouts[qdd ? 'qdd' : 'high-ratio-rotary'];
  const { outputAngle, inputAngle } = rotaryMotion(qdd ? 'qdd' : 'high-ratio-rotary', angle);
  const radius = qdd ? 0.69 : 0.37;
  const select = (part: Part) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(part);
  };
  const finish = (part: Part, base: string) => selected === part ? accent : base;
  const motorRear = exploded ? -1.53 : -0.62;
  const gearStage = exploded ? 0.34 : -0.02;
  const bearingFace = exploded ? 1.06 : 0.21;
  const flangeFace = exploded ? 1.78 : 0.36;

  return (
    <group>
      <Rails />
      <group rotation={[0, 0, outputAngle]}>
        <Rails lower />
      </group>
      <group position={[0, 0, motorRear]} onClick={select('motor')}>
        <Cylinder position={[0, 0, qdd ? 0.09 : -0.12]} radius={radius} length={qdd ? 0.38 : 0.8} color={finish('motor', dark)} across />
        {(qdd ? [-0.08, 0.03, 0.14, 0.25] : [-0.48, -0.36, -0.24, -0.12, 0, 0.12, 0.24]).map((z) => (
          <Ring key={z} z={z} radius={radius} tube={0.024} color={finish('motor', frame)} />
        ))}
        <group rotation={[0, 0, inputAngle]}>
          <Cylinder position={[0, 0, 0.29]} radius={radius * 0.78} length={0.09} color={finish('motor', metal)} across />
          <Block position={[radius / 2, 0, 0.342]} size={[0.14, 0.045, 0.015]} color={dark} />
          <Cylinder position={[0, 0, 0.39]} radius={0.12} length={0.12} color={finish('motor', frame)} across />
        </group>
      </group>
      <group position={[0, 0, gearStage]} onClick={select('transmission')}>
        <Ring z={0.01} radius={qdd ? 0.411 : 0.49} tube={qdd ? 0.025 : 0.046} color={finish('transmission', metal)} />
        {qdd ? (
          <>
            <group rotation={[0, 0, inputAngle]}><Gear teeth={18} pitch={0.13} color={layout.color} /></group>
            <group rotation={[0, 0, outputAngle]}>
              {[0, 1, 2].map((index) => {
                const theta = index * Math.PI * 2 / 3;
                return (
                  <group key={index} position={[0.26 * Math.cos(theta), 0.26 * Math.sin(theta), 0]} rotation={[0, 0, theta - 3 * outputAngle + Math.PI / 18]}>
                    <Gear teeth={18} pitch={0.13} color={selected === 'transmission' ? '#b5f6ef' : metal} />
                    <Cylinder position={[0, 0, 0.11]} radius={0.049} length={0.03} color={dark} across />
                  </group>
                );
              })}
            </group>
          </>
        ) : (
          <>
            <group rotation={[0, 0, inputAngle]} scale={[1, 0.85, 1]}>
              <Ring z={0} radius={0.40} tube={0.027} color={selected === 'transmission' ? '#ffe0c4' : metal} />
            </group>
            <group rotation={[0, 0, inputAngle]} scale={[1, 0.69, 1]}>
              <Ring z={0.03} radius={0.34} tube={0.041} color={layout.color} />
              <Block position={[0, 0, 0.03]} size={[0.55, 0.08, 0.065]} color={layout.color} />
            </group>
          </>
        )}
      </group>
      <group position={[0, 0, bearingFace]} onClick={select('bearing')}>
        <Ring z={0} radius={0.46} tube={0.043} color={finish('bearing', metal)} ghost={!exploded && selected !== 'bearing'} />
        {exploded && <Ring z={0} radius={0.27} tube={0.039} color={finish('bearing', frame)} />}
        {exploded && Array.from({ length: 10 }, (_, index) => {
          const theta = index * Math.PI / 5;
          return (
            <mesh key={index} position={[0.35 * Math.cos(theta), 0.35 * Math.sin(theta), 0]}>
              <sphereGeometry args={[0.036, 12, 8]} />
              <meshStandardMaterial color={finish('bearing', metal)} metalness={0.5} roughness={0.35} />
            </mesh>
          );
        })}
      </group>
      <group position={[0, 0, flangeFace]} rotation={[0, 0, outputAngle]} onClick={select('output')}>
        {exploded ? (
          <>
            <Cylinder position={[0, 0, 0]} radius={0.42} length={0.11} color={finish('output', frame)} across />
            <Cylinder position={[0, 0, 0.065]} radius={0.22} length={0.047} color={finish('output', metal)} across />
          </>
        ) : <Ring z={0} radius={0.49} tube={0.022} color={finish('output', metal)} ghost={selected !== 'output'} />}
        <Block position={[0, exploded ? -0.21 : -0.49, 0.061]} size={[0.046, 0.14, 0.04]} color={accent} />
        {Array.from({ length: 6 }, (_, index) => {
          const theta = index * Math.PI / 3;
          const boltRadius = exploded ? 0.29 : 0.49;
          return <Cylinder key={index} position={[boltRadius * Math.cos(theta), boltRadius * Math.sin(theta), 0.071]} radius={0.03} length={0.035} color={dark} across sides={6} />;
        })}
      </group>
    </group>
  );
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function KneeAssemblyModel({ architecture, comparison }: {
  architecture: KneeArchitectureId;
  comparison?: { angle: number; exploded: boolean };
}) {
  const [ownExploded, setExploded] = useState(false);
  const [ownAngle, setAngle] = useState(24);
  const angle = comparison?.angle ?? ownAngle;
  const exploded = comparison?.exploded ?? ownExploded;
  const [part, setPart] = useState<Part>(architecture === 'linear-linkage' ? 'motor' : 'transmission');
  const rotary = architecture === 'linear-linkage' ? null : rotaryLayouts[architecture];
  const travel = architecture === 'linear-linkage' ? null : rotaryMotion(architecture, angle).travel.toFixed(2);
  const fallback = <KneeDiagram architecture={architecture} angle={angle} exploded={exploded} />;
  const parts: Partial<Record<Part, PartInfo>> = architectureParts[architecture];
  const info = parts[part] ?? parts.motor!;
  const source = kneeSources.find((item) => item.id === info.source);

  return (
    <div className="knee-model">
      <div className="knee-model__header">
        <div>
          <h3>{rotary?.title ?? 'Illustrative assembly'}</h3>
          {rotary && <p className="knee-model__example">{rotary.ratio}:1 example reduction</p>}
        </div>
        {!comparison && <div className="knee-model__switch" role="group" aria-label="Assembly view">
          <button type="button" aria-pressed={!exploded} onClick={() => setExploded(false)}>Motion</button>
          <button type="button" aria-pressed={exploded} onClick={() => setExploded(true)}>Exploded view</button>
        </div>}
      </div>
      <div className="knee-model__viewport" role="region" aria-label={`${rotary?.title ?? 'Linear linkage'} knee assembly`}>
        <SceneBoundary fallback={fallback}>
          {canRender3D ? (
            <>
              <Canvas camera={{ position: architecture === 'linear-linkage' ? [3.4, 1.7, 7.6] : [5.4, 1.9, 6.7], fov: 34 }} dpr={[1, 1.75]} frameloop="demand" fallback={fallback}>
                <color attach="background" args={['#101d2a']} />
                <hemisphereLight args={['#ecf5ff', '#425575', 2.4]} />
                <directionalLight position={[4, 6, 5]} intensity={3} />
                <directionalLight position={[-4, 2, -3]} color="#79a5ff" intensity={2} />
                <group position={[0, -1.84, 0]}><gridHelper args={[12, 30, '#415772', '#273c52']} /></group>
                {architecture === 'linear-linkage' ? (
                  <LinearAssembly angle={angle} exploded={exploded} selected={part} onSelect={setPart} />
                ) : (
                  <RotaryAssembly angle={angle} exploded={exploded} selected={part} onSelect={setPart} qdd={architecture === 'qdd'} />
                )}
                <OrbitControls target={[0.12, 0.05, 0]} enablePan={false} minDistance={4.6} maxDistance={11} />
              </Canvas>
              <span className="knee-model__hint">Drag to orbit · Scroll or pinch to zoom</span>
            </>
          ) : fallback}
        </SceneBoundary>
      </div>
      <div className="knee-model__controls">
        {rotary && <p className="knee-model__clue">{rotary.clue}{canRender3D && !exploded && ' The output flange is shown as an outline to reveal the transmission.'}</p>}
        {comparison ? (
          <p className="knee-model__example">Motor travel from 0°: <strong>{travel} turns</strong></p>
        ) : exploded ? (
          <p className="knee-model__mode-note">Parts are separated to show how the assembly fits together.</p>
        ) : (
          <label className="knee-model__range">
            <span>Knee angle <output>{angle}°</output></span>
            <input type="range" min="0" max="85" value={angle} onChange={(event) => setAngle(Number(event.target.value))} aria-label="Knee angle" aria-valuetext={angle === 1 ? '1 degree' : angle + ' degrees'} />
            {rotary && <small className="knee-model__example">Motor travel from 0°: {travel} turns</small>}
          </label>
        )}
        <div className="knee-model__parts" role="group" aria-label="Select a component">
          {(Object.keys(parts) as Part[]).map((id) => (
            <button key={id} type="button" aria-pressed={part === id} onClick={() => setPart(id)}>{parts[id]?.name}</button>
          ))}
        </div>
        <div className="knee-model__detail" aria-live="polite">
          <strong>{info.name}</strong>
          <p>{info.description}</p>
          {source && <a href={source.url} target="_blank" rel="noreferrer">Related reference: {source.publisher}</a>}
        </div>
      </div>
    </div>
  );
}
