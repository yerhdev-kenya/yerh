-- Tracks whether a user has completed the post-signup onboarding wizard.
ALTER TABLE public.profiles ADD COLUMN onboarded BOOLEAN DEFAULT FALSE NOT NULL;
