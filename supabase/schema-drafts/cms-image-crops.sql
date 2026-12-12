-- Draft migration payload. Generate a real migration with Supabase CLI before release.
-- Never apply to production without explicit approval and local RLS acceptance.
begin;

create table public.cms_image_crops (
  media_id uuid not null references public.media_assets(id) on delete cascade,
  context text not null check (context in (
    'product-card', 'product-hero', 'product-gallery-primary', 'product-gallery-secondary',
    'category-card', 'category-detail', 'concept-card', 'concept-hero', 'concept-gallery',
    'gallery-tile', 'gallery-featured'
  )),
  viewport text not null check (viewport in ('default', 'mobile', 'tablet', 'desktop')),
  source_path text not null check (length(source_path) between 1 and 1024),
  source_width integer not null check (source_width between 1 and 36000000),
  source_height integer not null check (source_height between 1 and 36000000),
  frame_aspect double precision not null check (frame_aspect between 0.05 and 20),
  x double precision not null check (x between 0 and 1),
  y double precision not null check (y between 0 and 1),
  width double precision not null check (width > 0 and width <= 1),
  height double precision not null check (height > 0 and height <= 1),
  revision uuid not null default gen_random_uuid(),
  primary key (media_id, context, viewport),
  constraint cms_image_crop_bounds check (x + width <= 1.000000001 and y + height <= 1.000000001),
  constraint cms_image_crop_source_size check (source_width::bigint * source_height <= 36000000),
  constraint cms_image_crop_aspect check (
    abs(width * source_width - frame_aspect * height * source_height)
      <= greatest(width * source_width, frame_aspect * height * source_height) * 0.000001
  )
);

alter table public.cms_image_crops enable row level security;
revoke all on table public.cms_image_crops from public, anon, authenticated;
grant select on table public.cms_image_crops to anon;
grant select, insert, update, delete on table public.cms_image_crops to authenticated, service_role;

-- Only the current immutable source is valid. Lock its metadata against concurrent replacements.
-- Invoker rights, no privilege escalation, no writes to media_assets or storage.
create function private.validate_cms_image_crop()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  asset public.media_assets%rowtype;
begin
  -- BEFORE triggers run before INSERT's RLS WITH CHECK; fail unauthorized callers explicitly.
  if current_user = 'authenticated' and not (select private.is_cms_admin()) then
    raise exception using errcode = '42501', message = 'CMS admin membership required';
  end if;
  if tg_op = 'UPDATE' then
    if (new.media_id, new.context, new.viewport) is distinct from (old.media_id, old.context, old.viewport) then
      raise exception using errcode = '22023', message = 'Crop identity is immutable';
    end if;
  end if;

  select * into asset from public.media_assets
    where id = new.media_id for share;

  if not found or asset.storage_path is distinct from new.source_path
    or (asset.width is not null and asset.width <> new.source_width)
    or (asset.height is not null and asset.height <> new.source_height) then
    raise exception using errcode = '23514', message = 'Crop source changed or does not match media metadata';
  end if;

  -- Every edit gets a new revision, including reset/recreate; prevents stale-tab ABA.
  new.revision := gen_random_uuid();
  return new;
end;
$$;

revoke all on function private.validate_cms_image_crop() from public, anon, authenticated;
create trigger validate_cms_image_crop
before insert or update on public.cms_image_crops
for each row execute function private.validate_cms_image_crop();

create policy "cms admins manage image crops"
on public.cms_image_crops for all to authenticated
using ((select private.is_cms_admin()))
with check ((select private.is_cms_admin()));

-- Match existing anon-only published catalogue RLS and require publication
-- in the crop's own usage family, even if a shared asset is public elsewhere.
create policy "public reads current published image crops"
on public.cms_image_crops for select to anon
using (
  exists (
    select 1 from public.media_assets m
    where m.id = cms_image_crops.media_id
      and m.storage_path = cms_image_crops.source_path
      and (m.width is null or m.width = cms_image_crops.source_width)
      and (m.height is null or m.height = cms_image_crops.source_height)
  )
  and (
    (context in ('product-card', 'product-hero', 'product-gallery-primary', 'product-gallery-secondary')
      and exists (
        select 1 from public.product_media pm join public.products p on p.id = pm.product_id
        where pm.media_id = cms_image_crops.media_id and p.status = 'published'
      ))
    or (context in ('category-card', 'category-detail')
      and exists (
        select 1 from public.categories c
        where c.cover_media_id = cms_image_crops.media_id and c.status = 'published'
      ))
    or (context in ('concept-card', 'concept-hero', 'concept-gallery')
      and (
        exists (
          select 1 from public.concept_media cm join public.concepts c on c.id = cm.concept_id
          where cm.media_id = cms_image_crops.media_id and c.status = 'published'
        )
        or exists (
          select 1 from public.concepts c
          where c.cover_media_id = cms_image_crops.media_id and c.status = 'published'
        )
      ))
    or (context in ('gallery-tile', 'gallery-featured')
      and exists (
        select 1 from public.gallery_items g
        where g.media_id = cms_image_crops.media_id and g.status = 'published'
      ))
  )
);

commit;
