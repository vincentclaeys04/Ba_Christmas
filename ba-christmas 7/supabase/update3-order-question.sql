-- Run ONCE in the Supabase SQL editor.
-- 1) create_game now supports question kind 'order': the bank lists the 4 items oldest -> newest,
--    each new game shuffles them and stores the correct order only in the host-only key table.
create or replace function create_game() returns uuid language plpgsql security definer as $$
declare gid uuid; qid uuid; b record; perm int[]; opts jsonb; code int; n int; begin
 if coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Hosts only'; end if;
 insert into games(pin) values(lpad((floor(random()*900000)+100000)::text,6,'0')) returning id into gid;
 for b in select * from question_bank order by idx loop
  opts:=b.options; code:=b.correct;
  if b.kind='order' then
   n:=jsonb_array_length(b.options);
   if n<>4 then raise exception 'Order questions need exactly 4 options'; end if;
   loop
    perm:=array(select i from generate_series(0,n-1) i order by random());
    exit when perm<>array(select i from generate_series(0,n-1) i) and perm<>array(select i from generate_series(n-1,0,-1) i);
   end loop;
   opts:=(select jsonb_agg(b.options->(p) order by ord) from unnest(perm) with ordinality as t(p,ord));
   code:=0; for r in 0..n-1 loop code:=code*4+(array_position(perm,r)-1); end loop;
  end if;
  insert into questions(game_id,idx,round,kind,text,options,time_limit,points,extra)
   values(gid,b.idx,b.round,b.kind,b.text,opts,b.time_limit,b.points,b.extra) returning id into qid;
  insert into question_keys values(qid,code,b.explanation);
 end loop;
 return gid; end $$;
-- 2) Question 15 becomes the Christmas film sorting question (edit it later under /host/questions).
update question_bank set round='Christmas Movies 🎬', kind='order',
 text='Sort these Christmas films by release date: oldest at the bottom, newest at the top!',
 options='["It''s a Wonderful Life","A Christmas Story","Home Alone","Elf"]', correct=0,
 explanation='It''s a Wonderful Life (1946), A Christmas Story (1983), Home Alone (1990), Elf (2003).', time_limit=40, extra=null where idx=15;
