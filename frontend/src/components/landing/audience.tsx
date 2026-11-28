'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import {
  Code,
  Bug as BugIcon,
  Rocket,
  Users,
  Shield,
  Zap,
  Clock,
  Globe,
  Check,
  CheckCheck,
  Eye,
  Accessibility,
  Gauge,
  Database,
  UserCheck,
  Smartphone,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const audiences = [
  {
    id: 'developers',
    name: 'Developers',
    description: 'Catch bugs before they reach production. Integrate into your CI/CD pipeline for continuous quality assurance.',
    icon: Code,
    benefits: [
      'GitHub/GitLab integration',
      'PR comment reports',
      'Local development testing',
      'API for custom workflows',
    ],
  },
  {
    id: 'qa-teams',
    name: 'QA Teams',
    description: 'Reduce manual testing effort by 80%. Focus on exploratory testing while AI handles regression.',
    icon: BugIcon,
    benefits: [
      'Automated regression suites',
      'Cross-browser validation',
      'Accessibility compliance',
      'Detailed bug reports',
    ],
  },
  {
    id: 'startups',
    name: 'Startups',
    description: 'Ship fast without breaking things. Get enterprise-grade testing without the enterprise price tag.',
    icon: Rocket,
    benefits: [
      'No dedicated QA needed',
      'Pay as you grow',
      'Fast setup, zero config',
      'Actionable insights',
    ],
  },
  {
    id: 'agencies',
    name: 'Agencies',
    description: 'Deliver bug-free websites to clients. White-label reports and multi-project management built-in.',
    icon: Users,
    benefits: [
      'Multi-client dashboards',
      'White-label reports',
      'Client portals',
      'Team collaboration',
    ],
  },
];

const capabilities = [
  { name: 'Functional Testing', icon: CheckCheck, description: 'User flows, forms, navigation, business logic' },
  { name: 'Visual Regression', icon: Eye, description: 'Pixel-perfect comparison across browsers' },
  { name: 'Accessibility (WCAG 2.1)', icon: Accessibility, description: 'AA/AAA compliance automation' },
  { name: 'Performance (Core Web Vitals)', icon: Gauge, description: 'LCP, FID, CLS, TTFB monitoring' },
  { name: 'API Testing', icon: Database, description: 'REST/GraphQL endpoint validation' },
  { name: 'Authentication Flows', icon: UserCheck, description: 'Login, MFA, OAuth, session management' },
  { name: 'Responsive Design', icon: Smartphone, description: 'Mobile, tablet, desktop, ultra-wide' },
  { name: 'Cross-Browser', icon: Globe, description: 'Chrome, Firefox, Safari, Edge' },
  { name: 'Security Scanning', icon: Shield, description: 'XSS, CSRF, header analysis' },
  { name: 'Mobile Testing', icon: Smartphone, description: 'Real device & emulator support' },
  { name: 'Visual AI Analysis', icon: Zap, description: 'Layout shift, broken UI detection' },
  { name: 'Scheduled & CI/CD', icon: Clock, description: 'Cron, webhooks, GitHub Actions' },
];

export function TargetAudience() {
  return (
    <section id="audience" className="section-padding bg-background">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            Built for modern development teams
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            Whether you're a solo developer or a large agency, BugPilot AI adapts to your workflow.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {audiences.map((audience, index) => (
            <motion.div
              key={audience.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <audience.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="text-heading-sm font-semibold text-foreground mb-2">
                    {audience.name}
                  </h3>
                  <p className="text-body-sm text-muted-foreground mb-4">
                    {audience.description}
                  </p>
                  <ul className="space-y-2" role="list">
                    {audience.benefits.map((benefit, benefitIndex) => (
                      <li key={benefitIndex} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" aria-hidden="true" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="rounded-xl border bg-card p-6 md:p-8">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h3 className="text-heading-lg font-bold text-foreground mb-3">
              Supported Testing Capabilities
            </h3>
            <p className="text-body text-muted-foreground">
              Comprehensive test coverage across all critical quality dimensions
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {capabilities.map((cap, index) => (
              <motion.div
                key={cap.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.03 }}
                className="flex items-start gap-3 p-4 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <cap.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">{cap.name}</h4>
                  <p className="text-sm text-muted-foreground mt-0.5">{cap.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}