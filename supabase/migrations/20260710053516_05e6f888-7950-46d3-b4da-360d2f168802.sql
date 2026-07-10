
-- =====================================================================
-- ENUMS
-- =====================================================================
CREATE TYPE public.app_role AS ENUM (
  'tech_admin', 'main_pastor', 'branch_pastor',
  'cell_group_leader', 'youth_leader', 'ops_staff',
  'finance_admin', 'member'
);

CREATE TYPE public.account_status AS ENUM (
  'pending', 'active', 'suspended', 'deactivated'
);

CREATE TYPE public.branch_type AS ENUM ('main', 'daughter');

CREATE TYPE public.event_type AS ENUM (
  'sunday_service', 'midweek_prayer', 'cell_group', 'sunday_school',
  'youth_meeting', 'special'
);

CREATE TYPE public.leadership_request_status AS ENUM ('pending','approved','rejected');
CREATE TYPE public.invitation_status AS ENUM ('pending','accepted','revoked','expired');

-- =====================================================================
-- CORE TABLES
-- =====================================================================
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "org readable by authenticated" ON public.organizations FOR SELECT TO authenticated USING (true);

CREATE TABLE public.branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  type public.branch_type NOT NULL,
  address text,
  established_date date,
  parent_branch_id uuid REFERENCES public.branches(id),
  color text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.branches TO authenticated;
GRANT ALL ON public.branches TO service_role;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "branches readable" ON public.branches FOR SELECT TO authenticated USING (true);

CREATE TABLE public.households (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.households TO authenticated;
GRANT ALL ON public.households TO service_role;
ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
CREATE POLICY "households readable" ON public.households FOR SELECT TO authenticated USING (true);

CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  address text,
  date_of_birth date,
  household_id uuid REFERENCES public.households(id) ON DELETE SET NULL,
  home_branch_id uuid NOT NULL REFERENCES public.branches(id),
  contact_type text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  primary_status text,
  joined_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contacts_home_branch_idx ON public.contacts(home_branch_id);
CREATE INDEX contacts_user_idx ON public.contacts(user_id);
CREATE INDEX contacts_tags_idx ON public.contacts USING gin(tags);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contacts TO authenticated;
GRANT ALL ON public.contacts TO service_role;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.contact_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  changed_by uuid REFERENCES auth.users(id)
);
GRANT SELECT, INSERT ON public.contact_status_history TO authenticated;
GRANT ALL ON public.contact_status_history TO service_role;
ALTER TABLE public.contact_status_history ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- AUTH-RELATED TABLES: profiles, user_roles, invitations, requests, audit
-- =====================================================================
CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  home_branch_id uuid REFERENCES public.branches(id),
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  status public.account_status NOT NULL DEFAULT 'pending',
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  scope_type text,              -- 'branch' | 'cell_group' | null (global)
  scope_id uuid,                -- branch id or cell-group id
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  UNIQUE(user_id, role, scope_type, scope_id)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.leadership_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_role public.app_role NOT NULL,
  requested_branch_id uuid REFERENCES public.branches(id),
  note text,
  status public.leadership_request_status NOT NULL DEFAULT 'pending',
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.leadership_requests TO authenticated;
GRANT ALL ON public.leadership_requests TO service_role;
ALTER TABLE public.leadership_requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  role public.app_role NOT NULL,
  scope_type text,
  scope_id uuid,
  home_branch_id uuid REFERENCES public.branches(id),
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24),'hex'),
  status public.invitation_status NOT NULL DEFAULT 'pending',
  invited_by uuid REFERENCES auth.users(id),
  accepted_by uuid REFERENCES auth.users(id),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.invitations TO authenticated;
GRANT SELECT ON public.invitations TO anon;  -- token lookup at signup
GRANT ALL ON public.invitations TO service_role;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  target_user_id uuid REFERENCES auth.users(id),
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- EVENTS
-- =====================================================================
CREATE TABLE public.event_series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  type public.event_type NOT NULL,
  owner_branch_id uuid NOT NULL REFERENCES public.branches(id),
  recurrence_rule text,
  default_location text,
  default_leader_contact_id uuid REFERENCES public.contacts(id),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_series TO authenticated;
GRANT ALL ON public.event_series TO service_role;
ALTER TABLE public.event_series ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  event_series_id uuid REFERENCES public.event_series(id) ON DELETE SET NULL,
  name text NOT NULL,
  type public.event_type NOT NULL,
  owner_branch_id uuid NOT NULL REFERENCES public.branches(id),
  start_at timestamptz NOT NULL,
  end_at timestamptz NOT NULL,
  location text,
  capacity int,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX events_owner_branch_idx ON public.events(owner_branch_id);
CREATE INDEX events_start_at_idx ON public.events(start_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'registered',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(event_id, contact_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.registrations TO authenticated;
GRANT ALL ON public.registrations TO service_role;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  checked_in_by uuid REFERENCES auth.users(id),
  method text NOT NULL DEFAULT 'kiosk',
  home_branch_id uuid NOT NULL REFERENCES public.branches(id),
  UNIQUE(event_id, contact_id)
);
CREATE INDEX attendance_event_idx ON public.attendance(event_id);
CREATE INDEX attendance_home_branch_idx ON public.attendance(home_branch_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.giving (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  event_id uuid REFERENCES public.events(id) ON DELETE SET NULL,
  branch_id uuid NOT NULL REFERENCES public.branches(id),
  amount numeric(12,2) NOT NULL,
  fund text NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX giving_branch_idx ON public.giving(branch_id);
CREATE INDEX giving_date_idx ON public.giving(date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.giving TO authenticated;
GRANT ALL ON public.giving TO service_role;
ALTER TABLE public.giving ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.serving_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  event_id uuid REFERENCES public.events(id) ON DELETE CASCADE,
  event_series_id uuid REFERENCES public.event_series(id) ON DELETE CASCADE,
  role text NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.serving_assignments TO authenticated;
GRANT ALL ON public.serving_assignments TO service_role;
ALTER TABLE public.serving_assignments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.care_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  branch_id uuid NOT NULL REFERENCES public.branches(id),
  staff_user_id uuid REFERENCES auth.users(id),
  staff_contact_id uuid REFERENCES public.contacts(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  category text NOT NULL,
  notes text NOT NULL,
  sensitive boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.care_interactions TO authenticated;
GRANT ALL ON public.care_interactions TO service_role;
ALTER TABLE public.care_interactions ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- SECURITY DEFINER HELPERS
-- =====================================================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_tech_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT public.has_role(_user_id, 'tech_admin') $$;

CREATE OR REPLACE FUNCTION public.is_main_pastor(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT public.has_role(_user_id, 'main_pastor') $$;

CREATE OR REPLACE FUNCTION public.is_finance(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT public.has_role(_user_id, 'finance_admin') $$;

CREATE OR REPLACE FUNCTION public.is_youth_leader(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT public.has_role(_user_id, 'youth_leader') $$;

-- Branches this user can see (branch_pastor scope, or all if global role)
CREATE OR REPLACE FUNCTION public.can_see_branch(_user_id uuid, _branch_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    public.is_tech_admin(_user_id)
    OR public.is_main_pastor(_user_id)
    OR public.is_finance(_user_id)
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id
        AND scope_type = 'branch'
        AND scope_id = _branch_id
    )
$$;

CREATE OR REPLACE FUNCTION public.account_active(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = _user_id AND status = 'active') $$;

-- =====================================================================
-- RLS POLICIES
-- =====================================================================

-- profiles
CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()));
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "profiles insert self" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- user_roles
CREATE POLICY "user_roles self read" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()));

-- leadership_requests
CREATE POLICY "requests self" ON public.leadership_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()));
CREATE POLICY "requests insert self" ON public.leadership_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- invitations
CREATE POLICY "invitations admin read" ON public.invitations FOR SELECT TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()));
CREATE POLICY "invitations anon token lookup" ON public.invitations FOR SELECT TO anon USING (true);
CREATE POLICY "invitations admin insert" ON public.invitations FOR INSERT TO authenticated
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()));

-- audit_log
CREATE POLICY "audit tech admin read" ON public.audit_log FOR SELECT TO authenticated
  USING (public.is_tech_admin(auth.uid()));

-- contacts
CREATE POLICY "contacts read scope" ON public.contacts FOR SELECT TO authenticated
  USING (
    public.can_see_branch(auth.uid(), home_branch_id)
    OR (public.is_youth_leader(auth.uid()) AND 'Youth' = ANY(tags))
    OR user_id = auth.uid()
  );
CREATE POLICY "contacts write scope" ON public.contacts FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), home_branch_id))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), home_branch_id));

-- contact_status_history
CREATE POLICY "history read scope" ON public.contact_status_history FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.contacts c WHERE c.id = contact_id
    AND (public.can_see_branch(auth.uid(), c.home_branch_id) OR (public.is_youth_leader(auth.uid()) AND 'Youth' = ANY(c.tags)))));

-- events
CREATE POLICY "events read scope" ON public.events FOR SELECT TO authenticated
  USING (
    public.can_see_branch(auth.uid(), owner_branch_id)
    OR (public.is_youth_leader(auth.uid()) AND type = 'youth_meeting')
  );
CREATE POLICY "events write scope" ON public.events FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), owner_branch_id))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), owner_branch_id));

-- event_series
CREATE POLICY "series read scope" ON public.event_series FOR SELECT TO authenticated
  USING (public.can_see_branch(auth.uid(), owner_branch_id) OR (public.is_youth_leader(auth.uid()) AND type='youth_meeting'));
CREATE POLICY "series write scope" ON public.event_series FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), owner_branch_id))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid()) OR public.can_see_branch(auth.uid(), owner_branch_id));

-- attendance
CREATE POLICY "attendance read scope" ON public.attendance FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND (
      public.can_see_branch(auth.uid(), e.owner_branch_id)
      OR (public.is_youth_leader(auth.uid()) AND e.type = 'youth_meeting')
    ))
    OR public.can_see_branch(auth.uid(), home_branch_id)
  );
CREATE POLICY "attendance write scope" ON public.attendance FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND public.can_see_branch(auth.uid(), e.owner_branch_id)))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND public.can_see_branch(auth.uid(), e.owner_branch_id)));

-- registrations
CREATE POLICY "regs read scope" ON public.registrations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND public.can_see_branch(auth.uid(), e.owner_branch_id)));
CREATE POLICY "regs write scope" ON public.registrations FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND public.can_see_branch(auth.uid(), e.owner_branch_id)))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND public.can_see_branch(auth.uid(), e.owner_branch_id)));

-- giving
CREATE POLICY "giving read scope" ON public.giving FOR SELECT TO authenticated
  USING (public.is_finance(auth.uid()) OR public.can_see_branch(auth.uid(), branch_id));
CREATE POLICY "giving write scope" ON public.giving FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_finance(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR public.can_see_branch(auth.uid(), branch_id))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_finance(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR public.can_see_branch(auth.uid(), branch_id));

-- serving_assignments
CREATE POLICY "serving read" ON public.serving_assignments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.contacts c WHERE c.id = contact_id AND public.can_see_branch(auth.uid(), c.home_branch_id)));
CREATE POLICY "serving write" ON public.serving_assignments FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.contacts c WHERE c.id = contact_id AND public.can_see_branch(auth.uid(), c.home_branch_id)))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR EXISTS (SELECT 1 FROM public.contacts c WHERE c.id = contact_id AND public.can_see_branch(auth.uid(), c.home_branch_id)));

-- care_interactions — pastors only
CREATE POLICY "care read" ON public.care_interactions FOR SELECT TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR (public.can_see_branch(auth.uid(), branch_id)
        AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'branch_pastor')));
CREATE POLICY "care write" ON public.care_interactions FOR ALL TO authenticated
  USING (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR (public.can_see_branch(auth.uid(), branch_id)
        AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'branch_pastor')))
  WITH CHECK (public.is_tech_admin(auth.uid()) OR public.is_main_pastor(auth.uid())
    OR (public.can_see_branch(auth.uid(), branch_id)
        AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'branch_pastor')));

-- =====================================================================
-- updated_at trigger
-- =====================================================================
CREATE OR REPLACE FUNCTION public.tg_set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER contacts_updated BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =====================================================================
-- Auth signup handler: auto-create profile
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  org_id uuid;
  branch_id uuid;
  requested_role text;
  requested_branch uuid;
  full_name_val text;
  phone_val text;
  needs_review boolean := false;
BEGIN
  SELECT id INTO org_id FROM public.organizations LIMIT 1;
  full_name_val := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  phone_val := NEW.raw_user_meta_data->>'phone';
  branch_id := NULLIF(NEW.raw_user_meta_data->>'home_branch_id','')::uuid;
  requested_role := NEW.raw_user_meta_data->>'requested_role';
  requested_branch := NULLIF(NEW.raw_user_meta_data->>'requested_branch_id','')::uuid;

  IF requested_role IS NOT NULL AND requested_role <> 'member' THEN
    needs_review := true;
  END IF;

  INSERT INTO public.profiles(user_id, organization_id, full_name, email, phone, home_branch_id, status)
  VALUES (NEW.id, org_id, full_name_val, NEW.email, phone_val, branch_id,
    CASE WHEN needs_review THEN 'pending' ELSE 'active' END);

  IF NOT needs_review THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'member');
  ELSE
    INSERT INTO public.leadership_requests(user_id, requested_role, requested_branch_id, note)
    VALUES (NEW.id, requested_role::public.app_role, requested_branch, NEW.raw_user_meta_data->>'note');
  END IF;

  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
