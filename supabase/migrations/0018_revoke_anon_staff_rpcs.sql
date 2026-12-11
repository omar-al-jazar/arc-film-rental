-- The desk functions run as SECURITY DEFINER and do not check who is calling,
-- so only signed-in staff may run them. Supabase grants new functions in
-- `public` to anon by name (see 0006), so anon is revoked by name too.
-- The app always calls these with the signed-in client; the public shop uses
-- the service role and needs none of them.
--
-- Run e.g.:
--   docker compose exec -T db psql -U postgres -d postgres < supabase/migrations/0018_revoke_anon_staff_rpcs.sql
-- To undo: grant execute on the same functions to anon.

revoke execute on function public.create_checkout(text, text, timestamptz, bigint[]) from public, anon;
revoke execute on function public.return_by_barcode(text) from public, anon;
revoke execute on function public.hand_over_booking(uuid) from public, anon;
revoke execute on function public.user_has_passkey() from public, anon;

grant execute on function public.create_checkout(text, text, timestamptz, bigint[]) to authenticated;
grant execute on function public.return_by_barcode(text) to authenticated;
grant execute on function public.hand_over_booking(uuid) to authenticated;
grant execute on function public.user_has_passkey() to authenticated;
