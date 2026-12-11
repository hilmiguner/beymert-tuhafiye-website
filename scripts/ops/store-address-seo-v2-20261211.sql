-- MANUAL PRODUCTION OPERATION ONLY. Requires explicit owner approval.
-- Observed 2026-12-11; restore owner-verified address, no other fields.
begin;
do $nap$
declare affected integer;
begin
  update public.store_settings
  set address = 'Hamidiye Mahallesi, Kuşlu Sokak, Semöz Apartmanı No: 2/A, Gemlik/Bursa'
  where id = 1
    and address = 'Hamidiye Mahallesi Irmak sokak  No: 32/C Gemlik/Bursa'
    and updated_at = '2026-11-03 23:11:01.755107+00'::timestamptz;
  get diagnostics affected = row_count;
  if affected <> 1 then
    raise exception 'Store address baseline changed; abort and re-check owner approval';
  end if;
end;
$nap$;
commit;
select id, address, phone, whatsapp, opening_hours, updated_at from public.store_settings where id = 1;
