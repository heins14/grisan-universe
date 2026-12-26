-- Guard table-specific NEW fields in the shared season trigger.
-- PL/pgSQL boolean expressions are SQL expressions and must not rely on
-- short-circuit evaluation before accessing a table-specific record field.
create or replace function public.assign_active_universe_season()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  linked_season uuid;
begin
  if new.season_id is not null then
    return new;
  end if;

  if tg_table_name = 'player_point_events' then
    if new.reference_key like 'racing:%'
       and substring(new.reference_key from 8) ~* '^[0-9a-f-]{36}$' then
      select season_id into linked_season
      from public.racing_attempts
      where id = (substring(new.reference_key from 8))::uuid;
    end if;
  end if;

  if linked_season is not null then
    new.season_id := linked_season;
  else
    select id into new.season_id
    from public.universe_seasons
    where status = 'active'
    limit 1;
  end if;

  if new.season_id is null then
    raise exception 'no_active_universe_season';
  end if;
  return new;
end;
$function$;
