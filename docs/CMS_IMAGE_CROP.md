# CMS image crop — integration milestone

Status: draft stages 1–3, not a release candidate. Shared geometry/editor, typed persistence, schema draft and CMS integration exist; local database acceptance, public rendering and browser QA are pending.

## Owner requirements

- Every editable CMS photo (product gallery and cover, existing color/series media, category cover, concept gallery and cover, gallery item) supports new and existing assets. No reselecting/re-uploading an existing image.
- Lock the selected rectangle to the existing target frame aspect; allow dragging and corner resizing, 3×3 grid, live preview, apply, cancel and reset. Mobile touch and keyboard access.
- Do not change public frame classes, dimensions, gallery aspect classification, lightbox behavior, image ordering, variant associations, cover FK, alt text, captions, publication state, or the existing WebP CDN pipeline.
- No production CMS/Storage writes or migration until the owner separately approves release. No automatic crop of the existing catalogue.

## Source audit at 80a5cbc

- ProductMediaManager and ConceptMediaManager accept multiple files and persist independent media_assets rows plus relations; cover selection uses existing RPCs. ProductColorVariantManager links existing media IDs (it has no independent upload), so crop controls must also be accessible there without unlinking/recreating media.
- CategoryCoverEditor uses category-cover-upload helper and compare-and-set for replacement; GalleryEditor manages a file input, preview, media link, and orphan cleanup. Existing crop-only edits must not enter replacement or deletion code.
- ContentImageView is the shared public Next/Image component, preserving the preoptimized Supabase CDN loader and legacy unoptimized compatibility. ProductVariantHero and ProductGallery use object-contain; ProductMedia uses cover by default. CategoryMedia and ConceptMedia use existing responsive minimum heights.
- ProductGallery first and secondary images have different responsive frame widths/heights. ProductVariantHero has min-h-72/sm:min-h-96; ProductMedia min-h-60; CategoryMedia min-h-44; ConceptMedia min-h-56. These are NOT all fixed mathematical aspect ratios. Do not hardcode a universal 4:3 crop based on the admin thumbnail.
- GalleryArtwork uses 4:5, 4:3, 1:1 and 16:10. Public gallery aspect is inferred from stored source width/height. Cropping must not change that classification or resize the outer frame.

## Proposed persistence and responsive rendering

Non-destructive normalized source coordinates; keep the existing immutable WebP master and derivatives, media ID and all links intact. Persist validated crop selections per media and display context (and applicable responsive profile), rather than baking a destructive crop into the only source or sharing one crop indiscriminately across different frame aspects. Existing files are available from their current authorized media URL; old full-resolution originals may have been archived and removed from Storage, so the crop editor must use the retained optimized master unless another source is actually available. New uploads still run the established three-size WebP conversion on the uncropped source, with saved crop metadata. Do not introduce Vercel image transformation URLs or Supabase transform API. No redundant cropped files.

Before wiring: inventory every display context, use the same existing CSS constraints/actual measured viewport ratio in the editor preview, and define responsive behavior explicitly. When a frame ratio varies by viewport, the locked selection is valid for the currently previewed frame; offer the relevant preview/profile and keep focal framing when the viewport changes. It is mathematically impossible for one pixel-exact rectangle to fill two differently proportioned frames without further clipping or distortion. Do not stretch images or alter outer frames to solve this.

Schema migration, public read policies, admin-only updates, typed data adapters, concurrent edit protection and fallback for unconfigured assets require separate implementation and review. Do not select a missing database column in production before the migration gate. If crop is absent, render the existing fit exactly as before. For an explicitly cropped view, fill the existing viewport from the selected area; full-screen lightbox may retain the original for inspecting the whole photo.

## Acceptance checklist

- [x] Pure geometry and reusable controlled editor; no storage side effects.
- [x] Geometry unit tests added to qa:images.
- [ ] All file inputs audited, including upload, replacement, multiple selections, cancellation, validation and decode errors.
- [ ] Existing product/category/concept/gallery photos editable in-place; color/series association preserved.
- [ ] Persist/reload/reset crop without changes to source path, cover, order, caption, alt, or status.
- [ ] Separate context framing, mobile/desktop preview parity; exact locked ratio for previewed frame, no stretching, no outside-image selection.
- [ ] Before/after bounding-box comparisons across mobile/tablet/desktop, no outer layout shift.
- [ ] Authorized admin only; public published media read behavior, drafts protected, migration compatibility and rollback tested.
- [ ] Browser QA: mouse, touch, keyboard, EXIF, small/large/portrait/landscape/transparent images; invalid source and upload error, multi-file abort, re-open and save.
- [ ] Existing responsive WebP loader, upload sizes, cache behavior and regression tests unchanged.
- [ ] Complete local lint/typecheck/qa:images/qa:catalog/qa:hero/qa:seo/build/smoke, then exactly one milestone Quality Gate per CI_BATCH_POLICY. Production migration/merge/deployment only after appropriate owner approval.


## Stage 2 — persistence contract (12 Dec 2026)

- Draft SQL: `supabase/schema-drafts/cms-image-crops.sql` (not automatically applied). Separate `public.cms_image_crops` table keyed by media ID, display context, viewport. No changes to media_assets, relationships, publication status, stored images, or image sizes. RLS permits admin-only mutation through existing private.is_cms_admin; anonymous reads require a current source and a published usage in the same family. No new security-definer function.
- Coordinates normalized against the retained decoded master, strict bounds and locked pixel aspect at SQL and TS boundaries. Source metadata must match the current asset; a source row lock guards concurrent changes. Every successful write rotates a UUID revision; insert conflict, revision-guarded update and reset reject stale clients. Source changes hide obsolete crops rather than reapplying them to different pixels. Reset deletes only one crop row; media deletion cascades crop metadata.
- `src/lib/cms-image-crops.ts` provides typed read/save/reset, exact-context/source validation, and optional batched public lookup. Missing crop schema returns empty results only for public lookup; admin reads and unexpected errors fail explicitly. No public adapter or admin UI uses the new table yet.
- Four persistence contract tests PASS (Node 22.16, local TypeScript 5.8 transpilation, exact Git blob SHA verification: source 352d73f0d5b7aa280c2082dca5c7bec34f3d1034, tests bfdf17dac8e9e475eaf3255673aa5f941b2a2a42). Mock client only; this is not a real database/RLS or full repository typecheck result. Both crop suites are included in qa:images.
- Eighteen pgTAP acceptance assertions staged in `supabase/tests/cms_image_crops_test.sql`. They require a fresh isolated local Supabase database with the existing migrations and the new crop schema. No PostgreSQL, Docker or Supabase CLI was available in the editing environment; registry resolution was unavailable. SQL tests NOT RUN. Never use the live project for these fixtures.

### Migration promotion gate

On an isolated local clone with Docker and Supabase CLI, inspect CLI help/version, then run `supabase migration new cms_image_crops` to generate the timestamped file; copy the exact draft SQL into that new file. Inspect the generated diff. Run the local migration chain and `supabase test db` on an isolated disposable database, then check local advisors and regenerate types against the verified schema. Do not run db push, db reset against a linked database, or use production credentials. Commit the generated migration and test evidence to PR #61 before the final Quality Gate. Schema application to production requires separate explicit authorization; existing public code remains compatible before and after an empty table is added.


## Stage 3 — CMS integration (12 Dec 2026)

- `cms-crop-dialog.tsx` provides a shared modal with source decode validation, locked context/viewport selection, keyboard/touch crop editor, preview, save, remove stored crop and cancel. Existing images are downloaded from their retained source without replacing or uploading it; object URLs are revoked. Existing edits are separate from upload or entity form saves.
- Product and concept media managers open a crop dialog for each selected file; all decisions precede the first upload. Cancelling a file aborts the entire unstarted batch. Successful files are reflected incrementally if a later file fails. Existing media cards and color/series photo checklists expose the crop editor; variant IDs, checkboxes and associations stay unchanged.
- Category cover and gallery file inputs open the dialog before form save; existing image crop buttons save metadata independently. Selected new image drafts are optional; the original WebP upload flow remains valid for unconfigured assets.
- New crop records are inserted together after immutable master upload and media metadata creation, before linking the new asset. Schema availability is checked before uploading selected crops. Optimized dimensions are checked and normalized coordinates refit to the rounded master aspect. Crop insertion failure stops linking and does not delete an uncertain source. Unlinked uploads may require separately authorized reconciliation; multiple media uploads are not a cross-file transaction.
- `cms-crop-profiles.ts` provides reference previews for 390/768/1440 px using existing layout constraints, plus fixed gallery tile aspect classification and square homepage preview. These reference ratios are NOT yet browser-measured parity guarantees: card widths vary across surfaces and breakpoints; stage 4 must verify measured frame sizing, preserve the existing geometry and implement the exact viewport rendering adaptation. No public rendering code modified in this stage.
- Static readback checks against the actual branch passed 14/14 (all four upload surfaces, existing edit controls, preflight/cancel ordering, partial-batch UI state, metadata insert before link, category CAS and variant access). Added four runtime contract tests in `scripts/test-cms-crop-integration.mjs`, registered in qa:images; adapted category CAS test's mock imports. Runtime tests and full lint/typecheck/build/browser QA NOT RUN in this stage. No CI dispatch or production changes.
- Stage 4 must connect public adapters and renderer, measure actual frame dimensions, check pixel parity/no stretching and preserve unmodified/lightbox behavior. Isolated SQL/pgTAP acceptance and generated migration remain mandatory gates. Do not merge or deploy a draft with only static checks.
