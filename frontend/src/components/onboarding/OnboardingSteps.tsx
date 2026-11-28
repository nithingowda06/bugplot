'use client';

import React, { useEffect } from 'react';
import { useForm, Controller, UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight, CheckCircle2, Globe, Monitor, Smartphone, Tablet, Laptop } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  step1PersonalInformationSchema,
  step2OrganizationSchema,
  step3TestingPreferencesSchema,
  step4WebsiteSchema,
  step5CompleteSchema,
  type Step1PersonalInformationData,
  type Step2OrganizationData,
  type Step3TestingPreferencesData,
  type Step4WebsiteData,
  type Step5CompleteData,
} from '@/lib/validations/onboarding';
import {
  PROFESSIONAL_ROLES,
  EXPERIENCE_LEVELS,
  TEAM_SIZES,
  ROLES_IN_ORGANIZATION,
  TEST_TYPES,
  BROWSERS,
  VIEWPORTS,
  TEST_FREQUENCIES,
} from '@/types/onboarding';

interface StepProps {
  onNext: (data: unknown) => Promise<void>;
  onBack: () => void;
  isLoading: boolean;
  initialData?: Record<string, unknown>;
  canGoBack: boolean;
  isLastStep: boolean;
}

// =============================================================================
// Step 1: Personal Information
// =============================================================================

export function Step1PersonalInformation({
  onNext,
  onBack,
  isLoading,
  initialData,
  canGoBack,
}: StepProps) {
  const form = useForm<Step1PersonalInformationData>({
    resolver: zodResolver(step1PersonalInformationSchema),
    defaultValues: {
      full_name: '',
      professional_role: '',
      custom_role: '',
      experience_level: '',
      ...initialData,
    } as Step1PersonalInformationData,
  });

  const handleSubmit = async (data: Step1PersonalInformationData) => {
    await onNext(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="full_name">Full Name *</Label>
        <Input
          id="full_name"
          placeholder="John Doe"
          {...form.register('full_name')}
          disabled={isLoading}
          autoComplete="name"
        />
        {form.formState.errors.full_name && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.full_name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="professional_role">Professional Role *</Label>
        <Controller
          name="professional_role"
          control={form.control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your role" />
              </SelectTrigger>
              <SelectContent>
                {PROFESSIONAL_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {form.formState.errors.professional_role && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.professional_role.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="custom_role">Custom Role (if "Other" selected)</Label>
        <Input
          id="custom_role"
          placeholder="Enter your custom role"
          {...form.register('custom_role')}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="experience_level">Experience Level *</Label>
        <Controller
          name="experience_level"
          control={form.control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your experience level" />
              </SelectTrigger>
              <SelectContent>
                {EXPERIENCE_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {form.formState.errors.experience_level && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.experience_level.message}
          </p>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} size="lg">
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}


// =============================================================================
// Step 2: Organization
// =============================================================================

export function Step2Organization({
  onNext,
  onBack,
  isLoading,
  initialData,
  canGoBack,
}: StepProps) {
  const form = useForm<Step2OrganizationData>({
    resolver: zodResolver(step2OrganizationSchema),
    defaultValues: {
      workspace_name: '',
      workspace_slug: '',
      workspace_description: '',
      role_in_organization: '',
      team_size: '',
      ...initialData,
    } as Step2OrganizationData,
  });

  const handleSubmit = async (data: Step2OrganizationData) => {
    await onNext(data);
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100);
  };

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'workspace_name' && value.workspace_name && !form.getValues('workspace_slug')) {
        form.setValue('workspace_slug', generateSlug(value.workspace_name), { shouldValidate: true });
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="workspace_name">Workspace Name *</Label>
        <Input
          id="workspace_name"
          placeholder="My Company"
          {...form.register('workspace_name')}
          disabled={isLoading}
        />
        {form.formState.errors.workspace_name && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.workspace_name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="workspace_slug">Workspace URL *</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            app.bugpilot.ai/
          </span>
          <Input
            id="workspace_slug"
            placeholder="my-company"
            className="pl-24"
            {...form.register('workspace_slug')}
            disabled={isLoading}
            pattern="^[a-z0-9-]+$"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          This will be your workspace subdomain. Only lowercase letters, numbers, and hyphens allowed.
        </p>
        {form.formState.errors.workspace_slug && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.workspace_slug.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="workspace_description">Description (optional)</Label>
        <Input
          id="workspace_description"
          placeholder="Brief description of your workspace"
          {...form.register('workspace_description')}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="role_in_organization">Your Role *</Label>
        <Controller
          name="role_in_organization"
          control={form.control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your role" />
              </SelectTrigger>
              <SelectContent>
                {ROLES_IN_ORGANIZATION.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {form.formState.errors.role_in_organization && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.role_in_organization.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="team_size">Team Size *</Label>
        <Controller
          name="team_size"
          control={form.control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select team size" />
              </SelectTrigger>
              <SelectContent>
                {TEAM_SIZES.map((size) => (
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {form.formState.errors.team_size && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.team_size.message}
          </p>
        )}
      </div>

      <div className="flex justify-between pt-4">
        {canGoBack && (
          <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={isLoading} size="lg">
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}


// =============================================================================
// Step 3: Testing Preferences
// =============================================================================

export function Step3TestingPreferences({
  onNext,
  onBack,
  isLoading,
  initialData,
  canGoBack,
}: StepProps) {
  const form = useForm<Step3TestingPreferencesData>({
    resolver: zodResolver(step3TestingPreferencesSchema),
    defaultValues: {
      test_types: [],
      browsers: [],
      viewports: [],
      test_frequency: '',
      notifications_enabled: true,
      ai_suggestions_enabled: true,
      auto_retry_failed: false,
      max_concurrent_tests: 3,
      ...initialData,
    } as Step3TestingPreferencesData,
  });

  const handleSubmit = async (data: Step3TestingPreferencesData) => {
    await onNext(data);
  };

  const toggleArrayValue = (field: keyof Step3TestingPreferencesData, value: string) => {
    const current = form.getValues(field) as string[];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    form.setValue(field, updated, { shouldValidate: true });
  };

  const renderCheckboxGroup = (
    label: string,
    field: keyof Step3TestingPreferencesData,
    options: readonly { value: string; label: string; description?: string }[],
    columns = 2
  ) => {
    const values = form.getValues(field) as string[];
    return (
      <div className="space-y-2">
        <Label>{label} *</Label>
        <div className={cn('grid gap-3', columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-1')}>
          {options.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex items-start gap-3 p-4 rounded-lg border transition-all cursor-pointer',
                values.includes(option.value)
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              )}
            >
              <Checkbox
                checked={values.includes(option.value)}
                onCheckedChange={() => toggleArrayValue(field, option.value)}
                disabled={isLoading}
                className="mt-0.5"
              />
              <div className="flex-1">
                <p className="font-medium">{option.label}</p>
                {option.description && (
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                )}
              </div>
            </label>
          ))}
        </div>
        {form.formState.errors[field] && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors[field].message}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {renderCheckboxGroup(
        'Test Types',
        'test_types',
        TEST_TYPES.map((t) => ({ value: t.value, label: t.label, description: t.description }))
      )}

      {renderCheckboxGroup(
        'Browsers',
        'browsers',
        BROWSERS.map((b) => ({ value: b.value, label: b.label }))
      )}

      <div className="space-y-2">
        <Label>Viewports *</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          {VIEWPORTS.map((viewport) => {
            const values = form.getValues('viewports') as string[];
            const isSelected = values.includes(viewport.value);
            return (
              <label
                key={viewport.value}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-lg border transition-all cursor-pointer',
                  isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleArrayValue('viewports', viewport.value)}
                  disabled={isLoading}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {viewport.value === 'mobile' && <Smartphone className="h-4 w-4" />}
                    {viewport.value === 'tablet' && <Tablet className="h-4 w-4" />}
                    {viewport.value === 'desktop' && <Monitor className="h-4 w-4" />}
                    {viewport.value === 'desktop-lg' && <Laptop className="h-4 w-4" />}
                    <span className="font-medium">{viewport.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {viewport.width} × {viewport.height}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
        {form.formState.errors.viewports && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.viewports.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="test_frequency">Test Frequency *</Label>
        <Controller
          name="test_frequency"
          control={form.control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select test frequency" />
              </SelectTrigger>
              <SelectContent>
                {TEST_FREQUENCIES.map((freq) => (
                  <SelectItem key={freq.value} value={freq.value}>
                    {freq.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {form.formState.errors.test_frequency && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.test_frequency.message}
          </p>
        )}
      </div>

      <Separator className="my-4" />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Advanced Settings</h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Email Notifications</p>
            <p className="text-sm text-muted-foreground">
              Receive email updates about test runs and results
            </p>
          </div>
          <Controller
            name="notifications_enabled"
            control={form.control}
            rules={{ required: false }}
            render={({ field }) => (
              <Checkbox
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked)}
                disabled={isLoading}
              />
            )}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">AI Suggestions</p>
            <p className="text-sm text-muted-foreground">
              Enable AI-powered test recommendations and bug analysis
            </p>
          </div>
          <Controller
            name="ai_suggestions_enabled"
            control={form.control}
            rules={{ required: false }}
            render={({ field }) => (
              <Checkbox
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked)}
                disabled={isLoading}
              />
            )}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Auto-retry Failed Tests</p>
            <p className="text-sm text-muted-foreground">
              Automatically retry failed tests once before marking as failed
            </p>
          </div>
          <Controller
            name="auto_retry_failed"
            control={form.control}
            rules={{ required: false }}
            render={({ field }) => (
              <Checkbox
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked)}
                disabled={isLoading}
              />
            )}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_concurrent_tests">Max Concurrent Tests</Label>
          <Input
            id="max_concurrent_tests"
            type="number"
            min={1}
            max={10}
            {...form.register('max_concurrent_tests', { valueAsNumber: true })}
            disabled={isLoading}
            className="w-24"
          />
        </div>
      </div>

      <div className="flex justify-between pt-4">
        {canGoBack && (
          <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={isLoading} size="lg">
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}


// =============================================================================
// Step 4: Website
// =============================================================================

export function Step4Website({
  onNext,
  onBack,
  isLoading,
  initialData,
  canGoBack,
}: StepProps) {
  const form = useForm<Step4WebsiteData>({
    resolver: zodResolver(step4WebsiteSchema),
    defaultValues: {
      url: '',
      name: '',
      description: '',
      ...initialData,
    } as Step4WebsiteData,
  });

  const handleSubmit = async (data: Step4WebsiteData) => {
    await onNext(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="url">Website URL *</Label>
        <div className="relative">
          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            id="url"
            type="url"
            placeholder="https://example.com"
            className="pl-10"
            {...form.register('url')}
            disabled={isLoading}
            autoComplete="url"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the full URL of the website you want to test (including https://)
        </p>
        {form.formState.errors.url && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.url.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Project Name *</Label>
        <Input
          id="name"
          placeholder="My Website"
          {...form.register('name')}
          disabled={isLoading}
        />
        {form.formState.errors.name && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Input
          id="description"
          placeholder="Brief description of this project"
          {...form.register('description')}
          disabled={isLoading}
        />
      </div>

      <div className="flex justify-between pt-4">
        {canGoBack && (
          <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={isLoading} size="lg">
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}


// =============================================================================
// Step 5: Complete
// =============================================================================

export function Step5Complete({
  onNext,
  onBack,
  isLoading,
  initialData,
  canGoBack,
}: StepProps) {
  const form = useForm<Step5CompleteData>({
    resolver: zodResolver(step5CompleteSchema),
    defaultValues: {
      confirm: false,
      ...initialData,
    } as Step5CompleteData,
  });

  const handleSubmit = async (data: Step5CompleteData) => {
    await onNext(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
              <CheckCircle2 className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Ready to complete onboarding?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                You'll be redirected to your dashboard where you can start creating tests.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h4 className="font-medium">What happens next:</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
            Your workspace will be created and configured
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
            Testing preferences will be saved
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
            Your first website project will be set up
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
            You can start running autonomous tests immediately
          </li>
        </ul>
      </div>

      <div className="space-y-2">
        <Controller
          name="confirm"
          control={form.control}
          rules={{ required: true, value: true }}
          render={({ field }) => (
            <label className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer">
              <Checkbox
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked)}
                disabled={isLoading}
                className="mt-0.5"
              />
              <div className="flex-1">
                <p className="font-medium">I confirm that the information provided is accurate and I want to complete onboarding</p>
              </div>
            </label>
          )}
        />
        {form.formState.errors.confirm && (
          <p className="text-sm text-destructive" role="alert">
            {form.formState.errors.confirm.message}
          </p>
        )}
      </div>

      <div className="flex justify-between pt-4">
        {canGoBack && (
          <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={isLoading || !form.getValues('confirm')} size="lg">
          Complete Onboarding
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}