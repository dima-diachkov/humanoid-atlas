# Humanoid Atlas — Project status and roadmap

Last updated: 2026-12-25. This is the living project record. Update it alongside implementation, tests, research, and releases. Keep the current status concise and retain a dated log of meaningful decisions.

## 1. Product goal and operating decisions

Build a commercial research portal that helps buyers identify which material producers, component suppliers and manufacturing specialists could capture growth as humanoid robotics scales. Use engineering evidence to trace demand through the supply chain, test commercial claims and quantify their significance to each business.

- Conversation with the owner is in Ukrainian. The site, data, and technical documentation are in English.
- Use the existing knee drive as a worked example. Prioritize a paid research pilot. Blender is optional if it improves a buyer-facing example. Defer additional physics, digital prototypes and body nodes.
- Retain the Atlas React/TypeScript/Vite stack and use React Three Fiber and Three.js for interactive models. The current research route works without AI keys.
- Engineering illustrations represent generalized assemblies. Product-specific geometry and performance need sources and appropriate usage rights.
- Preserve the existing MIT license for the upstream code. Track independent third-party asset licenses in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
- Store research data in structured TypeScript for the MVP. Record source URLs, dates, evidence status, conditions, and unknowns. Keep OEM supply claims separate from catalog product availability.
- Avoid unsupported numerical improvement estimates, price assumptions, or comparisons of peak and continuous ratings. Label any illustrative design values and calculation assumptions.
- Validate the commercial offer before implementing registration, live payments, database migration, automated collection or public AI requests. AI features must degrade gracefully without a key. Any future public AI endpoint needs server-side secrets and usage limits.
- No paid services or custom domain purchases are authorized for the current phase.

## 2. Source control, environments, and current release

| Item | Recorded state |
| --- | --- |
| User fork (`origin`) | [dima-diachkov/humanoid-atlas](https://github.com/dima-diachkov/humanoid-atlas) |
| Original (`upstream`) | [kingjulio8238/humanoid-atlas](https://github.com/kingjulio8238/humanoid-atlas) |
| Feature branch | [feature/knee-drive-mvp](https://github.com/dima-diachkov/humanoid-atlas/tree/feature/knee-drive-mvp) |
| Initial upstream commit | `be296cea851bec508c0974b36a69426f9044eb0d` |
| Verified branch baseline (2026-12-19) | `0e55d22` matched the user fork and was deployed to protected staging before the asset audit changes. |
| CAD application commits | `ba0acf2` for the [knee](http://127.0.0.1:4173/research/knee-drive#cad), `c569156` for the [WOLF actuator](http://127.0.0.1:4173/research/knee-drive#actuator). Motion added in `4f26274`. Ratio audit added in `82fe157`. Materials and loads added in `c711095`. All verified locally. No CAD staging deployment confirmed. |
| Local development | `pnpm dev`, then http://127.0.0.1:5173/research/knee-drive |
| Vercel project | `humanoid-atlas-knee-preview` |
| Latest confirmed deployment (2026-12-19) | [Protected staging preview](https://humanoid-atlas-knee-preview-2ovc35va5-dimadiachkovs-projects.vercel.app/research/knee-drive#architectures) — `2f3c623`, READY, staging, anonymous HTTP 302. All four Vite output names reproduced locally with the Git LF copy of LICENSE. |
| Production merge | Pending. The application feature is still on its feature branch. |

The staging deployment was manually initiated from the GitHub commit. Automatic Git-to-Vercel deployment has not been verified. Re-check remote state and deployment status before changing or reporting them. Do not expose private preview content or purchase services during routine builds.

## 3. Implemented functionality

| Area | State |
| --- | --- |
| Research navigation and leg entry point | Implemented |
| Knee function, challenges, architecture comparison, materials, companies/research, and sources | Implemented in English |
| Data set | 3 candidate architectures, 8 commercial references, 5 research examples, 32 structured sources |
| Architecture models | High ratio (strain-wave), QDD (planetary), and linear linkage. Original procedural Three.js assemblies with orbit/zoom, Motion, and Exploded view. |
| CAD study | [Berkeley Humanoid Lite V2](lite-knee.md), left leg of the lite variant. Three CAD-derived visual meshes, URDF motion, selectable links, exploded view, close-up pitch guides, download and labeled SVG fallback. |
| Actuator CAD | [Anthrobotics WOLF V1.1](wolf-actuator.md). Independent Wolfrom drive, 245 bodies, 13 selectable groups, movable section, exploded view and isolation. No claimed Berkeley fitment. |
| Actuator motion | [Ideal kinematics](wolf-actuator.md#motion-and-tooth-engagement) with fixed end plates, rotor, 12 planets and output rings. Track a planet in 3D or see the tooth profiles at Z = 16 mm. The [STEP and independent STL checks](wolf-actuator.md#why-315-and-34-differ) support 31.5:1 reverse output. Forcing 34:1 causes sampled profile overlap under the same constraints. The origin of the specification and hardware ratio remain open. |
| WOLF engineering | [Materials and manufacturing](wolf-actuator.md#materials-and-manufacturing) for all 13 groups, linked CAD isolation, editable gear torque and load sharing, independent bearing load and offset. Static comparisons only. |
| Knee torque calculator | [Local preview](http://127.0.0.1:4173/research/knee-drive#calculator) in `1166ff8`. Hold, squat, step up and step down with synchronized leg motion and torque plot, peak and RMS torque, speed, work, CSV and architecture comparison. [Assumptions and reference cases](knee-torque.md). |
| Robot test & drives | [Local study](http://127.0.0.1:4173/research/knee-drive#validation) in `bd47873`. [Herbert validation notes](knee-validation.md), two prediction modes, interactive plot, CSV, and five commercial rotary outputs against recorded, reconstructed or user-defined demand. |
| Component inspection | Click/select representative assembly components, read descriptions, follow source links. |
| Rotary comparison | Side-by-side models, shared 0–85° angle, synchronized mode, motor travel readouts. Example ratios 50:1 and 4:1 are illustrative. |
| Commercial example | FHA-14C 50:1, 24 V DC, with [manufacturer manual](https://www.electromate.ca/media/assets/catalog-library/pdfs/harmonic-drive/fha_mini.pdf) section 1-4-2. The old STEP link returned 404 and was removed. No vendor CAD imported. |
| Guided research route | How can we reduce knee-drive mass? Qualitative approaches, compromises, and dependencies. |
| Data integrity | Tests cover unique IDs, resolution of relationships and sources, and the intended sample size. |
| Licenses | MIT notice preserved, third-party notices and website licenses route provided. |

Important code and evidence locations:

- `src/components/KneeDriveResearch.tsx` — route, comparison, and research UI.
- `src/components/KneeAssemblyModel.tsx` and corresponding CSS — motion, selection, and procedural 3D assembly rendering.
- `src/data/kneeDrive.ts` and `src/data/kneeDrive.test.ts` — research data and integrity checks.
- [Knee-drive MVP](knee-drive-mvp.md) — historical repository audit and implementation details.
- [Third-party notices](../THIRD_PARTY_NOTICES.md) — license metadata and unresolved legacy asset provenance.

## 4. Verification and open issues

| Check | Last recorded result | Next action |
| --- | --- | --- |
| Production build | Passed 2026-12-20. Large chunks remain (~1.20 MB and 876 kB before gzip) | Repeat for each code release |
| Unit/integrity tests | 126 passed on 2026-12-20, including 18 CAD, 6 materials/load, 12 knee calculator and 9 hardware comparison checks | Repeat for each code release |
| Lint | License page and knee files passed. App.tsx has the same 4 errors and 3 warnings as before this audit. Baseline full-repository lint had 31 errors and 9 warnings. | Keep new files clean and avoid unrelated refactors |
| Single assembly browser QA | All three models, component selection, and retention of 85° through mode switches passed locally on 2026-12-19 | Recheck after viewer changes |
| Local comparison QA | Tested development and production builds. Checked 1440 × 960, 390 × 844 and 320 × 680 browser viewports across the run. Verified shared angles, motor travel, inspection, filters, source URLs, Back/Forward, Research, Skeleton → Legs and All OEMs. | Repeat [browser checks](knee-drive-mvp.md#repeatable-browser-checks) on protected staging. Mobile checks used viewport emulation. |
| WebGL fallback | Simulated unavailable contexts in the dev-only fixture. SVG views retained the angle controls, component cards and rotary readouts. Checked linear at 0° and separated rotary models at 85°. | Test physical low-power devices when available |
| Source availability | Probed 14 source URLs and 2 additional links. Replaced stale FHA and CASM links with manufacturer documents hosted by distributors. Matched the PRS paper by title via Crossref and verified the DOI redirect to IEEE (HTTP 202). | Full text access was not verified. Re-check external links before release. |
| Staging preview protection | Confirmed for all addresses. Build and authentication redirect verified for `2f3c623`. Authenticated browser QA still pending. | Confirm the latest build after login in a desktop and a mobile viewport |
| Inherited media | [3D audit](ASSET_RIGHTS.md) completed. 2 WebXR hand GLBs cleared with MIT notice. 14 PLYs and 14 STEP files on hold. | Replace, exclude or obtain permissions. Review non-3D media separately. Run `pnpm check:3d` on the release artifact. |
| CAD assets | Lite under MIT and WOLF under CC BY-SA 4.0. Exact model and notice checks passed. The full build contains 32 models with 28 legacy files still held. | Resolve the WOLF nominal diameter difference before fit analysis. FHA-14C STEP remains unavailable. |
| Engineering performance data | Comparable load-cycle measurements, service-life data, cooling conditions, and consistent efficiency maps remain incomplete | Define a common test envelope and clearly expose missing inputs |

Vercel initially classified two attempts as production. One was removed and one canceled. A later protected staging deployment succeeded with authentication applied to all project addresses.

## 5. Prioritized roadmap

### Current priority — Legal review and commercial research pilot

Before sharing commercial deliverables, separate the public Atlas fork from private research storage. The first proposed product is an independently authored, manually reviewed B2B industry brief. The operator, customer jurisdictions and legal classification still need confirmation. No clearance for sales is implied.

- [x] Recheck the public fork and release inventory. The fork is visible without login. The 3D check still holds 28 files. The check does not cover the separate drawings, photographs, video or data rights.
- [ ] Confirm the seller, buyer countries and customer type. Review financial research boundaries, conflicts, AI editorial responsibility, privacy, marketing, taxes and contract terms in those jurisdictions before offering a paid pilot.
- [ ] Record rights by source and permitted use, including commercial display, redistribution, exports and derived data. Resolve inherited files in existing public copies as well as future releases.
- [ ] Check brand rights, independent operator disclosures, hosting eligibility, retention and vendor terms. Keep unreviewed AI analysis outside the commercial product.

- [x] Record the [commercial proposal and initial audit](commercial-plan.md) and prepare an English [supplier brief](supplier-brief.md). The buyer, price and test thresholds are hypotheses.
- [x] Review the inherited data structure. The 178 supplier links lack row-level evidence fields. All seven raw material links remain unverified after an initial search.
- [ ] In parallel, prepare a ten-company coverage list for magnets and rotors. Attach dated evidence and isolate unsupported buyer claims before presenting the sample.
- [ ] Test demand with qualified research teams, track actual purchases and renewals, and measure research costs. No outreach, payment or subscription has occurred.
- [ ] Build paid access and change alerts only if buyers demonstrate recurring demand.

### Existing engineering work and release backlog

The following phases preserve completed work and open issues. Public release checks still apply. New engineering scope is deferred.

### Phase 1 — Close and verify the current knee MVP

- [x] Maintain a live project record in this repository.
- [x] Build the three generalized models and add shared-angle rotary comparison.
- [x] Push the feature to the user fork and create a protected Vercel staging deployment.
- [x] Verify the local knee route and comparison, mobile-width layout, navigation, source destinations, fallback and representative Atlas views. See [repeatable checks](knee-drive-mvp.md#repeatable-browser-checks).
- [ ] Verify the updated feature branch on protected staging, including desktop/mobile browser checks after login. Keep protection enabled.
- [x] Inventory inherited 3D files, compare available originals and record clearance decisions and notices.
- [ ] Resolve the 28 held assets and review other media before a public release. The full build still includes the files.
- [ ] Merge the verified feature into the user's `main` when release checks are satisfied. Confirm the Git result and deployment behavior.

### Phase 2 — Engineering-detail models and source traceability

- [x] Select a real joint with clear CAD reuse terms. First case: Berkeley Humanoid Lite V2, left knee, lite variant.
- [x] Match the WOLF V1.1 STEP with its [original release specification and BOM](https://github.com/Anthrobotics/wolf-actuator/tree/ff5ad5cbe97612c7bc71535dc443d0813a7ca042). Record source, license, adaptation and measured bounds.
- [ ] Resolve the nominal 202.3 mm diameter versus ~202.17 mm in the mesh before using it for fit checks. Both heights are 67 mm.
- [x] Prepare and integrate a named, selectable GLB with display materials. Verified interactive behavior and a 950 kB model in the local browser. Physical-device performance remains unmeasured.
- [x] Link each visualized link to its original STL, URDF and general structural material/process record. Label the limits of the simulation export.
- [x] Import a licensed drive assembly with individually visible gears, bearings and motor bodies. Distinguish printed and purchased components using the V1.1 bill of materials.
- [x] Measure tooth counts from the STEP-derived model and check the assembly guide for the fixed, input and output groups. Animate the drive and check all 12 planet meshes at six profile pairs.
- [x] Independently check the V1.1 print files and V1.0.5 plates, review the release history and compare sampled ring engagement at 31.5:1 and 34:1. Use 31.5:1 for the fixed-plate CAD model.
- [ ] Obtain the authors' derivation of 34:1 or a documented correction. No inquiry sent. Independently confirm shaft angles on matching hardware using the [measurement protocol](wolf-actuator.md#counterfactual-and-hardware-check).
- [x] Trace the WOLF V1.1 print build to the original guide, distinguish bought components and identify missing grades. Separate the early 40.8 N·m test report from the V1.2 peak and V1.1 theoretical values.
- [x] Calculate static tangential force magnitudes for the CAD gearing and approximate transverse reactions at the measured bearing rows. Show assumptions, unknowns and sensitivity to load sharing and offset.
- [ ] Before assigning load capacity or life, obtain actual use cycles, thermal logs, measured load distribution, as-built geometry and printed fatigue/creep data. Bearing stiffness, preload and purchased part grades are still open.

### Phase 3 — Knee engineering calculator

- [x] Define four editable load cases with robot mass, payload, leg geometry, support share, range, timing or peak speed, voltage and cooling assumptions.
- [x] Compare joint peak and RMS torque, speed, ideal transmission requirements and motion energy under the same load. Total mass includes the structure and installed actuators. Cooling is recorded only.
- [x] Implement the calculator with units, input validation, equations, documented limits and CSV export. Link the selected demand to Compare without ranking products.
- [x] Verify representative cases against analytical statics, finite differences and work balance. Cover edge conditions and document the mechanics references.
- [x] Compare the calculator with a physical knee cycle. Herbert Figure 14B supplies synchronized angle and torque only. Preserve the observed mismatch and the publication's conflicting peak statements.
- [x] Screen five manufacturer configurations by peak, rated torque, speed definition and time above rated. This is a preliminary comparison only.
- [ ] When engineering work resumes, validate a second cycle with synchronized ground and support reactions, center of pressure, measured joint angle and torque, and segment masses. Check measured torque–speed maps, installed mass and thermal/overload limits before choosing hardware.

### Phase 4 — Extend to more body nodes

- [ ] Reuse the knee research structure for hip, ankle, shoulder, and hand.
- [ ] Extend the interactive map from humanoid functions to parts, alternative designs, materials, processes, companies, and research.
- [ ] Evaluate whether the expanded dataset warrants API/database migration and authenticated features.

## 6. Working protocol

At the start of a task, read this file and inspect the actual Git status. At the end of material work, update implementation statuses, verification results, decisions, blockers, relevant links/commits, and the next concrete action. Keep checkboxes accurate, and retain relevant dates. Work can proceed on independent tasks while a dependent test or external access is blocked.

Release changes as logical commits in the user fork. Validate locally with `pnpm build`, `pnpm exec vitest run`, relevant ESLint, and browser checks when UI changes. Before claiming deployment or a merge, verify the external outcome. Keep secrets in server-side environment configuration.

## 7. Decision and progress history

| Date | Milestone |
| --- | --- |
| 2026-12-05 | Cloned and audited upstream, retained MIT, implemented the initial knee research route and 77-test data validation baseline. |
| 2026-12-06 | Switched to English-only UI, created procedural interactive 3D assemblies, then exposed the differences between strain-wave and planetary drives. |
| 2026-12-07 | Created and configured the owner's GitHub fork, pushed the feature branch, added synchronized rotary comparison and the FHA-14C reference, and produced protected staging deployment. |
| 2026-12-19 | Owner requested a living file for facts, decisions, and plans. Recorded the current state and added repository instructions to keep it updated. |
| 2026-12-19 | Local QA corrected the fixed 35° inspection pose, filtered product counts, history navigation and source destinations. Replaced static CSS diagrams with angle-aware SVG fallback. Added motion tests and a dev-only no-WebGL fixture. Authenticated staging QA remains open. |
| 2026-12-19 | Verified staging build for `0e55d22`. Identified 10 PLYs by SHA-256 and 2 WebXR hands by Git blob. Added the WebXR notice, updated /licenses and restricted skeleton preloading to the homepage. Tested the manual 3D check on the full build (28 held), approved hands (pass), missing notice and changed content (both fail). |
| 2026-12-19 | Confirmed GitHub application commit `2f3c623` and Vercel staging `dpl_EkWALdLMGey2ATrC5VU13EziVpp8`. Local browser verified the Atlas and WebXR license texts, knee comparison and absence of PLY requests until Overview. The manual 3D release check remains red. No production merge. |
| 2026-12-20 | Began Phase 2 independently of protected staging login. Added [Lite V2 CAD](lite-knee.md) in `ba0acf2`. Local browser checks included desktop and 390 × 844 emulation, link selection, dimensions, 0°/135°, exploded view, close-up, reset and the no-WebGL fixture. GLB and license served byte-for-byte. Build, 84 tests and targeted ESLint passed. No public release or main merge. |
| 2026-12-20 | Added [WOLF V1.1](wolf-actuator.md) in `c569156`. Verified browser loading, 13 isolated groups, click selection, section adjustment, exploded spacing, reset, 390 × 844 navigation, no-WebGL access to sources and switching between CAD studies. Repeated export matched. GLB and notice served byte-for-byte, missing notice and altered GLB rejected. Build, 88 tests and targeted lint passed. Protected staging and public release remain pending. |
| 2026-12-20 | Added [WOLF motion](wolf-actuator.md#motion-and-tooth-engagement) in `4f26274`. Verified 1,728 sampled radial gaps, three rolling constraints and 14 rendered profile bands. Local browser checks covered 1280 × 720, 390 × 844 and 320 × 680 viewports, tracking, section switching, reverse and stepping. After fixing reset during playback, confirmed +360° input gives −11.43° output and reversing the step returns all readings to zero. Build, 97 tests and targeted lint passed. The full 3D release check still flags 28 inherited files. No staging deployment or main merge performed. |
| 2026-12-20 | Investigated the ratio discrepancy in `82fe157`. The [standalone STL audit](../tools/check-wolf-ratio.mjs) checked 168 circles across eight source files. One complete planet orbit gives 2.625 input turns and −1/12 output turn. The two measured ring sections gave 0/24 overlapping pairs at 31.5:1 versus 24/24 at a forced 34:1 after one input turn. No published derivation found. Build, 99 tests and targeted lint passed. Verified the expanded comparison locally at desktop and 320 px width, plus the single-turn readout. The asset check still holds 28 unrelated legacy files. No Vercel deployment or main merge performed. |
| 2026-12-20 | Added [WOLF materials and static loads](wolf-actuator.md#load-cases-and-evidence) in `c711095`. Verified guide pp. 4–6, PolySonic PLA data, V1.2 changes and 51 mm row spacing. Checked all 13 component records, CAD isolation, torque presets, 12/6/3 sharing, overhung bearing reactions, desktop and 320 px layouts, and calculation without WebGL. Build, 105 tests and targeted lint passed. The full 3D release check still holds 28 unrelated legacy files. No deployment or main merge performed. |
| 2026-12-20 | Added the [knee torque calculator](knee-torque.md) in `1166ff8`. At 60 kg and 400 mm per link the reference squat peaks at 93.35 N·m per knee and single support at 160.70 N·m. Build, 117 tests and targeted lint passed. Checked four scenarios, time and speed inputs, playback, invalid inputs, reset, CSV and Compare on local preview, including narrow layouts down to 320 px. The 3D release check still holds 28 unrelated legacy assets. No Vercel deployment or main merge performed. |
| 2026-12-20 | Compared [Herbert's squat and five actuators](knee-validation.md) in `bd47873`. Digitized 321 paired points under CC BY 4.0. The estimated 96.1 N·m peak exceeds the recorded 52.6 N·m by 82.5%. No correction applied. Build, 126 tests and targeted lint passed. Locally checked the chart, measured angles, slider and peak, three load choices, 70 kg step input transfer, CSV download, desktop and 320 px layouts. The 3D release check still holds 28 unrelated legacy assets. No deployment or main merge performed. |
| 2026-12-25 | Shifted priority to monetizing supplier and materials research. Added a pilot proposal, a seven-link evidence review and a worked JL MAG example. The combined robots and industrial servo motor category represents 5.61% of H1 2026 group revenue. Humanoid-only sales remain unknown. Documentation only. No UI, deployment, outreach or billing changes. |
| 2026-12-25 | Added a commercial launch review to the roadmap. Confirmed public fork visibility and repeated the asset check. Separate pilot content, source rights and jurisdiction review from the full site's release. No change to public access, application behavior, deployment or billing. |
