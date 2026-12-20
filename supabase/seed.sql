-- ============================================================
-- seed.sql
-- Demonstration dataset for AI Workspace (1 company, 1 Admin,
-- 2 PMs, 3 teams, 3 team heads, 4 developers, 2 clients,
-- 3 projects, requirements, milestones, tickets, updates)
-- Note: No plain-text passwords are stored. Run the backend
-- seed helper or reset passwords via Supabase Auth Dashboard.
-- ============================================================

DO $$
DECLARE
  v_company_id   UUID := '11111111-1111-4111-8111-111111111111';

  v_admin_id     UUID := '20000000-0000-4000-8000-000000000001';
  v_pm1_id       UUID := '20000000-0000-4000-8000-000000000002';
  v_pm2_id       UUID := '20000000-0000-4000-8000-000000000003';
  v_head_fe_id   UUID := '20000000-0000-4000-8000-000000000004';
  v_head_be_id   UUID := '20000000-0000-4000-8000-000000000005';
  v_head_qa_id   UUID := '20000000-0000-4000-8000-000000000006';
  v_dev1_id      UUID := '20000000-0000-4000-8000-000000000007';
  v_dev2_id      UUID := '20000000-0000-4000-8000-000000000008';
  v_dev3_id      UUID := '20000000-0000-4000-8000-000000000009';
  v_dev4_id      UUID := '20000000-0000-4000-8000-000000000010';
  v_client_u1    UUID := '20000000-0000-4000-8000-000000000011';
  v_client_u2    UUID := '20000000-0000-4000-8000-000000000012';

  v_client1_id   UUID := '30000000-0000-4000-8000-000000000001';
  v_client2_id   UUID := '30000000-0000-4000-8000-000000000002';

  v_team_fe_id   UUID := '40000000-0000-4000-8000-000000000001';
  v_team_be_id   UUID := '40000000-0000-4000-8000-000000000002';
  v_team_qa_id   UUID := '40000000-0000-4000-8000-000000000003';

  v_proj1_id     UUID := '50000000-0000-4000-8000-000000000001';
  v_proj2_id     UUID := '50000000-0000-4000-8000-000000000002';
  v_proj3_id     UUID := '50000000-0000-4000-8000-000000000003';

  v_req1_id      UUID := '60000000-0000-4000-8000-000000000001';
  v_req2_id      UUID := '60000000-0000-4000-8000-000000000002';

  v_ms1_id       UUID := '70000000-0000-4000-8000-000000000001';
  v_ms2_id       UUID := '70000000-0000-4000-8000-000000000002';

  v_tkt1_id      UUID := '80000000-0000-4000-8000-000000000001';
  v_tkt2_id      UUID := '80000000-0000-4000-8000-000000000002';
  v_tkt3_id      UUID := '80000000-0000-4000-8000-000000000003';
  v_tkt4_id      UUID := '80000000-0000-4000-8000-000000000004';
  v_tkt5_id      UUID := '80000000-0000-4000-8000-000000000005';
  v_tkt6_id      UUID := '80000000-0000-4000-8000-000000000006';
BEGIN
  -- 1. Demo Company
  INSERT INTO public.companies (id, name, slug, industry, website, status)
  VALUES (v_company_id, 'Apex Nova Software House', 'apex-nova', 'Enterprise Software Engineering', 'https://apexnova.example.com', 'ACTIVE')
  ON CONFLICT (id) DO NOTHING;

  -- 2. Auth Users (random cryptographic placeholder hash; set real password via Supabase Auth)
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
  VALUES
    (v_admin_id,   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@apexnova.demo',       extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Ayesha Siddiqui"}'),
    (v_pm1_id,     '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'pm1@apexnova.demo',         extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Omar Farooq"}'),
    (v_pm2_id,     '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'pm2@apexnova.demo',         extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sana Tariq"}'),
    (v_head_fe_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'fe.head@apexnova.demo',     extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Bilal Ahmed"}'),
    (v_head_be_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'be.head@apexnova.demo',     extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Hina Malik"}'),
    (v_head_qa_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'qa.head@apexnova.demo',     extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Zainab Raza"}'),
    (v_dev1_id,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dev1@apexnova.demo',        extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Hamza Khan"}'),
    (v_dev2_id,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dev2@apexnova.demo',        extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Mariam Noor"}'),
    (v_dev3_id,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dev3@apexnova.demo',        extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Usman Ali"}'),
    (v_dev4_id,    '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dev4@apexnova.demo',        extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Fatima Zahra"}'),
    (v_client_u1,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'client1@medcore.demo',      extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Dr. Kamran Iqbal"}'),
    (v_client_u2,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'client2@finpulse.demo',     extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Nadia Hussain"}')
  ON CONFLICT (id) DO NOTHING;

  -- 3. Profiles
  INSERT INTO public.profiles (id, company_id, full_name, email, role, skills, experience_summary, status)
  VALUES
    (v_admin_id,   v_company_id, 'Ayesha Siddiqui',  'admin@apexnova.demo',   'ADMIN',           ARRAY['Governance','Operations','Cloud Security'], '8 years leading enterprise software delivery.', 'ACTIVE'),
    (v_pm1_id,     v_company_id, 'Omar Farooq',      'pm1@apexnova.demo',     'PROJECT_MANAGER', ARRAY['Agile','Scrum','Requirement Analysis'],     '6 years managing SaaS & healthcare builds.', 'ACTIVE'),
    (v_pm2_id,     v_company_id, 'Sana Tariq',       'pm2@apexnova.demo',     'PROJECT_MANAGER', ARRAY['Delivery','Risk Management','FinTech'],     '5 years managing e-commerce & analytics platforms.', 'ACTIVE'),
    (v_head_fe_id, v_company_id, 'Bilal Ahmed',      'fe.head@apexnova.demo', 'TEAM_HEAD',       ARRAY['React','Tailwind CSS','Design Systems'],  '6 years frontend architecture & mentoring.', 'ACTIVE'),
    (v_head_be_id, v_company_id, 'Hina Malik',       'be.head@apexnova.demo', 'TEAM_HEAD',       ARRAY['Node.js','Express','PostgreSQL','REST'],  '7 years backend distributed APIs & databases.', 'ACTIVE'),
    (v_head_qa_id, v_company_id, 'Zainab Raza',      'qa.head@apexnova.demo', 'TEAM_HEAD',       ARRAY['Playwright','API Testing','Security QA'], '5 years test automation & quality assurance.', 'ACTIVE'),
    (v_dev1_id,    v_company_id, 'Hamza Khan',       'dev1@apexnova.demo',    'DEVELOPER',       ARRAY['React','Vite','Tailwind CSS','Recharts'], '3 years building interactive SaaS dashboards.', 'ACTIVE'),
    (v_dev2_id,    v_company_id, 'Mariam Noor',      'dev2@apexnova.demo',    'DEVELOPER',       ARRAY['Node.js','Express','Supabase','PostgreSQL'],'4 years REST API & SQL optimization.', 'ACTIVE'),
    (v_dev3_id,    v_company_id, 'Usman Ali',        'dev3@apexnova.demo',    'DEVELOPER',       ARRAY['React','Node.js','Gemini API'],           '3 years full-stack & AI integrations.', 'ACTIVE'),
    (v_dev4_id,    v_company_id, 'Fatima Zahra',     'dev4@apexnova.demo',    'DEVELOPER',       ARRAY['QA Automation','API Testing','Zod'],      '2 years end-to-end & regression testing.', 'ACTIVE'),
    (v_client_u1,  v_company_id, 'Dr. Kamran Iqbal', 'client1@medcore.demo',  'CLIENT',          ARRAY[]::text[],                                 'Director of Digital Health at MedCore.', 'ACTIVE'),
    (v_client_u2,  v_company_id, 'Nadia Hussain',    'client2@finpulse.demo', 'CLIENT',          ARRAY[]::text[],                                 'Head of Product at FinPulse Retail.', 'ACTIVE')
  ON CONFLICT (id) DO NOTHING;

  -- 4. Clients
  INSERT INTO public.clients (id, company_id, user_id, client_name, company_name, email, contact_number, company_details, status)
  VALUES
    (v_client1_id, v_company_id, v_client_u1, 'Dr. Kamran Iqbal', 'MedCore Health Systems', 'client1@medcore.demo', '+92-300-5550101', 'Healthcare & online pharmacy retail group.', 'ACTIVE'),
    (v_client2_id, v_company_id, v_client_u2, 'Nadia Hussain',    'FinPulse Retail Group',  'client2@finpulse.demo','+92-300-5550202', 'Omnichannel retail and POS analytics company.', 'ACTIVE')
  ON CONFLICT (id) DO NOTHING;

  -- 5. Teams
  INSERT INTO public.teams (id, company_id, team_head_id, name, description, specialization, status)
  VALUES
    (v_team_fe_id, v_company_id, v_head_fe_id, 'Frontend Team',    'Builds responsive React interfaces and dashboards.', 'Frontend Engineering', 'ACTIVE'),
    (v_team_be_id, v_company_id, v_head_be_id, 'Backend Team',     'Designs Express APIs, Supabase schemas, and AI services.', 'Backend & AI Engineering', 'ACTIVE'),
    (v_team_qa_id, v_company_id, v_head_qa_id, 'QA & Testing Team','Verifies API contracts, RBAC security, and UI workflows.', 'Quality Assurance', 'ACTIVE')
  ON CONFLICT (id) DO NOTHING;

  -- 6. Team Members
  INSERT INTO public.team_members (company_id, team_id, developer_id)
  VALUES
    (v_company_id, v_team_fe_id, v_dev1_id),
    (v_company_id, v_team_fe_id, v_dev3_id),
    (v_company_id, v_team_be_id, v_dev2_id),
    (v_company_id, v_team_be_id, v_dev3_id),
    (v_company_id, v_team_qa_id, v_dev4_id)
  ON CONFLICT (team_id, developer_id) DO NOTHING;

  -- 7. Projects
  INSERT INTO public.projects (id, company_id, client_id, manager_id, name, description, start_date, deadline, priority, status, progress_percentage)
  VALUES
    (v_proj1_id, v_company_id, v_client1_id, v_pm1_id, 'MedCore Online Pharmacy Platform', 'End-to-end online pharmacy inventory, prescription verification, billing, and supplier portal.', CURRENT_DATE - INTERVAL '25 days', CURRENT_DATE + INTERVAL '35 days', 'HIGH', 'ACTIVE', 33.33),
    (v_proj2_id, v_company_id, v_client2_id, v_pm2_id, 'FinPulse Retail Analytics Suite',  'Real-time branch sales dashboard, stock alerts, and automated CSV financial reporting.', CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '50 days', 'MEDIUM', 'ACTIVE', 0.00),
    (v_proj3_id, v_company_id, v_client1_id, v_pm1_id, 'MedCore Patient Portal v1',         'Initial patient appointment and prescription history portal.', CURRENT_DATE - INTERVAL '90 days', CURRENT_DATE - INTERVAL '10 days', 'MEDIUM', 'COMPLETED', 100.00)
  ON CONFLICT (id) DO NOTHING;

  -- 8. Project Teams (M:N)
  INSERT INTO public.project_teams (company_id, project_id, team_id)
  VALUES
    (v_company_id, v_proj1_id, v_team_fe_id),
    (v_company_id, v_proj1_id, v_team_be_id),
    (v_company_id, v_proj1_id, v_team_qa_id),
    (v_company_id, v_proj2_id, v_team_fe_id),
    (v_company_id, v_proj2_id, v_team_be_id)
  ON CONFLICT (project_id, team_id) DO NOTHING;

  -- 9. Requirements
  INSERT INTO public.requirements (id, company_id, project_id, client_id, submitted_by, reviewed_by, title, description, business_objectives, required_features, expected_deliverables, preferred_technology, deadline, priority, status)
  VALUES
    (v_req1_id, v_company_id, v_proj1_id, v_client1_id, v_client_u1, v_pm1_id,
      'Online Pharmacy Core Modules',
      'Develop an online pharmacy management system with medicine catalog, batch expiry tracking, POS billing, supplier orders, and admin reporting.',
      'Digitize pharmacy branches and prevent expired medicine dispatch.',
      ARRAY['Authentication & Role Access', 'Medicine Inventory & Expiry Alerts', 'Sales & Billing', 'Supplier Management', 'Reporting Dashboard'],
      'Web dashboard, REST API, PostgreSQL schema, QA test report.',
      'React, Node.js, PostgreSQL',
      CURRENT_DATE + INTERVAL '35 days', 'HIGH', 'APPROVED'),
    (v_req2_id, v_company_id, v_proj2_id, v_client2_id, v_client_u2, NULL,
      'Multi-Branch POS Sync & Forecasting',
      'Enable nightly POS reconciliation and low-stock prediction across 15 retail outlets.',
      'Eliminate manual spreadsheet consolidation.',
      ARRAY['POS Webhook Ingestion', 'Branch Performance Charts', 'CSV/PDF Export'],
      'Analytics module and automated report scheduler.',
      'React, Express, Supabase',
      CURRENT_DATE + INTERVAL '45 days', 'MEDIUM', 'SUBMITTED')
  ON CONFLICT (id) DO NOTHING;

  -- 10. Milestones
  INSERT INTO public.milestones (id, company_id, project_id, title, description, due_date, status, approved_by)
  VALUES
    (v_ms1_id, v_company_id, v_proj1_id, 'Phase 1: Auth & Medicine Catalog', 'Core authentication and medicine master CRUD.', CURRENT_DATE + INTERVAL '10 days', 'IN_PROGRESS', NULL),
    (v_ms2_id, v_company_id, v_proj1_id, 'Phase 2: Inventory & Billing',      'Stock batch tracking, billing invoices, and QA sign-off.', CURRENT_DATE + INTERVAL '30 days', 'PENDING', NULL)
  ON CONFLICT (id) DO NOTHING;

  -- 11. Tickets
  INSERT INTO public.tickets (id, company_id, project_id, team_id, milestone_id, assigned_to, created_by, title, description, ticket_type, priority, status, start_date, deadline, estimated_hours, actual_hours, completed_at)
  VALUES
    (v_tkt1_id, v_company_id, v_proj1_id, v_team_be_id, v_ms1_id, v_dev2_id, v_pm1_id, 'Design Medicine & Batch Inventory API', 'Create REST endpoints and validation for medicine CRUD and expiry batch tracking.', 'FEATURE', 'HIGH', 'DONE', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '2 days', 12, 11, NOW() - INTERVAL '3 days'),
    (v_tkt2_id, v_company_id, v_proj1_id, v_team_fe_id, v_ms1_id, v_dev1_id, v_head_fe_id, 'Build Pharmacy Inventory DataTable UI', 'Implement searchable, paginated medicine inventory view with expiry badges.', 'FEATURE', 'HIGH', 'IN_REVIEW', CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE + INTERVAL '2 days', 10, 9, NULL),
    (v_tkt3_id, v_company_id, v_proj1_id, v_team_be_id, v_ms2_id, v_dev3_id, v_head_be_id, 'Implement Sales & Billing Invoice Service', 'Generate itemized pharmacy invoices and deduct stock atomically.', 'FEATURE', 'CRITICAL', 'IN_PROGRESS', CURRENT_DATE - INTERVAL '3 days', CURRENT_DATE + INTERVAL '5 days', 16, 6, NULL),
    (v_tkt4_id, v_company_id, v_proj1_id, v_team_qa_id, v_ms1_id, v_dev4_id, v_head_qa_id, 'Verify Inventory RBAC & Validation Tests', 'Write API contract tests verifying unauthorized roles cannot modify stock.', 'TESTING', 'HIGH', 'TODO', CURRENT_DATE, CURRENT_DATE + INTERVAL '6 days', 8, 0, NULL),
    (v_tkt5_id, v_company_id, v_proj1_id, v_team_fe_id, v_ms2_id, v_dev1_id, v_pm1_id, 'Supplier Purchase Order Form', 'Frontend workflow for creating and tracking supplier restock orders.', 'FEATURE', 'MEDIUM', 'BACKLOG', NULL, CURRENT_DATE + INTERVAL '14 days', 10, 0, NULL),
    (v_tkt6_id, v_company_id, v_proj1_id, v_team_be_id, v_ms1_id, v_dev2_id, v_pm1_id, 'Fix Batch Expiry Timezone Offset Bug', 'Ensure expiry date comparison uses UTC midnight consistently.', 'BUG', 'HIGH', 'DONE', CURRENT_DATE - INTERVAL '8 days', CURRENT_DATE - INTERVAL '4 days', 4, 4, NOW() - INTERVAL '5 days')
  ON CONFLICT (id) DO NOTHING;

  -- 12. Progress Updates
  INSERT INTO public.progress_updates (company_id, ticket_id, developer_id, summary, percent_complete, hours_logged, update_date)
  VALUES
    (v_company_id, v_tkt3_id, v_dev3_id, 'Completed invoice schema and tax calculation helper; integrating stock deduction.', 45, 6.0, CURRENT_DATE),
    (v_company_id, v_tkt2_id, v_dev1_id, 'Finished responsive inventory table and submitted for Team Head review.', 100, 9.0, CURRENT_DATE - INTERVAL '1 day');

  -- 13. Reviews
  INSERT INTO public.reviews (company_id, ticket_id, submitted_by, reviewer_id, review_level, decision, comments, submission_notes, reviewed_at)
  VALUES
    (v_company_id, v_tkt1_id, v_dev2_id, v_head_be_id, 1, 'APPROVED', 'Clean validation and indexing on expiry_date.', 'All endpoints verified locally.', NOW() - INTERVAL '3 days'),
    (v_company_id, v_tkt2_id, v_dev1_id, NULL,         1, 'PENDING',  '', 'Ready for UI & accessibility review.', NULL);

  -- 14. Notifications
  INSERT INTO public.notifications (company_id, user_id, event_type, title, message, entity_type, entity_id)
  VALUES
    (v_company_id, v_head_fe_id, 'REVIEW_REQUESTED', 'Ticket Ready for Review', 'Hamza Khan submitted "Build Pharmacy Inventory DataTable UI" for Level 1 review.', 'ticket', v_tkt2_id),
    (v_company_id, v_pm2_id,     'REQUIREMENT_SUBMITTED', 'New Client Requirement', 'FinPulse Retail Group submitted "Multi-Branch POS Sync & Forecasting".', 'requirement', v_req2_id);
END $$;
