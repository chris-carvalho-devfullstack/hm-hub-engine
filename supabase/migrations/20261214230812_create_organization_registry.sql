
-- ============================================================
-- HMHub Engenharia
-- Migration 002: Cadastros reutilizáveis por organização
--
-- Entidades:
-- engineers
-- clients
-- properties
-- property_clients
-- inspections
-- brand_settings
--
-- Dependências:
-- private.is_org_member(uuid)
-- private.has_org_role(uuid, text[])
-- private.set_updated_at()
--
-- Essas funções foram criadas na migration inicial.
-- ============================================================

begin;

-- ============================================================
-- 1. ENGENHEERS
-- Profissionais e responsáveis técnicos
-- ============================================================

create table public.engineers (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    profile_id uuid
        references public.profiles(id) on delete set null,

    full_name text not null,
    document_number text,

    email text,
    phone text,

    professional_council text,
    registration_number text,
    registration_state text,

    education text,
    specialty text,

    signature_storage_path text,

    notes text,

    is_active boolean not null default true,
    archived_at timestamptz,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint engineers_full_name_length
        check (char_length(btrim(full_name)) between 1 and 180),

    constraint engineers_registration_state_length
        check (
            registration_state is null
            or char_length(registration_state) = 2
        ),

    constraint engineers_id_organization_unique
        unique (id, organization_id)
);

create unique index engineers_org_profile_unique
    on public.engineers (organization_id, profile_id)
    where profile_id is not null;

create unique index engineers_registration_unique
    on public.engineers (
        organization_id,
        lower(btrim(professional_council)),
        lower(btrim(registration_number)),
        upper(coalesce(registration_state, ''))
    )
    where professional_council is not null
      and registration_number is not null;

create index engineers_organization_idx
    on public.engineers (organization_id);

create index engineers_active_idx
    on public.engineers (organization_id, full_name)
    where is_active = true;

-- ============================================================
-- 2. CLIENTS
-- Pessoas físicas, jurídicas e interessados
-- ============================================================

create table public.clients (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    person_type text not null default 'individual',

    name text not null,
    trade_name text,

    document_number text,

    contact_name text,
    email text,
    phone text,
    mobile text,

    address_line1 text,
    address_number text,
    address_line2 text,
    district text,
    city text,
    state text,
    postal_code text,
    country_code text not null default 'BR',

    notes text,

    is_active boolean not null default true,
    archived_at timestamptz,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint clients_person_type_check
        check (
            person_type in (
                'individual',
                'company',
                'other'
            )
        ),

    constraint clients_name_length
        check (char_length(btrim(name)) between 1 and 180),

    constraint clients_id_organization_unique
        unique (id, organization_id)
);

create index clients_organization_idx
    on public.clients (organization_id);

create index clients_name_idx
    on public.clients (organization_id, name);

create index clients_document_idx
    on public.clients (organization_id, document_number)
    where document_number is not null;

create index clients_active_idx
    on public.clients (organization_id, name)
    where is_active = true;

-- ============================================================
-- 3. PROPERTIES
-- Imóveis urbanos e rurais
-- ============================================================

create table public.properties (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    name text not null,

    property_type text not null default 'other',

    -- Registro imobiliário
    registration_number text,
    registry_office text,
    registry_city text,
    registry_state text,

    -- Identificadores rurais
    incra_code text,
    ccir_number text,
    car_number text,
    cib_number text,

    -- Endereço
    address_line1 text,
    address_number text,
    address_line2 text,
    district text,
    city text,
    state text,
    postal_code text,
    country_code text not null default 'BR',

    -- Áreas em metros quadrados
    land_area_m2 numeric(16, 2),
    built_area_m2 numeric(16, 2),
    private_area_m2 numeric(16, 2),
    total_area_m2 numeric(16, 2),

    -- Georreferenciamento
    latitude numeric(10, 7),
    longitude numeric(10, 7),

    description text,
    notes text,

    is_active boolean not null default true,
    archived_at timestamptz,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint properties_name_length
        check (char_length(btrim(name)) between 1 and 180),

    constraint properties_type_check
        check (
            property_type in (
                'house',
                'apartment',
                'commercial',
                'industrial',
                'land',
                'rural',
                'mixed_use',
                'other'
            )
        ),

    constraint properties_area_check
        check (
            (land_area_m2 is null or land_area_m2 >= 0)
            and (built_area_m2 is null or built_area_m2 >= 0)
            and (private_area_m2 is null or private_area_m2 >= 0)
            and (total_area_m2 is null or total_area_m2 >= 0)
        ),

    constraint properties_latitude_check
        check (
            latitude is null
            or latitude between -90 and 90
        ),

    constraint properties_longitude_check
        check (
            longitude is null
            or longitude between -180 and 180
        ),

    constraint properties_id_organization_unique
        unique (id, organization_id)
);

create unique index properties_registry_unique
    on public.properties (
        organization_id,
        lower(btrim(registration_number)),
        lower(btrim(registry_office))
    )
    where registration_number is not null
      and registry_office is not null;

create index properties_organization_idx
    on public.properties (organization_id);

create index properties_name_idx
    on public.properties (organization_id, name);

create index properties_city_idx
    on public.properties (organization_id, state, city);

create index properties_active_idx
    on public.properties (organization_id, name)
    where is_active = true;

create index properties_incra_idx
    on public.properties (organization_id, incra_code)
    where incra_code is not null;

-- ============================================================
-- 4. PROPERTY_CLIENTS
-- Relacionamento N:N entre imóveis e clientes.
--
-- Permite:
-- - Vários proprietários para um imóvel.
-- - Um cliente proprietário de vários imóveis.
-- - Diferentes relações para o mesmo imóvel.
-- - Histórico das relações por período.
-- ============================================================

create table public.property_clients (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    property_id uuid not null,
    client_id uuid not null,

    relationship_type text not null default 'owner',

    ownership_percentage numeric(5, 2),

    valid_from date not null default current_date,
    valid_until date,

    notes text,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint property_clients_relationship_check
        check (
            relationship_type in (
                'owner',
                'buyer',
                'seller',
                'tenant',
                'landlord',
                'representative',
                'interested_party',
                'usufructuary',
                'other'
            )
        ),

    constraint property_clients_ownership_check
        check (
            ownership_percentage is null
            or (
                relationship_type = 'owner'
                and ownership_percentage > 0
                and ownership_percentage <= 100
            )
        ),

    constraint property_clients_dates_check
        check (
            valid_until is null
            or valid_until >= valid_from
        ),

    constraint property_clients_property_fk
        foreign key (property_id, organization_id)
        references public.properties (id, organization_id)
        on delete cascade,

    constraint property_clients_client_fk
        foreign key (client_id, organization_id)
        references public.clients (id, organization_id)
        on delete cascade
);

-- Impede vínculos atuais duplicados, mas preserva relações históricas.

create unique index property_clients_current_unique
    on public.property_clients (
        organization_id,
        property_id,
        client_id,
        relationship_type
    )
    where valid_until is null;

create index property_clients_property_idx
    on public.property_clients (organization_id, property_id);

create index property_clients_client_idx
    on public.property_clients (organization_id, client_id);

create index property_clients_relationship_idx
    on public.property_clients (
        organization_id,
        relationship_type
    );

comment on table public.property_clients is
    'Relacionamento muitos-para-muitos entre imóveis e clientes, incluindo copropriedade e histórico de vínculos.';

comment on column public.property_clients.ownership_percentage is
    'Percentual de participação do cliente na propriedade, quando informado.';

-- ============================================================
-- 5. INSPECTIONS
-- Vistorias e avaliações presenciais
-- ============================================================

create table public.inspections (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    property_id uuid not null,
    responsible_engineer_id uuid,

    title text,

    inspection_type text not null default 'other',

    status text not null default 'planned',

    scheduled_at timestamptz,
    performed_at timestamptz,

    weather_conditions text,

    latitude numeric(10, 7),
    longitude numeric(10, 7),

    summary text,
    notes text,

    observations jsonb not null default '[]'::jsonb,
    technical_data jsonb not null default '{}'::jsonb,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint inspections_type_check
        check (
            inspection_type in (
                'valuation',
                'condition_assessment',
                'construction_progress',
                'routine',
                'follow_up',
                'other'
            )
        ),

    constraint inspections_status_check
        check (
            status in (
                'planned',
                'in_progress',
                'completed',
                'cancelled'
            )
        ),

    constraint inspections_observations_check
        check (jsonb_typeof(observations) = 'array'),

    constraint inspections_technical_data_check
        check (jsonb_typeof(technical_data) = 'object'),

    constraint inspections_latitude_check
        check (
            latitude is null
            or latitude between -90 and 90
        ),

    constraint inspections_longitude_check
        check (
            longitude is null
            or longitude between -180 and 180
        ),

    constraint inspections_property_fk
        foreign key (property_id, organization_id)
        references public.properties (id, organization_id)
        on delete restrict,

    constraint inspections_engineer_fk
        foreign key (responsible_engineer_id, organization_id)
        references public.engineers (id, organization_id)
        on delete restrict
);

create index inspections_organization_idx
    on public.inspections (organization_id);

create index inspections_property_idx
    on public.inspections (organization_id, property_id);

create index inspections_engineer_idx
    on public.inspections (
        organization_id,
        responsible_engineer_id
    );

create index inspections_status_idx
    on public.inspections (organization_id, status);

create index inspections_scheduled_idx
    on public.inspections (organization_id, scheduled_at);

-- ============================================================
-- 6. BRAND_SETTINGS
-- Identidade institucional da organização
-- Uma configuração por organização.
-- ============================================================

create table public.brand_settings (
    organization_id uuid primary key
        references public.organizations(id) on delete cascade,

    brand_name text,

    logo_storage_path text,

    primary_color text,
    secondary_color text,
    accent_color text,
    surface_color text,

    allow_custom_theme boolean not null default true,

    theme_tokens jsonb not null default '{}'::jsonb,

    document_preferences jsonb not null default '{}'::jsonb,

    updated_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint brand_primary_color_check
        check (
            primary_color is null
            or primary_color ~ '^#[0-9A-Fa-f]{6}$'
        ),

    constraint brand_secondary_color_check
        check (
            secondary_color is null
            or secondary_color ~ '^#[0-9A-Fa-f]{6}$'
        ),

    constraint brand_accent_color_check
        check (
            accent_color is null
            or accent_color ~ '^#[0-9A-Fa-f]{6}$'
        ),

    constraint brand_surface_color_check
        check (
            surface_color is null
            or surface_color ~ '^#[0-9A-Fa-f]{6}$'
        ),

    constraint brand_theme_tokens_check
        check (jsonb_typeof(theme_tokens) = 'object'),

    constraint brand_document_preferences_check
        check (jsonb_typeof(document_preferences) = 'object')
);

-- ============================================================
-- 7. Proteção de organization_id
-- Evita transferências acidentais entre organizações.
-- ============================================================

create or replace function private.prevent_organization_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.organization_id is distinct from old.organization_id then
        raise exception 'Changing organization_id is not allowed.'
            using errcode = '42501';
    end if;

    return new;
end;
$$;

-- ============================================================
-- 8. Triggers de auditoria e atualização
-- ============================================================

create trigger engineers_set_updated_at
    before update on public.engineers
    for each row
    execute function private.set_updated_at();

create trigger clients_set_updated_at
    before update on public.clients
    for each row
    execute function private.set_updated_at();

create trigger properties_set_updated_at
    before update on public.properties
    for each row
    execute function private.set_updated_at();

create trigger property_clients_set_updated_at
    before update on public.property_clients
    for each row
    execute function private.set_updated_at();

create trigger inspections_set_updated_at
    before update on public.inspections
    for each row
    execute function private.set_updated_at();

create trigger brand_settings_set_updated_at
    before update on public.brand_settings
    for each row
    execute function private.set_updated_at();

create trigger engineers_prevent_org_change
    before update on public.engineers
    for each row
    execute function private.prevent_organization_change();

create trigger clients_prevent_org_change
    before update on public.clients
    for each row
    execute function private.prevent_organization_change();

create trigger properties_prevent_org_change
    before update on public.properties
    for each row
    execute function private.prevent_organization_change();

create trigger property_clients_prevent_org_change
    before update on public.property_clients
    for each row
    execute function private.prevent_organization_change();

create trigger inspections_prevent_org_change
    before update on public.inspections
    for each row
    execute function private.prevent_organization_change();

create trigger brand_settings_prevent_org_change
    before update on public.brand_settings
    for each row
    execute function private.prevent_organization_change();

-- ============================================================
-- 9. Habilitar RLS
-- ============================================================

alter table public.engineers enable row level security;
alter table public.clients enable row level security;
alter table public.properties enable row level security;
alter table public.property_clients enable row level security;
alter table public.inspections enable row level security;
alter table public.brand_settings enable row level security;

-- ============================================================
-- 10. ENGINEERS - POLÍTICAS
-- ============================================================

create policy engineers_select_members
    on public.engineers
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy engineers_insert
    on public.engineers
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer']::text[]
        ))
        and (
            created_by is null
            or created_by = (select auth.uid())
        )
    );

create policy engineers_update
    on public.engineers
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer']::text[]
        ))
    );

-- ============================================================
-- 11. CLIENTS - POLÍTICAS
-- ============================================================

create policy clients_select_members
    on public.clients
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy clients_insert
    on public.clients
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
        and (
            created_by is null
            or created_by = (select auth.uid())
        )
    );

create policy clients_update
    on public.clients
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    );

-- ============================================================
-- 12. PROPERTIES - POLÍTICAS
-- ============================================================

create policy properties_select_members
    on public.properties
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy properties_insert
    on public.properties
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
        and (
            created_by is null
            or created_by = (select auth.uid())
        )
    );

create policy properties_update
    on public.properties
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    );

-- ============================================================
-- 13. PROPERTY_CLIENTS - POLÍTICAS
-- ============================================================

create policy property_clients_select_members
    on public.property_clients
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy property_clients_insert
    on public.property_clients
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
        and (
            created_by is null
            or created_by = (select auth.uid())
        )
    );

create policy property_clients_update
    on public.property_clients
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    );

-- ============================================================
-- 14. INSPECTIONS - POLÍTICAS
-- ============================================================

create policy inspections_select_members
    on public.inspections
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy inspections_insert
    on public.inspections
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
        and (
            created_by is null
            or created_by = (select auth.uid())
        )
    );

create policy inspections_update
    on public.inspections
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin', 'engineer', 'editor']::text[]
        ))
    );

-- ============================================================
-- 15. BRAND_SETTINGS - POLÍTICAS
-- Somente owner/admin alteram a identidade institucional.
-- ============================================================

create policy brand_settings_select_members
    on public.brand_settings
    for select
    to authenticated
    using (
        (select private.is_org_member(organization_id))
    );

create policy brand_settings_insert_admin
    on public.brand_settings
    for insert
    to authenticated
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin']::text[]
        ))
        and (
            updated_by is null
            or updated_by = (select auth.uid())
        )
    );

create policy brand_settings_update_admin
    on public.brand_settings
    for update
    to authenticated
    using (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin']::text[]
        ))
    )
    with check (
        (select private.has_org_role(
            organization_id,
            array['owner', 'admin']::text[]
        ))
    );

-- ============================================================
-- 16. PRIVILÉGIOS EXPLÍCITOS
--
-- Não concedemos DELETE pelo cliente.
-- Registros serão arquivados ou terão seus vínculos encerrados.
-- ============================================================

revoke all on table
    public.engineers,
    public.clients,
    public.properties,
    public.property_clients,
    public.inspections,
    public.brand_settings
from public, anon, authenticated;

grant select, insert, update
    on public.engineers,
       public.clients,
       public.properties,
       public.property_clients,
       public.inspections,
       public.brand_settings
to authenticated;

-- ============================================================
-- 17. Comentários de documentação
-- ============================================================

comment on table public.engineers is
    'Cadastro de profissionais técnicos vinculados a uma organização.';

comment on table public.clients is
    'Cadastro de clientes, contratantes e interessados vinculados a uma organização.';

comment on table public.properties is
    'Cadastro de imóveis urbanos e rurais reutilizáveis nos laudos.';

comment on table public.inspections is
    'Registro de vistorias e avaliações presenciais associadas a imóveis.';

comment on table public.brand_settings is
    'Configurações institucionais e identidade visual de cada organização.';

comment on column public.clients.document_number is
    'CPF, CNPJ ou outro documento. Recomenda-se armazenar somente dígitos para documentos nacionais.';

comment on column public.properties.incra_code is
    'Código do imóvel rural no INCRA, quando aplicável.';

comment on column public.properties.ccir_number is
    'Número do Certificado de Cadastro de Imóvel Rural, quando aplicável.';

comment on column public.properties.car_number is
    'Identificador do Cadastro Ambiental Rural, quando aplicável.';

comment on column public.properties.cib_number is
    'Cadastro Imobiliário Brasileiro, quando aplicável.';

commit;
