-- तक्रारी: प्रत्येकाला फक्त स्वतःच्याच दिसतात.
create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('office','shop','school')),
  place text not null check (char_length(place) between 1 and 90),
  area text not null check (char_length(area) between 1 and 60),
  recipient text not null check (char_length(recipient) <= 200),
  cc text not null default '' check (char_length(cc) <= 200),
  subject text not null check (char_length(subject) <= 300),
  body text not null check (char_length(body) <= 4000),
  is_test boolean not null default true,
  status text not null default 'sent' check (status in ('sent','resolved')),
  sent_at timestamptz not null default now()
);
create index complaints_user on public.complaints (user_id, sent_at desc);

-- मोबाईल नंबर वेगळा, फक्त संमती असेल तरच.
create table public.complaint_contacts (
  complaint_id uuid primary key references public.complaints (id) on delete cascade,
  mobile text not null check (mobile ~ '^\+91[6-9][0-9]{9}$'),
  consent_at timestamptz not null default now()
);

alter table public.complaints enable row level security;
alter table public.complaint_contacts enable row level security;

create policy own_select on public.complaints for select to authenticated using (user_id = (select auth.uid()));
create policy own_insert on public.complaints for insert to authenticated with check (user_id = (select auth.uid()));
create policy own_update on public.complaints for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_delete on public.complaints for delete to authenticated using (user_id = (select auth.uid()));

create policy own_contact on public.complaint_contacts for all to authenticated
  using (exists (select 1 from public.complaints c where c.id = complaint_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.complaints c where c.id = complaint_id and c.user_id = (select auth.uid())));

-- पाठवलेला मजकूर नंतर बदलता येत नाही, फक्त स्थिती बदलते.
revoke all on public.complaints, public.complaint_contacts from anon, authenticated;
grant select, delete on public.complaints to authenticated;
grant insert (type, place, area, recipient, cc, subject, body, is_test) on public.complaints to authenticated;
grant update (status) on public.complaints to authenticated;
grant select, delete on public.complaint_contacts to authenticated;
grant insert (complaint_id, mobile) on public.complaint_contacts to authenticated;

-- स्पॅम टाळण्यासाठी: २४ तासांत ५ नोंदी. नोंद काढून मर्यादा टाळता येऊ नये म्हणून वेगळी मोजणी.
create table public.complaint_quota (user_id uuid not null references auth.users (id) on delete cascade, at timestamptz not null default now());
create index complaint_quota_user on public.complaint_quota (user_id, at);
alter table public.complaint_quota enable row level security;
revoke all on public.complaint_quota from anon, authenticated;

create function public.enforce_complaint_quota() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.complaint_quota where user_id = new.user_id and at > now() - interval '24 hours') >= 5 then
    raise exception 'daily_limit' using errcode = 'P0001';
  end if;
  insert into public.complaint_quota (user_id) values (new.user_id);
  return new;
end $$;
revoke execute on function public.enforce_complaint_quota() from public, anon, authenticated;
create trigger complaint_quota before insert on public.complaints for each row execute function public.enforce_complaint_quota();
