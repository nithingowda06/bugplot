"""Onboarding system - workspaces, onboarding progress, testing preferences

Revision ID: 0002
Revises: 0001
Create Date: 2024-01-15 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = '0002'
down_revision = '0001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Add new columns to profiles table
    op.add_column('profiles', sa.Column('professional_role', sa.String(100), nullable=True))
    op.add_column('profiles', sa.Column('custom_role', sa.String(100), nullable=True))
    op.add_column('profiles', sa.Column('experience_level', sa.String(50), nullable=True))

    # Create workspaces table
    op.create_table(
        'workspaces',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('slug', sa.String(100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('owner_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('settings', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['owner_id'], ['profiles.id'], ondelete='CASCADE'),
    )

    op.create_index('ix_workspaces_slug', 'workspaces', ['slug'], unique=True)
    op.create_index('ix_workspaces_owner_id', 'workspaces', ['owner_id'], unique=False)

    # Create workspace_members table
    op.create_table(
        'workspace_members',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('workspace_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('role', sa.String(50), nullable=False, server_default='member'),
        sa.Column('invited_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('invited_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('joined_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['workspace_id'], ['workspaces.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['profiles.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['invited_by'], ['profiles.id'], ondelete='SET NULL'),
        sa.UniqueConstraint('workspace_id', 'user_id', name='uq_workspace_member'),
    )

    op.create_index('ix_workspace_members_workspace_id', 'workspace_members', ['workspace_id'], unique=False)
    op.create_index('ix_workspace_members_user_id', 'workspace_members', ['user_id'], unique=False)

    # Create onboarding_progress table
    op.create_table(
        'onboarding_progress',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('current_step', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('completed_steps', postgresql.ARRAY(sa.Integer()), nullable=False, server_default='{}'),
        sa.Column('personal_information', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('organization', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('testing_preferences', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('website', postgresql.JSONB(), nullable=False, server_default='{}'),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['profiles.id'], ondelete='CASCADE'),
        sa.UniqueConstraint('user_id', name='uq_onboarding_progress_user'),
    )

    op.create_index('ix_onboarding_progress_user_id', 'onboarding_progress', ['user_id'], unique=True)

    # Create user_testing_preferences table
    op.create_table(
        'user_testing_preferences',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('test_types', postgresql.ARRAY(sa.String()), nullable=False, server_default='{}'),
        sa.Column('browsers', postgresql.ARRAY(sa.String()), nullable=False, server_default='{}'),
        sa.Column('viewports', postgresql.ARRAY(sa.String()), nullable=False, server_default='{}'),
        sa.Column('test_frequency', sa.String(50), nullable=True),
        sa.Column('notifications_enabled', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('ai_suggestions_enabled', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('auto_retry_failed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('max_concurrent_tests', sa.Integer(), nullable=False, server_default='3'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['profiles.id'], ondelete='CASCADE'),
        sa.UniqueConstraint('user_id', name='uq_user_testing_preferences_user'),
    )

    op.create_index('ix_user_testing_preferences_user_id', 'user_testing_preferences', ['user_id'], unique=True)

    # Add triggers for updated_at on new tables
    op.execute("""
        CREATE TRIGGER update_workspaces_updated_at
            BEFORE UPDATE ON workspaces
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
    """)

    op.execute("""
        CREATE TRIGGER update_workspace_members_updated_at
            BEFORE UPDATE ON workspace_members
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
    """)

    op.execute("""
        CREATE TRIGGER update_onboarding_progress_updated_at
            BEFORE UPDATE ON onboarding_progress
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
    """)

    op.execute("""
        CREATE TRIGGER update_user_testing_preferences_updated_at
            BEFORE UPDATE ON user_testing_preferences
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
    """)


def downgrade() -> None:
    # Drop triggers
    op.execute("DROP TRIGGER IF EXISTS update_user_testing_preferences_updated_at ON user_testing_preferences;")
    op.execute("DROP TRIGGER IF EXISTS update_onboarding_progress_updated_at ON onboarding_progress;")
    op.execute("DROP TRIGGER IF EXISTS update_workspace_members_updated_at ON workspace_members;")
    op.execute("DROP TRIGGER IF EXISTS update_workspaces_updated_at ON workspaces;")

    # Drop tables
    op.drop_index('ix_user_testing_preferences_user_id', table_name='user_testing_preferences')
    op.drop_table('user_testing_preferences')

    op.drop_index('ix_onboarding_progress_user_id', table_name='onboarding_progress')
    op.drop_table('onboarding_progress')

    op.drop_index('ix_workspace_members_user_id', table_name='workspace_members')
    op.drop_index('ix_workspace_members_workspace_id', table_name='workspace_members')
    op.drop_table('workspace_members')

    op.drop_index('ix_workspaces_owner_id', table_name='workspaces')
    op.drop_index('ix_workspaces_slug', table_name='workspaces')
    op.drop_table('workspaces')

    # Remove columns from profiles
    op.drop_column('profiles', 'experience_level')
    op.drop_column('profiles', 'custom_role')
    op.drop_column('profiles', 'professional_role')