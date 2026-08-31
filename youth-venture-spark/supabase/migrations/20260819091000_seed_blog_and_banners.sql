-- ============================================================================
-- 20. LAUNCH CONTENT FOR THE NEW CMS SURFACES
--
-- Blog posts and an opportunities hero banner so those pages have real
-- content on day one. Idempotent (keyed off slug / title) so a repeated
-- `db push` won't duplicate rows. All of it is editable from the admin CMS
-- afterwards — this is a starting point, not hardcoded content.
-- ============================================================================

DO $$
DECLARE
  v_admin UUID := '52b48892-6a94-4928-ae54-fea64bd08a31';
BEGIN

  IF NOT EXISTS (SELECT 1 FROM public.blog_posts WHERE slug = 'welcome-to-the-youth-entrepreneurship-resource-hub') THEN
    INSERT INTO public.blog_posts (title, slug, excerpt, body, category, author_id, is_published, published_at) VALUES
    (
      'Welcome to the Youth Entrepreneurship Resource Hub',
      'welcome-to-the-youth-entrepreneurship-resource-hub',
      'What YERH is, who it is for, and how to get the most out of it in your first week.',
      'The Youth Entrepreneurship Resource Hub is a KCA University platform built for young people in Kenya who are building something — or seriously intend to.

It brings together the things that are usually scattered: structured entrepreneurship courses with verifiable certificates, mentors who have actually run businesses, a marketplace where your venture can be seen, bootcamps and workshops, and a route to investors and partners.

**Your first week**

Start by applying for a role. Everyone browses freely, but a dashboard is unlocked once an administrator approves your application — that keeps the community credible for everyone in it.

If you are building a venture, apply as a Founder. Take one course end to end rather than starting five; the certificate at the end is verifiable by anyone with the link, which matters when you are asked to prove what you know.

Then create your venture profile. It gets reviewed before it goes public, so write it as though a potential customer or investor will read it — because they will.

**What this is not**

YERH does not hold funds, disburse loans, or process investment. It introduces and it verifies. The diligence, the contracts and the decisions stay between you and the other party.',
      'announcements', v_admin, true, TIMEZONE('utc', NOW())
    ),
    (
      'How mentor matching actually works',
      'how-mentor-matching-actually-works',
      'Mentors are the scarcest resource on the platform. Here is how requests, capacity and matching really work.',
      'Mentorship is the thing founders ask for most, and the thing that is hardest to supply. Here is how YERH handles it honestly.

**You request, an administrator confirms**

You choose a mentor from the directory and submit a request with your goals, your sector and your venture stage. That request goes to the mentor and to the YERH team. Matching is deliberately human — nobody is auto-assigned by an algorithm that does not understand context.

**Capacity is real and enforced**

Every mentor states how many mentees they can take. The platform enforces that limit at the database level, not just in the interface. If a mentor is full, you cannot be added to their queue — you will be told, and you can request someone else.

This is on purpose. An over-committed mentor who cannot show up is worse than no mentor at all.

**Two pathways**

Career growth mentorship is flexible: you set goals, meet as agreed, and track action items in a shared workspace both of you can see.

Virtual incubation is structured: eight stages from problem validation through to demo day, with your mentor validating each milestone before you move on. Completing it earns a verifiable incubation certificate.

**What to bring**

Come with a specific question. "Can you look at my business?" is much harder to help with than "I have spoken to twelve customers, nine said they would pay, none have — what am I missing?"',
      'mentorship', v_admin, true, TIMEZONE('utc', NOW())
    ),
    (
      'Getting your venture approved for the marketplace',
      'getting-your-venture-approved-for-the-marketplace',
      'Every listing is reviewed before it goes public. Here is what reviewers look for.',
      'Marketplace listings on YERH are moderated before publication. That is what makes them worth something — a buyer or partner browsing the marketplace knows someone checked.

**What gets approved**

A clear venture name and a description that explains what you actually do, in plain language. A named sector and an honest stage. A real product or service listing with a price indicator, even a rough range.

If you have a logo or product photo, upload it. If you do not, the platform shows the YERH mark rather than a broken image — but a real photo converts far better.

**What gets sent back**

Descriptions that could apply to any business. Placeholder text. Claims that cannot be checked. Listings where the external link goes somewhere unrelated, or nowhere.

**How long it takes**

Most submissions are reviewed within a few working days. You will be notified in-platform either way, and a rejection tells you what to fix rather than leaving you guessing.

**After approval**

Your listing becomes visible to the public, including visitors who are not signed in. Views, click-throughs and inquiries are tracked so you can see what is actually landing.',
      'marketplace', v_admin, true, TIMEZONE('utc', NOW())
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.banners WHERE title = 'Opportunities that move ventures forward') THEN
    INSERT INTO public.banners (title, subtitle, placement, is_active, created_by) VALUES
    (
      'Opportunities that move ventures forward',
      'Grants, incubation slots, competitions and technical support — published by verified partners and investors, reviewed before they reach you.',
      'opportunities_hero', true, v_admin
    );
  END IF;

END $$;
