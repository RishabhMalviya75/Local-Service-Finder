-- Enable PostGIS & Extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('customer', 'provider', 'admin');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE verification_status AS ENUM ('pending', 'in_review', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE subscription_tier AS ENUM ('free', 'verified', 'pro');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM (
        'REQUESTED', 'ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS',
        'COMPLETED', 'PAID', 'CANCELLED', 'REFUNDED'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE payment_type AS ENUM ('deposit', 'balance', 'refund', 'payout');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('pending', 'succeeded', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE subscription_owner_type AS ENUM ('customer', 'provider');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Tables
CREATE TABLE IF NOT EXISTS users (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email             VARCHAR(255) UNIQUE NOT NULL,
    phone             VARCHAR(20) UNIQUE,
    password_hash     TEXT NOT NULL,
    role              user_role NOT NULL DEFAULT 'customer',
    full_name         VARCHAR(150) NOT NULL,
    avatar_url        TEXT,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS service_categories (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    slug          VARCHAR(100) UNIQUE NOT NULL,
    base_price    NUMERIC(10,2) NOT NULL,
    icon_url      TEXT,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS providers (
    id                      UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bio                     TEXT,
    years_experience        SMALLINT,
    verification_status     verification_status NOT NULL DEFAULT 'pending',
    subscription_tier       subscription_tier NOT NULL DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,
    avg_rating              NUMERIC(3,2) NOT NULL DEFAULT 0,
    total_jobs_completed    INTEGER NOT NULL DEFAULT 0,
    current_location        GEOGRAPHY(Point, 4326),
    location_updated_at     TIMESTAMPTZ,
    is_online               BOOLEAN NOT NULL DEFAULT FALSE,
    stripe_connect_account_id TEXT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_providers_location_gist ON providers USING GIST (current_location);

CREATE TABLE IF NOT EXISTS provider_documents (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id   UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
    doc_type      VARCHAR(50) NOT NULL,
    file_url      TEXT NOT NULL,
    status        verification_status NOT NULL DEFAULT 'pending',
    reviewed_by   UUID REFERENCES users(id),
    reviewed_at   TIMESTAMPTZ,
    uploaded_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS provider_services (
    provider_id   UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
    category_id   INTEGER NOT NULL REFERENCES service_categories(id),
    custom_price  NUMERIC(10,2),
    PRIMARY KEY (provider_id, category_id)
);

CREATE TABLE IF NOT EXISTS bookings (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id         UUID NOT NULL REFERENCES users(id),
    provider_id         UUID REFERENCES providers(id),
    category_id         INTEGER NOT NULL REFERENCES service_categories(id),
    slot_id             UUID,
    status              booking_status NOT NULL DEFAULT 'REQUESTED',
    service_location    GEOGRAPHY(Point, 4326) NOT NULL,
    address_line        TEXT,
    scheduled_at        TIMESTAMPTZ,
    base_price          NUMERIC(10,2) NOT NULL,
    surge_multiplier    NUMERIC(4,2) NOT NULL DEFAULT 1.0,
    final_price         NUMERIC(10,2),
    deposit_amount      NUMERIC(10,2),
    deposit_captured_at TIMESTAMPTZ,
    balance_captured_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    cancelled_by        UUID REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS provider_slots (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id   UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
    slot_start    TIMESTAMPTZ NOT NULL,
    slot_end      TIMESTAMPTZ NOT NULL,
    is_booked     BOOLEAN NOT NULL DEFAULT FALSE,
    booking_id    UUID REFERENCES bookings(id),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_slot_valid CHECK (slot_end > slot_start)
);

CREATE TABLE IF NOT EXISTS booking_status_history (
    id            BIGSERIAL PRIMARY KEY,
    booking_id    UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    from_status   booking_status,
    to_status     booking_status NOT NULL,
    changed_by    UUID REFERENCES users(id),
    changed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    metadata      JSONB
);

CREATE TABLE IF NOT EXISTS payments (
    id                       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id               UUID NOT NULL REFERENCES bookings(id),
    payment_type             payment_type NOT NULL,
    amount                   NUMERIC(10,2) NOT NULL,
    currency                 VARCHAR(3) NOT NULL DEFAULT 'INR',
    stripe_payment_intent_id TEXT,
    stripe_transfer_id        TEXT,
    status                    payment_status NOT NULL DEFAULT 'pending',
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoices (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id      UUID NOT NULL REFERENCES bookings(id),
    invoice_number  VARCHAR(30) UNIQUE NOT NULL,
    subtotal        NUMERIC(10,2) NOT NULL,
    tax_rate        NUMERIC(5,2) NOT NULL DEFAULT 18.0,
    tax_amount      NUMERIC(10,2) NOT NULL,
    total           NUMERIC(10,2) NOT NULL,
    pdf_url         TEXT,
    issued_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscription_plans (
    id             SERIAL PRIMARY KEY,
    owner_type     subscription_owner_type NOT NULL,
    name           VARCHAR(100) NOT NULL,
    price          NUMERIC(10,2) NOT NULL,
    billing_period VARCHAR(20) NOT NULL DEFAULT 'monthly',
    benefits       JSONB
);

CREATE TABLE IF NOT EXISTS user_subscriptions (
    id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                UUID NOT NULL REFERENCES users(id),
    plan_id                INTEGER NOT NULL REFERENCES subscription_plans(id),
    stripe_subscription_id TEXT,
    status                 VARCHAR(20) NOT NULL DEFAULT 'active',
    current_period_end     TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id    UUID NOT NULL UNIQUE REFERENCES bookings(id),
    customer_id   UUID NOT NULL REFERENCES users(id),
    provider_id   UUID NOT NULL REFERENCES providers(id),
    rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment       TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS surge_windows (
    id            SERIAL PRIMARY KEY,
    category_id   INTEGER REFERENCES service_categories(id),
    multiplier    NUMERIC(4,2) NOT NULL,
    starts_at     TIMESTAMPTZ NOT NULL,
    ends_at       TIMESTAMPTZ NOT NULL
);
