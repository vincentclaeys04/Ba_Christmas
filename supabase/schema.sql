-- Run in Supabase SQL editor. Enable Auth > Providers > Anonymous sign-ins (players) and Email (host).
create table games(id uuid primary key default gen_random_uuid(), host_id uuid not null default auth.uid(),
 pin text unique not null, state text not null default 'lobby', -- lobby|question|reveal|leaderboard|finished
 current_q int not null default 0, q_started_at timestamptz, allow_late boolean default true, revealed jsonb);
create table questions(id uuid primary key default gen_random_uuid(), game_id uuid references games on delete cascade,
 idx int not null, round text not null, kind text not null default 'mc', text text not null, options jsonb not null default '[]',
 extra text, time_limit int not null default 20, points int not null default 1000, unique(game_id,idx));
-- correct answers live in a host-only table: players can never read them
create table question_keys(question_id uuid primary key references questions on delete cascade, correct int not null, explanation text);
create table players(id uuid primary key default gen_random_uuid(), game_id uuid references games on delete cascade,
 user_id uuid not null default auth.uid(), nickname text not null, score int default 0, streak int default 0, last_points int default 0,
 prev_rank int, unique(game_id,user_id), unique(game_id,nickname));
create table answers(player_id uuid references players on delete cascade, question_id uuid references questions on delete cascade,
 choice int not null, points int not null, created_at timestamptz default now(), primary key(player_id,question_id));
create table team_member_facts(id uuid primary key default gen_random_uuid(), host_id uuid default auth.uid(), name text, country text, fact text, tradition text);

alter table games enable row level security; alter table questions enable row level security; alter table question_keys enable row level security;
alter table players enable row level security; alter table answers enable row level security; alter table team_member_facts enable row level security;
create policy g_read on games for select using (true);
create policy g_host on games for all using (host_id=auth.uid()) with check (host_id=auth.uid());
create policy q_read on questions for select using (true);
create policy q_host on questions for all using (exists(select 1 from games g where g.id=game_id and g.host_id=auth.uid()));
create policy k_host on question_keys for all using (exists(select 1 from questions q join games g on g.id=q.game_id where q.id=question_id and g.host_id=auth.uid()));
create policy p_read on players for select using (true);
create policy p_host_del on players for delete using (exists(select 1 from games g where g.id=game_id and g.host_id=auth.uid()));
create policy a_host on answers for select using (exists(select 1 from players p join games g on g.id=p.game_id where p.id=player_id and g.host_id=auth.uid()));
create policy a_own on answers for select using (exists(select 1 from players p where p.id=player_id and p.user_id=auth.uid()));
create policy t_host on team_member_facts for all using (host_id=auth.uid());
-- no insert/update policies on players/answers: all writes go through the functions below

create or replace function join_game(p_pin text, p_nick text) returns uuid language plpgsql security definer as $$
declare g games; pid uuid; begin
 select * into g from games where pin=p_pin; if g.id is null then raise exception 'Game not found'; end if;
 if g.state<>'lobby' and not g.allow_late then raise exception 'Game already started'; end if;
 insert into players(game_id,nickname) values(g.id,left(trim(p_nick),20))
  on conflict(game_id,user_id) do update set nickname=excluded.nickname returning id into pid; return pid; end $$;

create or replace function submit_answer(p_game uuid, p_choice int) returns int language plpgsql security definer as $$
declare g games; q questions; k question_keys; pl players; el numeric; pts int:=0; begin
 select * into g from games where id=p_game; select * into pl from players where game_id=p_game and user_id=auth.uid();
 if pl.id is null or g.state<>'question' then raise exception 'Not allowed'; end if;
 select * into q from questions where game_id=p_game and idx=g.current_q; select * into k from question_keys where question_id=q.id;
 el:=extract(epoch from now()-g.q_started_at); if el>q.time_limit+1 then raise exception 'Time is up'; end if;
 if p_choice=k.correct then pts:=round(q.points*(1-0.5*least(el/q.time_limit,1)))+least(pl.streak,5)*50; end if;
 insert into answers values(pl.id,q.id,p_choice,pts); -- PK blocks duplicates
 update players set score=score+pts,last_points=pts,streak=case when pts>0 then streak+1 else 0 end where id=pl.id; return pts; end $$;

create or replace function host_advance(p_game uuid, p_action text) returns void language plpgsql security definer as $$
declare g games; q questions; k question_keys; begin
 select * into g from games where id=p_game and host_id=auth.uid(); if g.id is null then raise exception 'Not host'; end if;
 if p_action='next' then
  if g.current_q>=15 or not exists(select 1 from questions where game_id=p_game and idx=g.current_q+1) then
   update games set state='finished' where id=p_game; return; end if;
  update players set last_points=0, streak=streak where game_id=p_game and false;
  update games set current_q=current_q+1,state='question',q_started_at=now(),revealed=null where id=p_game;
 elsif p_action='reveal' then
  select * into q from questions where game_id=p_game and idx=g.current_q; select * into k from question_keys where question_id=q.id;
  -- players who did not answer lose their streak and show 0 points
  update players set streak=0,last_points=0 where game_id=p_game and not exists(select 1 from answers a where a.player_id=players.id and a.question_id=q.id);
  update games set state='reveal',revealed=jsonb_build_object('correct',k.correct,'explanation',k.explanation) where id=p_game;
 elsif p_action='leaderboard' then update games set state='leaderboard' where id=p_game;
 elsif p_action='end' then update games set state='finished' where id=p_game; end if; end $$;

-- Editable question bank (hosts only). create_game copies it into each new game.
create table question_bank(id uuid primary key default gen_random_uuid(), idx int unique not null, round text, kind text default 'mc', text text,
 options jsonb, correct int, explanation text, time_limit int default 20, points int default 1000, extra text);
alter table question_bank enable row level security;
create policy bank_host on question_bank for all using (auth.uid() is not null and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false)
 with check (auth.uid() is not null and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);
insert into question_bank(idx,round,kind,text,options,correct,explanation,time_limit,extra) values
(1,'Around the World 🌍','mc','Which country is famous for the Day of the Dead celebration?','["Mexico","Spain","Peru","Brazil"]',0,'Día de Muertos is celebrated on 1-2 November in Mexico.',20,null),
(2,'Around the World 🌍','mc','What is the capital of Australia?','["Sydney","Canberra","Melbourne","Perth"]',1,'Canberra, not Sydney!',20,null),
(3,'Around the World 🌍','mc','Which country is shaped like a boot?','["Italy","Greece","Chile","Japan"]',0,'Italy is the famous boot of Europe.',20,null),
(4,'Around the World 🌍','mc','In Japan, eating KFC at Christmas is a popular tradition.','["True","False"]',0,'Since a 1974 campaign, KFC at Christmas is a Japanese classic.',15,null),
(5,'Puzzle Challenge 🧩','puzzle','Rebuild the flag as fast as you can, then name the country!','["France","Italy","Ireland","Belgium"]',1,'It was the flag of Italy: green, white and red.',60,'IT'),
(6,'Christmas Traditions 🎄','mc','In which country do families traditionally eat 12 meatless dishes on Christmas Eve?','["Poland","Australia","Mexico","Egypt"]',0,'Wigilia in Poland has 12 dishes, one for each apostle.',20,null),
(7,'Christmas Traditions 🎄','mc','In Italy, who brings gifts to children on 6 January?','["La Befana","Krampus","Santa Lucia","Pere Noel"]',0,'La Befana is a kind witch on a broomstick.',20,null),
(8,'Christmas Traditions 🎄','mc','Tió de Nadal, a log that delivers presents, comes from which country?','["Spain","Italy","Poland","Greece"]',0,'Tió de Nadal is a Catalan tradition in Spain.',20,null),
(9,'Christmas Traditions 🎄','mc','Which country is known for a Christmas Eve dinner of fried carp?','["Czech Republic","Portugal","Norway","Kenya"]',0,'Fried carp with potato salad is the Czech classic.',20,null),
(10,'Puzzle Challenge 🧩','memory','Memory! Match each country with its capital.','[["France","Paris"],["Italy","Rome"],["Spain","Madrid"],["Germany","Berlin"],["Poland","Warsaw"],["Ireland","Dublin"],["Belgium","Brussels"],["Portugal","Lisbon"]]',0,'Eight countries, eight capitals.',75,null),
(11,'Country Trivia 🌐','mc','Which country is home to Rovaniemi, the official hometown of Santa Claus?','["Finland","Sweden","Norway","Iceland"]',0,'Rovaniemi is in Finnish Lapland.',20,null),
(12,'Country Trivia 🌐','mc','Belgium has three official languages: Dutch, French and...?','["German","English","Luxembourgish","Spanish"]',0,'German is spoken in the east of Belgium.',20,null),
(13,'Country Trivia 🌐','mc','The official language of Brazil is Spanish.','["True","False"]',1,'It is Portuguese.',15,null),
(14,'Country Trivia 🌐','mc','In which country do people celebrate Christmas in summer, often with a barbecue on the beach?','["Australia","Canada","Norway","Ireland"]',0,'Christmas falls in summer in the southern hemisphere.',20,null),
(15,'Country Trivia 🌐','mc','Which country gave the Statue of Liberty to the USA?','["France","United Kingdom","Italy","Spain"]',0,'A gift from France in 1886.',20,null);

create or replace function create_game() returns uuid language plpgsql security definer as $$
declare gid uuid; qid uuid; b record; begin
 if coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Hosts only'; end if;
 insert into games(pin) values(lpad((floor(random()*900000)+100000)::text,6,'0')) returning id into gid;
 for b in select * from question_bank order by idx loop
  insert into questions(game_id,idx,round,kind,text,options,time_limit,points,extra) values(gid,b.idx,b.round,b.kind,b.text,b.options,b.time_limit,b.points,b.extra) returning id into qid;
  insert into question_keys values(qid,b.correct,b.explanation); end loop;
 return gid; end $$;
alter publication supabase_realtime add table games, players;
