# Knee-drive research MVP

## Baseline audit

- Upstream: `https://github.com/kingjulio8238/humanoid-atlas.git`
- Initial commit: `be296cea851bec508c0974b36a69426f9044eb0d`
- License: MIT (`LICENSE` preserved)
- Stack: React 19, TypeScript, Vite 8, React Router, Three.js / React Three Fiber, Vercel functions
- Package manager: pnpm; lockfile version 9 requires pnpm 9 or newer (pnpm 10.24.0 used for verification)
- Data: structured TypeScript modules in `src/data`
- Navigation: path-to-tab mapping in `src/App.tsx`, with `BrowserRouter` wildcard route
- 3D: PLY/GLB assets in `public/models`, rendered by `src/components/PLYViewer.tsx`
- API: Vercel functions under `api`; AI features use server-only `GROQ_API_KEY`
- Deployment: Vercel SPA rewrites and model cache headers in `vercel.json`

No `AGENTS.md` was present in the checkout. The repository documentation and code were both inspected.

## Baseline checks

- `pnpm build`: passed; existing warning for a client chunk above 500 kB
- `pnpm exec vitest run`: 72 tests passed before implementation
- `pnpm lint`: failed before implementation with 31 errors and 9 warnings in existing files, including hook-order, state-in-effect, memoization, and unused-variable findings

These lint failures predate the knee-drive route and are not treated as regressions from this MVP.

## Implemented route

Open `/research/knee-drive` from the main `Research` navigation group, or select `Legs` on the desktop skeleton and choose `Explore the knee drive`.

The route contains:

1. Function and generalized mechanism overview.
2. Problems and evidence quality.
3. Three-architecture comparison with filters and missing-data states.
4. Material and manufacturing dependencies.
5. Commercial companies and research examples.
6. Sources with publication/verification dates and evidence status.
7. A guided scenario: “How to reduce knee-drive mass?”

The data model lives in `src/data/kneeDrive.ts`. Integrity tests live in `src/data/kneeDrive.test.ts`.

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:5173/research/knee-drive`.

If the system pnpm cannot read lockfile version 9, use a current pnpm release through Corepack.

## Repeatable browser checks

Run the development server and test the route on a wide screen and a mobile viewport. Also run `pnpm build` and `pnpm preview` to check the production build locally.

1. Open Overview → Skeleton → Legs → Explore the knee drive. Check the Research menu separately. Select each section, reload a deep link, and use browser Back and Forward.
2. On Function and design, switch among all three assemblies. Change the angle, select a component, and switch between Motion and Exploded view. The leg pose and selected part should be preserved when switching modes.
3. On Compare, check the High ratio and QDD readouts at 0° (0.00 and 0.00 turns), 60° (8.33 and 0.67), and 85° (11.81 and 0.94). The models should separate at the selected angle. The slider is locked during inspection. Return to Motion to unlock it.
4. Deselect High ratio and then QDD in the catalog. Expect 6 and then 2 of 8 records. The last active filter must remain selected. Verify that only the table and navigation strips scroll horizontally at phone widths.
5. On the development server only, open [the no-WebGL test page](http://127.0.0.1:5173/tools/knee-no-webgl.html#architectures). It simulates unavailable WebGL contexts in that document. Verify both SVG diagrams, shared angle, separation, component cards, and the linear diagram on Function and design. This fixture is outside the production entry points.
6. Verify all source targets, including the actual document reached after redirects. A successful response from a generic library page does not verify a document. Confirm staging separately with an authenticated session.

## Vercel deployment

1. Import the repository into one Vercel project.
2. Use the existing Vite defaults (`pnpm build`, output `dist`).
3. Add `GROQ_API_KEY` only as a server-side environment variable if existing AI features are enabled.
4. Optionally add the existing Upstash variables from `.env.example` for counters.
5. Deploy a preview and verify `/research/knee-drive`, source links, mobile layout, and existing Atlas routes.

The knee-drive research route is fully static and works without AI keys. The initial local implementation preceded the protected Vercel staging deployment on 2026-12-07. See [Project status](PROJECT_STATUS.md) for current deployment and verification state.

## Asset provenance

The knee-drive route uses original procedural Three.js models and interactive SVG fallback diagrams with no new external media. The [inherited asset audit](ASSET_RIGHTS.md) covers 30 existing 3D files. Run `pnpm check:3d` after building to see the unresolved files. The full site remains on hold for public release.

## Recommended next stage

Define a representative knee load cycle and target envelope (robot mass, geometry, range of motion, gait, squat, fall case, voltage, cooling). Then add normalized torque-speed-efficiency maps and a calculation notebook/API that evaluates candidates under the same conditions instead of comparing headline maxima.
