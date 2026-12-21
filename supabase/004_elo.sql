alter table public.matches add column elo_delta int, add column p1_after int, add column p2_after int;

-- Standard ELO. Change k to make ratings move faster or slower.
create function public.apply_elo() returns trigger language plpgsql security definer set search_path = '' as $$
declare k constant numeric := 32; w uuid := new.winner; l uuid; we int; le int; d int;
begin
  l := case when w = new.p1 then new.p2 else new.p1 end;
  perform 1 from public.profiles where id in (w, l) order by id for update;
  select elo into we from public.profiles where id = w;
  select elo into le from public.profiles where id = l;
  d := greatest(1, round(k * (1 - 1 / (1 + power(10::numeric, (le - we) / 400.0)))));
  update public.profiles set elo = elo + d, peak_elo = greatest(peak_elo, elo + d),
    wins = wins + 1, win_streak = win_streak + 1 where id = w;
  update public.profiles set elo = elo - d, losses = losses + 1, win_streak = 0 where id = l;
  new.elo_delta := d;
  new.p1_after := case when w = new.p1 then we + d else le - d end;
  new.p2_after := case when w = new.p2 then we + d else le - d end;
  return new;
end $$;
create trigger rate_finished_match before update on public.matches for each row
  when (old.status = 'playing' and new.status = 'done' and new.winner is not null)
  execute function public.apply_elo();
