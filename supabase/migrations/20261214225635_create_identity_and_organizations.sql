
-- ============================================================
-- HMHub Engenharia
-- Migration 001: Identidade e organizações
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. Schema interno para funções auxiliares
-- ------------------------------------------------------------

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon, authenticated;

grant usage on schema private to authenticated;

-- ------------------------------------------------------------
-- 2. Profiles
-- Vinculado a auth.users (1:1)
-- ------------------------------------------------------------

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,

    full_name text,
    phone text,
    avatar_path text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint profiles_full_name_length
        check (
            full_name is null
            or char_length(btrim(full_name)) between 1 and 160
        )
);

-- ------------------------------------------------------------
-- 3. Organizations
-- Empresas, escritórios e espaços de trabalho
-- ------------------------------------------------------------

create table public.organizations (
    id uuid primary key default gen_random_uuid(),

    name text not null,
    legal_name text,
    tax_id text,

    contact_email text,
    phone text,
    website text,

    address_line1 text,
    address_number text,
    address_line2 text,
    district text,
    city text,
    state text,
    postal_code text,
    country_code text not null default 'BR',

    timezone text not null default 'America/Sao_Paulo',

    created_by uuid references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint organizations_name_length
        check (char_length(btrim(name)) between 1 and 160),

    constraint organizations_country_code_length
        check (char_length(country_code) = 2)
);

-- ------------------------------------------------------------
-- 4. Organization members
-- Relacionamento entre usuários e organizações
-- ------------------------------------------------------------

create table public.organization_members (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    user_id uuid
        references auth.users(id) on delete cascade,

    invited_email text,

    role text not null default 'viewer',
    status text not null default 'active',

    invited_by uuid
        references auth.users(id) on delete set null,

    invited_at timestamptz,
    accepted_at timestamptz,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint organization_members_role_check
        check (
            role in (
                'owner',
                'admin',
                'engineer',
                'editor',
                'viewer'
            )
        ),

    constraint organization_members_status_check
        check (
            status in (
                'invited',
                'active',
                'suspended'
            )
        ),

    constraint organization_members_identity_check
        check (
            (
                status = 'invited'
                and user_id is null
                and invited_email is not null
                and length(btrim(invited_email)) > 0
            )
            or
            (
                status in ('active', 'suspended')
                and user_id is not null
            )
        )
);

-- ------------------------------------------------------------
-- 5. Índices e unicidade
-- ------------------------------------------------------------

create unique index organization_members_org_user_unique
    on public.organization_members (
        organization_id,
        user_id
    )
    where user_id is not null;

create unique index organization_members_pending_invite_unique
    on public.organization_members (
        organization_id,
        lower(invited_email)
    )
    where status = 'invited' and user_id is null;

create unique index organization_members_one_owner_per_org
    on public.organization_members (organization_id)
    where role = 'owner' and user_id is not null;

create index organization_members_user_idx
    on public.organization_members (user_id)
    where user_id is not null;

create index organization_members_organization_idx
    on public.organization_members (organization_id);

-- ------------------------------------------------------------
-- 6. Função para atualizar updated_at
-- ------------------------------------------------------------

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger profiles_set_updated_at
    before update on public.profiles
    for each row
    execute function private.set_updated_at();

create trigger organizations_set_updated_at
    before update on public.organizations
    for each row
    execute function private.set_updated_at();

create trigger organization_members_set_updated_at
    before update on public.organization_members
    for each row
    execute function private.set_updated_at();

-- ------------------------------------------------------------
-- 7. Criar profile automaticamente no cadastro
-- ------------------------------------------------------------

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (
        id,
        full_name,
        phone
    )
    values (
        new.id,
        nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(btrim(new.raw_user_meta_data ->> 'phone'), '')
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row
    execute function private.handle_new_user();

-- Sincronizar usuários já existentes, se houver.

insert into public.profiles (
    id,
    full_name,
    phone
)
select
    u.id,
    nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'phone'), '')
from auth.users as u
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 8. Funções auxiliares para autorização por organização
-- ------------------------------------------------------------

create or replace function private.is_org_member(
    p_organization_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.organization_members as om
        where om.organization_id = p_organization_id
          and om.user_id = (select auth.uid())
          and om.status = 'active'
    );
$$;

create or replace function private.has_org_role(
    p_organization_id uuid,
    p_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.organization_members as om
        where om.organization_id = p_organization_id
          and om.user_id = (select auth.uid())
          and om.status = 'active'
          and om.role = any(p_roles)
    );
$$;

revoke all on function private.is_org_member(uuid)
    from public, anon;

revoke all on function private.has_org_role(uuid, text[])
    from public, anon;

grant execute on function private.is_org_member(uuid)
    to authenticated;

grant execute on function private.has_org_role(uuid, text[])
    to authenticated;

-- ------------------------------------------------------------
-- 9. Função segura para criar organização
-- O usuário autenticado torna-se owner automaticamente.
-- ------------------------------------------------------------

create or replace function public.create_organization(
    p_name text,
    p_legal_name text default null,
    p_tax_id text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id uuid := auth.uid();
    v_user_email text;
    v_organization_id uuid;
begin
    if v_user_id is null then
        raise exception 'Authentication required'
            using errcode = '28000';
    end if;

    if nullif(btrim(p_name), '') is null then
        raise exception 'Organization name is required'
            using errcode = '22023';
    end if;

    select u.email
    into v_user_email
    from auth.users as u
    where u.id = v_user_id;

    insert into public.organizations (
        name,
        legal_name,
        tax_id,
        created_by
    )
    values (
        btrim(p_name),
        nullif(btrim(p_legal_name), ''),
        nullif(btrim(p_tax_id), ''),
        v_user_id
    )
    returning id into v_organization_id;

    insert into public.organization_members (
        organization_id,
        user_id,
        invited_email,
        role,
        status,
        accepted_at
    )
    values (
        v_organization_id,
        v_user_id,
        v_user_email,
        'owner',
        'active',
        now()
    );

    return v_organization_id;
end;
$$;

revoke all on function public.create_organization(text, text, text)
    from public, anon;

grant execute on function public.create_organization(text, text, text)
    to authenticated;

-- ------------------------------------------------------------
-- 10. Habilitar Row Level Security
-- ------------------------------------------------------------

alter table public.profiles
    enable row level security;

alter table public.organizations
    enable row level security;

alter table public.organization_members
    enable row level security;

-- ------------------------------------------------------------
-- 11. Políticas de profiles
-- Usuário só pode consultar e atualizar o próprio perfil.
-- ------------------------------------------------------------

create policy profiles_select_own
    on public.profiles
    for select
    to authenticated
    using ((select auth.uid()) = id);

create policy profiles_update_own
    on public.profiles
    for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);

-- ------------------------------------------------------------
-- 12. Políticas de organizations
-- Membros ativos podem visualizar.
-- Owner e admin podem atualizar.
-- ------------------------------------------------------------

create policy organizations_select_member
    on public.organizations
    for select
    to authenticated
    using (
        (select private.is_org_member(id))
    );

create policy organizations_update_admin
    on public.organizations
    for update
    to authenticated
    using (
        (select private.has_org_role(
            id,
            array['owner', 'admin']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            id,
            array['owner', 'admin']::text[]
        ))
    );

-- ------------------------------------------------------------
-- 13. Políticas de organization_members
-- Usuários veem sua própria associação.
-- Administradores veem os membros da organização.
-- ------------------------------------------------------------

create policy organization_members_select_own_or_admin
    on public.organization_members
    for select
    to authenticated
    using (
        user_id = (select auth.uid())
        or
        (
            select private.has_org_role(
                organization_id,
                array['owner', 'admin']::text[]
            )
        )
    );

-- ------------------------------------------------------------
-- 14. Privilégios explícitos
-- ------------------------------------------------------------

revoke all on table
    public.profiles,
    public.organizations,
    public.organization_members
from public, anon, authenticated;

grant select, update
    on public.profiles
    to authenticated;

grant select
    on public.organizations
    to authenticated;

grant update (
    name,
    legal_name,
    tax_id,
    contact_email,
    phone,
    website,
    address_line1,
    address_number,
    address_line2,
    district,
    city,
    state,
    postal_code,
    country_code,
    timezone
)
    on public.organizations
    to authenticated;

grant select
    on public.organization_members
    to authenticated;

commit;
