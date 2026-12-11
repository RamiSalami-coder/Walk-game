-- Run once in the SQL editor of a dedicated Supabase project.
create table public.quest_rooms(code text primary key, state jsonb not null, created_at timestamptz default now());
alter table public.quest_rooms enable row level security;
revoke all on public.quest_rooms from public, anon, authenticated;
create function public.quest_action(action text, invite text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid text := auth.uid()::text; r jsonb; player jsonb; ix int; n int; dest bigint; final_id bigint; count_found int;
begin
 if uid is null then raise exception 'Sign in first'; end if;
 if action='create' then
  if invite !~ '^[A-Z2-9]{10}$' or jsonb_array_length(payload->'board'->'quests') not between 3 and 7 or (payload->'board'->>'capacity')::int not between 1 and 8 then raise exception 'Invalid board'; end if;
  r:=jsonb_build_object('code',invite,'board',payload->'board','host',uid,'phase','lobby','started',0,'players','[]'::jsonb);
  insert into public.quest_rooms values(invite,r,now());
 else
  select state into r from public.quest_rooms where code=invite and created_at>now()-interval '1 day' for update;
  if r is null then raise exception 'Room unavailable'; end if;
 end if;
 select (ord-1)::int,v into ix,player from jsonb_array_elements(r->'players') with ordinality t(v,ord) where v->>'id'=uid;
 n:=jsonb_array_length(r->'players');
 if player is null then
  if action not in ('create','join') or r->>'phase'<>'lobby' or n >= (r->'board'->>'capacity')::int then raise exception 'Room unavailable'; end if;
  r:=jsonb_set(r,'{players}',(r->'players')||jsonb_build_array(jsonb_build_object('id',uid,'name','Scout '||(n+1),'ready',false,'found','[]'::jsonb)));
 elsif action='ready' and r->>'phase'='lobby' then
  r:=jsonb_set(r,array['players',ix::text,'ready'],to_jsonb(not (player->>'ready')::boolean));
 elsif action='start' and r->>'host'=uid and r->>'phase'='lobby' and not exists(select 1 from jsonb_array_elements(r->'players') p where not (p->>'ready')::boolean) then
  r:=r||jsonb_build_object('phase','playing','started',floor(extract(epoch from now())*1000));
 elsif action='bonus' and r->>'phase'='playing' and exists(
  select 1 from jsonb_array_elements(r->'board'->'quests') q, jsonb_array_elements(r->'players') p
  where q->>'reward'='Mystery box' and (p->'found') @> jsonb_build_array(q->'id')
  and (not (r->'board'->>'competitive')::boolean or p->>'id'=uid)
 ) then
  r:=jsonb_set(r,array['players',ix::text,'bonus'],'true'::jsonb);
 elsif action='collect' and r->>'phase'='playing' then
  dest:=(payload->>'stop')::bigint;
  if not exists(select 1 from jsonb_array_elements(r->'board'->'quests') q where (q->>'id')::bigint=dest) then raise exception 'Invalid checkpoint'; end if;
  final_id:=(r->'board'->'quests'->-1->>'id')::bigint;
  select count(distinct f) into count_found from jsonb_array_elements(r->'players') p cross join lateral jsonb_array_elements(p->'found') f where not (r->'board'->>'competitive')::boolean or p->>'id'=uid;
  if dest=final_id and count_found<jsonb_array_length(r->'board'->'quests')-1 then raise exception 'Chest locked'; end if;
  if not (player->'found') @> jsonb_build_array(dest) then r:=jsonb_set(r,array['players',ix::text,'found'],(player->'found')||jsonb_build_array(dest)); end if;
  if dest=final_id and (not (r->'board'->>'competitive')::boolean or not exists(select 1 from jsonb_array_elements(r->'players') p where not (p->'found') @> jsonb_build_array(dest))) then r:=r||'{"phase":"finished"}'::jsonb; end if;
 elsif action not in ('sync','join') then raise exception 'Action unavailable'; end if;
 if action<>'sync' then update public.quest_rooms set state=r where code=invite; end if;
 return r;
end; $$;
revoke all on function public.quest_action(text,text,jsonb) from public,anon;
grant execute on function public.quest_action(text,text,jsonb) to authenticated;
