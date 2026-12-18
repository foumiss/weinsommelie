-- Run this once in Supabase SQL Editor after creating the tables.
-- Public customers can read active restaurant menu and wine data only.
alter table public.restaurants enable row level security;
alter table public.dishes enable row level security;
alter table public.wines enable row level security;
alter table public.dish_wine_recommendations enable row level security;

drop policy if exists "Public can read restaurant directory" on public.restaurants;
create policy "Public can read restaurant directory" on public.restaurants for select to anon, authenticated using (true);

drop policy if exists "Public can read active dishes" on public.dishes;
create policy "Public can read active dishes" on public.dishes for select to anon, authenticated using (active = true);

drop policy if exists "Public can read active wines" on public.wines;
create policy "Public can read active wines" on public.wines for select to anon, authenticated using (active = true);

drop policy if exists "Public can read verified recommendations" on public.dish_wine_recommendations;
create policy "Public can read verified recommendations" on public.dish_wine_recommendations for select to anon, authenticated using (verified_by_human = true);
