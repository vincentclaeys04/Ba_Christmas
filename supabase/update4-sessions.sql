-- Run ONCE in the Supabase SQL editor.
-- Finished games can no longer be joined, and players can leave a game (they disappear from the host lobby).
create or replace function join_game(p_pin text, p_nick text) returns uuid language plpgsql security definer as $$
declare g games; pid uuid; begin
 select * into g from games where pin=p_pin; if g.id is null then raise exception 'Game not found'; end if;
 if g.state='finished' then raise exception 'This game has ended'; end if;
 if g.state<>'lobby' and not g.allow_late then raise exception 'Game already started'; end if;
 insert into players(game_id,nickname) values(g.id,left(trim(p_nick),20))
  on conflict(game_id,user_id) do update set nickname=excluded.nickname returning id into pid; return pid; end $$;

create or replace function leave_game(p_game uuid) returns void language sql security definer as $$
 delete from players where game_id=p_game and user_id=auth.uid() $$;
