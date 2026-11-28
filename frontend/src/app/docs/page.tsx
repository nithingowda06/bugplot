'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ChevronRight, BookOpen, Code2, Zap, Shield, Settings, Search, ArrowLeft, Mail, Github, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const docCategories = [
  {
    name: 'Getting Started',
    icon: BookOpen,
    href: '/docs/getting-started',
    items: [
      { name: 'Quick Start', href: '/docs/quick-start', description: 'Get up and running in 5 minutes' },
      { name: 'Creating Your First Project', href: '/docs/first-project', description: 'Set up your first test project' },
      { name: 'Running Your First Test', href: '/docs/first-test', description: 'Execute your first AI test' },
      { name: 'Understanding Results', href: '/docs/understanding-results', description: 'Interpret test results and bugs' },
    ],
  },
  {
    name: 'Core Concepts',
    icon: Code2,
    href: '/docs/core-concepts',
    items: [
      { name: 'How AI Testing Works', href: '/docs/how-ai-testing-works', description: 'Behind the scenes of autonomous testing' },
      { name: 'Test Configuration', href: '/docs/test-configuration', description: 'Browsers, viewports, depth, scheduling' },
      { name: 'Bug Classification', href: '/docs/bug-classification', description: 'Severity levels and categories' },
      { name: 'AI Analysis', href: '/docs/ai-analysis', description: 'Root cause detection and fix suggestions' },
    ],
  },
  {
    name: 'Integrations',
    icon: Settings,
    href: '/docs/integrations',
    items: [
      { name: 'GitHub Integration', href: '/docs/github', description: 'PR comments, issue creation, status checks' },
      { name: 'GitLab Integration', href: '/docs/gitlab', description: 'Merge request integration' },
      { name: 'Slack Notifications', href: '/docs/slack', description: 'Real-time alerts in channels' },
      { name: 'Jira & Linear', href: '/docs/jira-linear', description: 'Bi-directional issue sync' },
      { name: 'Custom Webhooks', href: '/docs/webhooks', description: 'Send events to any endpoint' },
    ],
  },
  {
    name: 'Advanced Features',
    icon: Zap,
    href: '/docs/advanced',
    items: [
      { name: 'Scheduled Testing', href: '/docs/scheduled-testing', description: 'Cron expressions and scheduling' },
      { name: 'Visual Regression', href: '/docs/visual-regression', description: 'Pixel-perfect comparison' },
      { name: 'Accessibility Testing', href: '/docs/accessibility', description: 'WCAG 2.1 compliance' },
      { name: 'Performance Monitoring', href: '/docs/performance', description: 'Core Web Vitals tracking' },
      { name: 'API Testing', href: '/docs/api-testing', description: 'REST/GraphQL validation' },
    ],
  },
  {
    name: 'Security & Compliance',
    icon: Shield,
    href: '/docs/security',
    items: [
      { name: 'Data Privacy', href: '/docs/data-privacy', description: 'How we handle your data' },
      { name: 'SOC 2 Compliance', href: '/docs/soc2', description: 'Security certifications' },
      { name: 'Authentication', href: '/docs/authentication', description: 'SSO, SAML, MFA setup' },
      { name: 'Data Retention', href: '/docs/data-retention', description: 'Configure retention policies' },
    ],
  },
  {
    name: 'API Reference',
    icon: Code2,
    href: '/docs/api',
    items: [
      { name: 'REST API', href: '/docs/api/rest', description: 'Complete REST API reference' },
      { name: 'Authentication', href: '/docs/api/auth', description: 'API keys and OAuth' },
      { name: 'Webhooks', href: '/docs/api/webhooks', description: 'Webhook payloads and events' },
      { name: 'SDKs', href: '/docs/api/sdks', description: 'TypeScript, Python, Go SDKs' },
    ],
  },
];

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = React.useState('');

  return (
    <div className="pt-16 min-h-screen">
      <div className="container-narrow py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="text-display-md font-bold tracking-tight text-foreground mb-4">Documentation</h1>
          <p className="text-body-lg text-muted-foreground max-w-2xl">
            Learn how to use BugPilot AI to automate your website testing workflow.
          </p>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {docCategories.map((category, catIndex) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: catIndex * 0.05 }}
              >
                <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground mb-4">
                  <category.icon className="h-5 w-5 text-primary" />
                  <Link href={category.href} className="hover:text-primary transition-colors">
                    {category.name}
                  </Link>
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {category.items.map((item, itemIndex) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: catIndex * 0.05 + itemIndex * 0.02 }}
                    >
                      <Link
                        href={item.href}
                        className="block p-4 rounded-lg border hover:bg-muted/50 hover:border-primary/50 transition-all duration-200"
                      >
                        <h3 className="font-medium text-foreground mb-1">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-foreground">Popular Topics</h3>
                <ul className="space-y-2" role="list">
                  {[
                    { name: 'CI/CD Integration', href: '/docs/ci-cd' },
                    { name: 'Authentication Setup', href: '/docs/auth-setup' },
                    { name: 'Custom Test Scripts', href: '/docs/custom-scripts' },
                    { name: 'Bug Reporting API', href: '/docs/api/bugs' },
                    { name: 'Team Management', href: '/docs/team-management' },
                  ].map((topic) => (
                    <li key={topic.name}>
                      <Link href={topic.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                        <ChevronRight className="h-4 w-4" />
                        {topic.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-foreground">Need Help?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Can't find what you're looking for? Our team is here to help.
                </p>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start gap-2" asChild>
                    <a href="/contact">
                      <Mail className="h-4 w-4" />
                      Contact Support
                    </a>
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" asChild>
                    <a href="https://github.com/bugpilot/discussions">
                      <Github className="h-4 w-4" />
                      Community Forum
                    </a>
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" asChild>
                    <a href="/docs/api">
                      <Code2 className="h-4 w-4" />
                      API Reference
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-foreground">Changelog</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Stay up to date with the latest features and fixes.
                </p>
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                  <a href="/changelog">
                    <ArrowRight className="h-4 w-4" />
                    View Changelog
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}