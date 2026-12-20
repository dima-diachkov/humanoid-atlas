# Inherited 3D assets — release review

Reviewed 2026-12-19 against [upstream be296ce](https://github.com/kingjulio8238/humanoid-atlas/tree/be296cea851bec508c0974b36a69426f9044eb0d). All 30 inherited 3D files were present unchanged at `0e55d22`. This is a record of available evidence for this fork, not a finding of infringement or a legal opinion.

**Public release of the complete Atlas build is on hold.** The two WebXR hand files have a verified license. Permission to distribute the 14 PLYs and 14 STEP files through this fork remains unconfirmed. The [Atlas MIT notice](../LICENSE) covers the project software and associated documentation. We found no evidence that the upstream maintainer can relicense those third-party assets.

## New models reviewed 2026-12-20

The [Lite V2 knee](lite-knee.md) is a separate MIT-licensed CAD export. The [WOLF V1.1 actuator](wolf-actuator.md) is a CC BY-SA 4.0 adaptation of Anthrobotics’ STEP assembly. The full build contains 32 standalone 3D assets, with four cleared and the same 28 on hold. The checker verifies each approved GLB and its corresponding notice.

## Evidence by group

| Files under public/ | Count | Evidence | Release decision |
| --- | ---: | --- | --- |
| `models/left-hand.glb`, `models/right-hand.glb` | 2 | Git blob IDs match WebXR and the package explicitly licenses its 3D assets under MIT | Keep with the complete copyright and permission notice |
| `models/*.ply` listed below | 10 | SHA-256 matches against Humanity’s Last Machine | Hold pending permission, replacement or exclusion |
| `models/compute.ply`, `encoder.ply`, `end-effector.ply`, `tactile-sensor.ply` | 4 | Historical guide suggests the same collection. Its estimated counts differ. No exact source identified | Hold pending identification and permission, replacement or exclusion |
| `shop/hpjm/step/*.step` | 14 | Honpine storefront history and manufacturer downloads. No transferable distribution terms located | Hold for hosting, conversion and redistribution |

### WebXR hands

Introduced in [ec740d0](https://github.com/kingjulio8238/humanoid-atlas/commit/ec740d07475cf07ca5b57d424c0d00291e8b3423) for the tactile viewer. Both files match the WebXR generic-hand profile at revision `f4992299601614adbfefd398dc8e281556bb7444` by Git blob ID and size.

| Source | Git blob | Bytes |
| --- | --- | ---: |
| [Left](https://github.com/immersive-web/webxr-input-profiles/blob/f4992299601614adbfefd398dc8e281556bb7444/packages/assets/profiles/generic-hand/left.glb) | `670ec9bed67d3e509859641d2194a9cab7d9fc29` | 94,572 |
| [Right](https://github.com/immersive-web/webxr-input-profiles/blob/f4992299601614adbfefd398dc8e281556bb7444/packages/assets/profiles/generic-hand/right.glb) | `215f50d70fb7a5a884025b508cf5c58230913371` | 94,004 |

The [asset package README](https://github.com/immersive-web/webxr-input-profiles/blob/f4992299601614adbfefd398dc8e281556bb7444/packages/assets/README.md) specifies MIT for GLB files. Preserve the [complete upstream license](https://github.com/immersive-web/webxr-input-profiles/blob/f4992299601614adbfefd398dc8e281556bb7444/packages/assets/LICENSE.md), copyright (c) 2019 Amazon. The [bundled notice](../public/models/WebXR-LICENSE.txt) matches upstream blob `af9f7946cf9dac966b43c2d3d7dbd6144e7661fc` and is linked on `/licenses`. Carry it with any separate distribution.

### Point clouds

[Commit 20004c8](https://github.com/kingjulio8238/humanoid-atlas/commit/20004c8d9cc780989196705045093f77420fb767) added the 14 PLYs. A [historical guide](https://github.com/kingjulio8238/humanoid-atlas/blob/0d981200be413d3468ccb5c07270fea2565694a2/humanitys-last-machine-ply-guide.md) identifies [Humanity’s Last Machine](https://www.humanityslastmachine.com/humanoid-landscape) and lists the source filenames. The guide was removed in [874c9ab](https://github.com/kingjulio8238/humanoid-atlas/commit/874c9ab7f30c644206ffdc2b9be811dd5ae7e333). Its reuse advice does not establish a grant from the creators. The publication credits Sourish Jasti, Zoey Tang, Intel Chen and Vishnu Mano, with design by Noor Alam and support from RoboStrategy.

Each pair below had matching SHA-256 digests on the review date. The names on the right are relative to the publication’s `/models/Gaussian Splats/` directory. No redistribution license was located on the reviewed pages or in the PLY headers.

| Local PLY | Source PLY |
| --- | --- |
| skeleton | Skeleton |
| bldc-motor | Brushless DC Motor |
| harmonic-reducer | Reducers - Strain Wave Reducer |
| planetary-screw | Screws-Planetary Screw |
| bearings | Bearings |
| battery | Battery |
| pcb | PCBs - pcb |
| camera-sensor | General Sensors - Standard Camera |
| linear-actuator | Actuators - Linear actuator |
| rotary-actuator | Actuators - Rotary actuator |

### HPJM engineering files

[Commit af33f89](https://github.com/kingjulio8238/humanoid-atlas/commit/af33f891141b025b041844fc45662e5f9c0bda46) mentions a signed agreement for the original storefront. No contract text establishing coverage of this fork was found. The [Honpine download catalog](https://www.honpine.com/news/Harmonic-Drive-Robot-Joint-Motor/HPJM/) provides drawings. We found no permission there for independent rehosting or derivative GLB models. The STEP headers use CRA-RI identifiers with blank author and organization fields. Confirm model, revision, rights holder and permitted uses before relying on them.

The variants are `HPJM-RE{size}-PRO.step` for sizes 30-40, 40-52, 50-60, 50-70, 60-70, 60-80, 70-80, 70-90, 80-97, 80-110, 100-120, 100-142, 110-145 and 110-170.

## Release procedure

1. Keep the staging project protected. The procedural knee models and SVG diagrams use no vendor mesh. Direct entry to the knee route no longer preloads the legacy skeleton. Vite still copies the entire public directory, including unused models, into the full build.
2. Before public release, obtain evidence covering public hosting, browser delivery, modifications and intended commercial use, or exclude or replace each held asset and its references. Preserve local working files. Review the existing fork and earlier deployment copies separately. Changes to a new build do not remove Git history.
3. Build and run `pnpm check:3d` against `dist`. To inspect another built site, run `node tools/check-3d-rights.mjs <directory>`. The manual check returns a nonzero exit code for unrecognized 3D files, changed models or a missing/changed notice. Add approvals with pinned evidence and exact digests. This command does not change hosting settings or automatically block deployments.
4. Review other media separately. The audit covers standalone 3D files, excluding the 41 model images, 49 shop images, 14 shop PDFs, 2 shop videos and poster under `videos`, 3 demo videos, branding, embedded data and remote content.
