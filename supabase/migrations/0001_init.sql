-- Only the server reaches these tables, using the secret key (service_role).
-- RLS is on with no policies, so the publishable key can read and write nothing.

create table public.policy_versions (
  session_id uuid not null,
  policy_id text not null,
  version int not null check (version >= 2),
  facts jsonb not null,
  effective_date date not null,
  charge_cents int not null,
  created_at timestamptz not null default now(),
  primary key (session_id, policy_id, version)
);

create table public.policy_events (
  id bigint generated always as identity primary key,
  session_id uuid not null,
  policy_id text not null,
  type text not null check (type in ('change_confirmed', 'change_referred')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index policy_events_session_idx on public.policy_events (session_id, id);

create table public.ai_usage (
  day date not null,
  key text not null,
  calls int not null default 0,
  primary key (day, key)
);

alter table public.policy_versions enable row level security;
alter table public.policy_events enable row level security;
alter table public.ai_usage enable row level security;

revoke all on public.policy_versions, public.policy_events, public.ai_usage from anon, authenticated, service_role;
grant select, insert on public.policy_versions, public.policy_events to service_role;
grant select, insert, update on public.ai_usage to service_role;

-- Writes the new version and its event together. Returns false if the policy moved on since p_base_version.
create function public.confirm_change(
  p_session_id uuid,
  p_policy_id text,
  p_base_version int,
  p_facts jsonb,
  p_effective_date date,
  p_charge_cents int,
  p_payload jsonb
) returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_current int;
begin
  select coalesce(max(version), 1) into v_current
  from public.policy_versions
  where session_id = p_session_id and policy_id = p_policy_id;

  if v_current <> p_base_version then
    return false;
  end if;

  insert into public.policy_versions (session_id, policy_id, version, facts, effective_date, charge_cents)
  values (p_session_id, p_policy_id, p_base_version + 1, p_facts, p_effective_date, p_charge_cents);

  insert into public.policy_events (session_id, policy_id, type, payload)
  values (p_session_id, p_policy_id, 'change_confirmed', p_payload);

  return true;
exception
  -- Two confirmations at once: the primary key lets only one through.
  when unique_violation then
    return false;
end;
$$;

-- Counts one AI call against the visitor and the whole demo. Returns false once either daily limit is reached.
create function public.take_ai_call(p_session_id uuid, p_session_limit int, p_total_limit int)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_session int;
  v_total int;
begin
  insert into public.ai_usage as u (day, key, calls)
  values (current_date, p_session_id::text, 1)
  on conflict (day, key) do update set calls = u.calls + 1
  returning calls into v_session;

  if v_session > p_session_limit then
    return false;
  end if;

  insert into public.ai_usage as u (day, key, calls)
  values (current_date, 'total', 1)
  on conflict (day, key) do update set calls = u.calls + 1
  returning calls into v_total;

  return v_total <= p_total_limit;
end;
$$;

revoke execute on function public.confirm_change(uuid, text, int, jsonb, date, int, jsonb) from public, anon, authenticated;
revoke execute on function public.take_ai_call(uuid, int, int) from public, anon, authenticated;
grant execute on function public.confirm_change(uuid, text, int, jsonb, date, int, jsonb) to service_role;
grant execute on function public.take_ai_call(uuid, int, int) to service_role;
