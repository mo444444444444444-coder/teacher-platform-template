-- الجزء الرابع: ترقية المدرس تلقائيا. رقم المدرس بيتسجل مرة واحدة في الإعداد، وأول حساب يتسجل بنفس الرقم بيبقى مدرس (من غير سطر SQL تاني).
create table if not exists owner_claim(phone text primary key);
alter table owner_claim enable row level security;
revoke all on owner_claim from anon, authenticated;
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare ph text; claimed boolean:=false;
begin
  ph:=left(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''),'\D','','g'),15);
  if ph<>'' then
    delete from owner_claim where phone=ph returning true into claimed;
  end if;
  insert into profiles(id,name,phone,is_teacher,parent_token)
  values(new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''),'طالب'),80), ph, coalesce(claimed,false), replace(gen_random_uuid()::text,'-',''))
  on conflict (id) do update set name=excluded.name, phone=excluded.phone, is_teacher=profiles.is_teacher or coalesce(claimed,false);
  return new;
end $$;
drop trigger if exists zz_academy_new_user on auth.users;
create trigger zz_academy_new_user after insert on auth.users for each row execute function handle_new_user();
