-- MARG किंवा आपले सरकार कडून मिळालेला तक्रार क्रमांक.
alter table public.complaints add column reference_no text not null default '' check (char_length(reference_no) <= 60);
grant update (reference_no) on public.complaints to authenticated;
