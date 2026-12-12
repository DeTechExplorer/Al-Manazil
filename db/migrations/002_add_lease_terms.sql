ALTER TABLE leases
    ADD COLUMN IF NOT EXISTS notice_period_days INTEGER NOT NULL DEFAULT 90
        CHECK (notice_period_days BETWEEN 30 AND 365),
    ADD COLUMN IF NOT EXISTS late_payment_penalty_percent DECIMAL(5,2) NOT NULL DEFAULT 0
        CHECK (late_payment_penalty_percent BETWEEN 0 AND 100),
    ADD COLUMN IF NOT EXISTS utilities_paid_by VARCHAR(10) NOT NULL DEFAULT 'tenant'
        CHECK (utilities_paid_by IN ('tenant', 'landlord')),
    ADD COLUMN IF NOT EXISTS cooling_paid_by VARCHAR(10) NOT NULL DEFAULT 'tenant'
        CHECK (cooling_paid_by IN ('tenant', 'landlord')),
    ADD COLUMN IF NOT EXISTS registration_fee_paid_by VARCHAR(10) NOT NULL DEFAULT 'shared'
        CHECK (registration_fee_paid_by IN ('tenant', 'landlord', 'shared')),
    ADD COLUMN IF NOT EXISTS special_terms TEXT;

UPDATE leases
SET rental_type = CASE rent_period WHEN 'year' THEN 'yearly' WHEN 'day' THEN 'daily' ELSE 'monthly' END;
