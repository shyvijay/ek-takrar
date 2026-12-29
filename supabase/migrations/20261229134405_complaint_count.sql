-- तयार झालेल्या तक्रारींची मोजणी, लॉगिन असो वा नसो. फक्त दिवस आणि आकडा; मजकूर, नाव किंवा कार्यालय नाही.
create table public.complaint_days (
  day date primary key,
  n bigint not null default 0
);
alter table public.complaint_days enable row level security;
revoke all on public.complaint_days from public, anon, authenticated;

-- p_add असेल तर आजच्या (भारतीय वेळ) आकड्यात एक मिळवतो. उत्तर: एकूण तक्रारी.
create function public.count_complaint(p_add boolean) returns bigint language plpgsql security definer set search_path = '' as $$
begin
  if p_add then
    insert into public.complaint_days as v (day, n) values ((now() at time zone 'Asia/Kolkata')::date, 1)
    on conflict (day) do update set n = v.n + 1;
  end if;
  return (select coalesce(sum(n), 0) from public.complaint_days);
end $$;
revoke execute on function public.count_complaint(boolean) from public;
grant execute on function public.count_complaint(boolean) to anon, authenticated;

-- सुरुवात: आधी जतन झालेल्या खऱ्या तक्रारी (चाचणी सोडून).
insert into public.complaint_days (day, n)
select (sent_at at time zone 'Asia/Kolkata')::date, count(*) from public.complaints where not is_test group by 1;
