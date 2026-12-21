create table public.matches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  is_public boolean not null,
  best_of int not null check (best_of in (1, 3, 5)),
  p1 uuid not null references public.profiles,
  p2 uuid references public.profiles,
  p1_score int not null default 0,
  p2_score int not null default 0,
  round int not null default 1,
  last_p1 text, last_p2 text,
  winner uuid,
  status text not null default 'waiting' check (status in ('waiting','playing','done','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.moves (
  match_id uuid references public.matches on delete cascade,
  round int, player uuid,
  move text not null check (move in ('rock','paper','scissors')),
  primary key (match_id, round, player)
);

-- Players read their own matches and their own moves. All writes go through the functions.
alter table public.matches enable row level security;
alter table public.moves enable row level security;
revoke all on public.matches, public.moves from anon, authenticated;
grant select on public.matches, public.moves to authenticated;
create policy "own matches" on public.matches for select to authenticated using (auth.uid() in (p1, p2));
create policy "own moves" on public.moves for select to authenticated using (player = auth.uid());

create function public.start_match(rounds int, open_to_all boolean, join_code text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); found_id uuid;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select id into found_id from public.matches
    where status in ('waiting','playing') and (p1 = me or p2 = me) limit 1;
  if found_id is not null then return found_id; end if;
  if join_code is not null then
    select id into found_id from public.matches
      where code = upper(trim(join_code)) and status = 'waiting' for update;
    if found_id is null then raise exception 'No open match has that code'; end if;
  elsif open_to_all then
    select id into found_id from public.matches
      where status = 'waiting' and is_public and best_of = rounds
        and created_at > now() - interval '2 minutes'
      order by created_at limit 1 for update skip locked;
  end if;
  if found_id is null then
    insert into public.matches (is_public, best_of, p1) values (open_to_all, rounds, me) returning id into found_id;
  else
    update public.matches set p2 = me, status = 'playing', updated_at = now() where id = found_id;
  end if;
  return found_id;
end $$;

create function public.play_move(target uuid, choice text)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); m public.matches; a text; b text; s1 int; s2 int;
begin
  select * into m from public.matches where id = target for update;
  if m.status is distinct from 'playing' or me is null or me not in (m.p1, m.p2) then
    raise exception 'You cannot move in this match';
  end if;
  insert into public.moves values (target, m.round, me, choice) on conflict do nothing;
  select move into a from public.moves where match_id = target and round = m.round and player = m.p1;
  select move into b from public.moves where match_id = target and round = m.round and player = m.p2;
  if a is null or b is null then return; end if;
  s1 := m.p1_score + (case when (a,b) in (('rock','scissors'),('paper','rock'),('scissors','paper')) then 1 else 0 end);
  s2 := m.p2_score + (case when (b,a) in (('rock','scissors'),('paper','rock'),('scissors','paper')) then 1 else 0 end);
  update public.matches set p1_score = s1, p2_score = s2, last_p1 = a, last_p2 = b, round = m.round + 1,
    winner = case when s1 > m.best_of / 2 then m.p1 when s2 > m.best_of / 2 then m.p2 end,
    status = case when greatest(s1, s2) > m.best_of / 2 then 'done' else 'playing' end,
    updated_at = now() where id = target;
end $$;

-- Cancel while waiting, forfeit while playing, or claim a win if the opponent stalls for 60 seconds.
create function public.end_match(target uuid, claim boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); m public.matches;
begin
  select * into m from public.matches where id = target for update;
  if me is null or m.id is null or (me <> m.p1 and me is distinct from m.p2) then raise exception 'Not your match'; end if;
  if m.status = 'waiting' then
    update public.matches set status = 'cancelled', updated_at = now() where id = target;
  elsif m.status = 'playing' then
    if claim and (m.updated_at > now() - interval '60 seconds'
      or not exists (select 1 from public.moves where match_id = target and round = m.round and player = me)
      or exists (select 1 from public.moves where match_id = target and round = m.round and player <> me)) then
      raise exception 'You can claim 60 seconds into a round, after you have moved';
    end if;
    update public.matches set status = 'done', updated_at = now(),
      winner = case when claim then me when me = m.p1 then m.p2 else m.p1 end where id = target;
  end if;
end $$;

revoke execute on function public.start_match(int, boolean, text), public.play_move(uuid, text), public.end_match(uuid, boolean) from public, anon;
grant execute on function public.start_match(int, boolean, text), public.play_move(uuid, text), public.end_match(uuid, boolean) to authenticated;
alter publication supabase_realtime add table public.matches;
