'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Code, Camera, Terminal, Globe, Clock, Download, Share2, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const sampleBug = {
  id: 'bug_abc123',
  title: 'Checkout fails on Safari 17+ with "Payment not processed" error',
  severity: 'critical' as const,
  category: 'functional',
  status: 'open' as const,
  stepsToReproduce: [
    'Navigate to https://example.com/checkout',
    'Add any product to cart',
    'Click "Proceed to Checkout"',
    'Fill in shipping information',
    'Select credit card payment',
    'Click "Place Order"',
  ],
  expectedBehavior: 'Order should be processed and confirmation page displayed',
  actualBehavior: 'Error "Payment not processed" appears, order not created',
  evidence: {
    screenshot: 'https://picsum.photos/seed/bug1/800/600',
    video: 'https://example.com/videos/bug_abc123.mp4',
    logs: [
      '[ERROR] TypeError: undefined is not an object (evaluating \'navigator.paymentManager\')',
      '[ERROR] Failed to load resource: the server responded with a status of 500 (Internal Server Error)',
      '[CONSOLE] Uncaught Promise rejection: PaymentRequest not supported',
    ],
    network: [
      { method: 'POST', url: '/api/checkout', status: 500, duration: '2.3s' },
      { method: 'GET', url: '/api/payment-methods', status: 200, duration: '120ms' },
    ],
  },
  aiAnalysis: {
    rootCause: 'Safari 17+ requires the Payment Request API to be polyfilled for Apple Pay. The checkout.js bundle uses navigator.paymentManager without a fallback.',
    suggestedFix: 'Add a feature detection check before using Payment Request API. Implement Apple Pay JS API as fallback for Safari.',
    confidence: 94,
    codeSnippets: [
      {
        file: 'src/components/CheckoutForm.tsx',
        language: 'typescript',
        code: `// Current code (line 45-52)
const handlePayment = async () => {
  const paymentRequest = new PaymentRequest(methods, details);
  const response = await paymentRequest.show();
  // ...
};

// Fixed code
const handlePayment = async () => {
  if (window.PaymentRequest) {
    const paymentRequest = new PaymentRequest(methods, details);
    const response = await paymentRequest.show();
    // ...
  } else if (window.ApplePaySession) {
    // Apple Pay fallback for Safari
    const session = new ApplePaySession(3, paymentRequest);
    session.begin();
  } else {
    showFallbackPaymentUI();
  }
};`,
        lineStart: 45,
        lineEnd: 65,
      },
    ],
  },
};

export function BugReportPreview() {
  return (
    <section id="bug-report" className="section-padding bg-muted/30">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <Badge variant="outline" className="mb-4 inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3" />
            Demo Data — Sample Bug Report
          </Badge>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            Actionable bug reports with AI analysis
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            Every bug comes with root cause analysis, suggested fixes, and code snippets — ready to assign to developers.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-6"
          >
            <Card>
              <CardHeader className="flex flex-row items-start justify-between pb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="destructive">{sampleBug.severity.toUpperCase()}</Badge>
                    <Badge variant="outline">{sampleBug.category}</Badge>
                    <Badge variant="secondary">{sampleBug.status}</Badge>
                  </div>
                  <CardTitle className="text-heading-lg">{sampleBug.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href="#">
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href="#">
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </a>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Steps to Reproduce
                    </h4>
                    <ol className="space-y-2" role="list">
                      {sampleBug.stepsToReproduce.map((step, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Expected vs Actual
                    </h4>
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                        <p className="text-sm font-medium text-green-700 dark:text-green-300 mb-1">Expected</p>
                        <p className="text-sm text-muted-foreground">{sampleBug.expectedBehavior}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                        <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-1">Actual</p>
                        <p className="text-sm text-muted-foreground">{sampleBug.actualBehavior}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Tabs defaultValue="screenshot" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="screenshot">
                      <Camera className="h-4 w-4 mr-2" />
                      Screenshot
                    </TabsTrigger>
                    <TabsTrigger value="video">
                      <Camera className="h-4 w-4 mr-2" />
                      Video
                    </TabsTrigger>
                    <TabsTrigger value="logs">
                      <Terminal className="h-4 w-4 mr-2" />
                      Console Logs
                    </TabsTrigger>
                    <TabsTrigger value="network">
                      <Globe className="h-4 w-4 mr-2" />
                      Network
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="screenshot" className="mt-4">
                    <div className="rounded-lg bg-muted/50 aspect-video flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <Camera className="h-12 w-12 mx-auto mb-2 opacity-30" />
                        <p>Screenshot evidence would appear here</p>
                        <p className="text-sm">bug_abc123_checkout_error.png</p>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="video" className="mt-4">
                    <div className="rounded-lg bg-muted/50 aspect-video flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <Camera className="h-12 w-12 mx-auto mb-2 opacity-30" />
                        <p>Video recording of test execution</p>
                        <p className="text-sm">bug_abc123_reproduction.mp4</p>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="logs" className="mt-4">
                    <div className="rounded-lg bg-gray-900 p-4 font-mono text-xs overflow-x-auto max-h-64 overflow-y-auto">
                      {sampleBug.evidence.logs.map((log, index) => (
                        <div key={index} className={cn(
                          'py-0.5',
                          log.includes('ERROR') && 'text-red-400',
                          log.includes('CONSOLE') && 'text-yellow-400'
                        )}>
                          {log}
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  <TabsContent value="network" className="mt-4">
                    <div className="rounded-lg border divide-y divide-border">
                      {sampleBug.evidence.network.map((req, index) => (
                        <div key={index} className="flex items-center justify-between px-4 py-3 hover:bg-muted/50">
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              'px-2 py-0.5 rounded text-xs font-medium',
                              req.method === 'GET' && 'bg-green-100 text-green-700',
                              req.method === 'POST' && 'bg-blue-100 text-blue-700'
                            )}>
                              {req.method}
                            </span>
                            <span className="font-mono text-sm">{req.url}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className={cn(
                              'px-2 py-0.5 rounded text-xs font-medium',
                              req.status >= 400 && 'bg-red-100 text-red-700',
                              req.status < 400 && 'bg-green-100 text-green-700'
                            )}>
                              {req.status}
                            </span>
                            <span>{req.duration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  AI Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-foreground">Confidence Score</h4>
                    <span className="text-2xl font-bold text-primary">{sampleBug.aiAnalysis.confidence}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${sampleBug.aiAnalysis.confidence}%` }} />
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    Root Cause
                  </h4>
                  <p className="text-sm text-muted-foreground">{sampleBug.aiAnalysis.rootCause}</p>
                </div>

                <div>
                  <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Suggested Fix
                  </h4>
                  <p className="text-sm text-muted-foreground mb-3">{sampleBug.aiAnalysis.suggestedFix}</p>
                  {sampleBug.aiAnalysis.codeSnippets.map((snippet, index) => (
                    <div key={index} className="rounded-lg bg-gray-900 p-4">
                      <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground">
                        <span>{snippet.file}</span>
                        <span>Lines {snippet.lineStart}–{snippet.lineEnd}</span>
                      </div>
                      <pre className="overflow-x-auto text-xs text-green-300"><code>{snippet.code}</code></pre>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                  <a href="#">
                    <Share2 className="h-4 w-4" />
                    Create Jira Ticket
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                  <a href="#">
                    <Code className="h-4 w-4" />
                    Create GitHub Issue
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                  <a href="#">
                    <AlertTriangle className="h-4 w-4" />
                    Create Linear Issue
                  </a>
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" asChild>
                  <a href="#">
                    <Download className="h-4 w-4" />
                    Download Full Report (PDF)
                  </a>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}