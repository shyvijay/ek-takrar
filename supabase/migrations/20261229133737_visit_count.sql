-- भेटींची मोजणी. फक्त दिवस आणि आकडा; कोण आलं याची कोणतीही नोंद नाही.
create table public.visit_days (
  day date primary key,
  n bigint not null default 0
);
alter table public.visit_days enable row level security;
revoke all on public.visit_days from public, anon, authenticated;

-- p_add असेल तर आजच्या (भारतीय वेळ) आकड्यात एक मिळवतो. उत्तर: एकूण भेटी.
create function public.count_visit(p_add boolean) returns bigint language plpgsql security definer set search_path = '' as $$
begin
  if p_add then
    insert into public.visit_days as v (day, n) values ((now() at time zone 'Asia/Kolkata')::date, 1)
    on conflict (day) do update set n = v.n + 1;
  end if;
  return (select coalesce(sum(n), 0) from public.visit_days);
end $$;
revoke execute on function public.count_visit(boolean) from public;
grant execute on function public.count_visit(boolean) to anon, authenticated;
