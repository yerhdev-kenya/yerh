-- ============================================================================
-- 3. MODULE 2: MARKETPLACE & VENTURE SHOWCASE
-- ============================================================================

-- Youth venture profiles
CREATE TABLE public.ventures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  business_name TEXT NOT NULL,
  logo_url TEXT,
  description TEXT,
  sector TEXT NOT NULL,
  stage TEXT CHECK (stage IN ('idea', 'validation', 'mvp', 'early_growth', 'scaling')) NOT NULL,
  location TEXT,
  website_url TEXT,
  is_women_led BOOLEAN DEFAULT FALSE NOT NULL,
  is_featured BOOLEAN DEFAULT FALSE NOT NULL,
  approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected', 'revision_requested')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Marketplace listings for products/services
CREATE TABLE public.marketplace_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price_indicator TEXT,
  image_urls TEXT[],
  external_redirect_url TEXT,
  approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending' NOT NULL,
  views_count INTEGER DEFAULT 0 NOT NULL,
  clicks_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Public buyer/client inquiries to sellers
CREATE TABLE public.marketplace_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES public.marketplace_listings(id) ON DELETE CASCADE NOT NULL,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_ventures_owner_id ON public.ventures(owner_id);
CREATE INDEX idx_marketplace_listings_venture_id ON public.marketplace_listings(venture_id);
CREATE INDEX idx_marketplace_inquiries_listing_id ON public.marketplace_inquiries(listing_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.ventures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_inquiries ENABLE ROW LEVEL SECURITY;

-- ventures: browsable showcase; managed by their owner or admins
CREATE POLICY "ventures_select_authenticated" ON public.ventures
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "ventures_insert_own" ON public.ventures
  FOR INSERT WITH CHECK (owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "ventures_update_own_or_admin" ON public.ventures
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "ventures_delete_own_or_admin" ON public.ventures
  FOR DELETE USING (owner_id = auth.uid() OR public.is_admin());

-- marketplace_listings: browsable catalog; managed via the parent venture's owner
CREATE POLICY "marketplace_listings_select_authenticated" ON public.marketplace_listings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "marketplace_listings_insert_via_venture_owner" ON public.marketplace_listings
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "marketplace_listings_update_via_venture_owner" ON public.marketplace_listings
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "marketplace_listings_delete_via_venture_owner" ON public.marketplace_listings
  FOR DELETE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid()
    )
  );

-- marketplace_inquiries: anyone (incl. unauthenticated buyers) can send one;
-- only the listing's venture owner or admins can read/manage the queue
CREATE POLICY "marketplace_inquiries_insert_anyone" ON public.marketplace_inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "marketplace_inquiries_select_via_venture_owner" ON public.marketplace_inquiries
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.marketplace_listings l
      JOIN public.ventures v ON v.id = l.venture_id
      WHERE l.id = marketplace_inquiries.listing_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "marketplace_inquiries_delete_admin" ON public.marketplace_inquiries
  FOR DELETE USING (public.is_admin());
