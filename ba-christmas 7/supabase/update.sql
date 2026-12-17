-- Run ONCE in the Supabase SQL editor (after the original schema.sql).
create or replace function server_now() returns timestamptz language sql stable as $$ select now() $$;

create or replace function host_advance(p_game uuid, p_action text) returns void language plpgsql security definer as $$
declare g games; q questions; k question_keys; begin
 select * into g from games where id=p_game and host_id=auth.uid(); if g.id is null then raise exception 'Not host'; end if;
 if p_action='next' and g.state in ('lobby','question','reveal','leaderboard') then
  if not exists(select 1 from questions where game_id=p_game and idx=g.current_q+1) then update games set state='finished' where id=p_game; return; end if;
  update games set current_q=current_q+1,state='question',q_started_at=now(),revealed=null where id=p_game;
 elsif p_action='reveal' and g.state='question' then
  select * into q from questions where game_id=p_game and idx=g.current_q; select * into k from question_keys where question_id=q.id;
  update players set streak=0,last_points=0 where game_id=p_game and not exists(select 1 from answers a where a.player_id=players.id and a.question_id=q.id);
  update games set state='reveal',revealed=jsonb_build_object('correct',k.correct,'explanation',k.explanation) where id=p_game;
 elsif p_action='leaderboard' and g.state='reveal' then update games set state='leaderboard' where id=p_game;
 elsif p_action='end' then update games set state='finished' where id=p_game; end if; end $$;
