-- Doğrulanmamış avukata, havuzdan TEK bir talebin ÖZET önizlemesi.
-- randevu_talepleri tablosunun RLS kuralları DEĞİŞMEZ; doğrulanmamış avukat tabloyu hâlâ okuyamaz.
-- Önizleme yalnızca bu fonksiyondan gelir ve şunları ASLA içermez:
--   müvekkil adı, telefonu, e-postası, kimliği. Açıklama ilk 140 karaktere kısaltılır.
-- Talebi üstlenme/görüşme yine yalnızca doğrulanmış avukata açıktır (mevcut RLS).

create or replace function avukat_talep_onizleme()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  av avukatlar%rowtype;
  satir randevu_talepleri%rowtype;
  toplam integer;
begin
  if uid is null then
    return jsonb_build_object('onizleme', null, 'toplam', 0);
  end if;

  select * into av from avukatlar where id = uid;
  if not found then
    return jsonb_build_object('onizleme', null, 'toplam', 0);
  end if;

  select count(*) into toplam
  from randevu_talepleri
  where tur = 'genel' and avukat_id is null and odeme_durumu in ('odendi', 'muaf');

  -- Şehir/uzmanlık uyumu en yüksek, sonra en yeni talep.
  select * into satir
  from randevu_talepleri
  where tur = 'genel' and avukat_id is null and odeme_durumu in ('odendi', 'muaf')
  order by
    ((hedef_sehir is not distinct from av.sehir)::int
     + (hedef_uzmanlik_alani = any (coalesce(av.uzmanlik_alanlari, '{}')))::int) desc,
    created_at desc
  limit 1;

  if not found then
    return jsonb_build_object('onizleme', null, 'toplam', toplam);
  end if;

  return jsonb_build_object(
    'toplam', toplam,
    'onizleme', jsonb_build_object(
      'konu', satir.konu,
      'hedef_sehir', satir.hedef_sehir,
      'hedef_uzmanlik_alani', satir.hedef_uzmanlik_alani,
      'gorusme_sekli', satir.gorusme_sekli,
      'acil', satir.acil,
      'paket_dakika', satir.paket_dakika,
      'aciklama_ozet', case
        when satir.aciklama is null then null
        when length(satir.aciklama) > 140 then left(satir.aciklama, 140) || '…'
        else satir.aciklama
      end
    )
  );
end;
$$;

revoke all on function avukat_talep_onizleme() from public, anon;
grant execute on function avukat_talep_onizleme() to authenticated;

NOTIFY pgrst, 'reload schema';
