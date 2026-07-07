# Cynophel PostgreSQL Database

PostgreSQL schema for **Cynophel** (hosted on **Supabase**). Migrations live in `backend/supabase/migrations/` — run them in order in the Supabase SQL Editor.

## Entity relationship overview

```mermaid
erDiagram
  profiles ||--o{ properties : hosts
  profiles ||--o{ restaurants : owns
  profiles ||--o{ bookings : makes
  profiles ||--o{ reviews : writes
  profiles ||--o{ favorites : saves
  profiles ||--o{ cynocash_ledger : earns

  bookings ||--o{ payments : has
  bookings ||--o| reviews : optional

  properties ||--o{ bookings : "reference_id when type=property"
  packages ||--o{ bookings : "reference_id when type=package"
  safaris ||--o{ bookings : "reference_id when type=safari"
  tours ||--o{ bookings : "reference_id when type=tour"
  flights ||--o{ bookings : "reference_id when type=flight"
  events ||--o{ bookings : "reference_id when type=event"
  restaurants ||--o{ bookings : "reference_id when type=restaurant"
```

## Tables

### Users — `profiles`

Extends Supabase `auth.users` (not a standalone `users` table).

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | FK → `auth.users` |
| `email` | text | |
| `full_name` | text | |
| `phone` | text | |
| `avatar_url` | text | |
| `role` | enum | `tourist`, `host`, `admin` |
| `account_type` | text | Legacy: `traveler` / `host` (kept for frontend compat) |
| `locale` | text | Default `en` |
| `country_code` | text | Default `TZ` |
| `is_active` | boolean | |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

### Stays — `properties`

Replaces the old `bnb_listings` table. A **view** `bnb_listings` keeps Phase 1 frontend queries working.

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | |
| `host_id` | uuid FK | → `profiles` (nullable until host claims listing) |
| `slug` | text unique | URL slug |
| `name` | text | |
| `property_type` | enum | `bnb`, `hotel`, `villa`, `apartment`, `lodge`, `guesthouse` |
| `location`, `city`, `region`, `country` | text | |
| `latitude`, `longitude` | numeric | Map pins |
| `description` | text | + `description_sw` for Swahili |
| `price_per_night` | numeric(12,2) | Structured price |
| `currency` | text | Default `USD` |
| `price_display` | text | Human label e.g. "From $85 / night" |
| `amenities` | jsonb | `["Wi-Fi", "Breakfast"]` |
| `images` | text[] | Multiple image URLs |
| `max_guests`, `bedrooms`, `bathrooms` | int | |
| `check_in_time`, `check_out_time` | time | |
| `available` | boolean | |
| `featured`, `published` | boolean | |

### Packages — `packages`

| Column | Type | Notes |
|--------|------|-------|
| `type` | text / enum | `honeymoon`, `family`, `office`, `individual` |
| `title`, `slug`, `description` | text | + Swahili fields |
| `price` | numeric | Structured |
| `duration_days` | int | |
| `inclusions`, `exclusions` | text[] | |
| `images` | text[] | |
| `active` | boolean | |

### Safaris — `safaris`

| Column | Type | Notes |
|--------|------|-------|
| `destination` | text | Display name |
| `destination_key` | enum | `serengeti`, `mafia`, `kilimanjaro`, `manyara`, … |
| `price` | numeric | |
| `duration_days` | int | |
| `difficulty` | text | |
| `highlights` | jsonb | |
| `images` | text[] | |
| `best_season` | text | |

### Events — `events`

| Column | Type | Notes |
|--------|------|-------|
| `title`, `description`, `category` | text | |
| `location`, `city` | text | |
| `start_date`, `end_date` | timestamptz | |
| `source_url` | text | External ticket/source link |
| `images` | text[] | |
| `featured` | boolean | |

### Tours — `tours`

| Column | Type | Notes |
|--------|------|-------|
| `tour_type` | enum | `city`, `day_trip`, `week_trip` |
| `price` | numeric | |
| `duration_hours` | numeric | |
| `meeting_point` | text | |
| `highlights` | jsonb | |
| `images` | text[] | |

### Flights — `flights` + `flight_routes`

- `flight_routes` — informational hub content (Phase 1)
- `flights` — bookable offers with departure/arrival times and seats

### Bookings — `bookings`

| Column | Type | Notes |
|--------|------|-------|
| `booking_number` | text unique | Auto: `CYN-2026-01001` |
| `user_id` | uuid FK | → `profiles` |
| `booking_type` | enum | `property`, `package`, `safari`, `tour`, `flight`, `event`, `restaurant` |
| `reference_id` | uuid | Polymorphic — points to the booked item |
| `start_date`, `end_date` | date | |
| `guests` | int | |
| `total_price` | numeric | |
| `status` | enum | `draft`, `pending`, `confirmed`, `cancelled`, `completed`, `refunded` |
| `payment_status` | enum | `pending`, `paid`, `failed`, `refunded`, `partial` |
| `metadata` | jsonb | Extra booking details |

### Payments — `payments`

| Column | Type | Notes |
|--------|------|-------|
| `booking_id` | uuid FK | → `bookings` |
| `amount`, `currency` | | |
| `method` | enum | `mpesa`, `stripe`, `card`, `bank_transfer`, `cash` |
| `transaction_id` | text unique | M-Pesa / Stripe reference |
| `provider_response` | jsonb | Raw webhook payload |
| `status` | enum | |

### Extra tables (added)

| Table | Purpose |
|-------|---------|
| `restaurants` | Lunch/dining listings with reservations flag |
| `reviews` | 1–5 star ratings after bookings |
| `favorites` | User wishlists across product types |
| `cynocash_ledger` | Rewards points ledger |

## Migration order

1. `001_phase1_schema.sql`
2. `002_phase1_seed.sql`
3. `003_profile_account_type.sql`
4. `004_phase2_enums_and_users.sql`
5. `005_phase2_properties_and_content.sql`
6. `006_phase2_bookings_and_payments.sql`
7. `007_phase2_restaurants_reviews_favorites.sql`

## Apply to Supabase

1. Open your project → **SQL Editor**
2. Paste each file in order and run
3. Confirm tables under **Table Editor**
4. Set frontend env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Set backend env: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

## Local PostgreSQL (optional)

If you run plain PostgreSQL without Supabase Auth, use `database/schema.sql` as a reference — you will need to replace `auth.users` references and RLS policies with your own auth layer.
