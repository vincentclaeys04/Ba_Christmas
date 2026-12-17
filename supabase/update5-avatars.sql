-- Run ONCE in the Supabase SQL editor.
-- Every player gets their own Christmas character: the first unused one of 20 in that game.
alter table players add column if not exists avatar int;

create or replace function join_game(p_pin text, p_nick text) returns uuid language plpgsql security definer as $$
declare g games; pid uuid; av int; begin
 select * into g from games where pin=p_pin; if g.id is null then raise exception 'Game not found'; end if;
 if g.state='finished' then raise exception 'This game has ended'; end if;
 if g.state<>'lobby' and not g.allow_late then raise exception 'Game already started'; end if;
 perform pg_advisory_xact_lock(hashtext(g.id::text));
 select coalesce(min(i), floor(random()*20)::int) into av from generate_series(0,19) i
  where i not in (select avatar from players where game_id=g.id and avatar is not null);
 insert into players(game_id,nickname,avatar) values(g.id,left(trim(p_nick),20),av)
  on conflict(game_id,user_id) do update set nickname=excluded.nickname returning id into pid;
 return pid; end $$;
