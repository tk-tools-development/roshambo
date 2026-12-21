alter table public.profiles add column last_seen timestamptz;
alter table public.matches add column invited uuid references public.profiles;
create policy "invited to match" on public.matches for select to authenticated using (auth.uid() = invited);

create table public.friendships (
  requester uuid not null references public.profiles on delete cascade,
  addressee uuid not null references public.profiles on delete cascade,
  accepted boolean not null default false,
  primary key (requester, addressee),
  check (requester <> addressee)
);
create unique index one_friendship_per_pair on public.friendships (least(requester, addressee), greatest(requester, addressee));
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;
grant select on public.friendships to authenticated;
create policy "own friendships" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));

create function public.heartbeat() returns void language sql security definer set search_path = '' as $$
  update public.profiles set last_seen = now() where id = auth.uid();
$$;

create function public.send_request(name text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); other uuid;
begin
  select id into other from public.profiles where lower(username) = lower(trim(name));
  if me is null or other is null or other = me then raise exception 'No other player has that username'; end if;
  insert into public.friendships (requester, addressee) values (me, other) on conflict do nothing;
  if not found then raise exception 'You are already friends or a request is pending'; end if;
end $$;

-- Accept an incoming request, or (accept = false) decline, cancel or unfriend.
create function public.answer_friend(other uuid, accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if accept then
    update public.friendships set accepted = true where requester = other and addressee = auth.uid();
  else
    delete from public.friendships where (requester = other and addressee = auth.uid()) or (requester = auth.uid() and addressee = other);
  end if;
end $$;

create function public.invite_friend(friend uuid, rounds int) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.friendships where accepted
    and ((requester = me and addressee = friend) or (requester = friend and addressee = me))) then
    raise exception 'You can only invite friends';
  end if;
  if exists (select 1 from public.matches where status in ('waiting','playing') and (p1 = me or p2 = me)) then
    raise exception 'Finish or cancel your current match first';
  end if;
  insert into public.matches (is_public, best_of, p1, invited) values (false, rounds, me, friend);
end $$;

create function public.decline_invite(target uuid) returns void language sql security definer set search_path = '' as $$
  update public.matches set status = 'cancelled', updated_at = now()
  where id = target and invited = auth.uid() and status = 'waiting';
$$;

revoke execute on function public.heartbeat(), public.send_request(text), public.answer_friend(uuid, boolean), public.invite_friend(uuid, int), public.decline_invite(uuid) from public, anon;
grant execute on function public.heartbeat(), public.send_request(text), public.answer_friend(uuid, boolean), public.invite_friend(uuid, int), public.decline_invite(uuid) to authenticated;
