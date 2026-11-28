"""Environment authorization, verification challenges and attempts."""
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("""
        CREATE TABLE website_verification_challenges (
            id uuid PRIMARY KEY,
            workspace_id uuid NOT NULL REFERENCES workspaces ON DELETE CASCADE,
            project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
            environment_id uuid NOT NULL REFERENCES project_environments ON DELETE CASCADE,
            created_by uuid REFERENCES profiles ON DELETE SET NULL,
            verification_method text NOT NULL CHECK (verification_method IN ('dns','meta','file')),
            token_hash varchar(64) NOT NULL UNIQUE,
            normalized_origin text NOT NULL,
            status text NOT NULL CHECK (status IN ('pending','verified','expired','revoked')),
            expires_at timestamptz NOT NULL,
            verified_at timestamptz,
            revoked_at timestamptz,
            created_at timestamptz NOT NULL DEFAULT now(),
            updated_at timestamptz NOT NULL DEFAULT now()
        )
    """)
    op.execute("""
        CREATE TABLE website_verification_attempts (
            id uuid PRIMARY KEY,
            challenge_id uuid NOT NULL REFERENCES website_verification_challenges ON DELETE CASCADE,
            environment_id uuid NOT NULL REFERENCES project_environments ON DELETE CASCADE,
            attempted_by uuid REFERENCES profiles ON DELETE SET NULL,
            verification_method text NOT NULL CHECK (verification_method IN ('dns','meta','file')),
            status text NOT NULL CHECK (status IN ('running','verified','failed','cancelled')),
            error_code text, safe_error_message text,
            duration_ms integer CHECK (duration_ms >= 0),
            request_id varchar(100), created_at timestamptz NOT NULL DEFAULT now()
        )
    """)
    op.execute("""
        ALTER TABLE project_environments
            DROP CONSTRAINT project_environments_verification_status_check,
            ADD CONSTRAINT project_environments_verification_status_check
                CHECK (verification_status IN ('unverified','pending','verified','failed','expired','revoked')),
            ADD COLUMN verification_method text CHECK (verification_method IN ('dns','meta','file')),
            ADD COLUMN verification_expires_at timestamptz,
            ADD COLUMN last_verification_attempt_at timestamptz,
            ADD COLUMN active_verification_id uuid REFERENCES website_verification_challenges ON DELETE SET NULL,
            ADD COLUMN authorized_by uuid REFERENCES profiles ON DELETE SET NULL,
            ADD COLUMN authorized_origin text,
            ADD COLUMN authorization_confirmed_at timestamptz,
            ADD COLUMN authorization_terms_version text,
            ADD COLUMN authorization_revoked_at timestamptz
    """)
    # Step 5 had no trusted verifier. Clear any manually seeded verification.
    op.execute("UPDATE project_environments SET verification_status='unverified', verified_at=NULL WHERE verification_status='verified'")
    op.execute("CREATE INDEX ix_verification_challenge_environment ON website_verification_challenges (environment_id, created_at DESC, id)")
    op.execute("CREATE INDEX ix_verification_attempt_environment ON website_verification_attempts (environment_id, created_at DESC, id)")
    op.execute("CREATE INDEX ix_verification_attempt_challenge ON website_verification_attempts (challenge_id)")
    op.execute("CREATE INDEX ix_verification_challenge_workspace ON website_verification_challenges (workspace_id, created_at)")
    op.execute("CREATE TRIGGER update_verification_challenge BEFORE UPDATE ON website_verification_challenges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()")
    for table in ("website_verification_challenges", "website_verification_attempts"):
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")


def downgrade():
    op.execute("UPDATE project_environments SET verification_status='unverified', verified_at=NULL")
    op.execute("ALTER TABLE project_environments DROP CONSTRAINT project_environments_verification_status_check")
    op.execute("""ALTER TABLE project_environments ADD CONSTRAINT project_environments_verification_status_check
               CHECK (verification_status IN ('unverified','pending','verified','failed','expired'))""")
    for column in ("verification_method", "verification_expires_at", "last_verification_attempt_at",
                   "active_verification_id", "authorized_by", "authorized_origin", "authorization_confirmed_at",
                   "authorization_terms_version", "authorization_revoked_at"):
        op.drop_column("project_environments", column)
    op.drop_table("website_verification_attempts")
    op.drop_table("website_verification_challenges")
