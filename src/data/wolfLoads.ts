import type { WolfId } from './wolf';
import { pitchRadius, teeth, wolfReduction } from './wolfMotion';

// Working pitch radii, metres. Each meshing pair has the same center distance.
// External meshes add radii. Internal meshes subtract them.
export const workingRadius = {
  sun: pitchRadius * teeth.sun / (teeth.sun + teeth.planet),
  rings: pitchRadius * teeth.output / (teeth.output - teeth.planet),
  plates: pitchRadius * teeth.plate / (teeth.plate - teeth.end),
};

export function gearLoads(outputNm: number, sharing: number) {
  if (!Number.isFinite(outputNm) || outputNm < 0 || !Number.isInteger(sharing) || sharing < 1 || sharing > 12) {
    throw new RangeError('Expected nonnegative torque and 1–12 sharing planets');
  }
  // Lossless steady state. Motor input and resisting load act in the SAME
  // direction on the reversing gearset. The stator reacts separately.
  const motorNm = outputNm / wolfReduction;
  const platesNm = outputNm + motorNm;
  const forces = {
    sun: motorNm / workingRadius.sun,
    rings: outputNm / workingRadius.rings,
    plates: platesNm / workingRadius.plates,
  };
  return { motorNm, platesNm, forces, perPlanet: {
    sun: forces.sun / sharing, rings: forces.rings / sharing, plates: forces.plates / sharing,
  } };
}

// Roller-row centers in the assembly lie at Z = −14.5 and +36.5 mm.
// Positive offset is toward B. Reactions are positive against the applied load.
export const rowSpanMm = 51;
export function bearingLoads(radialN: number, offsetMm: number) {
  if (!Number.isFinite(radialN) || radialN < 0 || !Number.isFinite(offsetMm)) {
    throw new RangeError('Expected nonnegative radial load and a finite offset');
  }
  const transferN = radialN * offsetMm / rowSpanMm;
  return { a: radialN / 2 - transferN, b: radialN / 2 + transferN, momentNm: radialN * offsetMm / 1000 };
}

export const wolfRefs = {
  tests: 'https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/README.md#testing',
  revision: 'https://github.com/Anthrobotics/wolf-actuator/releases/tag/v1.2',
  bearing: 'https://github.com/Anthrobotics/modular-bearing',
  pla: 'https://polymaker.com/wp-content/uploads/lana-downloads/PolySonic-PLA-EN_V5.3-TDS.pdf',
  sharing: 'https://www.jstage.jst.go.jp/article/jsmec/47/3/47_3_908/_article/-char/en',
};

type PartStudy = { infill?: 15 | 50; process: string; load: string; check: string };
export const partStudy: Record<WolfId, PartStudy> = {
  sun: { infill: 50, process: 'Print in the supplied orientation. Four M3 × 10 screws attach the sun to the rotor.',
    load: 'Motor torque enters through the screw circle and reaches the center teeth of each planet.',
    check: 'Inspect tooth roots and screw seats for cracking. Check runout after tightening.' },
  planets: { infill: 50, process: 'Print the twelve stepped gears as supplied. Align them with the removable fixture and lubricate the teeth with PTFE grease.',
    load: 'The center teeth engage the sun and both output rings. The ends react against the fixed plates.',
    check: 'Check the steps between tooth rows, flank wear and how evenly the planets carry load.' },
  rings: { infill: 50, process: 'Rotate both internal rings 180° for printing. Seat their notches in the matching outer shells.',
    load: 'Both toothed rings transfer torque through their notches into the output shell.',
    check: 'Check notch bearing pressure, tooth wear and unequal sharing between the two rings.' },
  plates: { infill: 15, process: 'Print the front as supplied, rotate the back 180°. Heat-set 12 brass M3 inserts in front and 15 in back.',
    load: 'The end teeth react the planet forces. The back also carries the stator reaction. The mounts transmit the net torque to the frame.',
    check: 'Check plate flex, insert pullout, tooth roots and motor heat near the rear mount.' },
  shell: { infill: 15, process: 'Face the bearing alignment nubs upward. Join the two shells with twelve M3 × 35 bolts and nuts.',
    load: 'The shells deliver output torque to the attached structure. Off-center loads also bend the assembly.',
    check: 'Inspect load attachment holes, notches and clamping surfaces for local crushing and creep.' },
  rollers: { infill: 15, process: 'Print the rolling elements separately. Alternate their orientations inside the cage and lubricate with PTFE grease.',
    load: 'Crossed rollers carry bearing contact loads. A radial force can load the two rows very differently.',
    check: 'Check flat spots, rolling resistance and clearance. Only part of a row may carry load at once.' },
  races: { infill: 15, process: 'Print the bearing parts separately. Assemble the inner ring, cage and split outer ring. Press the assemblies onto their locating features.',
    load: 'The races carry contact forces into the plates and housing. The cage spaces the rollers.',
    check: 'Inspect race indentation, alignment and cage rubbing. The V1.2 bearing rings were revised.' },
  encoder: { infill: 15, process: 'Rotate the housing 180° and print the magnet holder as supplied. Press the sensing magnet into its holder.',
    load: 'The mount maintains sensor alignment. It does not transmit joint torque.',
    check: 'Measure magnet runout and sensor gap after heat cycling and vibration.' },
  rotor: { process: 'Purchased motor assembly. Rotor alloy and manufacturing details are unspecified.',
    load: 'The rotor transmits motor torque to the sun and retains the rotating magnets.',
    check: 'Check balance and fastener seating. Inertial loads require the rotor inertia and speed history.' },
  stator: { process: 'Purchased motor core. Lamination grade, stack and insulation details are unspecified.',
    load: 'The stationary motor structure reacts the rotor torque through the rear mount.',
    check: 'Measure winding and mounting temperatures during the intended duty cycle.' },
  poles: { process: 'The CAD shows blocks in the winding region. Wire gauge, turns and impregnation are unspecified.',
    load: 'The blocks indicate where electromagnetic forces and winding heat may enter the structure.',
    check: 'Obtain winding data and current waveforms before estimating copper loss or local force.' },
  magnets: { process: 'Part of the purchased rotor. Magnet grade, coating and retention method are unspecified.',
    load: 'Magnets experience electromagnetic loading and speed-dependent centrifugal forces.',
    check: 'Verify retention and temperature limits with the motor supplier. Torque alone cannot establish either.' },
  mount: { process: 'The V1.1 guide specifies four M4 × 12 countersunk motor screws. Shaft and fastener grades are unspecified.',
    load: 'The mount transfers motor reaction torque to the rear plate. The shaft locates the rotating assembly.',
    check: 'Verify clamp preload, slip and shaft bending using actual fits, dimensions and material grades.' },
};
