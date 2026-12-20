-- ============================================================
-- 004_reviews_progress_changes.sql
-- Progress updates, two-level reviews, and change requests
-- ============================================================

-- 15. Progress Updates
CREATE TABLE IF NOT EXISTS public.progress_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  developer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  summary TEXT NOT NULL,
  percent_complete INTEGER NOT NULL DEFAULT 0 CHECK (percent_complete >= 0 AND percent_complete <= 100),
  hours_logged NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (hours_logged >= 0),
  blockers TEXT DEFAULT '',
  update_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_progress_updates_company_id ON public.progress_updates(company_id);
CREATE INDEX IF NOT EXISTS idx_progress_updates_ticket_id ON public.progress_updates(ticket_id);
CREATE INDEX IF NOT EXISTS idx_progress_updates_developer_id ON public.progress_updates(developer_id);
CREATE INDEX IF NOT EXISTS idx_progress_updates_date ON public.progress_updates(update_date);

-- 16. Reviews (Level 1 = TEAM_HEAD, Level 2 = PROJECT_MANAGER)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  submitted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_level INTEGER NOT NULL DEFAULT 1 CHECK (review_level IN (1, 2)),
  decision TEXT NOT NULL DEFAULT 'PENDING' CHECK (decision IN ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED')),
  comments TEXT DEFAULT '',
  submission_notes TEXT DEFAULT '',
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_company_id ON public.reviews(company_id);
CREATE INDEX IF NOT EXISTS idx_reviews_ticket_id ON public.reviews(ticket_id);
CREATE INDEX IF NOT EXISTS idx_reviews_decision ON public.reviews(decision);

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 17. Change Requests
CREATE TABLE IF NOT EXISTS public.change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  submitted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'IMPLEMENTED')),
  manager_notes TEXT DEFAULT '',
  ai_impact_analysis JSONB,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_change_requests_company_id ON public.change_requests(company_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_project_id ON public.change_requests(project_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_client_id ON public.change_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_status ON public.change_requests(status);

CREATE TRIGGER trg_change_requests_updated_at
  BEFORE UPDATE ON public.change_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
