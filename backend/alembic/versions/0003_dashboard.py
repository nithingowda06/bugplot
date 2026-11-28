"""Workspace lifecycle, activity, notifications and UI preferences."""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade():
    statements = (
        """ALTER TABLE workspaces
           ADD COLUMN avatar_url text,
           ADD COLUMN timezone varchar(64) NOT NULL DEFAULT 'UTC',
           ADD COLUMN status varchar(16) NOT NULL DEFAULT 'active',
           ADD COLUMN archived_at timestamptz,
           ADD COLUMN creation_key uuid,
           ADD COLUMN default_testing_preferences jsonb NOT NULL DEFAULT '{}',
           ADD CONSTRAINT ck_workspace_status CHECK (
               (status = 'active' AND archived_at IS NULL) OR
               (status = 'archived' AND archived_at IS NOT NULL)
           ),
           ADD CONSTRAINT uq_workspace_creation_key UNIQUE (owner_id, creation_key)""",
        """ALTER TABLE workspace_members ADD CONSTRAINT ck_workspace_role
           CHECK (role IN ('owner', 'admin', 'member', 'viewer'))""",
        """CREATE TABLE user_preferences (
           id uuid PRIMARY KEY, user_id uuid NOT NULL UNIQUE REFERENCES profiles ON DELETE CASCADE,
           active_workspace_id uuid REFERENCES workspaces ON DELETE SET NULL,
           default_workspace_id uuid REFERENCES workspaces ON DELETE SET NULL,
           theme varchar(12) NOT NULL DEFAULT 'system' CHECK (theme IN ('light','dark','system')),
           timezone varchar(64) NOT NULL DEFAULT 'UTC',
           sidebar_collapsed boolean NOT NULL DEFAULT false,
           getting_started_dismissed boolean NOT NULL DEFAULT false,
           notification_preferences jsonb NOT NULL DEFAULT '{}',
           created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
        )""",
        """CREATE TABLE activity_logs (
           id uuid PRIMARY KEY, workspace_id uuid REFERENCES workspaces ON DELETE SET NULL,
           actor_user_id uuid REFERENCES profiles ON DELETE SET NULL,
           event_type varchar(50) NOT NULL, resource_type varchar(50) NOT NULL, resource_id uuid NOT NULL,
           metadata jsonb NOT NULL DEFAULT '{}', request_id varchar(100),
           created_at timestamptz NOT NULL DEFAULT now()
        )""",
        """CREATE TABLE notifications (
           id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
           workspace_id uuid REFERENCES workspaces ON DELETE SET NULL, type varchar(50) NOT NULL,
           title varchar(150) NOT NULL, message text NOT NULL, action_url text,
           metadata jsonb NOT NULL DEFAULT '{}', read_at timestamptz,
           created_at timestamptz NOT NULL DEFAULT now()
        )""",
        "CREATE INDEX ix_activity_workspace_date ON activity_logs (workspace_id, created_at DESC, id)",
        "CREATE INDEX ix_notification_user_date ON notifications (user_id, created_at DESC, id)",
        "CREATE INDEX ix_notification_unread ON notifications (user_id) WHERE read_at IS NULL",
        """CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
           FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()""",
    )
    for statement in statements:
        op.execute(statement)
    # All workspace-domain access goes through the authenticated FastAPI service.
    for table in ("workspaces", "workspace_members", "onboarding_progress",
                  "user_testing_preferences", "user_preferences", "activity_logs", "notifications"):
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
    op.execute("""
        DO $$
        BEGIN
            IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
                REVOKE UPDATE ON profiles FROM authenticated;
            END IF;
            IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
                REVOKE UPDATE ON profiles FROM anon;
            END IF;
        END $$;
    """)

    op.execute("""
        CREATE FUNCTION public.notify_profile_created() RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
        AS $$
        BEGIN
            INSERT INTO public.notifications (id, user_id, type, title, message, action_url)
            VALUES (gen_random_uuid(), NEW.id, 'account.welcome', 'Welcome to BugPilot AI',
                    'Your account has been created.', '/dashboard');
            RETURN NEW;
        END
        $$;
    """)
    op.execute("""
        CREATE TRIGGER notify_profile_created AFTER INSERT ON public.profiles
        FOR EACH ROW EXECUTE FUNCTION public.notify_profile_created()
    """)
    op.execute("""
        CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
        AS $$
        BEGIN
            IF NEW.email IS NOT NULL THEN
                INSERT INTO public.profiles (id, email, full_name, avatar_url)
                VALUES (NEW.id, NEW.email,
                        left(coalesce(NEW.raw_user_meta_data->>'full_name',
                                      NEW.raw_user_meta_data->>'name'), 255),
                        left(NEW.raw_user_meta_data->>'avatar_url', 2048))
                ON CONFLICT (id) DO NOTHING;
            END IF;
            RETURN NEW;
        END
        $$;
    """)
    op.execute("""
        DO $$
        BEGIN
            IF to_regclass('auth.users') IS NOT NULL THEN
                DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
                CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
                FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
                IF NOT EXISTS (
                    SELECT FROM pg_constraint WHERE conrelid = 'public.profiles'::regclass
                    AND contype = 'f' AND confrelid = 'auth.users'::regclass
                ) THEN
                    ALTER TABLE public.profiles ADD CONSTRAINT fk_profiles_auth_user
                        FOREIGN KEY (id) REFERENCES auth.users (id) ON DELETE CASCADE NOT VALID;
                END IF;
                ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
                IF NOT EXISTS (SELECT FROM pg_policies WHERE schemaname = 'public'
                               AND tablename = 'profiles' AND policyname = 'Users can read own profile') THEN
                    CREATE POLICY "Users can read own profile" ON public.profiles
                        FOR SELECT USING (auth.uid() = id);
                END IF;
                INSERT INTO public.profiles (id, email, full_name, avatar_url)
                    SELECT id, email, left(coalesce(raw_user_meta_data->>'full_name',
                                                    raw_user_meta_data->>'name'), 255),
                           left(raw_user_meta_data->>'avatar_url', 2048)
                    FROM auth.users WHERE email IS NOT NULL
                    ON CONFLICT (id) DO NOTHING;
            END IF;
            IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated')
               AND to_regclass('auth.users') IS NOT NULL THEN
                GRANT SELECT ON public.profiles TO authenticated;
            END IF;
        END $$;
    """)

    op.execute("""
        CREATE FUNCTION public.log_workspace_membership() RETURNS trigger
        LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
        AS $$
        DECLARE
            member public.workspace_members%ROWTYPE;
            actor uuid;
        BEGIN
            IF TG_OP = 'DELETE' THEN
                member := OLD;
            ELSE
                member := NEW;
            END IF;
            IF TG_OP = 'INSERT' AND member.role = 'owner' THEN
                RETURN NULL;
            END IF;
            IF TG_OP = 'UPDATE' AND NEW.role IS NOT DISTINCT FROM OLD.role
               AND NEW.joined_at IS NOT DISTINCT FROM OLD.joined_at THEN
                RETURN NULL;
            END IF;
            IF NOT EXISTS (SELECT FROM public.workspaces WHERE id = member.workspace_id) THEN
                RETURN NULL;
            END IF;
            IF TG_OP = 'INSERT' THEN
                actor := member.invited_by;
            END IF;
            INSERT INTO public.activity_logs
                (id, workspace_id, actor_user_id, event_type, resource_type, resource_id, metadata)
            VALUES (gen_random_uuid(), member.workspace_id, actor, 'membership.changed',
                    'workspace_member', member.id,
                    jsonb_build_object('operation', lower(TG_OP), 'role', member.role));
            RETURN NULL;
        END
        $$;
    """)
    op.execute("""
        CREATE TRIGGER log_workspace_membership AFTER INSERT OR UPDATE OR DELETE ON public.workspace_members
        FOR EACH ROW EXECUTE FUNCTION public.log_workspace_membership()
    """)


def downgrade():
    op.execute("DROP TRIGGER IF EXISTS log_workspace_membership ON public.workspace_members")
    op.execute("DROP FUNCTION IF EXISTS public.log_workspace_membership()")
    for table in ("workspaces", "workspace_members", "onboarding_progress", "user_testing_preferences"):
        op.execute(f"ALTER TABLE {table} DISABLE ROW LEVEL SECURITY")
    op.execute("DROP TRIGGER IF EXISTS notify_profile_created ON public.profiles")
    op.execute("DROP FUNCTION IF EXISTS public.notify_profile_created()")
    for table in ("notifications", "activity_logs", "user_preferences"):
        op.drop_table(table)
    op.drop_constraint("ck_workspace_role", "workspace_members")
    op.drop_constraint("uq_workspace_creation_key", "workspaces")
    op.drop_constraint("ck_workspace_status", "workspaces")
    for column in ("avatar_url", "timezone", "status", "archived_at", "creation_key", "default_testing_preferences"):
        op.drop_column("workspaces", column)
