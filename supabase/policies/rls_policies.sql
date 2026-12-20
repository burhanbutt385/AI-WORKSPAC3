-- ============================================================
-- rls_policies.sql
-- Row Level Security policies for all 21 AI Workspace tables
-- ============================================================

-- Helper functions (SECURITY DEFINER avoids recursive RLS lookups on profiles)
CREATE OR REPLACE FUNCTION public.current_user_company_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_client_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.clients WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.can_access_project(target_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.projects p
    WHERE p.id = target_project_id
      AND p.company_id = public.current_user_company_id()
      AND (
        public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
        OR (
          public.current_user_role() = 'CLIENT'
          AND p.client_id = public.current_client_id()
        )
        OR (
          public.current_user_role() IN ('TEAM_HEAD', 'DEVELOPER')
          AND EXISTS (
            SELECT 1
            FROM public.project_teams pt
            JOIN public.teams t ON t.id = pt.team_id
            LEFT JOIN public.team_members tm ON tm.team_id = t.id
            WHERE pt.project_id = p.id
              AND (t.team_head_id = auth.uid() OR tm.developer_id = auth.uid())
          )
        )
      )
  );
$$;

-- Enable RLS on all 21 tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirement_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 1. companies
CREATE POLICY companies_select_own ON public.companies
  FOR SELECT USING (id = public.current_user_company_id());

CREATE POLICY companies_admin_update ON public.companies
  FOR UPDATE USING (
    id = public.current_user_company_id()
    AND public.current_user_role() = 'ADMIN'
  );

-- 2. profiles
CREATE POLICY profiles_select_company ON public.profiles
  FOR SELECT USING (company_id = public.current_user_company_id());

CREATE POLICY profiles_update_self_or_admin ON public.profiles
  FOR UPDATE USING (
    company_id = public.current_user_company_id()
    AND (id = auth.uid() OR public.current_user_role() = 'ADMIN')
  );

-- 3. clients
CREATE POLICY clients_select_policy ON public.clients
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD', 'DEVELOPER')
      OR user_id = auth.uid()
    )
  );

CREATE POLICY clients_manage_policy ON public.clients
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 4. teams
CREATE POLICY teams_select_company ON public.teams
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() <> 'CLIENT'
  );

CREATE POLICY teams_admin_manage ON public.teams
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() = 'ADMIN'
  );

-- 5. team_members
CREATE POLICY team_members_select_company ON public.team_members
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() <> 'CLIENT'
  );

CREATE POLICY team_members_manage ON public.team_members
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'TEAM_HEAD')
  );

-- 6. projects
CREATE POLICY projects_select_policy ON public.projects
  FOR SELECT USING (public.can_access_project(id));

CREATE POLICY projects_manage_policy ON public.projects
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 7. project_teams
CREATE POLICY project_teams_select_policy ON public.project_teams
  FOR SELECT USING (public.can_access_project(project_id));

CREATE POLICY project_teams_manage_policy ON public.project_teams
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 8. requirements
CREATE POLICY requirements_select_policy ON public.requirements
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD', 'DEVELOPER')
      OR (public.current_user_role() = 'CLIENT' AND client_id = public.current_client_id())
    )
  );

CREATE POLICY requirements_insert_policy ON public.requirements
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
      OR (public.current_user_role() = 'CLIENT' AND client_id = public.current_client_id())
    )
  );

CREATE POLICY requirements_update_policy ON public.requirements
  FOR UPDATE USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 9. requirement_attachments
CREATE POLICY req_attachments_select_policy ON public.requirement_attachments
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND EXISTS (
      SELECT 1 FROM public.requirements r
      WHERE r.id = requirement_id
        AND (
          public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD', 'DEVELOPER')
          OR (public.current_user_role() = 'CLIENT' AND r.client_id = public.current_client_id())
        )
    )
  );

CREATE POLICY req_attachments_insert_policy ON public.requirement_attachments
  FOR INSERT WITH CHECK (company_id = public.current_user_company_id());

-- 10. milestones
CREATE POLICY milestones_select_policy ON public.milestones
  FOR SELECT USING (public.can_access_project(project_id));

CREATE POLICY milestones_manage_policy ON public.milestones
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 11. tickets
CREATE POLICY tickets_select_policy ON public.tickets
  FOR SELECT USING (public.can_access_project(project_id));

CREATE POLICY tickets_insert_policy ON public.tickets
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD')
  );

CREATE POLICY tickets_update_policy ON public.tickets
  FOR UPDATE USING (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD')
      OR (public.current_user_role() = 'DEVELOPER' AND assigned_to = auth.uid())
    )
  );

-- 12. ticket_comments (Clients cannot see internal team discussions)
CREATE POLICY ticket_comments_select_policy ON public.ticket_comments
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND public.can_access_project(t.project_id)
        AND (public.current_user_role() <> 'CLIENT' OR is_internal = FALSE)
    )
  );

CREATE POLICY ticket_comments_insert_policy ON public.ticket_comments
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND author_id = auth.uid()
    AND (public.current_user_role() <> 'CLIENT' OR is_internal = FALSE)
  );

-- 13. ticket_attachments
CREATE POLICY ticket_attachments_select_policy ON public.ticket_attachments
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id AND public.can_access_project(t.project_id)
    )
  );

CREATE POLICY ticket_attachments_insert_policy ON public.ticket_attachments
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND public.current_user_role() <> 'CLIENT'
  );

-- 14. ticket_activity_logs
CREATE POLICY ticket_activity_select_policy ON public.ticket_activity_logs
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() <> 'CLIENT'
  );

-- 15. progress_updates
CREATE POLICY progress_updates_select_policy ON public.progress_updates
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id AND public.can_access_project(t.project_id)
    )
  );

CREATE POLICY progress_updates_insert_policy ON public.progress_updates
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('DEVELOPER', 'TEAM_HEAD', 'PROJECT_MANAGER', 'ADMIN')
  );

-- 16. reviews
CREATE POLICY reviews_select_policy ON public.reviews
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() <> 'CLIENT'
  );

CREATE POLICY reviews_insert_policy ON public.reviews
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('DEVELOPER', 'TEAM_HEAD', 'PROJECT_MANAGER', 'ADMIN')
  );

CREATE POLICY reviews_update_policy ON public.reviews
  FOR UPDATE USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('TEAM_HEAD', 'PROJECT_MANAGER', 'ADMIN')
  );

-- 17. change_requests
CREATE POLICY change_requests_select_policy ON public.change_requests
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER', 'TEAM_HEAD', 'DEVELOPER')
      OR (public.current_user_role() = 'CLIENT' AND client_id = public.current_client_id())
    )
  );

CREATE POLICY change_requests_insert_policy ON public.change_requests
  FOR INSERT WITH CHECK (
    company_id = public.current_user_company_id()
    AND (
      public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
      OR (public.current_user_role() = 'CLIENT' AND client_id = public.current_client_id())
    )
  );

CREATE POLICY change_requests_update_policy ON public.change_requests
  FOR UPDATE USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );

-- 18. notifications
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- 19. ai_conversations
CREATE POLICY ai_conversations_own ON public.ai_conversations
  FOR ALL USING (user_id = auth.uid() AND company_id = public.current_user_company_id());

-- 20. ai_messages
CREATE POLICY ai_messages_own ON public.ai_messages
  FOR ALL USING (
    company_id = public.current_user_company_id()
    AND EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND c.user_id = auth.uid()
    )
  );

-- 21. activity_logs
CREATE POLICY activity_logs_admin_select ON public.activity_logs
  FOR SELECT USING (
    company_id = public.current_user_company_id()
    AND public.current_user_role() IN ('ADMIN', 'PROJECT_MANAGER')
  );
