import { kneeMethods } from './kneeTorque';
import { wolfRefs } from './wolfLoads';
import { wolfGuide } from './wolfMotion';
import { wolfPrintFiles, wolfRelease, wolfSpec, wolfStep } from './wolf';
import { liteFolder, liteUrdf } from './liteKnee';

export type EvidenceStatus = 'confirmed' | 'manufacturer-claim' | 'research-result' | 'hypothesis';

export type KneeArchitectureId = 'high-ratio-rotary' | 'qdd' | 'linear-linkage';

export interface EvidenceSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedAt?: string;
  lastVerified: string;
  kind: 'manufacturer' | 'paper' | 'repository';
  note?: string;
}

export interface EvidenceClaim {
  id: string;
  statement: string;
  status: EvidenceStatus;
  sourceIds: string[];
  applicability: string;
  unknowns: string[];
}

export interface KneeArchitecture {
  id: KneeArchitectureId;
  name: string;
  shortName: string;
  principle: string;
  components: string[];
  advantages: string[];
  limitations: string[];
  transitionChanges: string[];
  bestFit: string;
  claimIds: string[];
}

export interface CommercialSolution {
  id: string;
  name: string;
  company: string;
  architectureId: KneeArchitectureId;
  scope: string;
  suitability: string;
  metrics: {
    mass?: string;
    continuousTorque?: string;
    peakTorque?: string;
    speed?: string;
    force?: string;
    efficiency?: string;
    lifetime?: string;
    price?: string;
  };
  metricConditions: string;
  sourceIds: string[];
}

export interface ResearchDevelopment {
  id: string;
  name: string;
  organization: string;
  architectureId: KneeArchitectureId;
  relevance: string;
  transferLimit: string;
  sourceIds: string[];
}

export interface MaterialDependency {
  id: string;
  name: string;
  role: string;
  processes: string[];
  risk: string;
  architectureIds: KneeArchitectureId[];
  sourceIds: string[];
}

export interface KneeProblem {
  id: string;
  name: string;
  description: string;
  affectedArchitectureIds: KneeArchitectureId[];
  designQuestion: string;
  claimIds: string[];
}

export interface KneeRelationship {
  id: string;
  fromId: string;
  toId: string;
  type: 'consists-of' | 'requires-material' | 'addresses-problem' | 'produces' | 'researches' | 'conditional-alternative';
  status: EvidenceStatus;
  conditions: string;
  sourceIds: string[];
}

export interface MassReductionPath {
  id: string;
  title: string;
  mechanism: string;
  tradeoffs: string[];
  dependencies: string[];
  status: EvidenceStatus;
  sourceIds: string[];
}

const verifiedAt = '2026-12-05';

export const kneeSources: EvidenceSource[] = [
  {
    id: 'src-herbert', title: 'Herbert · single-leg squat, Figure 14B',
    publisher: 'Brennand Pierce and Gordon Cheng · Frontiers in Robotics and AI', kind: 'paper',
    publishedAt: '2015-06-25', lastVerified: '2026-12-20',
    url: 'https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2015.00014/pdf#page=18',
    note: 'Measured knee angle and torque, digitized under CC BY 4.0. No synchronized ground force in this figure.',
  },
  {
    id: 'src-cubemars-output', title: 'AK80-64 KV80 · specifications and AK series comparison',
    publisher: 'CubeMars', kind: 'manufacturer', lastVerified: '2026-12-20',
    url: 'https://www.cubemars.com/goods.php?id=1143',
    note: '48 V columns for AK10-9 V3.0 KV60 and AK80-64 KV80. Rated and no-load speeds differ.',
  },
  {
    id: 'src-cubemars-akh', title: 'AKH70-48 V1.0 KV41 · motor specifications',
    publisher: 'CubeMars', kind: 'manufacturer', lastVerified: '2026-12-20',
    url: 'https://img.cubemars.com/products/cubemars-product-parameter/AKH70-48-V1.0-KV41-Product-Specification.pdf',
    note: '48 V performance chart, rated point, peak torque and no-load speed.',
  },
  {
    id: 'src-knee-statics', title: 'Modern Robotics · Statics of open chains',
    publisher: 'Northwestern University', kind: 'paper', lastVerified: '2026-12-20', url: kneeMethods.statics,
    note: 'Section 5.2 explains joint torques from applied forces. The calculator reduces this to one vertical load.',
  },
  {
    id: 'src-knee-time', title: 'Modern Robotics · Point-to-point trajectories',
    publisher: 'Northwestern University', kind: 'paper', lastVerified: '2026-12-20', url: kneeMethods.trajectory,
    note: 'Sections 9.1–9.2 cover polynomial time scaling. The motion presets are illustrative.',
  },
  {
    id: 'src-knee-rms', title: 'Motor sizing · speed, acceleration and RMS torque',
    publisher: 'Oriental Motor', kind: 'manufacturer', lastVerified: '2026-12-20', url: kneeMethods.rms,
    note: 'Time weighting across a duty cycle. Knee output RMS alone does not establish motor thermal limits.',
  },
  {
    id: 'src-wolf-tests', title: 'WOLF V1.2 · reported prototype tests',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20', url: wolfRefs.tests,
    note: 'Reports prototype output at 10 A and 30 V and a separate peak test. No complete thermal or duty-cycle record.',
  },
  {
    id: 'src-wolf-bearing-update', title: 'WOLF V1.2 · bearing revision and peak test',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20', url: wolfRefs.revision,
    note: 'Revised upper and lower bearing rings accompany the reported 90 N·m peak. Do not assign this rating to V1.1.',
  },
  {
    id: 'src-wolf-bearing', title: 'Modular bearing · printed races, rollers and cage',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20', url: wolfRefs.bearing,
    note: 'Crossed roller orientation, split outer ring, assembly and lubrication. No load or service-life rating.',
  },
  {
    id: 'src-wolf-pla', title: 'PolySonic PLA · technical data sheet V5.3',
    publisher: 'Polymaker', kind: 'manufacturer', lastVerified: '2026-12-20', url: wolfRefs.pla,
    note: 'ISO 527 tensile coupons and ISO 75 heat deflection data. Part geometry and print settings affect performance.',
  },
  {
    id: 'src-wolf-sharing', title: 'Manufacturing errors and static load sharing in planetary gear sets',
    publisher: 'Bodas & Kahraman · JSME International Journal', kind: 'paper', lastVerified: '2026-12-20', url: wolfRefs.sharing,
    note: 'General evidence on load distribution. The study does not supply a WOLF load-sharing factor.',
  },
  {
    id: 'src-wolf-stl', title: 'WOLF V1.1 · printable gears and plates',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20',
    url: wolfPrintFiles, note: 'Independent STL sections confirm 96 teeth on the sun, 24 on each planet section, 156 on each end plate and 144 on each output ring.',
  },
  {
    id: 'src-wolf-release', title: 'WOLF V1.1 · release notes',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20',
    url: wolfRelease, note: 'The authors report the same gearing as V1.0 despite changes to the bearings, mounting points and plates.',
  },
  {
    id: 'src-wolf-guide', title: 'WOLF V1.1 · Actuator Assembly and Usage Guide',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20',
    url: wolfGuide, note: 'Printed pages 4–6 document materials and print settings. Assembly and mounting support the fixed-plate model. The listed 34:1 differs from the 31.5:1 implied by the STEP teeth.',
  },
  {
    id: 'src-wolf-step', title: 'WOLF actuator · AP242 assembly',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20',
    url: wolfStep, note: 'STEP geometry including both tessellated crossed-roller bearings. Original upload identified as V1.1.',
  },
  {
    id: 'src-wolf-v11', title: 'WOLF V1.1 · design, specifications and bill of materials',
    publisher: 'Anthrobotics', kind: 'repository', lastVerified: '2026-12-20',
    url: wolfSpec, note: 'Revision-specific component list and nominal dimensions. The tests reported in this revision cover V1.0.',
  },
  {
    id: 'src-lite-cad', title: 'Berkeley Humanoid Lite V2 · lite CAD export',
    publisher: 'Berkeley Humanoids', kind: 'repository', lastVerified: '2026-12-20',
    url: liteFolder, note: 'Onshape simulation export, visual STL meshes and generator settings.',
  },
  {
    id: 'src-lite-urdf', title: 'Berkeley Humanoid Lite V2 · joint and link definitions',
    publisher: 'Berkeley Humanoids', kind: 'repository', lastVerified: '2026-12-20',
    url: liteUrdf, note: 'Joint origins, pitch axis, motion limits and link masses for the lite variant.',
  },
  {
    id: 'src-cubemars-ak80-9',
    title: 'AK80-9 V3.0 Robotic Actuator',
    publisher: 'CubeMars',
    url: 'https://www.cubemars.com/product/ak80-9-v3-0-robotic-actuator.html',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Manufacturer data for mass, ratio, rated and peak torque, and speed.',
  },
  {
    id: 'src-cubemars-series',
    title: 'Robotic Actuator Product Series',
    publisher: 'CubeMars',
    url: 'https://www.cubemars.com/category-153-Product%2BSeries.html',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Manufacturer catalog. Prices and availability may change.',
  },
  {
    id: 'src-maxon-hej-release',
    title: 'maxon launches High Efficiency Joints for mobile robots',
    publisher: 'maxon',
    url: 'https://www.maxongroup.com/en-gb/maxon-launches-high-efficiency-joints-for-mobile-robots-255734',
    publishedAt: '2025-01-21',
    lastVerified: '2026-12-20',
    kind: 'manufacturer',
    note: 'Manufacturer release covering the HEJ 70 and 90, cooling, and maximum ratings.',
  },
  {
    id: 'src-maxon-hej70-datasheet',
    title: 'High Efficiency Joint HEJ 70-48-50 — preliminary datasheet',
    publisher: 'maxon',
    url: 'https://www.maxongroup.com/assets/public/caas/v1/media/271346/data/918cdb4e2af1177d5e7cd608fa170828/robotics-robotic-joints-hej-70-data-sheet.pdf',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Preliminary datasheet. Ratings apply at 48 V and 25 °C unless stated otherwise.',
  },
  {
    id: 'src-mab-map10030',
    title: 'MA-p-100-30',
    publisher: 'MAB Robotics',
    url: 'https://www.mabrobotics.pl/product-page/ma-p-100-30',
    lastVerified: '2026-12-20',
    kind: 'manufacturer',
    note: 'Manufacturer data for rated and peak torque, mass, speed, and price.',
  },
  {
    id: 'src-mab-actuators',
    title: 'MA actuators',
    publisher: 'MAB Robotics',
    url: 'https://www.mabrobotics.pl/ma-actuators',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Overview of direct, planetary, harmonic, and hollow-shaft series. Humanoid OEM use is unverified.',
  },
  {
    id: 'src-harmonic-fha-mini',
    title: 'FHA-C Mini series manual — 24 V DC specifications',
    publisher: 'Harmonic Drive',
    url: 'https://www.electromate.ca/media/assets/catalog-library/pdfs/harmonic-drive/fha_mini.pdf',
    lastVerified: '2026-12-19',
    kind: 'manufacturer',
    note: 'Manufacturer manual hosted by Electromate. See section 1-4-2 for the 24 V DC ratings.',
  },
  {
    id: 'src-ewellix-casm',
    title: 'CASM electric cylinders — technical catalogue',
    publisher: 'Ewellix',
    url: 'https://www.albeco.com.pl/en/catalog/download/Ewellix_Electric_cylinders_CASM.pdf#page=14',
    lastVerified: '2026-12-19',
    kind: 'manufacturer',
    note: 'Manufacturer catalog hosted by Albeco. Mass excludes the separately selected motor.',
  },
  {
    id: 'src-tolomatic-rsa',
    title: 'RSA Electric Linear Actuators',
    publisher: 'Tolomatic',
    url: 'https://www.tolomatic.com/products/product-details/rsa-electric-linear-actuators/',
    lastVerified: verifiedAt,
    kind: 'manufacturer',
    note: 'Industrial reference. Maximum thrust and speed may occur at different operating points.',
  },
  {
    id: 'src-mit-cheetah',
    title: 'Proprioceptive Actuator Design in the MIT Cheetah',
    publisher: 'MIT DSpace / IEEE Transactions on Robotics',
    url: 'https://dspace.mit.edu/entities/publication/8b15bcc8-c288-43aa-b923-69ce3c13b818',
    publishedAt: '2017-01',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Quadruped QDD study. Transfer to full-size humanoids requires validation.',
  },
  {
    id: 'src-stanford-doggo',
    title: 'Stanford Doggo: An Open-Source, Quasi-Direct-Drive Quadruped',
    publisher: 'Stanford Student Robotics / arXiv',
    url: 'https://arxiv.org/abs/1905.04254',
    publishedAt: '2019-05',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Small quadruped. Scaling to a full-size humanoid knee requires validation.',
  },
  {
    id: 'src-open-actuators',
    title: 'Design and Characterization of 3D Printed, Open-Source Actuators for Legged Locomotion',
    publisher: 'arXiv',
    url: 'https://arxiv.org/abs/2202.12395',
    publishedAt: '2022-02',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Adjacent research for robots weighing 8–15 kg.',
  },
  {
    id: 'src-prs-knee',
    title: 'Design and Control of a PRS-Based Series Elastic Actuator for the Knee Exoskeleton',
    publisher: 'IEEE/ASME Transactions on Mechatronics',
    url: 'https://doi.org/10.1109/TMECH.2025.3619780',
    lastVerified: '2026-12-19',
    kind: 'paper',
    note: 'Exoskeleton research. Full text may require institutional access. Human contact changes safety requirements and loading.',
  },
  {
    id: 'src-humanoid-parallel',
    title: 'Control of Humanoid Robots with Parallel Mechanisms using Kinematic Actuation Models',
    publisher: 'arXiv',
    url: 'https://arxiv.org/abs/2503.22459',
    publishedAt: '2025-03',
    lastVerified: verifiedAt,
    kind: 'paper',
    note: 'Preprint on a four-bar knee linkage with a variable transmission ratio.',
  },
];

export const kneeClaims: EvidenceClaim[] = [
  {
    id: 'claim-qdd-backdrive',
    statement: 'A lower reduction ratio can reduce reflected inertia and improve backdrivability compared with a high-ratio drive.',
    status: 'research-result',
    sourceIds: ['src-mit-cheetah'],
    applicability: 'Dynamic electric leg drives. The magnitude depends on the motor, transmission, and controller.',
    unknowns: ['Scaling to a full-size humanoid', 'Thermal limits during sustained standing'],
  },
  {
    id: 'claim-linkage-nonlinear',
    statement: 'A four-bar knee linkage provides a variable relationship between actuator displacement and joint angle.',
    status: 'research-result',
    sourceIds: ['src-humanoid-parallel'],
    applicability: 'Humanoid legs with remote or parallel knee actuation.',
    unknowns: ['Pivot losses for the specific design', 'Service life under impact loads'],
  },
  {
    id: 'claim-high-ratio-compact',
    statement: 'A strain-wave reducer provides high reduction in a compact coaxial package.',
    status: 'manufacturer-claim',
    sourceIds: ['src-harmonic-fha-mini', 'src-mab-actuators'],
    applicability: 'Integrated rotary servo axes. Knee suitability requires model-specific validation.',
    unknowns: ['Gait cycle efficiency', 'Impact durability', 'Heat dissipation in the leg housing'],
  },
  {
    id: 'claim-linear-speed-force',
    statement: 'Screw type and lead determine tradeoffs among axial force, speed, and efficiency.',
    status: 'manufacturer-claim',
    sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'],
    applicability: 'Catalog linear modules. Leg integration requires a motor, supports, and a linkage.',
    unknowns: ['Complete knee assembly mass', 'Noise', 'Service life during walking', 'Response to foot strike'],
  },
  {
    id: 'claim-maxon-conditions',
    statement: 'maxon reports up to 86% efficiency for the HEJ family, with operating limits dependent on voltage, temperature, and cooling.',
    status: 'manufacturer-claim',
    sourceIds: ['src-maxon-hej-release', 'src-maxon-hej70-datasheet'],
    applicability: 'HEJ 70 and 90 under datasheet conditions. Efficiency over a humanoid knee cycle remains unknown.',
    unknowns: ['Efficiency over the target duty cycle', 'Continuous torque without active cooling'],
  },
];

export const kneeArchitectures: KneeArchitecture[] = [
  {
    id: 'high-ratio-rotary',
    name: 'High-ratio rotary electric drive',
    shortName: 'High ratio',
    principle: 'A BLDC or PMSM motor drives a compact strain-wave, cycloidal, or multistage planetary reducer. The output shares the knee axis.',
    components: ['Motor', 'Reducer', 'Two position sensors', 'Torque sensor or current-based estimation', 'Support bearing', 'Optional brake', 'Motor drive and heat path'],
    advantages: ['High output torque in a compact diameter', 'Direct mapping from output angle to knee angle', 'Moderate current to hold a pose'],
    limitations: ['Higher reflected inertia and friction', 'Lower backdrivability', 'Impact loads pass through the transmission', 'Continuous torque depends on thermal limits'],
    transitionChanges: ['Retune torque and impedance control', 'Validate gearbox life under impact loads', 'Redesign housing, bearings, and cooling', 'Revalidate fall safety'],
    bestFit: 'Consider when packaging, static holding, and positioning accuracy are priorities.',
    claimIds: ['claim-high-ratio-compact'],
  },
  {
    id: 'qdd',
    name: 'Low-ratio rotary electric drive (QDD)',
    shortName: 'QDD',
    principle: 'A large-diameter, high-torque motor drives a single-stage planetary or other low-ratio transmission to maintain backdrivability.',
    components: ['High-torque BLDC or PMSM motor', 'Low-ratio reducer', 'Output bearing', 'Encoder', 'Motor drive with a fast current loop', 'Temperature sensors'],
    advantages: ['Low reflected inertia', 'More responsive impedance control', 'High speed and control bandwidth', 'Current-based torque estimation with calibration'],
    limitations: ['May require a larger, heavier motor for the same torque', 'High current and heat during standing', 'Peak knee torque may require greater motor diameter or supply voltage'],
    transitionChanges: ['Size the power electronics for higher phase current', 'Validate the battery and cabling', 'Retune impedance control', 'Adapt leg geometry to the larger motor diameter'],
    bestFit: 'Consider for dynamic movement and contact when current, cooling, and motor dimensions fit the leg.',
    claimIds: ['claim-qdd-backdrive'],
  },
  {
    id: 'linear-linkage',
    name: 'Linear electromechanical drive with linkage',
    shortName: 'Linear linkage',
    principle: 'A motor and ball or roller screw generate axial force. A lever or four-bar mechanism converts stroke to knee rotation with variable mechanical advantage.',
    components: ['Motor', 'Ball or planetary roller screw', 'Nut and supports', 'Rod or carriage', 'Lever or four-bar linkage', 'Linear position sensor', 'End stops'],
    advantages: ['Can move actuator mass toward the hip', 'Linkage geometry shapes torque across the motion range', 'High axial force in a compact cross-section'],
    limitations: ['Nonlinear kinematics and variable speed and torque', 'Side loading and screw wear', 'Risk of binding near singularities', 'More pivots, tighter tolerance requirements, and more pinch points'],
    transitionChanges: ['Redesign leg kinematics', 'Include a Jacobian model in the controller', 'Redistribute mass and verify segment inertia', 'Check buckling, side loads, lubrication, and end stops'],
    bestFit: 'Consider when moving mass away from the knee or shaping mechanical advantage justifies more complex kinematics.',
    claimIds: ['claim-linkage-nonlinear', 'claim-linear-speed-force'],
  },
];

export const commercialSolutions: CommercialSolution[] = [
  {
    id: 'product-harmonic-fha-mini',
    name: 'FHA-14C (FHA-C Mini, 50:1)',
    company: 'Harmonic Drive',
    architectureId: 'high-ratio-rotary',
    scope: 'Integrated rotary servo actuator with a strain-wave reducer.',
    suitability: 'High-ratio architecture reference. Use as a knee module in a specific humanoid is unverified.',
    metrics: { peakTorque: '18 N·m maximum', speed: '120 rpm maximum' },
    metricConditions: '24 V DC, 50:1 reduction. Maximum torque and speed are separate limits.',
    sourceIds: ['src-harmonic-fha-mini'],
  },
  {
    id: 'product-mab-mah',
    name: 'MA-H Series',
    company: 'MAB Robotics',
    architectureId: 'high-ratio-rotary',
    scope: 'BLDC motor, harmonic reducer, controller, and absolute encoder.',
    suitability: 'Commercial robotics series. Supply to specific OEMs is unverified.',
    metrics: {},
    metricConditions: 'The public overview provides limited operating conditions for individual configurations.',
    sourceIds: ['src-mab-actuators'],
  },
  {
    id: 'product-maxon-hej90',
    name: 'HEJ 90',
    company: 'maxon',
    architectureId: 'qdd',
    scope: 'Integrated robotic joint with a motor, planetary transmission, electronics, and sensors.',
    suitability: 'Marketed for locomotion. Validate the target knee duty cycle before selection.',
    metrics: { mass: '1.96 kg', peakTorque: 'Up to 140 N·m (maximum)', speed: 'Up to 13 rad/s', efficiency: 'Up to 86% (HEJ family)' },
    metricConditions: 'Manufacturer ratings. Active cooling is available. The maximum rating does not specify continuous torque.',
    sourceIds: ['src-maxon-hej-release'],
  },
  {
    id: 'product-cubemars-ak10',
    name: 'AK10-9 V3.0',
    company: 'CubeMars',
    architectureId: 'qdd',
    scope: 'Integrated 9:1 planetary robotics actuator.',
    suitability: 'Prototyping candidate. Use in production full-size humanoid knees is unverified.',
    metrics: { mass: '0.94 kg', peakTorque: '53 N·m peak', speed: '320 rpm at no load', price: '$698.90–$798.90' },
    metricConditions: 'Listed price at last verification. Peak torque and no-load speed describe separate operating points.',
    sourceIds: ['src-cubemars-series'],
  },
  {
    id: 'product-cubemars-ak80',
    name: 'AK80-9 V3.0',
    company: 'CubeMars',
    architectureId: 'qdd',
    scope: 'Integrated 9:1 planetary drive with motor controller and encoder.',
    suitability: 'Reference for lightweight legs, exoskeletons, and test rigs. Torque may be insufficient for a full-size humanoid knee.',
    metrics: { mass: '0.49 kg', continuousTorque: '9 N·m rated', peakTorque: '22 N·m peak', speed: '390 rpm rated', price: '$479.90' },
    metricConditions: '48 V. Rated and peak values describe different operating conditions. Price as of last verification.',
    sourceIds: ['src-cubemars-ak80-9'],
  },
  {
    id: 'product-mab-map',
    name: 'MA-p-100-30',
    company: 'MAB Robotics',
    architectureId: 'qdd',
    scope: 'BLDC drive with a 30:1 planetary reducer, dual absolute encoders, and a cross-roller bearing.',
    suitability: 'Intermediate reduction ratio. QDD-like behavior depends on the reflected inertia of the complete system.',
    metrics: { mass: '1.1 kg', continuousTorque: '50 N·m rated', peakTorque: '150 N·m peak', speed: '96 rpm maximum', price: '€897.56' },
    metricConditions: 'The manufacturer lists 48 V and 60 V versions. Price depends on configuration and quantity.',
    sourceIds: ['src-mab-map10030'],
  },
  {
    id: 'product-ewellix-casm40',
    name: 'CASM-40',
    company: 'Ewellix',
    architectureId: 'linear-linkage',
    scope: 'Linear module with a lead or ball screw. The motor and knee linkage are selected separately.',
    suitability: 'Industrial reference for a screw-driven linear module. Knee integration requires additional parts.',
    metrics: { mass: '1.25–1.29 kg at 0 mm stroke', force: '0.6 / 2.375 / 1.55 kN max.', speed: '70 / 300 / 826 mm/s max.', efficiency: '38 / 85 / 86%' },
    metricConditions: 'Values follow the same order across the three screw variants. Mass increases with stroke and excludes the separately selected motor.',
    sourceIds: ['src-ewellix-casm'],
  },
  {
    id: 'product-tolomatic-rsa32',
    name: 'RSA32 Quick Ship',
    company: 'Tolomatic',
    architectureId: 'linear-linkage',
    scope: 'Industrial electric rod actuator family with ball- and roller-screw options.',
    suitability: 'Industrial benchmark for force, speed, and mass tradeoffs. Packaging limits direct applicability to a leg.',
    metrics: { mass: 'From 8.90 lb (about 4.04 kg)', force: '2,375 or 4,226 N', speed: '850 or 330 mm/s', price: 'From $3,185.58' },
    metricConditions: 'Quick Ship configurations. Thrust and speed depend on screw lead. Price as of last verification.',
    sourceIds: ['src-tolomatic-rsa'],
  },
];

export const researchDevelopments: ResearchDevelopment[] = [
  {
    id: 'research-mit-cheetah',
    name: 'MIT Cheetah proprioceptive actuator',
    organization: 'MIT Biomimetic Robotics Lab',
    architectureId: 'qdd',
    relevance: 'Demonstrates how low gearing and reflected inertia affect impact response.',
    transferLimit: 'The quadruped differs in mass, stance, duty cycle, and balance requirements.',
    sourceIds: ['src-mit-cheetah'],
  },
  {
    id: 'research-stanford-doggo',
    name: 'Stanford Doggo',
    organization: 'Stanford Student Robotics',
    architectureId: 'qdd',
    relevance: 'Open QDD platform for prototyping dynamic legged robots.',
    transferLimit: 'Small robot. Full-size humanoid performance does not scale linearly from these results.',
    sourceIds: ['src-stanford-doggo'],
  },
  {
    id: 'research-open-actuators',
    name: '3D-printed open-source QDD actuators',
    organization: 'Research prototype / arXiv',
    architectureId: 'qdd',
    relevance: 'Investigates inexpensive modular, application-specific drives with 3D-printed housings.',
    transferLimit: 'Target robot mass is 8–15 kg. Production durability of polymer parts at humanoid scale remains unknown.',
    sourceIds: ['src-open-actuators'],
  },
  {
    id: 'research-prs-knee',
    name: 'PRS-based series-elastic knee actuator',
    organization: 'Politecnico di Milano',
    architectureId: 'linear-linkage',
    relevance: 'Investigates control and passivity for a compliant linear knee actuator in human–robot interaction.',
    transferLimit: 'Assistive exoskeleton loading and human safety requirements differ from autonomous humanoid operation.',
    sourceIds: ['src-prs-knee'],
  },
  {
    id: 'research-parallel-humanoid',
    name: 'Kinematic actuation models for a four-bar humanoid knee',
    organization: 'Research preprint',
    architectureId: 'linear-linkage',
    relevance: 'Models the nonlinear transmission in a four-bar humanoid knee.',
    transferLimit: 'The preprint addresses control. Service life, mass, and production feasibility require separate validation.',
    sourceIds: ['src-humanoid-parallel'],
  },
];

export const materialDependencies: MaterialDependency[] = [
  {
    id: 'material-motor-stack',
    name: 'Motor electromagnetic assembly',
    role: 'Copper windings, electrical steel, and permanent magnets influence torque, losses, and heat.',
    processes: ['Lamination stamping or laser cutting', 'Winding', 'Rotor balancing', 'Impregnation and thermal interfaces'],
    risk: 'Specific magnet grades and alloys are often proprietary.',
    architectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    sourceIds: [],
  },
  {
    id: 'material-reducer',
    name: 'Gearing and flexspline',
    role: 'High-strength steels, heat treatment, grinding, and tooth profile control help withstand cyclic contact loads.',
    processes: ['Heat treatment', 'Precision gear grinding', 'Geometry inspection', 'Lubrication and sealing'],
    risk: 'Actual service life depends on load spectrum, impacts, lubrication, and temperature.',
    architectureIds: ['high-ratio-rotary', 'qdd'],
    sourceIds: ['src-harmonic-fha-mini', 'src-mab-actuators'],
  },
  {
    id: 'material-screw',
    name: 'Screw, rollers or balls, and nut',
    role: 'Transmits axial force. Surface hardness, lead accuracy, and contact fatigue affect performance.',
    processes: ['Precision grinding', 'Heat treatment', 'Preload selection', 'Clean assembly and lubrication'],
    risk: 'Check buckling, side loads, contamination, and lubrication intervals in the leg geometry.',
    architectureIds: ['linear-linkage'],
    sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'],
  },
  {
    id: 'material-housing',
    name: 'Housing, links, and supports',
    role: 'Maintain bearing alignment and transmit foot-strike loads to the drive.',
    processes: ['CNC milling', 'Forging or casting at production scale', 'Anodizing or coating', 'Concentricity inspection'],
    risk: 'Use structural analysis, fatigue testing, and tolerance analysis to validate a lighter housing.',
    architectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    sourceIds: [],
  },
];

export const kneeProblems: KneeProblem[] = [
  {
    id: 'problem-thermal',
    name: 'Thermal limits',
    description: 'The knee alternates between dynamic peaks and holding a pose. Assess peak torque alongside duration, temperature, and cooling.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'What RMS torque or force does the drive see in a representative cycle, and how does heat leave the assembly?',
    claimIds: ['claim-maxon-conditions'],
  },
  {
    id: 'problem-impact',
    name: 'Impact and reflected inertia',
    description: 'Foot strike and falls create impulse loads. The gearbox, screw, sensors, and housing can experience different peaks.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'What load spectrum, post-impact backlash limit, and mechanical protection apply?',
    claimIds: ['claim-qdd-backdrive'],
  },
  {
    id: 'problem-comparability',
    name: 'Datasheet comparability',
    description: 'Rated, continuous, peak, and maximum torque ratings can describe different test conditions. Speed may be measured at no load.',
    affectedArchitectureIds: ['high-ratio-rotary', 'qdd', 'linear-linkage'],
    designQuestion: 'Do voltage, temperature, cooling, duty cycle, and operating point match?',
    claimIds: ['claim-linear-speed-force', 'claim-maxon-conditions'],
  },
  {
    id: 'problem-kinematics',
    name: 'Linkage kinematics',
    description: 'A linear drive changes mechanical advantage with knee angle. Some angles can produce high forces and poor controllability.',
    affectedArchitectureIds: ['linear-linkage'],
    designQuestion: 'How do the Jacobian, distance from singularity, and screw force vary over the full range of motion?',
    claimIds: ['claim-linkage-nonlinear'],
  },
];

export const massReductionPaths: MassReductionPath[] = [
  {
    id: 'mass-ratio-duty-cycle',
    title: 'Size the reduction ratio for the duty cycle',
    mechanism: 'Optimize RMS torque, speed, and heat together to reduce excess motor and transmission capacity.',
    tradeoffs: ['Smaller margin before overheating', 'Greater sensitivity to changes in use', 'Walking, squatting, lifting, and falls require validation'],
    dependencies: ['Load-cycle data', 'Thermal model', 'Motor and gearbox efficiency map'],
    status: 'hypothesis',
    sourceIds: ['src-mit-cheetah', 'src-maxon-hej70-datasheet'],
  },
  {
    id: 'mass-proximal-placement',
    title: 'Move the drive toward the hip',
    mechanism: 'A remote or linear drive can reduce the leg inertia associated with mass farther from the hip. Evaluate total assembly mass separately.',
    tradeoffs: ['Additional links and pivots, and nonlinear motion', 'Possible side loads', 'More complex control and assembly'],
    dependencies: ['Four-bar linkage optimization', 'Jacobian model', 'Tolerance control'],
    status: 'research-result',
    sourceIds: ['src-humanoid-parallel'],
  },
  {
    id: 'mass-qdd',
    title: 'Use QDD where cooling allows',
    mechanism: 'A large motor with low gearing can replace a high-ratio assembly and reduce reflected inertia.',
    tradeoffs: ['Larger motor diameter', 'Higher phase current', 'Less passive holding', 'Total mass savings require validation'],
    dependencies: ['Power electronics', 'Battery and wiring', 'Heat dissipation path', 'Impedance control'],
    status: 'research-result',
    sourceIds: ['src-mit-cheetah', 'src-stanford-doggo'],
  },
  {
    id: 'mass-structural-integration',
    title: 'Integrate the housing into the leg structure',
    mechanism: 'Use the actuator housing as a load-bearing part of the leg to eliminate duplicate flanges and fasteners.',
    tradeoffs: ['More difficult servicing', 'Higher cost of tight tolerances', 'Greater risk of cascading failure', 'Fatigue validation required'],
    dependencies: ['FEA', 'Tolerance stack', 'Access to bearings and wiring', 'Repair plan'],
    status: 'hypothesis',
    sourceIds: [],
  },
];

export const kneeRelationships: KneeRelationship[] = [
  { id: 'rel-high-reducer', fromId: 'high-ratio-rotary', toId: 'material-reducer', type: 'requires-material', status: 'confirmed', conditions: 'Applies to strain-wave gearbox implementations.', sourceIds: ['src-harmonic-fha-mini'] },
  { id: 'rel-qdd-impact', fromId: 'qdd', toId: 'problem-impact', type: 'addresses-problem', status: 'research-result', conditions: 'Depends on low reduction and suitable motor inertia.', sourceIds: ['src-mit-cheetah'] },
  { id: 'rel-linear-screw', fromId: 'linear-linkage', toId: 'material-screw', type: 'requires-material', status: 'confirmed', conditions: 'Applies to ball-screw and roller-screw implementations.', sourceIds: ['src-ewellix-casm', 'src-tolomatic-rsa'] },
  { id: 'rel-linear-high', fromId: 'linear-linkage', toId: 'high-ratio-rotary', type: 'conditional-alternative', status: 'hypothesis', conditions: 'Requires validation of torque, speed, range of motion, packaging, control, and service life.', sourceIds: ['src-humanoid-parallel'] },
  { id: 'rel-qdd-high', fromId: 'qdd', toId: 'high-ratio-rotary', type: 'conditional-alternative', status: 'hypothesis', conditions: 'Requires the motor, electronics, and cooling to handle RMS and peak loads.', sourceIds: ['src-mit-cheetah'] },
  { id: 'rel-mab-map', fromId: 'company-mab', toId: 'product-mab-map', type: 'produces', status: 'manufacturer-claim', conditions: 'The vendor lists this component. Supply to a specific OEM is unverified.', sourceIds: ['src-mab-map10030'] },
  { id: 'rel-maxon-hej', fromId: 'company-maxon', toId: 'product-maxon-hej90', type: 'produces', status: 'manufacturer-claim', conditions: 'The catalog release identifies the product. Humanoid customers are unspecified.', sourceIds: ['src-maxon-hej-release'] },
  { id: 'rel-mit-qdd', fromId: 'org-mit', toId: 'qdd', type: 'researches', status: 'research-result', conditions: 'Quadruped research platform.', sourceIds: ['src-mit-cheetah'] },
];

export const kneeEntityIds = new Set([
  ...kneeArchitectures.map((item) => item.id),
  ...commercialSolutions.map((item) => item.id),
  ...researchDevelopments.map((item) => item.id),
  ...materialDependencies.map((item) => item.id),
  ...kneeProblems.map((item) => item.id),
  'company-mab',
  'company-maxon',
  'org-mit',
]);

