# WOLF V1.1 actuator CAD study

[Local production preview](http://127.0.0.1:4173/research/knee-drive#actuator) · Reviewed 2026-12-20

## Evidence and limits

Anthrobotics identifies [the original STEP upload](https://github.com/Anthrobotics/wolf-actuator/commit/ff5ad5cbe97612c7bc71535dc443d0813a7ca042) as V1.1. Use its [versioned specifications and bill of materials](https://github.com/Anthrobotics/wolf-actuator/tree/ff5ad5cbe97612c7bc71535dc443d0813a7ca042) with the [pinned AP242 file](https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/CAD/wolf-actuator-assembly.step). The later repository overview describes V1.2. The STEP header gives 2024-07-27. The hardware is an independent example of a Wolfrom planetary drive. Its installation in the Berkeley Lite V2 knee has not been established.

The V1.1 specification lists 34:1, diameter 202.3 mm and height 67 mm. The GLB spans approximately 202.17 × 202.17 × 67 mm. The 0.13 mm diameter discrepancy is unresolved. Use original design data for fit checks. Torque figures in this revision are theoretical or describe V1.0 tests. No load or motion simulation is claimed.

The versioned parts list specifies printed gears, end plates, housing rings, encoder fixtures and modular bearings, plus an Eaglepower 8318 100 KV motor. The source lists FDM, SLS and CNC as options. Specific grades, process parameters and tolerances for the exported build are unknown. The STEP includes 40 radial elements labeled `cc`. These are visually distinguished as stator blocks. They do not establish winding turns, wire grade or pole count. The encoder board, its sensing magnet and some fastening hardware are absent. The colors, grouping and exploded offsets are inspection aids. Section clips the mesh without generating solid end caps.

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
pnpm exec vitest run src/data/wolf.test.ts
pnpm build
pnpm check:3d
```

[Importer](../tools/import-wolf.mjs) checks source hashes before processing. Allow several minutes and a few GB of memory for the first conversion. The 88,565,658-byte STEP stays under the ignored cache. GLB output is 6,496,428 bytes. The manual release check rejects unknown model or notice bytes. The full build still fails for the 28 held legacy assets.

| File | SHA-256 |
| --- | --- |
| Source STEP | `b352183e1bd0d55c403a6f406c3b2886a3b1b374b47cf32bcb69d4277d252e35` |
| Adapted GLB | `a17a08b5397f3b61c2d9bddcaa26fa71dd8eae7d45b5c17d07b4e923ad0e7a2b` |
| Bundled notice with LF endings | `f98a718b0e8d993038cc064584ef0fe75d5e9471ea70764c9f2371e16fcdc820` |
