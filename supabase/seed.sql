-- Seed data for development

-- Topics
insert into topics (name, slug, description, icon) values
  ('Climate Action', 'climate-action', 'Fighting for climate justice and environmental protection', '🌍'),
  ('Housing Rights', 'housing-rights', 'Affordable housing and tenant rights', '🏠'),
  ('Healthcare', 'healthcare', 'Universal healthcare and medical rights', '🏥'),
  ('Education', 'education', 'Public education funding and reform', '📚'),
  ('Workers Rights', 'workers-rights', 'Labor rights, fair wages, and workplace safety', '✊'),
  ('Peace & Diplomacy', 'peace-diplomacy', 'Anti-war movements and diplomatic solutions', '🕊️'),
  ('Digital Rights', 'digital-rights', 'Privacy, net neutrality, and digital freedom', '💻'),
  ('Social Justice', 'social-justice', 'Equality, civil rights, and anti-discrimination', '⚖️');

-- Initiatives
insert into initiatives (title, description, topic_id, location_name, organizer_name) values
  (
    'Fridays for Future - Weekly Climate Strike',
    'Join us every Friday to demand action on climate change. We gather at city hall to make our voices heard and push for meaningful environmental policy.',
    (select id from topics where slug = 'climate-action'),
    'City Hall Plaza, Berlin',
    'Fridays for Future Berlin'
  ),
  (
    'Rent Cap Now! March',
    'A city-wide march demanding rent control legislation and affordable housing for all. Housing is a human right, not a commodity.',
    (select id from topics where slug = 'housing-rights'),
    'Alexanderplatz, Berlin',
    'Berlin Tenants Union'
  ),
  (
    'Save Our Hospitals Rally',
    'Rally against hospital closures and healthcare cuts. Demand investment in public healthcare infrastructure.',
    (select id from topics where slug = 'healthcare'),
    'Charité Campus, Berlin',
    'Healthcare Workers Alliance'
  ),
  (
    'March for Science',
    'Standing up for evidence-based policy making and public research funding. Science serves everyone.',
    (select id from topics where slug = 'education'),
    'Brandenburg Gate, Berlin',
    'Scientists for Future'
  ),
  (
    'Fair Wages Campaign',
    'Demanding a living wage for all workers. No one working full time should live in poverty.',
    (select id from topics where slug = 'workers-rights'),
    'Potsdamer Platz, Berlin',
    'United Workers Coalition'
  ),
  (
    'Data Privacy Day March',
    'Marching for stronger data protection laws and against mass surveillance.',
    (select id from topics where slug = 'digital-rights'),
    'Bundestag, Berlin',
    'Digital Freedom Alliance'
  );

-- Initiative dates (upcoming dates for each initiative)
insert into initiative_dates (initiative_id, date_time, end_time, location_name, notes) values
  -- Climate strikes (weekly)
  ((select id from initiatives where title like 'Fridays for Future%'), now() + interval '3 days', now() + interval '3 days 2 hours', 'City Hall Plaza', 'Bring signs! We have extra materials.'),
  ((select id from initiatives where title like 'Fridays for Future%'), now() + interval '10 days', now() + interval '10 days 2 hours', 'City Hall Plaza', 'Special guest speakers this week.'),
  ((select id from initiatives where title like 'Fridays for Future%'), now() + interval '17 days', now() + interval '17 days 2 hours', 'City Hall Plaza', NULL),

  -- Rent march
  ((select id from initiatives where title like 'Rent Cap%'), now() + interval '5 days', now() + interval '5 days 4 hours', 'Alexanderplatz → City Hall', 'March route: Alexanderplatz to City Hall. Wear orange!'),
  ((select id from initiatives where title like 'Rent Cap%'), now() + interval '30 days', now() + interval '30 days 3 hours', 'Alexanderplatz', 'Follow-up rally with city council members.'),

  -- Healthcare rally
  ((select id from initiatives where title like 'Save Our Hospitals%'), now() + interval '7 days', now() + interval '7 days 3 hours', 'Charité Main Entrance', 'Peaceful rally with speeches from healthcare workers.'),

  -- March for Science
  ((select id from initiatives where title like 'March for Science%'), now() + interval '14 days', now() + interval '14 days 4 hours', 'Brandenburg Gate', 'Annual march - biggest event of the year!'),

  -- Fair wages
  ((select id from initiatives where title like 'Fair Wages%'), now() + interval '10 days', now() + interval '10 days 3 hours', 'Potsdamer Platz', 'Bring your coworkers!'),

  -- Data privacy
  ((select id from initiatives where title like 'Data Privacy%'), now() + interval '21 days', now() + interval '21 days 2 hours', 'In front of Bundestag', 'Dress code: black. Bring tape for your laptop cameras (symbolic).');
