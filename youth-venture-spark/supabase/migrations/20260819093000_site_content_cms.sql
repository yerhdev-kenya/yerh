-- ============================================================================
-- 23. SITE CONTENT CMS: TESTIMONIALS + CONTACT / SOCIAL CHANNELS
--
-- Testimonials were a hardcoded TESTIMONIALS array in TestimonialSection.tsx,
-- and the contact details (email, WhatsApp, phone) plus social URLs were
-- copy-pasted literals across Navbar, Footer and ContactInfoPanel - four
-- places to edit, none of them reachable by a content_manager.
--
-- Testimonials get a real table. Contact/social details go into the existing
-- site_settings key/value store, which content_manager can already write
-- (see 20260819090400: site_settings_*_manager policies).
-- ============================================================================

CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  quote TEXT NOT NULL,
  image_url TEXT,
  is_published BOOLEAN DEFAULT TRUE NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_testimonials_published ON public.testimonials(is_published, order_index);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Anonymous visitors read the published ones - this renders on the landing page.
CREATE POLICY "testimonials_select_published_or_manager" ON public.testimonials
  FOR SELECT TO anon, authenticated
  USING (is_published OR public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_insert_manager" ON public.testimonials
  FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_update_manager" ON public.testimonials
  FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage'))
  WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_delete_manager" ON public.testimonials
  FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

-- Seed the three testimonials that were hardcoded, so the landing page looks
-- identical the moment this ships and the manager has something to edit.
INSERT INTO public.testimonials (author_name, author_role, quote, image_url, order_index) VALUES
  ('Stephen Macharia', 'Co-Founder, TechForge',
   'The differentiator for YERH relative to other accelerators has always been the tight-knit community and relentless mentorship. The insights we gained directly shaped our product.',
   'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop&q=80', 0),
  ('Andrew Macharia', 'CEO, AgriTech Innovators',
   'Being a part of YERH gave us the exact resources and network we needed to scale our operations across Kenya. The support system here is truly unmatched for early-stage founders.',
   'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=150&h=150&fit=crop&q=80', 1),
  ('Feiswal Dindi', 'Founder, CodeHive',
   'From idea to execution, the YERH team was there. The connections I made during the bootcamp directly led to our first major round of funding. I could not recommend it enough.',
   'https://images.unsplash.com/photo-1507038732509-8b4e9eaaa5b3?w=150&h=150&fit=crop&q=80', 2)
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------------------
-- Contact + social channels, seeded from the literals currently in the code.
-- One key each so a manager can edit them independently. The frontend merges
-- these over built-in defaults, so a missing or partial row degrades to what
-- the site shows today rather than to blanks.
-- ----------------------------------------------------------------------------
INSERT INTO public.site_settings (key, value) VALUES
  ('contact_channels', jsonb_build_object(
    'email', 'yerhdev@gmail.com',
    'phone', '+254768980297',
    'whatsapp', '254768980297',
    'sms', '+254768980297',
    'address', 'Nairobi, Kenya'
  )),
  ('social_links', jsonb_build_object(
    'linkedin', 'https://linkedin.com',
    'instagram', 'https://instagram.com',
    'facebook', 'https://facebook.com',
    'twitter', ''
  ))
ON CONFLICT (key) DO NOTHING;
