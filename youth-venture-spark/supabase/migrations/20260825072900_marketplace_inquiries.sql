CREATE TABLE public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES auth.users(id) NOT NULL,
  recipient_id UUID REFERENCES auth.users(id) NOT NULL,
  venture_id UUID REFERENCES public.ventures(id),
  listing_id UUID REFERENCES public.marketplace_listings(id),
  message TEXT NOT NULL,
  contact_details TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "inquiries_select" 
  ON public.inquiries FOR SELECT 
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "inquiries_insert" 
  ON public.inquiries FOR INSERT 
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "inquiries_update" 
  ON public.inquiries FOR UPDATE 
  USING (auth.uid() = recipient_id);

CREATE OR REPLACE FUNCTION notify_inquiry() RETURNS trigger AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    NEW.recipient_id,
    'inquiry',
    'New Inquiry Received',
    'An investor/customer has expressed interest in your venture or listing.',
    '/dashboard/inquiries'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_inquiry_created
  AFTER INSERT ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION notify_inquiry();

INSERT INTO public.nav_items (id, nav_group, path, label, icon, permission, order_index, is_active)
VALUES (gen_random_uuid(), 'youth_entrepreneur', '/dashboard/inquiries', 'Inquiries', 'MailOpen', NULL, 15, true);

