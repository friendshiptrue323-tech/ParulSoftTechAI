# Fix: Project Generator (🚀 Generate tool)

## Problem

The `/generate` feature (Project Generator) produces broken output:

1. **Cost reporting is 1000× too high.**
   - Evidence: 6732 tokens → `$13.02`. The pricing table in `src/lib/ai-gateway.ts`
     lists per-1M-token rates (e.g. `gpt-4o-mini` input `0.15`), but
     `estimateCost()` divides by `1000`, treating them as per-1K-token rates.
   - Correct: divide by `1_000_000` and the same call should cost ~`$0.013`.
2. **Folder structure filenames are truncated.**
   - Evidence: `├── package.` and `├── tsconfig.` instead of `package.json`
     and `tsconfig.json`.
3. **Generated starter code is syntactically invalid.**
   - Evidence: `NextResponse.(post, { status: 201 });` — the method name
     (`json`) was dropped. Repeats across many generated files.
4. **Unknown model (`z-ai/glm-5`) falls back to a high default cost rate**
   ($1 input / $2 output per 1K with the old math), inflating cost further.

## Files to change

- `src/lib/ai-gateway.ts`
  - Fix `estimateCost()` to divide by `1_000_000`, not `1000`.
  - Add `z-ai/glm-5` (and a couple of other known gateway models) to the
    pricing table at realistic per-1M-token rates.
  - Lower the unknown-model fallback to a sane per-1M default.
- `src/lib/prompts.ts`
  - Tighten `buildGeneratePrompt()`:
    - Explicitly forbid truncated filenames (`package.json`, `tsconfig.json`).
    - Require every starter code file to be complete, syntactically valid,
      and use real method names (`NextResponse.json(...)`, not `NextResponse.(...)`).
- `src/lib/generate-postprocess.ts` *(new)*
  - `cleanGenerateResult(result)`: idempotent post-processor applied to the
    AI's parsed JSON before persistence & return. Repairs:
    - Truncated filenames in `folderStructure`
      (`package.` → `package.json`, `tsconfig.` → `tsconfig.json`, etc.).
    - Invalid `Identifier.(` → `Identifier.json(` in `starterCode[].code`
      for known identifiers (`NextResponse`, `Response`, `res`).
- `src/lib/scan-handler.ts`
  - In the non-finding branch, when `scanType === 'generate'`, run the
    parsed result through `cleanGenerateResult` before persisting/returning.
- `src/lib/__tests__/ai-gateway.test.ts`
  - Add unit tests for `estimateCost` (per-1M math, unknown model fallback,
    known model).
- `src/lib/__tests__/generate-postprocess.test.ts` *(new)*
  - Unit tests for the post-processor: truncated filename repair, invalid
    method-call repair, idempotency, no-op on clean input.

## Acceptance criteria

- [ ] `estimateCost('gpt-4o-mini', 1000, 0, 0)` returns `0.00015` (0.15 / 1M × 1000).
- [ ] `estimateCost('z-ai/glm-5', 1000000, 0, 0)` returns the configured input rate.
- [ ] Unknown model returns a fallback that is `< $1` per 1M tokens (not the
      old `$1 / $2 per 1K`).
- [ ] Post-processor repairs `package.` → `package.json` and `tsconfig.` → `tsconfig.json`.
- [ ] Post-processor repairs `NextResponse.(x)` → `NextResponse.json(x)`.
- [ ] Post-processor is idempotent: applying it twice yields the same output.
- [ ] Post-processor leaves already-clean input unchanged.
- [ ] `scan-handler` runs the post-processor only for `generate` scans.
- [ ] All existing unit tests still pass (`npm run test`).
- [ ] New unit tests pass and cover each repair case.
- [ ] Live `/api/ai/generate` call: cost is `< $0.10` for a typical request,
      folder structure has no `.`-terminated filenames, and starter code
      contains no `Identifier.(` patterns.

## Edge cases

- Folder structure line is `├── package.json` already → must not be touched.
- Starter code legitimately contains `obj.` at end of line (e.g. chained
  calls split across lines) → only repair the `Name.(args)` pattern, never
  a bare trailing dot.
- AI returns `null`/missing optional fields → post-processor must not throw.
- Unknown identifier before `.(args)` → leave as-is (don't guess).
