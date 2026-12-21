-- After 5 rated matches between the same two players in 24 hours, further matches
-- still count as wins and losses but no longer move rating.
create or replace function public.apply_elo() returns trigger language plpgsql security definer set search_path = '' as $$
declare k constant numeric := 32; cap constant int := 5;
  w uuid := new.winner; l uuid; we int; le int; d int; recent int;
begin
  l := case when w = new.p1 then new.p2 else new.p1 end;
  perform 1 from public.profiles where id in (w, l) order by id for update;
  select elo into we from public.profiles where id = w;
  select elo into le from public.profiles where id = l;
  select count(*) into recent from public.matches
    where status = 'done' and elo_delta is not null and updated_at > now() - interval '24 hours'
      and ((p1 = new.p1 and p2 = new.p2) or (p1 = new.p2 and p2 = new.p1));
  d := case when recent >= cap then 0
       else greatest(1, round(k * (1 - 1 / (1 + power(10::numeric, (le - we) / 400.0))))) end;
  update public.profiles set elo = elo + d, peak_elo = greatest(peak_elo, elo + d), wins = wins + 1, win_streak = win_streak + 1 where id = w;
  update public.profiles set elo = elo - d, losses = losses + 1, win_streak = 0 where id = l;
  new.elo_delta := d;
  new.p1_after := case when w = new.p1 then we + d else le - d end;
  new.p2_after := case when w = new.p2 then we + d else le - d end;
  return new;
end $$;
