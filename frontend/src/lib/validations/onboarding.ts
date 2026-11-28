import { z } from 'zod';

// =============================================================================
// Onboarding Step Validation Schemas
// =============================================================================

export const step1PersonalInformationSchema = z.object({
  full_name: z.string().min(1, 'Full name is required').max(255),
  professional_role: z.string().min(1, 'Professional role is required').max(100),
  custom_role: z.string().max(100).optional(),
  experience_level: z.string().min(1, 'Experience level is required').max(50),
});

export type Step1PersonalInformationData = z.infer<typeof step1PersonalInformationSchema>;


export const step2OrganizationSchema = z.object({
  workspace_name: z.string().trim().min(2, 'Enter at least two characters').max(120),
  workspace_slug: z
    .string()
    .min(1, 'Workspace slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  workspace_description: z.string().max(2000).optional(),
  role_in_organization: z.string().min(1, 'Role in organization is required').max(100),
  team_size: z.string().min(1, 'Team size is required').max(50),
});

export type Step2OrganizationData = z.infer<typeof step2OrganizationSchema>;


export const step3TestingPreferencesSchema = z.object({
  test_types: z.array(z.string()).min(1, 'Select at least one test type'),
  browsers: z.array(z.string()).min(1, 'Select at least one browser'),
  viewports: z.array(z.string()).min(1, 'Select at least one viewport'),
  test_frequency: z.string().min(1, 'Test frequency is required'),
  notifications_enabled: z.boolean().default(true),
  ai_suggestions_enabled: z.boolean().default(true),
  auto_retry_failed: z.boolean().default(false),
  max_concurrent_tests: z.number().int().min(1).max(10).default(3),
});

export type Step3TestingPreferencesData = z.infer<typeof step3TestingPreferencesSchema>;


export const step4WebsiteSchema = z.object({
  url: z.string().url('Please enter a valid URL').min(1, 'Website URL is required').max(500),
  name: z.string().min(1, 'Website name is required').max(255),
  description: z.string().optional(),
});

export type Step4WebsiteData = z.infer<typeof step4WebsiteSchema>;


export const step5CompleteSchema = z.object({
  confirm: z.boolean().refine((val) => val === true, 'You must confirm to complete onboarding'),
});

export type Step5CompleteData = z.infer<typeof step5CompleteSchema>;


// =============================================================================
// Onboarding Progress Schema
// =============================================================================

export const onboardingProgressSchema = z.object({
  current_step: z.number().int().min(1).max(5),
  completed_steps: z.array(z.number().int().min(1).max(5)),
  personal_information: z.record(z.unknown()).default({}),
  organization: z.record(z.unknown()).default({}),
  testing_preferences: z.record(z.unknown()).default({}),
  website: z.record(z.unknown()).default({}),
  completed_at: z.string().datetime().nullable().optional(),
});

export type OnboardingProgressData = z.infer<typeof onboardingProgressSchema>;


// =============================================================================
// User Testing Preferences Schema
// =============================================================================

export const userTestingPreferencesSchema = z.object({
  test_types: z.array(z.string()).default([]),
  browsers: z.array(z.string()).default([]),
  viewports: z.array(z.string()).default([]),
  test_frequency: z.string().optional(),
  notifications_enabled: z.boolean().default(true),
  ai_suggestions_enabled: z.boolean().default(true),
  auto_retry_failed: z.boolean().default(false),
  max_concurrent_tests: z.number().int().min(1).max(10).default(3),
});

export type UserTestingPreferencesData = z.infer<typeof userTestingPreferencesSchema>;


// =============================================================================
// Workspace Schemas
// =============================================================================

export const workspaceCreateSchema = z.object({
  name: z.string().min(1, 'Workspace name is required').max(255),
  slug: z
    .string()
    .min(1, 'Workspace slug is required')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().optional(),
});

export type WorkspaceCreateData = z.infer<typeof workspaceCreateSchema>;