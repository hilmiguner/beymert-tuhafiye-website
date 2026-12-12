-- Local Supabase only, after generating and applying the crop migration.
-- Transaction-scoped synthetic fixtures; no production dataset or Storage access.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(18);

insert into auth.users (id, aud, role, email)
values
  ('e1000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'crop-admin-fixture@example.invalid'),
  ('e1000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'crop-visitor-fixture@example.invalid');
insert into public.cms_admins (user_id, role)
values ('e1000000-0000-4000-8000-000000000001', 'editor');

insert into public.media_assets(id, storage_path, alt_text, width, height)
values
  ('e2000000-0000-4000-8000-000000000001', 'qa/crop-shared.cmsopt.webp', 'Fixture shared', 2000, 1000),
  ('e2000000-0000-4000-8000-000000000002', 'qa/crop-draft.cmsopt.webp', 'Fixture draft', 2000, 1000);
insert into public.categories(id, slug, name, cover_media_id, status)
values
  ('e3000000-0000-4000-8000-000000000001', 'qa-crop-published', 'Fixture published', 'e2000000-0000-4000-8000-000000000001', 'published'),
  ('e3000000-0000-4000-8000-000000000002', 'qa-crop-draft', 'Fixture draft', 'e2000000-0000-4000-8000-000000000002', 'draft');
insert into public.gallery_items(id, media_id, title, status)
values ('e4000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000001', 'Fixture draft', 'draft');

set local role authenticated;
set local request.jwt.claim.sub = 'e1000000-0000-4000-8000-000000000001';

select lives_ok($q$
  insert into public.cms_image_crops(media_id,context,viewport,source_path,source_width,source_height,frame_aspect,x,y,width,height)
  values
    ('e2000000-0000-4000-8000-000000000001','category-card','mobile','qa/crop-shared.cmsopt.webp',2000,1000,1,0.25,0,0.5,1),
    ('e2000000-0000-4000-8000-000000000001','category-card','desktop','qa/crop-shared.cmsopt.webp',2000,1000,1,0,0,0.5,1),
    ('e2000000-0000-4000-8000-000000000001','gallery-tile','default','qa/crop-shared.cmsopt.webp',2000,1000,1,0.25,0,0.5,1),
    ('e2000000-0000-4000-8000-000000000002','category-card','mobile','qa/crop-draft.cmsopt.webp',2000,1000,1,0.25,0,0.5,1)
$q$, 'CMS admin can insert independent contexts and responsive profiles');
select is((select count(*) from public.cms_image_crops where media_id in
  ('e2000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000002')),4::bigint,'Admin can read all fixture crops');
select throws_ok($q$ update public.cms_image_crops set width = 0.9
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile' $q$,
  '23514', null, 'Out-of-bounds rectangle rejected');
select throws_ok($q$ update public.cms_image_crops set width = 0.4
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile' $q$,
  '23514', null, 'Wrong frame aspect rejected');
select throws_ok($q$ update public.cms_image_crops set source_path = 'qa/not-the-source.webp'
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile' $q$,
  '23514', null, 'Stale source path rejected');
select throws_ok($q$ update public.cms_image_crops set source_width = 999
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile' $q$,
  '23514', null, 'Wrong source dimensions rejected');
select throws_ok($q$ update public.cms_image_crops set viewport = 'tablet'
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile' $q$,
  '22023', null, 'Identity cannot be reassigned');
select set_config('qa.crop_revision',(select revision::text from public.cms_image_crops
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile'),true);
update public.cms_image_crops set x = 0.1
where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile'
  and revision = current_setting('qa.crop_revision')::uuid;
select isnt((select revision::text from public.cms_image_crops
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile'),
  current_setting('qa.crop_revision'),'Valid save generates a fresh revision');
select is((with stale as (update public.cms_image_crops set x = 0.2
  where media_id = 'e2000000-0000-4000-8000-000000000001' and context = 'category-card' and viewport = 'mobile'
  and revision = current_setting('qa.crop_revision')::uuid returning 1) select count(*) from stale),
  0::bigint,'Stale revision changes no records');

reset role;
set local role anon;
select is((select count(*) from public.cms_image_crops where media_id in
  ('e2000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000002')),2::bigint,
  'Anon sees only published category profiles, not draft or shared draft gallery');
select ok(not has_table_privilege('anon','public.cms_image_crops','INSERT')
  and not has_table_privilege('anon','public.cms_image_crops','UPDATE')
  and not has_table_privilege('anon','public.cms_image_crops','DELETE'),'Anon has no mutation grants');

reset role;
set local role authenticated;
set local request.jwt.claim.sub = 'e1000000-0000-4000-8000-000000000002';
select is((select count(*) from public.cms_image_crops where media_id in
  ('e2000000-0000-4000-8000-000000000001','e2000000-0000-4000-8000-000000000002')),0::bigint,'Non-admin cannot read crop metadata');
select throws_ok($q$
  insert into public.cms_image_crops(media_id,context,viewport,source_path,source_width,source_height,frame_aspect,x,y,width,height)
  values ('e2000000-0000-4000-8000-000000000001','category-card','tablet','qa/crop-shared.cmsopt.webp',2000,1000,1,0.25,0,0.5,1)
$q$,'42501',null,'Non-admin cannot insert crop');
select is((with denied as (update public.cms_image_crops set x = 0.2 where media_id = 'e2000000-0000-4000-8000-000000000001' returning 1)
  select count(*) from denied),0::bigint,'Non-admin cannot update');
select is((with denied as (delete from public.cms_image_crops where media_id = 'e2000000-0000-4000-8000-000000000001' returning 1)
  select count(*) from denied),0::bigint,'Non-admin cannot delete');

reset role;
set local role authenticated;
set local request.jwt.claim.sub = 'e1000000-0000-4000-8000-000000000001';
select is((with removed as (delete from public.cms_image_crops where media_id = 'e2000000-0000-4000-8000-000000000001'
  and context = 'category-card' and viewport = 'mobile' returning 1) select count(*) from removed),1::bigint,'Admin can reset a single crop');
select is((select storage_path from public.media_assets where id = 'e2000000-0000-4000-8000-000000000001'),
  'qa/crop-shared.cmsopt.webp','Reset retains immutable source');
update public.media_assets set storage_path = 'qa/crop-replacement.cmsopt.webp'
  where id = 'e2000000-0000-4000-8000-000000000001';
reset role;
set local role anon;
select is((select count(*) from public.cms_image_crops where media_id = 'e2000000-0000-4000-8000-000000000001'),
  0::bigint,'Stale source crops are never publicly readable');

reset role;
select * from finish();
rollback;
