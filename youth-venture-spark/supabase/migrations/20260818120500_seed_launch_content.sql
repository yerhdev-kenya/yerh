-- ============================================================================
-- 13. LAUNCH CONTENT SEED
-- Real institutional content per SRS Appendix B ("Recommended Initial Content
-- for Launch") and the section 13 incubation stage table, so the Definition
-- of Done requirement — one real, end-to-end sample of every entity — has
-- something to actually enroll in, register for, and apply to. Authored by
-- the platform_admin account, wrapped in a single idempotent DO block keyed
-- off course/program titles so a repeat `db:push` won't duplicate rows.
-- ============================================================================

DO $$
DECLARE
  v_admin UUID := '52b48892-6a94-4928-ae54-fea64bd08a31';
  v_course_id UUID;
  v_module_id UUID;
  v_program_id UUID;
BEGIN

  -- ==========================================================================
  -- Courses (SRS Appendix B)
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Entrepreneurship Basics') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Entrepreneurship Basics', 'An introduction to entrepreneurial thinking: spotting opportunities, validating ideas, and building the mindset to start a venture.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Foundations', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'What is Entrepreneurship?', 'reading', 'Entrepreneurship is the process of identifying a problem worth solving and organizing resources — time, skills, money, people — to solve it in a way that sustains itself. It is not limited to starting a company; it is a way of approaching problems with initiative and resourcefulness.', 1),
      (v_module_id, 'Spotting Opportunities', 'reading', 'Opportunities usually hide inside frustrations: a task that takes too long, a service that is too expensive, a gap between what people want and what is available. Practice noticing friction in your own daily life and asking "why does it have to be this way?"', 2),
      (v_module_id, 'Mindset and Risk', 'reading', 'Entrepreneurial risk is best taken in small, reversible steps. Before committing significant money or time, look for the cheapest way to test whether your assumption is true — a conversation, a prototype, a small pilot.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Entrepreneurship Basics — Knowledge Check', 70,
      '[{"question":"Entrepreneurship is best described as:","options":["Only starting a registered company","Identifying and solving a problem with organized resources","Working for a startup","Investing in stocks"],"answer":1},
        {"question":"A good first opportunity to explore usually comes from:","options":["A random idea with no evidence","Friction or frustration you have personally observed","Copying a competitor exactly","Waiting for funding first"],"answer":1},
        {"question":"The safest way to test a risky assumption is to:","options":["Commit all your savings immediately","Run the cheapest, smallest test that could prove you wrong","Ignore the risk and proceed","Ask only friends and family"],"answer":1},
        {"question":"Entrepreneurial mindset is primarily about:","options":["Avoiding all risk","Initiative and resourcefulness","Having a large starting budget","Working alone"],"answer":1}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Business Model Canvas') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Business Model Canvas', 'Learn to map a venture on one page: value proposition, customer segments, channels, revenue and cost structure.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Mapping Your Venture', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'The Nine Building Blocks', 'reading', 'The Business Model Canvas breaks a venture into nine blocks: customer segments, value propositions, channels, customer relationships, revenue streams, key resources, key activities, key partnerships and cost structure. Filling all nine in one sitting — even roughly — exposes the gaps in your plan faster than a long business plan document.', 1),
      (v_module_id, 'Value Proposition First', 'reading', 'Start with the value proposition: what job are you helping the customer get done, and why would they choose you over the alternative (including doing nothing)? Every other block should support this answer.', 2),
      (v_module_id, 'Revenue and Cost Structure', 'reading', 'Revenue streams describe how and how often a customer pays. Cost structure describes what it takes to deliver the value proposition. A venture is sustainable when revenue streams reliably exceed cost structure at a volume you can realistically reach.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Business Model Canvas — Knowledge Check', 70,
      '[{"question":"How many building blocks make up the Business Model Canvas?","options":["Five","Seven","Nine","Twelve"],"answer":2},
        {"question":"Which block should you generally define first?","options":["Cost structure","Value proposition","Key partnerships","Channels"],"answer":1},
        {"question":"A venture is sustainable when:","options":["It has the most customers","Costs always exceed revenue","Revenue reliably exceeds costs at a reachable volume","It has no competitors"],"answer":2},
        {"question":"The Business Model Canvas is most useful for:","options":["Replacing all financial planning","Quickly exposing gaps in a venture plan","Only large corporations","Legal registration"],"answer":1}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Digital Marketing') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Digital Marketing', 'Practical, low-budget digital marketing: audience targeting, content basics, and measuring what actually works.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Reaching Your First Customers', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'Know Your Audience', 'reading', 'Before choosing a platform, describe your first 100 customers as specifically as you can — where they spend time online, what problem they already know they have, and what language they use to describe it.', 1),
      (v_module_id, 'Content That Earns Attention', 'reading', 'On a limited budget, consistency beats production value. Answering real questions your customers ask, in their own words, builds more trust than a polished but generic advert.', 2),
      (v_module_id, 'Measuring What Works', 'reading', 'Track a small number of numbers you will actually look at weekly: reach, engagement, and — most importantly — inquiries or sales that can be traced back to a specific post or campaign.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Digital Marketing — Knowledge Check', 70,
      '[{"question":"Before choosing a marketing platform, you should first:","options":["Copy a competitor''s strategy","Describe your audience specifically","Buy the most expensive ad package","Post on every platform equally"],"answer":1},
        {"question":"On a limited budget, the most reliable advantage is:","options":["High production value","Consistency and answering real questions","Posting only once","Avoiding all analytics"],"answer":1},
        {"question":"The most important metric to track is usually:","options":["Follower count alone","Inquiries or sales traceable to a campaign","Number of hashtags used","Time spent designing a post"],"answer":1},
        {"question":"A strong first step in digital marketing is:","options":["Guessing your audience","Understanding where your audience already spends time","Ignoring measurement","Outsourcing everything immediately"],"answer":1}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Financial Literacy') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Financial Literacy', 'Pricing, basic bookkeeping and cashflow awareness for a young venture.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Money Basics for Founders', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'Pricing Without Guesswork', 'reading', 'Price should cover your true cost per unit, leave a margin, and reflect the value the customer receives — not just "what feels fair." Calculate your cost per unit before you set a price, every time.', 1),
      (v_module_id, 'Bookkeeping in Ten Minutes a Day', 'reading', 'Record every transaction the day it happens, even in a simple notebook or spreadsheet. Ten minutes a day prevents the multi-week reconciliation nightmare that causes most early ventures to lose track of their own numbers.', 2),
      (v_module_id, 'Cashflow Is Not Profit', 'reading', 'A venture can be profitable on paper and still run out of cash if customers pay late and suppliers must be paid early. Track cash in and cash out by date, not just totals by month.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Financial Literacy — Knowledge Check', 70,
      '[{"question":"A price should be based on:","options":["Guesswork about what feels fair","Cost per unit, margin, and customer value","Only what competitors charge","Round numbers"],"answer":1},
        {"question":"Bookkeeping is most sustainable when it is:","options":["Done once a year","Done in short daily sessions","Skipped until you have an accountant","Only tracked mentally"],"answer":1},
        {"question":"Cashflow problems can occur even when a venture is:","options":["Profitable on paper","Not operating at all","Fully cash-based","Loss-making only"],"answer":0},
        {"question":"The safest way to track cash is by:","options":["Monthly totals only","Date of each transaction, in and out","Year-end estimates","Verbal memory"],"answer":1}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Pitching and Investor Readiness') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Pitching and Investor Readiness', 'Structure a pitch deck, anticipate investor questions, and know what "investment ready" actually means.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Telling Your Venture''s Story', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'The Ten-Slide Structure', 'reading', 'Problem, solution, market size, business model, traction, team, competition, financials, the ask, and contact. Investors skim — lead every slide with the one sentence you most want remembered.', 1),
      (v_module_id, 'Evidence Over Adjectives', 'reading', 'Replace "huge market" and "innovative solution" with numbers and specifics: market size estimates, a named pilot customer, a measured result. Investors trust evidence, not enthusiasm.', 2),
      (v_module_id, 'What "Investment Ready" Means', 'reading', 'Being investment ready means you can answer, with evidence, who your customer is, why they pay, what it costs you to serve them, and what you will do with the money you are asking for.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Pitching and Investor Readiness — Knowledge Check', 70,
      '[{"question":"A pitch deck slide should mainly:","options":["List every feature","Lead with the one point you want remembered","Use as much text as possible","Avoid numbers"],"answer":1},
        {"question":"Investors are generally most persuaded by:","options":["Enthusiastic adjectives","Evidence and specific numbers","Long product descriptions","Slide animations"],"answer":1},
        {"question":"Being ''investment ready'' primarily means you can:","options":["Design an attractive slide deck","Answer key questions about customers, costs and use of funds with evidence","Guarantee a return","Avoid all investor questions"],"answer":1},
        {"question":"A typical pitch deck should be about:","options":["30 slides","One page only","Around ten focused slides","No slides, verbal only"],"answer":2}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'IP Awareness') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('IP Awareness', 'The basics of intellectual property, data protection and legal housekeeping for a young venture.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Protecting What You Build', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'Trademarks, Copyright and Patents', 'reading', 'A trademark protects your brand name and logo. Copyright protects original creative work automatically once created. A patent protects a genuinely new invention and requires a formal application — most early ventures need the first two more than the third.', 1),
      (v_module_id, 'Data Protection Basics', 'reading', 'If you collect customer information, collect only what you need, explain why you are collecting it, and store it securely. This is both good practice and, in most jurisdictions, a legal requirement.', 2),
      (v_module_id, 'Simple Legal Housekeeping', 'reading', 'Register your business name early, keep a written agreement with co-founders about ownership splits, and avoid verbal-only agreements with suppliers or partners once real money is involved.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'IP Awareness — Knowledge Check', 70,
      '[{"question":"A trademark primarily protects:","options":["An invention","Your brand name and logo","Customer data","A business idea in general"],"answer":1},
        {"question":"Copyright generally applies:","options":["Only after a formal government application","Automatically to original creative work","Only to inventions","Never to digital content"],"answer":1},
        {"question":"Good data protection practice means collecting:","options":["As much customer data as possible","Only what you need, stored securely","No data at all, ever","Data without informing customers"],"answer":1},
        {"question":"Co-founder ownership splits should be:","options":["Left informal until problems arise","Agreed and written down early","Decided only by investors","Irrelevant to early ventures"],"answer":1}]'::jsonb
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.courses WHERE title = 'Responsible and Inclusive Entrepreneurship') THEN
    INSERT INTO public.courses (title, description, is_published, created_by, pass_mark_percentage)
    VALUES ('Responsible and Inclusive Entrepreneurship', 'Building ventures that are socially responsible, inclusive by design, and mindful of sustainability.', true, v_admin, 70)
    RETURNING id INTO v_course_id;

    INSERT INTO public.course_modules (course_id, title, order_index) VALUES (v_course_id, 'Building Inclusively', 1) RETURNING id INTO v_module_id;
    INSERT INTO public.course_lessons (module_id, title, content_type, content_body, order_index) VALUES
      (v_module_id, 'Why Inclusion Is a Business Decision', 'reading', 'Ventures that design for a narrow slice of customers miss real markets. Considering gender, disability and geographic access from the start — in pricing, language and delivery channel — widens who can actually become your customer.', 1),
      (v_module_id, 'Sustainability Without Greenwashing', 'reading', 'Social or environmental impact claims should be specific and verifiable — a measured reduction in waste, a documented number of jobs created — not vague marketing language.', 2),
      (v_module_id, 'Responsible Growth', 'reading', 'Growing responsibly means honoring commitments to staff, suppliers and customers even when growth is fast — the ventures that last are the ones that do not treat responsibility as optional once traction arrives.', 3);

    INSERT INTO public.quizzes (course_id, title, pass_mark, questions_json) VALUES (
      v_course_id, 'Responsible and Inclusive Entrepreneurship — Knowledge Check', 70,
      '[{"question":"Designing inclusively is best understood as:","options":["A charity add-on","A business decision that widens your market","Irrelevant to early-stage ventures","Only about pricing"],"answer":1},
        {"question":"Credible impact claims should be:","options":["Vague and aspirational","Specific and verifiable","Left unmeasured","Written by marketing only"],"answer":1},
        {"question":"Responsible growth means:","options":["Ignoring commitments once you scale","Honoring commitments to staff, suppliers and customers as you grow","Growing as fast as possible regardless of cost","Avoiding all growth"],"answer":1},
        {"question":"Considering disability access from the start is an example of:","options":["Unnecessary cost","Designing inclusively from the start","A legal loophole","A marketing gimmick only"],"answer":1}]'::jsonb
    );
  END IF;

  -- ==========================================================================
  -- Virtual Incubation Programme — the 8 recommended stages (SRS section 13)
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.incubation_programs WHERE title = 'YERH Virtual Business Incubation Pathway') THEN
    INSERT INTO public.incubation_programs (title, description)
    VALUES ('YERH Virtual Business Incubation Pathway', 'The structured, mentor-guided journey from idea validation to market and investor readiness, as defined in the YERH programme design.')
    RETURNING id INTO v_program_id;

    INSERT INTO public.incubation_milestones (program_id, stage_number, stage_name, required_output_description) VALUES
      (v_program_id, 1, 'Onboarding and Baseline', 'Profile completion, venture diagnostic, goals, baseline survey and mentor assignment.'),
      (v_program_id, 2, 'Problem and Customer Validation', 'Problem statement, customer personas, interviews, validation evidence.'),
      (v_program_id, 3, 'Business Model Design', 'Value proposition, business model canvas, revenue model and assumptions.'),
      (v_program_id, 4, 'Product / Service Development', 'MVP plan, prototype evidence, IP considerations and product roadmap.'),
      (v_program_id, 5, 'Market Access and Sales', 'Go-to-market plan, marketplace listing, customer acquisition and sales tracking.'),
      (v_program_id, 6, 'Financial and Operations Readiness', 'Pricing, costs, budget, cashflow basics, operations and compliance checklist.'),
      (v_program_id, 7, 'Pitch and Investment Readiness', 'Pitch deck, investment ask, impact story, founder profile and demo day preparation.'),
      (v_program_id, 8, 'Graduation and Follow-up', 'Final mentor assessment, certificate, alumni onboarding and post-incubation tracking.');
  END IF;

  -- ==========================================================================
  -- Resource library (SRS Appendix B)
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.resources WHERE title = 'Business Model Canvas Template') THEN
    INSERT INTO public.resources (title, category, file_url, sdg_tags, sector_tags, uploaded_by, is_published) VALUES
      ('Business Model Canvas Template', 'template', 'https://example.org/resources/business-model-canvas-template.pdf', ARRAY['SDG08','SDG09'], ARRAY['general'], v_admin, true),
      ('Pitch Deck Template', 'template', 'https://example.org/resources/pitch-deck-template.pdf', ARRAY['SDG08','SDG09'], ARRAY['general'], v_admin, true),
      ('Customer Interview Guide', 'toolkit', 'https://example.org/resources/customer-interview-guide.pdf', ARRAY['SDG08'], ARRAY['general'], v_admin, true),
      ('Cashflow Template', 'template', 'https://example.org/resources/cashflow-template.xlsx', ARRAY['SDG08'], ARRAY['general'], v_admin, true),
      ('Market Validation Checklist', 'toolkit', 'https://example.org/resources/market-validation-checklist.pdf', ARRAY['SDG08','SDG09'], ARRAY['general'], v_admin, true),
      ('Mentorship Guide', 'guide', 'https://example.org/resources/mentorship-guide.pdf', ARRAY['SDG04'], ARRAY['general'], v_admin, true),
      ('Incubation Checklist', 'guide', 'https://example.org/resources/incubation-checklist.pdf', ARRAY['SDG08','SDG09'], ARRAY['general'], v_admin, true);
  END IF;

  -- ==========================================================================
  -- Sample events / bootcamps (SRS Appendix B)
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.events WHERE title = 'YERH Launch Webinar') THEN
    INSERT INTO public.events (title, description, delivery_mode, meeting_link, start_time, end_time, capacity, created_by, is_published, certificate_eligible) VALUES
      ('YERH Launch Webinar', 'An introduction to the Youth Entrepreneurship Resource Hub — what it offers and how to get the most out of it.', 'virtual', 'https://meet.google.com/yerh-launch', '2026-08-25 14:00:00+03', '2026-08-25 15:00:00+03', 200, v_admin, true, false),
      ('Entrepreneurship Bootcamp: Idea to MVP', 'A hands-on two-hour bootcamp taking a raw idea through validation and a minimum viable product plan.', 'virtual', 'https://meet.google.com/yerh-bootcamp-1', '2026-09-05 09:00:00+03', '2026-09-05 12:00:00+03', 60, v_admin, true, true),
      ('Mentor Orientation Session', 'Orientation for newly approved mentors on the matching process, the shared workspace, and mentorship expectations.', 'virtual', 'https://meet.google.com/yerh-mentor-orientation', '2026-09-12 10:00:00+03', '2026-09-12 11:30:00+03', 40, v_admin, true, false),
      ('Marketplace Onboarding Clinic', 'A working session to help entrepreneurs prepare a strong venture profile and product listing before submitting for approval.', 'hybrid', 'https://meet.google.com/yerh-marketplace-clinic', '2026-09-19 13:00:00+03', '2026-09-19 15:00:00+03', 50, v_admin, true, true),
      ('Investor Readiness Workshop', 'Preparing pitch decks and financial summaries ahead of demo day, with feedback from mentors and complementors.', 'virtual', 'https://meet.google.com/yerh-investor-readiness', '2026-10-03 09:00:00+03', '2026-10-03 12:00:00+03', 45, v_admin, true, true);
  END IF;

  -- ==========================================================================
  -- Community forums / groups
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.forums WHERE title = 'General Discussion') THEN
    INSERT INTO public.forums (title, description, category, is_private) VALUES
      ('General Discussion', 'Open discussion for all YERH members — introductions, questions, and general entrepreneurship talk.', 'general', false),
      ('Marketplace Chat', 'Buying, selling and feedback on venture listings across the marketplace.', 'marketplace', false),
      ('Mentorship Circle', 'A space for mentors and mentees to share advice and resources across matches.', 'mentorship', false),
      ('Women in Entrepreneurship', 'A restricted circle for women entrepreneurs to connect, ask questions and share opportunities safely.', 'inclusion', true),
      ('Incubation Cohort', 'Private space for entrepreneurs currently in the virtual incubation pathway.', 'incubation', true);
  END IF;

  -- ==========================================================================
  -- FAQs, certificate signatory config, homepage settings
  -- ==========================================================================

  IF NOT EXISTS (SELECT 1 FROM public.faqs WHERE question = 'What is the Youth Entrepreneurship Resource Hub?') THEN
    INSERT INTO public.faqs (question, answer, category, order_index) VALUES
      ('What is the Youth Entrepreneurship Resource Hub?', 'YERH is a KCA University digital platform providing entrepreneurship learning, virtual bootcamps, mentorship, incubation support, marketplace visibility and networking for youth entrepreneurs.', 'general', 1),
      ('Who can join YERH?', 'Youth entrepreneurs, mentors, complementors (investors, funders and support organizations), and KCA University students, alumni and staff acting as trainers or facilitators.', 'general', 2),
      ('Is it free to use?', 'Core course access and platform membership are free. Any paid course or event will be clearly marked before you enroll.', 'general', 3),
      ('How do I get my venture listed on the marketplace?', 'Create a venture profile and submit a listing from your dashboard. An administrator reviews every submission before it becomes publicly visible.', 'marketplace', 4),
      ('How does mentor matching work?', 'You submit a mentorship request describing your goals, sector and venture stage. An administrator confirms a suitable match, respecting each mentor''s stated capacity.', 'mentorship', 5),
      ('How do I verify a certificate?', 'Every certificate includes a unique verification link and QR code. Anyone can confirm authenticity at the /verify page using the certificate number.', 'certificates', 6);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.certificate_templates WHERE certificate_type = 'course') THEN
    INSERT INTO public.certificate_templates (certificate_type) VALUES ('course'), ('bootcamp'), ('incubation');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.site_settings WHERE key = 'homepage_hero') THEN
    INSERT INTO public.site_settings (key, value, updated_by) VALUES
      ('homepage_hero', '{"headline":"Learn, build and grow your venture with YERH","subheadline":"The Youth Entrepreneurship Resource Hub connects you to courses, mentors, incubation and a marketplace to launch your idea.","cta_label":"Get started","cta_link":"/auth?mode=register"}'::jsonb, v_admin),
      ('contact', '{"email":"yerh@kcau.ac.ke","phone":"+254 700 000000","address":"KCA University, Ruaraka Campus, Nairobi, Kenya"}'::jsonb, v_admin);
  END IF;

END $$;
