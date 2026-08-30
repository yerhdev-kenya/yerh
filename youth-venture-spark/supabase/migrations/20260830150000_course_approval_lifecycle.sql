-- Migration: Course Approval Lifecycle & Onboarding Gates

-- 1. Add admission payment flag to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS has_paid_admission BOOLEAN DEFAULT FALSE NOT NULL;

-- 2. Add approval_status and sector to courses
ALTER TABLE public.courses
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' NOT NULL 
CHECK (approval_status IN ('pending', 'approved', 'rejected', 'revision_requested')),
ADD COLUMN IF NOT EXISTS sector TEXT;

-- Seed existing courses as approved since they were made before this change
UPDATE public.courses SET approval_status = 'approved' WHERE approval_status = 'pending';

-- 3. Modify admin_set_approval to handle courses natively
CREATE OR REPLACE FUNCTION public.admin_set_approval(p_entity_type TEXT, p_entity_id UUID, p_new_status TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_id UUID;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_new_status NOT IN ('approved', 'rejected', 'revision_requested', 'pending') THEN
    RAISE EXCEPTION 'invalid status %', p_new_status;
  END IF;

  IF p_entity_type = 'venture' THEN
    SELECT owner_id INTO v_owner_id FROM public.ventures WHERE id = p_entity_id;
    UPDATE public.ventures SET approval_status = p_new_status, updated_at = TIMEZONE('utc', NOW()) WHERE id = p_entity_id;

  ELSIF p_entity_type = 'marketplace_listing' THEN
    SELECT v.owner_id INTO v_owner_id FROM public.marketplace_listings l JOIN public.ventures v ON v.id = l.venture_id WHERE l.id = p_entity_id;
    UPDATE public.marketplace_listings SET approval_status = p_new_status WHERE id = p_entity_id;

  ELSIF p_entity_type = 'mentor_profile' THEN
    SELECT user_id INTO v_owner_id FROM public.mentor_profiles WHERE id = p_entity_id;
    UPDATE public.mentor_profiles SET approval_status = p_new_status WHERE id = p_entity_id;

  ELSIF p_entity_type = 'complementor_profile' THEN
    SELECT user_id INTO v_owner_id FROM public.complementor_profiles WHERE id = p_entity_id;
    UPDATE public.complementor_profiles SET approval_status = p_new_status WHERE id = p_entity_id;

  ELSIF p_entity_type = 'opportunity' THEN
    SELECT cp.user_id INTO v_owner_id FROM public.opportunities o JOIN public.complementor_profiles cp ON cp.id = o.complementor_id WHERE o.id = p_entity_id;
    UPDATE public.opportunities SET approval_status = p_new_status WHERE id = p_entity_id;

  ELSIF p_entity_type = 'course' THEN
    SELECT created_by INTO v_owner_id FROM public.courses WHERE id = p_entity_id;
    UPDATE public.courses SET approval_status = p_new_status WHERE id = p_entity_id;

  ELSIF p_entity_type = 'event' THEN
    SELECT created_by INTO v_owner_id FROM public.events WHERE id = p_entity_id;
    UPDATE public.events SET is_published = (p_new_status = 'approved') WHERE id = p_entity_id;

  ELSE
    RAISE EXCEPTION 'unknown entity_type %', p_entity_type;
  END IF;

  PERFORM public.log_audit('approval_status_change', p_entity_type, p_entity_id, jsonb_build_object('new_status', p_new_status));

  IF v_owner_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (
      v_owner_id,
      'approval',
      CASE WHEN p_new_status = 'approved' THEN 'Your submission was approved' ELSE 'Update on your submission' END,
      format('Your %s was updated to "%s" by an administrator.', replace(p_entity_type, '_', ' '), replace(p_new_status, '_', ' ')),
      '/'
    );
  END IF;
END;
$$;

-- 4. Create demo_days table if not exists
CREATE TABLE IF NOT EXISTS public.demo_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  mentee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Create Trigger for certificates
CREATE OR REPLACE FUNCTION public.handle_demo_day_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.completed = true AND OLD.completed = false THEN
    INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
    VALUES (
      'CERT-' || upper(substr(md5(random()::text), 1, 8)),
      NEW.mentee_id,
      'course',
      NEW.course_id,
      'https://yerh-kenya.org/verify'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_demo_day_complete ON public.demo_days;
CREATE TRIGGER on_demo_day_complete
  AFTER UPDATE ON public.demo_days
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_demo_day_completion();
