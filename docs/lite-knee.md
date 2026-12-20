# Berkeley Humanoid Lite V2 left knee

Reviewed 2026-12-20. Open [CAD model](http://127.0.0.1:4173/research/knee-drive#cad) on a local production preview. The model represents the full-body **lite** variant. The three concepts on Compare remain separate engineering illustrations.

## Source and scope

- [Official robot descriptions](https://github.com/berkeley-humanoids/lite_description/tree/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21) at revision `adfa06d0a9eedae8fef732f78dcd4a36b15d8f21`. The [MIT license](https://github.com/berkeley-humanoids/lite_description/blob/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21/LICENSE) is bundled as [Lite-LICENSE.txt](../public/models/Lite-LICENSE.txt) and in GLB scene extras. Copyright 2026 -T.K.-.
- [Onshape export configuration](https://github.com/berkeley-humanoids/lite_description/blob/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21/lite_description/robots/lite/cad/config.json) specifies the Humanoid Export assembly, Sim configuration, merged and simplified STLs. Use [visual meshes](https://github.com/berkeley-humanoids/lite_description/tree/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21/lite_description/robots/lite/meshes/visual) for inspection only. No rights to unrelated Onshape documents or vendor drawings are inferred.
- [URDF](https://github.com/berkeley-humanoids/lite_description/blob/adfa06d0a9eedae8fef732f78dcd4a36b15d8f21/lite_description/robots/lite/urdf/lite.urdf) supplies the visual offsets, axis, masses and limits. These are simulation values. The exported shapes omit drive internals. Material grades, processes, machining tolerances and installed actuator performance are unverified. No FHA-14C or Honpine geometry is used.

| URDF link | Display label | Model mass | Zero-pose mesh bounds in display X × Y × Z |
| --- | --- | ---: | --- |
| left_hip_yaw | Thigh | 1.54 kg | 117 × 252 × 110 mm |
| left_knee_pitch | Knee carrier | 0.23 kg | 103 × 123 × 94 mm |
| left_ankle_yaw | Shank | 1.03 kg | 95 × 277 × 91 mm |

Bounds are rounded axis-aligned extents of the transformed visual meshes. Each URDF link may contain multiple physical components. The carrier mass cannot establish the mass of a motor or drive.

## Reproduce

Run `node tools/import-lite-knee.mjs` with the locked dependencies and Node 22. The first run downloads the pinned inputs to `node_modules/.cache/lite-knee`. The [importer](../tools/import-lite-knee.mjs) verifies each SHA-256 and reads only the known export format. A source change requires reviewing the geometry, transforms, license, limits, data, tests and release digests together.

Use metres. Apply URDF fixed-axis RPY as Rz · Ry · Rx and each visual translation. In the knee frame apply the inverse knee origin to the thigh, identity to the carrier, and the ankle-yaw origin to the shank. Map URDF (x,y,z) to display (−x,z,y). Positive pitch rotates the distal pair about display +Z. Clamp the 135° slider endpoint to the exact URDF limit of 2.35619 rad. Secondary yaw stays zero. The initial 65° pose, colors, exploded gaps and angle guides are display choices. Downloaded geometry starts at zero.

The indexed GLB contains 26,704 triangles in three named meshes, 949,908 bytes. Repeated local conversion produced SHA-256 `dddaeae53029af5f9225ffb78472fe75ce6c630c73c082f5ca07ec709cfc5c34`. The viewer loads this file on demand, reuses geometry and renders only when the scene changes.

## Checks

1. Run `pnpm exec vitest run`, `pnpm build`, then `pnpm check:3d`. The last command reports the [unresolved legacy files](ASSET_RIGHTS.md).
2. Open the CAD tab. Select all three numbered markers and match each name, mass, bounds and original STL destination. Check orbit, zoom, flexion at both ends, exploded gaps, close-up guides and reset. Confirm the GLB and MIT text are served.
3. Check desktop and mobile widths. At `http://127.0.0.1:5173/tools/knee-no-webgl.html#cad`, expect an explicitly labeled schematic and working angle controls.
