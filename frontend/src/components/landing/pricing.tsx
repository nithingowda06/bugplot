'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Check, X, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: 'INR',
    interval: 'month',
    description: 'Perfect for trying out BugPilot AI',
    features: [
      '1 website',
      '5 test runs per month',
      'Basic reports',
      'Community support',
    ],
    limits: {
      websites: 1,
      testRunsPerMonth: 5,
      teamMembers: 1,
      aiAnalysis: false,
      scheduledTesting: false,
      apiAccess: false,
      prioritySupport: false,
      customReports: false,
      retentionDays: 7,
    },
    ctaText: 'Start Free',
    ctaHref: '/signup',
    badge: undefined,
    highlighted: false,
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 999,
    currency: 'INR',
    interval: 'month',
    description: 'For individual developers and small projects',
    features: [
      '5 websites',
      '50 test runs per month',
      'AI bug analysis',
      'PDF reports',
      'Email notifications',
      '7-day retention',
    ],
    limits: {
      websites: 5,
      testRunsPerMonth: 50,
      teamMembers: 2,
      aiAnalysis: true,
      scheduledTesting: false,
      apiAccess: false,
      prioritySupport: false,
      customReports: false,
      retentionDays: 30,
    },
    ctaText: 'Get Started',
    ctaHref: '/signup',
    badge: undefined,
    highlighted: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 2999,
    currency: 'INR',
    interval: 'month',
    description: 'For growing teams and serious QA',
    features: [
      '20 websites',
      '200 test runs per month',
      'Scheduled testing',
      'Advanced reports',
      'GitHub integration',
      'Slack notifications',
      '30-day retention',
      'Priority email support',
    ],
    limits: {
      websites: 20,
      testRunsPerMonth: 200,
      teamMembers: 10,
      aiAnalysis: true,
      scheduledTesting: true,
      apiAccess: false,
      prioritySupport: true,
      customReports: true,
      retentionDays: 90,
    },
    ctaText: 'Start Free Trial',
    ctaHref: '/signup',
    badge: 'Recommended',
    highlighted: true,
  },
  {
    id: 'business',
    name: 'Business',
    price: 9999,
    currency: 'INR',
    interval: 'month',
    description: 'For organizations with advanced needs',
    features: [
      '100 websites',
      '1,000 test runs per month',
      'Team collaboration',
      'API access',
      'Custom integrations',
      'SSO/SAML',
      '90-day retention',
      'Priority 24/7 support',
      'Dedicated success manager',
    ],
    limits: {
      websites: 100,
      testRunsPerMonth: 1000,
      teamMembers: 50,
      aiAnalysis: true,
      scheduledTesting: true,
      apiAccess: true,
      prioritySupport: true,
      customReports: true,
      retentionDays: 365,
    },
    ctaText: 'Contact Sales',
    ctaHref: '/contact',
    badge: undefined,
    highlighted: false,
  },
];

const allFeatures = [
  { key: 'websites', label: 'Websites', type: 'number' },
  { key: 'testRunsPerMonth', label: 'Test runs/month', type: 'number' },
  { key: 'teamMembers', label: 'Team members', type: 'number' },
  { key: 'aiAnalysis', label: 'AI bug analysis', type: 'boolean' },
  { key: 'scheduledTesting', label: 'Scheduled testing', type: 'boolean' },
  { key: 'apiAccess', label: 'API access', type: 'boolean' },
  { key: 'prioritySupport', label: 'Priority support', type: 'boolean' },
  { key: 'customReports', label: 'Custom reports', type: 'boolean' },
  { key: 'retentionDays', label: 'Data retention', type: 'retention' },
];

export function Pricing() {
  return (
    <section id="pricing" className="section-padding bg-muted/30">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            All plans include a 14-day free trial. No credit card required. Pricing is provisional and subject to change.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
            >
              <Card
                className={cn(
                  'relative h-full flex flex-col',
                  plan.highlighted && 'border-primary shadow-lg shadow-primary/10'
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" className="px-3 py-1">
                      {plan.badge}
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <CardTitle className="text-heading-md">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-display-sm font-bold text-foreground">
                      {plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString()}`}
                    </span>
                    <span className="text-muted-foreground">/{plan.interval}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <ul className="space-y-3" role="list">
                    {plan.features.map((feature, featureIndex) => (
                      <motion.li
                        key={featureIndex}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + featureIndex * 0.05 }}
                        className="flex items-start gap-3 text-sm"
                      >
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="text-foreground">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="pt-4">
                  <Button
                    variant={plan.highlighted ? 'premium' : 'outline'}
                    className="w-full"
                    size="lg"
                    asChild
                  >
                    <a href={plan.ctaHref}>{plan.ctaText}</a>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          className="rounded-xl border bg-card p-6 md:p-8"
        >
          <h3 className="text-heading-lg font-bold text-foreground mb-6 text-center">
            Detailed comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Feature</th>
                  {plans.map((plan) => (
                    <th key={plan.id} className="text-center p-4 font-medium text-foreground">
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allFeatures.map((feature) => (
                  <tr key={feature.key} className="border-b border-border/50">
                    <td className="p-4 font-medium text-foreground">{feature.label}</td>
                    {plans.map((plan) => (
                      <td key={plan.id} className="text-center p-4">
                        {feature.type === 'number' && (
                          <span className="font-medium text-foreground">
                            {plan.limits[feature.key as keyof typeof plan.limits] === Infinity
                              ? 'Unlimited'
                              : plan.limits[feature.key as keyof typeof plan.limits]}
                          </span>
                        )}
                        {feature.type === 'boolean' && (
                          <span className={cn(
                            'inline-flex items-center justify-center w-6 h-6 rounded',
                            plan.limits[feature.key as keyof typeof plan.limits]
                              ? 'text-green-500'
                              : 'text-muted-foreground/30'
                          )}>
                            {plan.limits[feature.key as keyof typeof plan.limits] ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <X className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                        )}
                        {feature.type === 'retention' && (
                          <span className="font-medium text-foreground">
                            {plan.limits[feature.key as keyof typeof plan.limits]} days
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">
            Need a custom plan?{' '}
            <a href="/contact" className="text-primary hover:underline font-medium">
              Contact us
            </a>
            {' for enterprise pricing.'}
          </p>
          <p className="text-xs text-muted-foreground">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Pricing shown is provisional and subject to change. No payment processing is implemented in this demo.
              </TooltipContent>
            </Tooltip>
            Pricing is provisional. No payment processing implemented.
          </p>
        </motion.div>
      </div>
    </section>
  );
}