-- SEO V2 category content data correction; manual operator approval required.
-- No schema change. Exact-match guard; all four rows or none.
-- Forward: do not execute until the operator approves production CMS writes.
begin;
do $seo_v2$
declare
  affected integer;
begin
  with expected(slug, name, old_description, new_description) as (
    values
    ('kina-bekarliga-veda-urunleri', 'Kına & Bekarlığa Veda Ürünleri', 'Sürpriz anını tamamlayan balon, dekor ve masa ürünleriyle cinsiyet partisi konseptini tek bir dilde kurabilirsin.', 'Kına gecesi ve bekarlığa veda kutlamalarında kullanabileceğin aksesuar, dekor ve konsept tamamlayıcılarını planlamak için Beymert’in Gemlik mağazasından bilgi alabilirsin. Güncel ürün ve renk seçeneklerini mağazadan doğrulayabilirsin.'),
    ('hediyelik-esya', 'Hediyelik Eşya', 'Söz, nişan, nikah ve düğün hazırlıklarında masa, sunum, kurdele ve dekoratif tamamlayıcılarla daha bütünlüklü bir görünüm oluştur.', 'Doğum günü ve diğer özel günler için hediye seçerken kutlamanın türünü, hediye alacağın kişiyi ve sunum biçimini göz önünde bulundurabilirsin. Hediyelik eşya seçenekleri hakkında Beymert’in Gemlik mağazasından güncel bilgi alabilirsin.'),
    ('cicek-buketleri-aranjmanlar', 'Çiçek Buketleri & Aranjmanlar', 'Kutlamanı kişiselleştiren magnet, sepet ve hediyelik seçenekleriyle misafirlerin için hatırlanacak küçük detaylar hazırlayabilirsin.', 'Çiçek buketi ve aranjman seçiminde özel günün temasını, renk tercihlerini ve sunum biçimini birlikte değerlendirebilirsin. Güncel seçenekler hakkında Beymert’in Gemlik mağazasıyla iletişime geçebilirsin.'),
    ('baskili-ve-diger-lateks-balonlar', 'Baskılı ve Diğer Lateks Balonlar', 'Şeffaf, kalp, cinsiyet ,baskılı ve büyük boy lateks balon çeşitleri Beymert’te.', 'Şeffaf, kalp şeklinde, cinsiyet belirleme, baskılı ve büyük boy lateks balon seçeneklerini keşfet. Güncel renk ve modelleri Beymert’in Gemlik mağazasından doğrulayabilirsin.')
  )
  update public.categories as c
  set description = e.new_description
  from expected as e
  where c.slug = e.slug
    and c.name = e.name
    and c.status = 'published'
    and c.description = e.old_description;

  get diagnostics affected = row_count;
  if affected <> 4 then
    raise exception 'SEO V2 content guard: expected 4 exact rows, found %; rollback required', affected;
  end if;
end;
$seo_v2$;
commit;

-- Readback, no writes:
select slug, name, description, status
from public.categories
where slug in ('kina-bekarliga-veda-urunleri', 'hediyelik-esya', 'cicek-buketleri-aranjmanlar', 'baskili-ve-diger-lateks-balonlar')
order by slug;
