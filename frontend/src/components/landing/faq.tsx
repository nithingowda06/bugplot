'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const faqs = [
  {
    question: 'How does BugPilot AI differ from traditional test automation tools?',
    answer: 'Unlike traditional tools that require writing and maintaining test scripts, BugPilot AI uses autonomous AI agents that explore your website like real users. They discover bugs without predefined test cases, adapt to UI changes automatically, and provide root cause analysis with suggested fixes.',
    category: 'general',
  },
  {
    question: 'What types of testing does BugPilot AI support?',
    answer: 'BugPilot AI supports functional testing, visual regression, accessibility (WCAG 2.1), performance monitoring, API testing, authentication flows, responsive design validation, cross-browser testing, and security scanning — all from a single platform.',
    category: 'features',
  },
  {
    question: 'Do I need to write test scripts or code?',
    answer: 'No. BugPilot AI generates test scenarios automatically by analyzing your website structure and user flows. You can also describe test cases in plain English, and the AI will create and execute them. For advanced use cases, you can customize with code.',
    category: 'general',
  },
  {
    question: 'Which browsers and devices are supported?',
    answer: 'We test on Chrome, Firefox, Safari, and Edge across desktop, tablet, and mobile viewports. Real device testing for iOS and Android is available on Professional and Business plans.',
    category: 'technical',
  },
  {
    question: 'How does the AI bug analysis work?',
    answer: 'When a bug is detected, our AI analyzes the error, stack trace, network requests, console logs, and visual evidence to determine the root cause. It then provides a plain-English explanation, suggested fix, and relevant code snippets with 90%+ accuracy.',
    category: 'features',
  },
  {
    question: 'Can I integrate BugPilot AI with my CI/CD pipeline?',
    answer: 'Yes. We provide GitHub Actions, GitLab CI, and generic webhook integrations. You can trigger tests on every PR, merge, or deploy, and receive results as PR comments, status checks, or Slack notifications.',
    category: 'technical',
  },
  {
    question: 'What happens to my data? Is it secure?',
    answer: 'All test data is encrypted in transit (TLS 1.3) and at rest (AES-256). We never store your credentials — authentication is handled via secure token exchange. Data retention is configurable (7–365 days). We are SOC 2 Type II certified.',
    category: 'security',
  },
  {
    question: 'Can I try BugPilot AI before committing?',
    answer: 'Absolutely. All plans include a 14-day free trial with full feature access. No credit card required. You can test up to 5 websites during the trial period.',
    category: 'pricing',
  },
  {
    question: 'How accurate is the AI test generation?',
    answer: 'Our AI achieves 85-95% coverage of critical user paths on most websites. Coverage improves over time as the AI learns your application patterns. You can always add custom test cases for edge cases.',
    category: 'features',
  },
  {
    question: 'What support options are available?',
    answer: 'Free plan: Community forum and documentation. Starter: Email support (24h response). Professional: Priority email (4h) + Slack community. Business: 24/7 priority support + dedicated success manager + custom onboarding.',
    category: 'support',
  },
];

const categories = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'General' },
  { id: 'features', label: 'Features' },
  { id: 'technical', label: 'Technical' },
  { id: 'security', label: 'Security' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'support', label: 'Support' },
];

export function FAQ() {
  const [activeCategory, setActiveCategory] = React.useState('all');
  const [openItems, setOpenItems] = React.useState<string[]>([]);

  const filteredFaqs = activeCategory === 'all'
    ? faqs
    : faqs.filter((faq) => faq.category === activeCategory);

  const toggleItem = (question: string) => {
    setOpenItems((prev) =>
      prev.includes(question) ? prev.filter((q) => q !== question) : [...prev, question]
    );
  };

  return (
    <section id="faq" className="section-padding bg-background">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            Frequently asked questions
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            Everything you need to know about BugPilot AI
          </motion.p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-10" role="tablist" aria-label="FAQ categories">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              role="tab"
              aria-selected={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {filteredFaqs.map((faq, index) => (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={cn(openItems.includes(faq.question) && 'border-primary/50')}>
                <CardContent className="p-0">
                  <Collapsible open={openItems.includes(faq.question)} onOpenChange={() => toggleItem(faq.question)}>
                    <CollapsibleTrigger className="w-full px-6 py-4 text-left hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-base font-medium text-foreground pr-4">{faq.question}</span>
                        <ChevronDown className={cn(
                          'h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform duration-200',
                          openItems.includes(faq.question) && 'rotate-180'
                        )} aria-hidden="true" />
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="overflow-hidden transition-all duration-200">
                      <div className="px-6 pb-6 text-body text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mt-12 text-center"
        >
          <p className="text-body text-muted-foreground mb-4">
            Didn't find your answer?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="outline" asChild>
              <a href="/docs">
                <HelpCircle className="h-4 w-4 mr-2" />
                View Documentation
              </a>
            </Button>
            <Button asChild>
              <a href="/contact">
                Contact Support
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}