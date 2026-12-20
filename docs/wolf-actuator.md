# WOLF V1.1 actuator CAD study

[Local production preview](http://127.0.0.1:4173/research/knee-drive#actuator) · Reviewed 2026-12-20

## Evidence and limits

Anthrobotics identifies [the original STEP upload](https://github.com/Anthrobotics/wolf-actuator/commit/ff5ad5cbe97612c7bc71535dc443d0813a7ca042) as V1.1. Use its [versioned specifications and bill of materials](https://github.com/Anthrobotics/wolf-actuator/tree/ff5ad5cbe97612c7bc71535dc443d0813a7ca042) with the [pinned AP242 file](https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/CAD/wolf-actuator-assembly.step). The later repository overview describes V1.2. The STEP header gives 2024-07-27. The hardware is an independent example of a Wolfrom planetary drive. Its installation in the Berkeley Lite V2 knee has not been established.

The V1.1 specification lists 34:1, diameter 202.3 mm and height 67 mm. The GLB spans approximately 202.17 × 202.17 × 67 mm. The 0.13 mm diameter discrepancy is unresolved. Use original design data for fit checks. Torque figures in this revision are theoretical or describe V1.0 tests. Motion shows ideal rigid-body kinematics. Physical performance remains unverified.

The versioned parts list specifies printed gears, end plates, housing rings, encoder fixtures and modular bearings, plus an Eaglepower 8318 100 KV motor. The source lists FDM, SLS and CNC as options. Specific grades, process parameters and tolerances for the exported build are unknown. The STEP includes 40 radial elements labeled `cc`. These are visually distinguished as stator blocks. They do not establish winding turns, wire grade or pole count. The encoder board, its sensing magnet and some fastening hardware are absent. The colors, grouping and exploded offsets are inspection aids. Section clips the mesh without generating solid end caps.

## Motion and tooth engagement

The [assembly guide](https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/WOLF%20Actuator%20Assembly%20and%20Usage%20Guide%20%5BV1.1%5D.pdf) describes the stack in steps 5–12 and the mounting arrangement in the usage section. We hold the stator and both end plates fixed, couple the rotor to the sun, and treat both internal rings and their outer housings as one output. The planet alignment fixture is removed after assembly. Orbit denotes the motion of the planet centers around the motor axis.

The [tests](../src/data/wolfMotion.test.ts) slice the STEP-derived GLB across the tooth rows. They count crossings of the mid-height radius around each axis.

| Axial station (mm) | Mating profiles | Teeth per planet at this station |
| --- | --- | --- |
| −5 and 27 | Front and back plates, 156 teeth each | 24 |
| 5.5 and 16 | Sun, 96 teeth, and rings B and A, 144 teeth each | 24 |

Let I denote input, C orbit, B planet spin and O output, all measured relative to the fixed plates from the assembled pose. The [kinematic model](../src/data/wolfMotion.ts) solves the rolling constraints in the orbiting frame.

```text
96 (I − C) + 24 (B − C) = 0
−156 C = 24 (B − C)
144 (O − C) = 24 (B − C)
```

For one input turn, C = 8/21 turn, B = −44/21 turns and O = −2/63 turn (−11.43°). **The modeled reduction is 31.5:1 with reversed output.** The V1.1 guide and specifications list 34:1. Keep the two values separate pending measurement of a matching build or a designer clarification.

The tests sample 12 planets against six mating profiles at 24 phases over a mesh cycle. The minimum sampled radial gap for each of the 1,728 combinations was positive and below 0.5 mm. This screening uses tessellated sections and radial interpolation. It cannot certify full 3D clearance, backlash, contact forces, torque or efficiency.

In **Motion**, use **Reset** then **Step 1 turn** to reproduce the angles. **Step 1 tooth** advances the rotor by 3.75° in the selected direction. **Track planet** follows planet 12 at a bore radius of 62.354 mm. Its [tooth profiles](../src/data/wolfSection.ts) use the measured outlines at Z = 16 mm with simplified circular web boundaries. **Show 3D** restores the full tooth geometry. Readouts always use the fixed frame. Color, index marks, hidden covers and illustrative speed settings aid inspection. The animated adaptation and profiles retain CC BY-SA 4.0. All movement runs in the viewer and the downloaded GLB remains static.

## Geometry and conversion

- 107 B-rep bodies are tessellated with Open CASCADE, 0.065 mm linear and 0.32 rad angular deflection. The scene uses metres. Mesh positions are rounded to 0.001 mm and normals stored as normalized signed 16-bit integers.
- The STEP also contains 69 distinct tessellated shells used twice, omitted by the B-rep reader. [The bearing reader](../tools/wolf-bearings.mjs) decodes the AP242 point map, normals and triangle indices. Assembly occurrences 22–90 use −45° about Z and +31 mm. Occurrences 95–163 use −15° and −20 mm. Both parents are identity. Each row has 66 rollers, two races and one cage. The same geometry is reused across both rows.
- 245 individually named nodes in 13 groups, 550,312 triangles including instances. The [viewer](../src/components/WolfViewer.tsx) retains each local transform and adds only display offsets in Exploded. The downloaded GLB keeps the assembled pose. Consumers must support EXT_meshopt_compression and KHR_mesh_quantization.
- WOLF by Anthrobotics, inspired by Robin Fröjd’s RFX gearbox. The original and GLB adaptation are [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Preserve the [notice](../public/models/WOLF-LICENSE.txt), original attribution, change description and ShareAlike terms. The viewer code remains under the repository license.

## Reproduce from the repository root

Use Node 22 and the existing app dependencies. The following tooling is local to the conversion cache. A normal app build uses the committed GLB.

```sh
npm install --prefix node_modules/.cache/step-tools --no-audit --no-fund --ignore-scripts --no-save occt-import-js@0.0.23 @gltf-transform/core@4.2.1 @gltf-transform/extensions@4.2.1 meshoptimizer@0.22.0
node --max-old-space-size=6144 tools/import-wolf.mjs
pnpm exec vitest run src/data/wolf.test.ts src/data/wolfMotion.test.ts
pnpm build
pnpm check:3d
```

[Importer](../tools/import-wolf.mjs) checks source hashes before processing. Allow several minutes and a few GB of memory for the first conversion. The 88,565,658-byte STEP stays under the ignored cache. GLB output is 6,496,428 bytes. The manual release check rejects unknown model or notice bytes. The 3D release check still flags 28 held legacy assets in the full build.

| File | SHA-256 |
| --- | --- |
| Source STEP | `b352183e1bd0d55c403a6f406c3b2886a3b1b374b47cf32bcb69d4277d252e35` |
| Adapted GLB | `a17a08b5397f3b61c2d9bddcaa26fa71dd8eae7d45b5c17d07b4e923ad0e7a2b` |
| Bundled notice with LF endings | `f98a718b0e8d993038cc064584ef0fe75d5e9471ea70764c9f2371e16fcdc820` |
