export type Theme = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  url: string;
  icon?: string;
  status: 'active' | 'paused' | 'archived';
  settings: ProjectSettings;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  memberIds: string[];
}

export interface ProjectSettings {
  testFrequency: 'manual' | 'daily' | 'weekly' | 'monthly';
  browsers: Browser[];
  viewports: Viewport[];
  testDepth: 'quick' | 'standard' | 'deep';
  notifications: NotificationSettings;
}

export type Browser = 'chromium' | 'firefox' | 'webkit';
export type Viewport = 'mobile' | 'tablet' | 'desktop' | 'wide';

export interface NotificationSettings {
  email: boolean;
  slack: boolean;
  webhook?: string;
  onTestComplete: boolean;
  onBugFound: boolean;
  onFailure: boolean;
}

export interface TestRun {
  id: string;
  projectId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  triggeredBy: 'manual' | 'scheduled' | 'webhook' | 'api';
  startedAt?: string;
  completedAt?: string;
  duration?: number;
  summary: TestRunSummary;
  config: TestRunConfig;
}

export interface TestRunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  bugsFound: number;
  criticalBugs: number;
  highBugs: number;
  mediumBugs: number;
  lowBugs: number;
}

export interface TestRunConfig {
  url: string;
  browsers: Browser[];
  viewports: Viewport[];
  testSuite: string[];
  depth: 'quick' | 'standard' | 'deep';
}

export interface Bug {
  id: string;
  testRunId: string;
  projectId: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: BugCategory;
  status: 'open' | 'in_progress' | 'fixed' | 'wont_fix' | 'duplicate';
  stepsToReproduce: string[];
  expectedBehavior: string;
  actualBehavior: string;
  evidence: BugEvidence[];
  aiAnalysis?: AIAnalysis;
  assigneeId?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export type BugCategory =
  | 'functional'
  | 'ui'
  | 'accessibility'
  | 'performance'
  | 'security'
  | 'compatibility'
  | 'authentication'
  | 'api'
  | 'regression'
  | 'other';

export interface BugEvidence {
  type: 'screenshot' | 'video' | 'logs' | 'network' | 'console';
  url: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface AIAnalysis {
  rootCause: string;
  suggestedFix: string;
  confidence: number;
  relatedBugs: string[];
  codeSnippets?: CodeSnippet[];
}

export interface CodeSnippet {
  file: string;
  language: string;
  code: string;
  lineStart: number;
  lineEnd: number;
}

export interface Report {
  id: string;
  projectId: string;
  testRunIds: string[];
  type: 'summary' | 'detailed' | 'executive' | 'regression';
  title: string;
  content: string;
  format: 'html' | 'pdf' | 'markdown';
  generatedAt: string;
  generatedBy: string;
}

export interface Schedule {
  id: string;
  projectId: string;
  name: string;
  cronExpression: string;
  timezone: string;
  isActive: boolean;
  testConfig: TestRunConfig;
  lastRunAt?: string;
  nextRunAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Integration {
  id: string;
  projectId: string;
  type: 'github' | 'gitlab' | 'jira' | 'linear' | 'slack' | 'webhook';
  name: string;
  config: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  userId: string;
  projectId?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  invitedAt: string;
  acceptedAt?: string;
  invitedBy: string;
}

export interface BillingPlan {
  id: string;
  name: 'free' | 'starter' | 'professional' | 'business';
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: PlanLimits;
}

export interface PlanLimits {
  websites: number;
  testRunsPerMonth: number;
  teamMembers: number;
  aiAnalysis: boolean;
  scheduledTesting: boolean;
  apiAccess: boolean;
  prioritySupport: boolean;
  customReports: boolean;
  retentionDays: number;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
  badge?: string;
  description?: string;
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: 'testing' | 'analysis' | 'reporting' | 'automation';
  comingSoon?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  description: string;
  features: string[];
  limits: PlanLimits;
  highlighted?: boolean;
  ctaText: string;
  ctaHref: string;
  badge?: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category?: string;
}

export interface DemoStep {
  id: string;
  title: string;
  description: string;
  action: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: number;
  logs?: string[];
}

export interface TestExecutionState {
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
  progress: number;
  currentStep: string;
  steps: DemoStep[];
  passedTests: number;
  failedTests: number;
  bugsFound: number;
  startTime?: number;
  endTime?: number;
}