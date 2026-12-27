-- तक्रारीचे फोटो. अपलोड फक्त `photo` फंक्शनमधून; ब्राउझरला थेट लिहिता किंवा यादी बघता येत नाही.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 1048576, array['image/jpeg']);

create table public.photo_uploads (
  path text primary key check (path ~ '^[A-Za-z0-9_-]{22}\.jpg$'),
  who text not null, -- IP चा रोज बदलणारा hash; IP जतन होत नाही
  removed boolean not null default false,
  at timestamptz not null default now()
);
create index photo_uploads_at on public.photo_uploads (at);
create index photo_uploads_who on public.photo_uploads (who, at);
alter table public.photo_uploads enable row level security;
revoke all on public.photo_uploads from anon, authenticated;

-- मर्यादा: एका व्यक्तीला दिवसाला १५, सर्वांना मिळून ४००, एकूण साठा २५००.
create function public.reserve_photo(p_path text, p_who text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('reserve_photo'));
  if (select count(*) from public.photo_uploads where who = p_who and at > now() - interval '24 hours') >= 15
    or (select count(*) from public.photo_uploads where at > now() - interval '24 hours') >= 400
    or (select count(*) from public.photo_uploads where not removed) >= 2500 then
    return false;
  end if;
  insert into public.photo_uploads (path, who) values (p_path, p_who);
  return true;
end $$;
revoke execute on function public.reserve_photo(text, text) from public, anon, authenticated;
grant execute on function public.reserve_photo(text, text) to service_role;
grant select, update, delete on public.photo_uploads to service_role;

-- रोज रात्री ९० दिवसांहून जुने फोटो काढतो. वेगळ्या project साठी पत्ता बदला.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
select cron.schedule('clean-photos', '17 20 * * *', $$select net.http_post(url := 'https://ojovdtvsitbcjnsikrgm.supabase.co/functions/v1/photo?task=clean')$$);
