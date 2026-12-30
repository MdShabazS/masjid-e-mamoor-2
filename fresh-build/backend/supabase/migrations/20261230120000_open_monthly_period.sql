-- Found in the 30 December 2026 go-live check: a monthly payment reference needs that month's
-- request, and only the scheduled first-Friday job creates requests. If the job did not run, or
-- the contributor enrolled later, the payment could not be recorded at all.
-- PHASE_1_PRODUCT_RULES.md (Monthly period) allows an audited exception created by the Treasurer
-- with a recorded reason. This adds it. It sends no message and does not change the first-Friday
-- job, which still queues its own message for the same request.
begin;

create table app_private.monthly_period_openings (
  operation_id uuid primary key,
  period_date date not null check (extract(day from period_date) = 1),
  reason text not null check (length(btrim(reason)) between 3 and 240),
  opened_by uuid not null references public.app_users(id) on delete restrict,
  opened_count integer not null check (opened_count > 0),
  opened_at timestamptz not null default now()
);
alter table app_private.monthly_period_openings enable row level security;
revoke all on app_private.monthly_period_openings from public, anon, authenticated;
create trigger monthly_period_openings_immutable before update or delete
on app_private.monthly_period_openings
for each row execute function app_private.reject_immutable_finance_change();

-- Which requests came from an exception; null means the scheduled job.
alter table public.monthly_requests add column opening_operation_id uuid
  references app_private.monthly_period_openings(operation_id) on delete restrict
  deferrable initially deferred;

-- Opens a month for every active, consented contributor who has no request for it yet.
-- Returns how many were opened; 0 means everyone already had one, and nothing is recorded.
create function public.open_monthly_period(p_period date, p_reason text, p_operation_id uuid)
returns integer language plpgsql security definer set search_path = pg_catalog
as $$
declare
  v_actor uuid := app_private.require_actor(array['treasurer']);
  v_reason text := btrim(p_reason);
  v_this_month date := date_trunc('month', now() at time zone 'Asia/Kolkata')::date;
  v_old app_private.monthly_period_openings;
  v_donor record;
  v_count integer := 0;
begin
  if p_operation_id is null or p_period is null or extract(day from p_period) <> 1
     or p_period > v_this_month or p_period < (v_this_month - interval '12 months')::date
     or v_reason is null or length(v_reason) not between 3 and 240 then
    raise exception 'invalid_monthly_opening' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(98341251);
  select * into v_old from app_private.monthly_period_openings where operation_id = p_operation_id;
  if found then
    if v_old.opened_by <> v_actor or v_old.period_date <> p_period or v_old.reason <> v_reason then
      raise exception 'operation_id_conflict' using errcode = '23505';
    end if;
    return v_old.opened_count;
  end if;
  for v_donor in
    select d.id from public.monthly_donors d
    join app_private.approved_consent_versions v on v.version = d.consent_version
    where d.active and d.opted_out_at is null
      -- Never open a month from before the contributor joined.
      and date_trunc('month', d.created_at at time zone 'Asia/Kolkata')::date <= p_period
      and not exists (select 1 from public.monthly_requests r
        where r.donor_id = d.id and r.period_date = p_period)
    order by d.id
  loop
    perform public.queue_monthly_request(v_donor.id, p_period);
    -- A first-Friday job running at this moment may have created it; that one stays scheduled.
    update public.monthly_requests set opening_operation_id = p_operation_id
      where donor_id = v_donor.id and period_date = p_period and queued_at = now()
        and opening_operation_id is null;
    if found then v_count := v_count + 1; end if;
  end loop;
  if v_count > 0 then
    insert into app_private.monthly_period_openings(operation_id, period_date, reason, opened_by, opened_count)
      values (p_operation_id, p_period, v_reason, v_actor, v_count);
  end if;
  return v_count;
end;
$$;
revoke all on function public.open_monthly_period(date, text, uuid) from public, anon, authenticated;
grant execute on function public.open_monthly_period(date, text, uuid) to authenticated;

-- Same rules as before, but a missing month is a named refusal instead of a raw constraint error.
create or replace function public.submit_monthly_claim(
  p_donor_id uuid, p_period_date date, p_transaction_id text
) returns uuid language plpgsql security definer set search_path = pg_catalog
as $$
declare
  v_actor uuid := app_private.require_actor(array['president','vice_president',
    'secretary','treasurer','committee_member','member','data_entry']);
  v_id uuid;
begin
  if not exists (select 1 from public.monthly_requests r
      where r.donor_id = p_donor_id and r.period_date = p_period_date) then
    raise exception 'monthly_period_not_open' using errcode = '22023';
  end if;
  insert into public.payment_claims(donor_id,period_date,transaction_id,submitted_by)
  values (p_donor_id,p_period_date,btrim(p_transaction_id),v_actor)
  returning id into v_id;
  return v_id;
end;
$$;

commit;
