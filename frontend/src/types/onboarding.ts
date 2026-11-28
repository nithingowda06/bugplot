import { UserProfile } from './auth';

// =============================================================================
// Onboarding Progress Types
// =============================================================================

export interface OnboardingProgressData {
  id: string;
  user_id: string;
  current_step: number;
  completed_steps: number[];
  personal_information: Record<string, unknown>;
  organization: Record<string, unknown>;
  testing_preferences: Record<string, unknown>;
  website: Record<string, unknown>;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OnboardingStatusResponse {
  onboarding_completed: boolean;
  current_step: number;
  completed_steps: number[];
  progress: OnboardingProgressData;
  profile: UserProfile & {
    professional_role: string | null;
    custom_role: string | null;
    experience_level: string | null;
  };
}

// =============================================================================
// Onboarding Step Data Types
// =============================================================================

export interface Step1PersonalInformationData {
  full_name: string;
  professional_role: string;
  custom_role?: string;
  experience_level: string;
}

export interface Step2OrganizationData {
  workspace_name: string;
  workspace_slug: string;
  workspace_description?: string;
  role_in_organization: string;
  team_size: string;
}

export interface Step3TestingPreferencesData {
  test_types: string[];
  browsers: string[];
  viewports: string[];
  test_frequency: string;
  notifications_enabled: boolean;
  ai_suggestions_enabled: boolean;
  auto_retry_failed: boolean;
  max_concurrent_tests: number;
}

export interface Step4WebsiteData {
  url: string;
  name: string;
  description?: string;
}

export interface Step5CompleteData {
  confirm: boolean;
}

// =============================================================================
// User Testing Preferences Types
// =============================================================================

export interface UserTestingPreferencesData {
  id: string;
  user_id: string;
  test_types: string[];
  browsers: string[];
  viewports: string[];
  test_frequency: string | null;
  notifications_enabled: boolean;
  ai_suggestions_enabled: boolean;
  auto_retry_failed: boolean;
  max_concurrent_tests: number;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Workspace Types
// =============================================================================

export interface WorkspaceResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  owner_id: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMemberResponse {
  id: string;
  workspace_id: string;
  user_id: string;
  role: string;
  invited_by: string | null;
  invited_at: string;
  joined_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceCreateData {
  name: string;
  slug: string;
  description?: string;
}

export interface WorkspaceWithMembers extends WorkspaceResponse {
  members: WorkspaceMemberResponse[];
}

// =============================================================================
// Onboarding Constants
// =============================================================================

export const ONBOARDING_STEPS = [
  {
    id: 1,
    title: 'Personal Information',
    description: 'Tell us about yourself and your role',
    href: '/onboarding/step-1',
  },
  {
    id: 2,
    title: 'Organization',
    description: 'Set up your workspace and team',
    href: '/onboarding/step-2',
  },
  {
    id: 3,
    title: 'Testing Preferences',
    description: 'Configure your testing preferences',
    href: '/onboarding/step-3',
  },
  {
    id: 4,
    title: 'Website',
    description: 'Add your first website to test',
    href: '/onboarding/step-4',
  },
  {
    id: 5,
    title: 'Complete',
    description: 'Review and finish onboarding',
    href: '/onboarding/step-5',
  },
] as const;

export const PROFESSIONAL_ROLES = [
  'Software Engineer',
  'QA Engineer',
  'DevOps Engineer',
  'Product Manager',
  'Engineering Manager',
  'CTO / VP Engineering',
  'Designer',
  'Student',
  'Other',
] as const;

export const EXPERIENCE_LEVELS = [
  'Beginner (0-1 years)',
  'Junior (1-3 years)',
  'Mid-level (3-5 years)',
  'Senior (5-8 years)',
  'Staff/Principal (8+ years)',
] as const;

export const TEAM_SIZES = [
  'Just me',
  '2-5 people',
  '6-15 people',
  '16-50 people',
  '51-200 people',
  '200+ people',
] as const;

export const TEST_TYPES = [
  { value: 'functional', label: 'Functional Testing', description: 'Test user flows and features' },
  { value: 'visual', label: 'Visual Regression', description: 'Detect UI changes and visual bugs' },
  { value: 'accessibility', label: 'Accessibility', description: 'WCAG compliance testing' },
  { value: 'performance', label: 'Performance', description: 'Load times and Core Web Vitals' },
  { value: 'api', label: 'API Testing', description: 'REST/GraphQL endpoint testing' },
  { value: 'mobile', label: 'Mobile Testing', description: 'Responsive and mobile-specific tests' },
] as const;

export const BROWSERS = [
  { value: 'chromium', label: 'Chromium (Chrome/Edge)' },
  { value: 'firefox', label: 'Firefox' },
  { value: 'webkit', label: 'WebKit (Safari)' },
] as const;

export const VIEWPORTS = [
  { value: 'mobile', label: 'Mobile (375x667)', width: 375, height: 667 },
  { value: 'tablet', label: 'Tablet (768x1024)', width: 768, height: 1024 },
  { value: 'desktop', label: 'Desktop (1280x720)', width: 1280, height: 720 },
  { value: 'desktop-lg', label: 'Desktop Large (1920x1080)', width: 1920, height: 1080 },
] as const;

export const TEST_FREQUENCIES = [
  { value: 'manual', label: 'Manual only' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'on-deploy', label: 'On every deploy' },
  { value: 'scheduled', label: 'Custom schedule' },
] as const;

export const ROLES_IN_ORGANIZATION = [
  'Owner / Founder',
  'Engineering Lead',
  'QA Lead',
  'Developer',
  'QA Engineer',
  'Product Manager',
  'Designer',
  'DevOps Engineer',
  'Other',
] as const;