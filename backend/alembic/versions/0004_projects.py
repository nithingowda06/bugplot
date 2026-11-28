"""Website projects, environments and configuration."""

from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None

CONFIG_TABLES = ("project_testing_preferences", "project_scopes", "project_notification_preferences")
TABLES = ("projects", "project_environments", "project_tags", *CONFIG_TABLES)


def upgrade():
    op.execute("""
        CREATE TABLE projects (
            id uuid PRIMARY KEY, workspace_id uuid NOT NULL REFERENCES workspaces ON DELETE CASCADE,
            created_by uuid REFERENCES profiles ON DELETE SET NULL, creation_key uuid NOT NULL,
            name varchar(120) NOT NULL, slug varchar(100) NOT NULL, website_url text NOT NULL,
            normalized_url text NOT NULL, description text, application_type varchar(24) NOT NULL
                CHECK (application_type IN ('saas','ecommerce','business','portfolio','web','admin','api','education','other')),
            avatar_url text, status varchar(16) NOT NULL DEFAULT 'active',
            authorization_declared_at timestamptz NOT NULL DEFAULT now(), authorization_terms_version varchar(40) NOT NULL,
            archived_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
            UNIQUE (workspace_id, slug), UNIQUE (workspace_id, created_by, creation_key),
            CHECK ((status='active' AND archived_at IS NULL) OR (status='archived' AND archived_at IS NOT NULL))
        )
    """)
    op.execute("""
        CREATE TABLE project_environments (
            id uuid PRIMARY KEY, project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
            name varchar(120) NOT NULL, environment_type varchar(16) NOT NULL
                CHECK (environment_type IN ('development','staging','production','preview','qa','other')),
            base_url text NOT NULL, normalized_base_url text NOT NULL, normalized_origin text NOT NULL,
            description text, is_default boolean NOT NULL DEFAULT false, status varchar(16) NOT NULL DEFAULT 'active',
            verification_status varchar(16) NOT NULL DEFAULT 'unverified'
                CHECK (verification_status IN ('unverified','pending','verified','failed','expired')),
            verified_at timestamptz, archived_at timestamptz,
            created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
            CHECK ((status='active' AND archived_at IS NULL)
                OR (status='archived' AND archived_at IS NOT NULL AND NOT is_default)),
            CHECK (verification_status <> 'verified' OR verified_at IS NOT NULL)
        )
    """)
    op.execute("CREATE UNIQUE INDEX uq_project_active_default ON project_environments (project_id) WHERE status='active' AND is_default")
    op.execute("CREATE UNIQUE INDEX uq_project_environment_name ON project_environments (project_id, lower(name))")
    op.execute("CREATE INDEX ix_environments_project_status ON project_environments (project_id, status, environment_type)")
    op.execute("CREATE INDEX ix_projects_workspace_updated ON projects (workspace_id, updated_at DESC, id)")
    op.execute("CREATE INDEX ix_projects_workspace_created ON projects (workspace_id, created_at DESC, id)")
    op.execute("CREATE INDEX ix_projects_workspace_name ON projects (workspace_id, lower(name), id)")
    op.execute("""
        CREATE TABLE project_tags (
            id uuid PRIMARY KEY, project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
            name varchar(40) NOT NULL, normalized_name varchar(120) NOT NULL,
            created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(project_id, normalized_name)
        )
    """)
    op.execute("CREATE INDEX ix_activity_project_history ON activity_logs (workspace_id, resource_id, created_at DESC, id) WHERE resource_type = 'project'")
    for table in CONFIG_TABLES:
        op.execute(f"""
            CREATE TABLE {table} (
                id uuid PRIMARY KEY, project_id uuid NOT NULL UNIQUE REFERENCES projects ON DELETE CASCADE,
                configuration jsonb NOT NULL CHECK (jsonb_typeof(configuration) = 'object'),
                created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
            )
        """)
    op.execute("ALTER TABLE onboarding_progress ADD COLUMN website_project_id uuid REFERENCES projects ON DELETE SET NULL")
    op.execute("ALTER TABLE onboarding_progress ADD COLUMN website_discarded_at timestamptz")
    for table in TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
        if table != "project_tags":
            op.execute(f"""CREATE TRIGGER update_{table}_updated_at BEFORE UPDATE ON {table}
                        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()""")


def downgrade():
    op.execute("DROP INDEX IF EXISTS ix_activity_project_history")
    op.drop_column("onboarding_progress", "website_discarded_at")
    op.drop_column("onboarding_progress", "website_project_id")
    for table in reversed(TABLES):
        op.drop_table(table)
