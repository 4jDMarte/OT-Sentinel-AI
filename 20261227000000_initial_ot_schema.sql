create table public.assets (id text primary key,owner_id text not null default auth.uid(),name text not null,asset_type text not null,zone text not null,criticality int not null check(criticality between 0 and 100),exposure int not null check(exposure between 0 and 100),security_gaps int not null check(security_gaps between 0 and 100),operational_impact int not null check(operational_impact between 0 and 100),risk_score int generated always as (round(criticality*.30+exposure*.25+security_gaps*.25+operational_impact*.20)) stored);
alter table public.assets enable row level security;
create policy assets_read on public.assets for select to authenticated using ((select auth.uid())=owner_id);
create policy assets_insert on public.assets for insert to authenticated with check ((select auth.uid())=owner_id);
create policy assets_update on public.assets for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy assets_delete on public.assets for delete to authenticated using ((select auth.uid())=owner_id);
grant select,insert,update,delete on public.assets to authenticated;

-- Application-level roles are distinct from PostgreSQL API roles.
-- Memberships can only be provisioned by a trusted administrator through AWS CLI/server code.
create table public.app_memberships (
 user_id text primary key references auth."user"(id) on delete cascade,
 role text not null default 'viewer' check(role in ('viewer','engineer','admin')),
 created_at timestamptz not null default now());
alter table public.app_memberships enable row level security;
create policy memberships_self_read on public.app_memberships for select to authenticated using ((select auth.uid())=user_id);
grant select on public.app_memberships to authenticated;
-- No INSERT, UPDATE or DELETE grant to authenticated. Never grant client-side role elevation.
-- Membership absence defaults to viewer in the UI, but grants no private data until provisioned.
-- Asset access: viewers read their own rows; engineers/admins can write their own rows.
-- Existing generic asset write policies are replaced with role-aware policies.
drop policy assets_insert on public.assets;
drop policy assets_update on public.assets;
drop policy assets_delete on public.assets;
create policy assets_role_insert on public.assets for insert to authenticated with check (
 (select auth.uid())=owner_id and exists(select 1 from public.app_memberships m where m.user_id=(select auth.uid()) and m.role in ('engineer','admin')));
create policy assets_role_update on public.assets for update to authenticated using (
 (select auth.uid())=owner_id and exists(select 1 from public.app_memberships m where m.user_id=(select auth.uid()) and m.role in ('engineer','admin')))
 with check ((select auth.uid())=owner_id and exists(select 1 from public.app_memberships m where m.user_id=(select auth.uid()) and m.role in ('engineer','admin')));
create policy assets_role_delete on public.assets for delete to authenticated using (
 (select auth.uid())=owner_id and exists(select 1 from public.app_memberships m where m.user_id=(select auth.uid()) and m.role='admin'));
-- Other tables retain owner-only policies for this MVP. Tighten their writes to role-aware policies before enabling their UI.
