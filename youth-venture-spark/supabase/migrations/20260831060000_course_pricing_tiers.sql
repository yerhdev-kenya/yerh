-- ============================================================================
-- COURSE PRICING TIERS
--
-- Courses can now be one of three things:
--   free        - no charge, anyone approved to see it can enrol
--   paid        - charged at price_amount
--   discounted  - charged at price_amount less discount_percent, optionally
--                 only until discount_ends_at (after which full price applies)
--
-- The effective price is computed in the database (generated column) so the
-- client can never disagree with what a payment is actually validated against.
-- The older `access_type` column is preserved as a generated column so
-- existing code/functions that read 'free' | 'paid' keep working.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. pricing_type replaces access_type as the source of truth.
-- ----------------------------------------------------------------------------
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS pricing_type TEXT;

-- Backfill from the previous column where it exists.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'courses' AND column_name = 'access_type'
      AND is_generated = 'NEVER'
  ) THEN
    EXECUTE 'UPDATE public.courses SET pricing_type = COALESCE(pricing_type, access_type)';
    -- Old constraint only understood free/paid.
    EXECUTE 'ALTER TABLE public.courses DROP CONSTRAINT IF EXISTS courses_paid_requires_price';
    EXECUTE 'ALTER TABLE public.courses DROP COLUMN access_type';
  END IF;
END $$;

UPDATE public.courses SET pricing_type = 'free' WHERE pricing_type IS NULL;

ALTER TABLE public.courses
  ALTER COLUMN pricing_type SET DEFAULT 'free',
  ALTER COLUMN pricing_type SET NOT NULL;

ALTER TABLE public.courses DROP CONSTRAINT IF EXISTS courses_pricing_type_check;
ALTER TABLE public.courses
  ADD CONSTRAINT courses_pricing_type_check
  CHECK (pricing_type IN ('free', 'paid', 'discounted'));

-- ----------------------------------------------------------------------------
-- 2. Discount fields.
-- ----------------------------------------------------------------------------
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS discount_ends_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE public.courses DROP CONSTRAINT IF EXISTS courses_discount_percent_range;
ALTER TABLE public.courses
  ADD CONSTRAINT courses_discount_percent_range
  CHECK (discount_percent IS NULL OR (discount_percent > 0 AND discount_percent < 100));

-- A charged course must carry a price; a discounted one must also carry a
-- discount. Free courses must not carry either.
ALTER TABLE public.courses DROP CONSTRAINT IF EXISTS courses_pricing_shape;
ALTER TABLE public.courses
  ADD CONSTRAINT courses_pricing_shape CHECK (
    (pricing_type = 'free')
    OR (pricing_type = 'paid' AND price_amount IS NOT NULL AND price_amount > 0)
    OR (pricing_type = 'discounted' AND price_amount IS NOT NULL AND price_amount > 0
        AND discount_percent IS NOT NULL)
  );

COMMENT ON COLUMN public.courses.pricing_type IS
  'free | paid | discounted. Discounted courses list price_amount as the strike-through price and charge effective_price until discount_ends_at (NULL = no expiry).';

-- ----------------------------------------------------------------------------
-- 3. Server-computed effective price, plus a back-compatible access_type.
-- ----------------------------------------------------------------------------
ALTER TABLE public.courses DROP COLUMN IF EXISTS effective_price;
ALTER TABLE public.courses
  ADD COLUMN effective_price NUMERIC(10,2)
  GENERATED ALWAYS AS (
    CASE
      WHEN pricing_type = 'free' THEN 0
      WHEN pricing_type = 'discounted' AND discount_percent IS NOT NULL
        THEN round(price_amount * (100 - discount_percent) / 100, 2)
      ELSE price_amount
    END
  ) STORED;

ALTER TABLE public.courses DROP COLUMN IF EXISTS access_type;
ALTER TABLE public.courses
  ADD COLUMN access_type TEXT
  GENERATED ALWAYS AS (CASE WHEN pricing_type = 'free' THEN 'free' ELSE 'paid' END) STORED;

COMMENT ON COLUMN public.courses.effective_price IS
  'What a learner actually pays right now, computed in the database. Never write this from the client.';
COMMENT ON COLUMN public.courses.access_type IS
  'Back-compatible free/paid view of pricing_type, kept so older code and functions keep working.';

-- ----------------------------------------------------------------------------
-- 4. Payments validate against the effective price, honouring discount expiry.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.course_effective_price(p_course_id UUID)
RETURNS NUMERIC
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN c.pricing_type = 'free' THEN 0
    WHEN c.pricing_type = 'discounted'
         AND c.discount_percent IS NOT NULL
         AND (c.discount_ends_at IS NULL OR c.discount_ends_at > TIMEZONE('utc', NOW()))
      THEN round(c.price_amount * (100 - c.discount_percent) / 100, 2)
    ELSE c.price_amount
  END
  FROM public.courses c
  WHERE c.id = p_course_id;
$$;

GRANT EXECUTE ON FUNCTION public.course_effective_price(UUID) TO anon, authenticated, service_role;
