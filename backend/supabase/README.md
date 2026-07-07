# Supabase migrations

Run these in the Supabase **SQL Editor** for your project, in order:

## Phase 1 (browse + auth)

1. `001_phase1_schema.sql` — profiles, content tables, RLS
2. `002_phase1_seed.sql` — sample Tanzania travel content
3. `003_profile_account_type.sql` — traveller / host account types

## Phase 2 (bookings, payments, full schema)

4. `004_phase2_enums_and_users.sql` — enums, `role` on profiles (`tourist` / `host` / `admin`)
5. `005_phase2_properties_and_content.sql` — `properties` table, enhanced tours/safaris/packages/events, `flights`
6. `006_phase2_bookings_and_payments.sql` — `bookings`, `payments`, RLS
7. `007_phase2_restaurants_reviews_favorites.sql`
8. `008_avatars_storage_and_security.sql` — avatar bucket, security hardening — restaurants, reviews, favorites, cynocash ledger

See [database/README.md](../../database/README.md) for the full schema reference and ERD.

The frontend uses the **anon** key for auth and public reads. The backend API uses the **service role** key for privileged operations (bookings, payments, admin).
