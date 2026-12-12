# CMS image crop — integration milestone

Status: draft foundation, not a release candidate. The shared geometry, interactive editor and geometry QA exist; upload/edit persistence and public rendering are not connected yet.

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
