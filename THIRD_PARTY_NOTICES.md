# Third-party notices

Humanoid Atlas remains licensed under the repository's existing MIT License. Dependencies and media retain their own licenses; this file does not relicense third-party work.

## Runtime packages

| Package | Declared license |
| --- | --- |
| `@clerk/clerk-react` | MIT |
| `@react-three/drei` | MIT |
| `@react-three/fiber` | MIT |
| `@rerun-io/web-viewer-react` | MIT |
| `@stripe/react-stripe-js` | MIT |
| `@stripe/stripe-js` | MIT |
| `@upstash/redis` | MIT |
| `@vercel/analytics` | MIT |
| `@xyflow/react` | MIT |
| `apache-arrow` | Apache-2.0 |
| `gsap` | [GSAP Standard “no charge” license](https://gsap.com/standard-license/) |
| `parquet-wasm` | MIT OR Apache-2.0 |
| `react`, `react-dom` | MIT |
| `react-helmet-async` | Apache-2.0 |
| `react-router-dom` | MIT |
| `recharts` | MIT |
| `three` | MIT |

Versions are locked in `pnpm-lock.yaml`. The authoritative license text is the `LICENSE` file distributed with each installed package.

## Models and media

[WOLF V1.1](public/models/wolf-v11.glb) by Anthrobotics, inspired by Robin Fröjd’s RFX gearbox. [Original STEP](https://github.com/Anthrobotics/wolf-actuator/blob/776a5654bf2e6fdefbad1ce0f4d88dcaaf1e6dea/CAD/wolf-actuator-assembly.step). Humanoid Atlas triangulated solids, restored tessellated bearings, converted units, grouped, recolored and compressed the assembly. The original and this adaptation are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep the [notice](public/models/WOLF-LICENSE.txt) and embedded credit with the adaptation. See [model notes](docs/wolf-actuator.md).

The Berkeley Humanoid Lite V2 left knee in [lite-v2-left-knee.glb](public/models/lite-v2-left-knee.glb) derives from the [lite robot description](https://github.com/berkeley-humanoids/lite_description/tree/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21/lite_description/robots/lite). Copyright 2026 -T.K.-. Preserve the [complete MIT notice](public/models/Lite-LICENSE.txt), also embedded in the GLB scene. The importer transforms three STL visual meshes into knee coordinates, computes normals, indexes vertices, colors the links and packages them in GLB. See [source and conversion details](docs/lite-knee.md).

The three architecture views use original procedural Three.js models and original SVG fallback diagrams. The FHA-14C manual and Ewellix CASM catalogue are linked from distributor-hosted copies. Neither reference includes a bundled CAD model or PDF. The previous STEP URL returned HTTP 404 on 2026-12-19 and was removed.

The two WebXR hand GLBs match the generic-hand assets. Copyright (c) 2019 Amazon. Preserve the [complete MIT notice](public/models/WebXR-LICENSE.txt) with the models.

See [the inherited 3D audit](docs/ASSET_RIGHTS.md) for original sources, matching evidence and release decisions. Distribution rights remain unresolved for 14 PLYs and 14 Honpine STEP files. Other images, PDFs and videos require a separate review.

## Herbert knee measurements

[Herbert: design and realization of a full-sized anthropometrically correct humanoid robot](https://doi.org/10.3389/frobt.2015.00014), © 2015 Brennand Pierce and Gordon Cheng, Frontiers in Robotics and AI 2:14, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [data excerpt](src/data/herbertTrace.ts) adapts Figure 14B. We digitized one 16 s interval, interpolated and rounded angle and torque, reversed the torque sign and generated new charts and metrics. The article and images are not bundled. See the [reproduction notes](docs/knee-validation.md).
