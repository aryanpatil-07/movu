
-- Movu Hackathon Database Schema
-- Supabase / Postgres

-- Enable PostGIS for location-based queries if available
create extension if not exists postgis;

-- 1. Users (Extends Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  name text not null,
  role text default 'commuter' check (role in ('commuter', 'admin', 'public')),
  home_location geography(point),
  reward_points integer default 0,
  created_at timestamptz default now()
);

-- 2. Bus Routes
create table public.routes (
  id text primary key, -- e.g., 'R-101'
  name text not null,
  color text not null, -- Tailwind class or Hex
  active boolean default true
);

-- 3. Bus Stops
create table public.bus_stops (
  id text primary key, -- e.g., 'S1'
  name text not null,
  geo_location geography(point), -- Latitude/Longitude
  current_density text default 'Low' check (current_density in ('Low', 'Medium', 'High', 'Critical')),
  is_hotspot boolean default false
);

-- 4. Buses (Fleet Tracking)
create table public.buses (
  id uuid default gen_random_uuid() primary key,
  route_id text references public.routes(id),
  capacity integer default 60,
  current_load integer default 0,
  gps_location geography(point),
  eta_minutes integer,
  status text default 'On Time' check (status in ('On Time', 'Delayed', 'Arriving')),
  updated_at timestamptz default now()
);

-- 5. Virtual Boarding Slots (The Core Feature)
create table public.slots (
  id uuid default gen_random_uuid() primary key,
  bus_id uuid references public.buses(id),
  stop_id text references public.bus_stops(id),
  time_window_start timestamptz not null,
  time_window_end timestamptz not null,
  max_users integer default 10,
  booked_count integer default 0, -- Denormalized count for fast read
  incentive_applied text, -- e.g., '50 pts', 'Free Coffee'
  status text default 'open' check (status in ('open', 'full', 'closed'))
);

-- 6. Bookings
create table public.bookings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  slot_id uuid references public.slots(id),
  status text default 'active' check (status in ('active', 'used', 'cancelled')),
  created_at timestamptz default now()
);

-- Row Level Security (RLS) Setup

alter table public.profiles enable row level security;
alter table public.routes enable row level security;
alter table public.bus_stops enable row level security;
alter table public.buses enable row level security;
alter table public.slots enable row level security;
alter table public.bookings enable row level security;

-- Policies

-- Profiles: Public read (for leaderboard/social), Owner write
create policy "Public profiles are viewable by everyone" 
  on public.profiles for select using (true);

create policy "Users can update own profile" 
  on public.profiles for update using (auth.uid() = id);

-- Static/Public Data: Routes, Stops, Buses, Slots are public read
create policy "Public read routes" on public.routes for select using (true);
create policy "Public read stops" on public.bus_stops for select using (true);
create policy "Public read buses" on public.buses for select using (true);
create policy "Public read slots" on public.slots for select using (true);

-- Admin Write Access (Simplified for Hackathon)
-- In production, check for a specific role claim in JWT
create policy "Admin update buses" on public.buses for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Bookings: User specific access
create policy "Users can view own bookings" 
  on public.bookings for select using (auth.uid() = user_id);

create policy "Users can create bookings" 
  on public.bookings for insert with check (auth.uid() = user_id);

-- Seed Data (Hackathon Simulation)

-- Routes
insert into public.routes (id, name, color) values
('201-UP', '201 Andheri-Bandra Exp', 'bg-indigo-500'),
('A-202', '202 Link Road Flyer', 'bg-teal-500');

-- Stops (Mock Geo Points approximated for Mumbai Western Line)
insert into public.bus_stops (id, name, geo_location, current_density, is_hotspot) values
('ST-AND', 'Andheri Station', 'POINT(72.8467 19.1136)', 'High', true),
('ST-VP', 'Vile Parle', 'POINT(72.8437 19.0997)', 'Medium', false),
('ST-SC', 'Santacruz', 'POINT(72.8410 19.0833)', 'High', true),
('ST-KR', 'Khar Road', 'POINT(72.8397 19.0682)', 'Low', false),
('ST-BD', 'Bandra Terminus', 'POINT(72.8405 19.0607)', 'High', true);

-- Live Fleet
insert into public.buses (route_id, capacity, current_load, status, eta_minutes) values
('201-UP', 60, 45, 'On Time', 4),
('A-202', 40, 10, 'On Time', 12);
