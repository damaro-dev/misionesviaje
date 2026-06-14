-- Esquema de base de datos para MisionesViaje
-- Refleja el esquema real del proyecto en Supabase.

-- Perfiles de usuario (1:1 con auth.users)
create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  telefono text,
  foto_url text,
  calificacion numeric default 5.0,
  viajes_realizados integer default 0,
  created_at timestamptz default now()
);

alter table public.usuarios enable row level security;

create policy "Ver perfil propio" on public.usuarios
  for select using (true);

create policy "Crear perfil propio" on public.usuarios
  for insert with check (auth.uid() = id);

create policy "Editar perfil propio" on public.usuarios
  for update using (auth.uid() = id);

-- Viajes publicados por conductores
create table public.viajes (
  id uuid primary key default gen_random_uuid(),
  conductor_id uuid not null references public.usuarios (id) on delete cascade,
  origen text not null,
  destino text not null,
  fecha date not null,
  hora time not null,
  asientos_disponibles integer not null check (asientos_disponibles > 0),
  precio_por_persona integer not null,
  descripcion text,
  estado text default 'activo' check (estado in ('activo', 'completo', 'cancelado')),
  created_at timestamptz default now()
);

alter table public.viajes enable row level security;

create policy "Ver todos los viajes activos" on public.viajes
  for select using (estado = 'activo');

create policy "Conductor gestiona sus viajes" on public.viajes
  for all using (auth.uid() = conductor_id);

-- Reservas (solicitudes de pasajeros para un viaje)
create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  viaje_id uuid not null references public.viajes (id) on delete cascade,
  pasajero_id uuid not null references public.usuarios (id) on delete cascade,
  estado text default 'pendiente'
    check (estado in ('pendiente', 'aceptada', 'rechazada', 'cancelada')),
  created_at timestamptz default now(),
  unique (viaje_id, pasajero_id)
);

alter table public.reservas enable row level security;

create policy "Pasajero ve sus reservas" on public.reservas
  for select using (auth.uid() = pasajero_id);

create policy "Conductor ve reservas de sus viajes" on public.reservas
  for select using (
    auth.uid() = (select conductor_id from public.viajes where viajes.id = reservas.viaje_id)
  );

create policy "Pasajero crea reserva" on public.reservas
  for insert with check (auth.uid() = pasajero_id);

create policy "Conductor responde reservas" on public.reservas
  for update using (
    auth.uid() = (select conductor_id from public.viajes where viajes.id = reservas.viaje_id)
  );

-- Mensajes del chat asociado a cada reserva
create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  reserva_id uuid not null references public.reservas (id) on delete cascade,
  emisor_id uuid not null references public.usuarios (id) on delete cascade,
  contenido text not null,
  leido boolean default false,
  created_at timestamptz default now()
);

alter table public.mensajes enable row level security;

create policy "Ver mensajes propios" on public.mensajes
  for select using (
    auth.uid() = emisor_id
    or auth.uid() = (select pasajero_id from public.reservas where reservas.id = mensajes.reserva_id)
    or auth.uid() = (
      select v.conductor_id from public.viajes v
      where v.id = (select r.viaje_id from public.reservas r where r.id = mensajes.reserva_id)
    )
  );

create policy "Enviar mensajes" on public.mensajes
  for insert with check (auth.uid() = emisor_id);

-- Habilitar Realtime para el chat
alter publication supabase_realtime add table public.mensajes;
