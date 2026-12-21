create table public.challenges (
  match_id uuid primary key references public.matches on delete cascade,
  player uuid not null references public.profiles on delete cascade,
  reps int not null check (reps in (5, 10, 15, 20)),
  created_at timestamptz not null default now()
);
alter table public.challenges enable row level security;
revoke all on public.challenges from anon, authenticated;
grant select on public.challenges to authenticated;
create policy "own challenges" on public.challenges for select to authenticated using (player = auth.uid());

-- Only the loser of a rated match can record a pass. Reps are counted on their device.
create function public.pass_challenge(target uuid, count int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.matches where id = target and status = 'done' and elo_delta is not null
    and auth.uid() in (p1, p2) and winner <> auth.uid()) then
    raise exception 'No challenge for this match';
  end if;
  insert into public.challenges (match_id, player, reps) values (target, auth.uid(), count) on conflict do nothing;
end $$;
revoke execute on function public.pass_challenge(uuid, int) from public, anon;
grant execute on function public.pass_challenge(uuid, int) to authenticated;
