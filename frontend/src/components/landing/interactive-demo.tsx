'use client';

import * as React from 'react';
import { motion, animate } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Monitor,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Terminal,
  Camera,
  Bug,
  Zap,
  Search,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';

const demoSteps = [
  { id: 'init', title: 'Initializing browser', action: 'Launching Chromium...', duration: 800 },
  { id: 'navigate', title: 'Navigating to URL', action: 'Loading https://example.com...', duration: 1200 },
  { id: 'analyze', title: 'Analyzing page structure', action: 'Detecting forms, links, buttons...', duration: 1500 },
  { id: 'test-auth', title: 'Testing authentication', action: 'Attempting login flow...', duration: 2000 },
  { id: 'test-forms', title: 'Validating forms', action: 'Submitting contact form...', duration: 1800 },
  { id: 'test-nav', title: 'Testing navigation', action: 'Clicking through main menu...', duration: 1600 },
  { id: 'check-a11y', title: 'Accessibility audit', action: 'Running WCAG 2.1 checks...', duration: 2200 },
  { id: 'check-perf', title: 'Performance analysis', action: 'Measuring Core Web Vitals...', duration: 1400 },
  { id: 'visual', title: 'Visual regression check', action: 'Comparing screenshots...', duration: 1000 },
  { id: 'complete', title: 'Generating report', action: 'Compiling results...', duration: 800 },
];

const passedTests = [
  'Homepage loads within 2s',
  'Login form validation works',
  'Navigation menu accessible',
  'Contact form submits successfully',
  'Responsive layout on mobile',
  'No console errors detected',
  'SSL certificate valid',
  'Meta tags present',
];

const failedTests = [
  'Checkout button overlapping on Safari',
  'Color contrast ratio 3.2:1 (fail WCAG AA)',
  'Missing alt text on hero image',
];

const bugsFound = [
  { severity: 'critical', title: 'Checkout fails on Safari 17+', description: 'Flexbox gap property not supported' },
  { severity: 'high', title: 'Mobile navigation overlaps logo', description: 'z-index issue on viewport < 375px' },
  { severity: 'medium', title: 'Footer link contrast too low', description: '4.2:1 ratio, needs 4.5:1 for WCAG AA' },
  { severity: 'low', title: 'Typo in error message', description: '"occured" should be "occurred"' },
];

const aiRecommendations = [
  { title: 'Safari Checkout Fix', description: 'Replace CSS gap with margin for WebKit compatibility', code: '.btn-group { margin: 0 -8px; }\n.btn-group > * { margin: 0 8px; }' },
  { title: 'Mobile Nav Z-Index', description: 'Increase header z-index above navigation', code: 'header { z-index: 100; }\n.nav-menu { z-index: 99; }' },
  { title: 'Contrast Improvement', description: 'Darken footer link color to meet WCAG AA', code: 'footer a { color: #1a1a2e; }\nfooter a:hover { color: #0f0f1a; }' },
];

export function InteractiveDemo() {
  const [status, setStatus] = React.useState<'idle' | 'running' | 'paused' | 'completed' | 'failed'>('idle');
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [stepStatuses, setStepStatuses] = React.useState<Record<string, 'pending' | 'running' | 'completed' | 'failed'>>({});
  const [logs, setLogs] = React.useState<string[]>([]);
  const [startTime] = React.useState(Date.now());
  const [elapsedTime, setElapsedTime] = React.useState(0);
  const intervalRef = React.useRef<ReturnType<typeof setInterval>>();
  const stepTimeoutRef = React.useRef<ReturnType<typeof setTimeout>>();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const resetDemo = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (stepTimeoutRef.current) clearTimeout(stepTimeoutRef.current);
    setStatus('idle');
    setCurrentStepIndex(0);
    setProgress(0);
    setStepStatuses({});
    setLogs([]);
    setElapsedTime(0);
  };

  const runNextStep = () => {
    if (currentStepIndex >= demoSteps.length) {
      completeDemo();
      return;
    }

    const step = demoSteps[currentStepIndex];
    setStepStatuses((prev) => ({ ...prev, [step.id]: 'running' }));
    addLog(`▶ ${step.action}`);

    stepTimeoutRef.current = setTimeout(() => {
      const success = Math.random() > 0.1;
      setStepStatuses((prev) => ({ ...prev, [step.id]: success ? 'completed' : 'failed' }));
      addLog(success ? `✓ ${step.title} completed` : `✗ ${step.title} failed`);

      setCurrentStepIndex((prev) => prev + 1);
      setProgress((prev) => prev + 100 / demoSteps.length);

      if (success) {
        runNextStep();
      } else {
        setStatus('failed');
      }
    }, step.duration);
  };

  const completeDemo = () => {
    setStatus('completed');
    addLog('✓ Test suite completed');
    addLog(`📊 Results: ${passedTests.length} passed, ${failedTests.length} failed`);
    addLog(`🐛 Bugs found: ${bugsFound.length} (${bugsFound.filter(b => b.severity === 'critical').length} critical)`);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const startDemo = () => {
    if (status === 'running') return;
    setStatus('running');
    if (status === 'idle') {
      setLogs([]);
      setStepStatuses({});
      setCurrentStepIndex(0);
      setProgress(0);
    }
    runNextStep();

    intervalRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 100);
    }, 100);
  };

  const pauseDemo = () => {
    setStatus('paused');
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (stepTimeoutRef.current) clearTimeout(stepTimeoutRef.current);
  };

  React.useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (stepTimeoutRef.current) clearTimeout(stepTimeoutRef.current);
    };
  }, []);

  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    return `${mins}:${(secs % 60).toString().padStart(2, '0')}`;
  };

  return (
    <section id="demo" className="section-padding bg-background">
      <div className="container-narrow">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-display-md font-bold tracking-tight text-foreground mb-4"
          >
            Interactive Product Demo
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-body-lg text-muted-foreground"
          >
            Experience the testing console simulation. This demo does not perform real website testing.
          </motion.p>
        </div>

        <Badge variant="outline" className="mb-8 inline-flex items-center gap-1.5 mx-auto text-sm">
          <Info className="h-3 w-3" aria-hidden="true" />
          <span>Simulation Mode — No real browser automation executed</span>
        </Badge>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Monitor className="h-5 w-5" aria-hidden="true" />
                    Browser Preview
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Chrome 128 · 1920×1080</span>
                    <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 300 }}
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="relative aspect-video bg-muted/50 overflow-hidden">
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground p-4">
                    <motion.div
                      className="relative w-full max-w-2xl h-full flex flex-col"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="flex items-center gap-2 px-4 py-2 bg-background border-b border-border rounded-t-lg">
                        <div className="flex gap-1.5">
                          <div className="h-3 w-3 rounded-full bg-red-500" />
                          <div className="h-3 w-3 rounded-full bg-yellow-500" />
                          <div className="h-3 w-3 rounded-full bg-green-500" />
                        </div>
                        <div className="flex-1 text-center text-sm font-mono text-muted-foreground">
                          https://example.com
                        </div>
                        <div className="w-20" />
                      </div>
                      <div className="flex-1 flex flex-col items-center justify-center p-8">
                        <motion.div
                          className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200"
                          animate={{ boxShadow: status === 'running' ? '0 25px 50px -12px rgba(0,0,0,0.25)' : '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                          transition={{ duration: 500 }}
                        >
                          <div className="p-8 text-center">
                            <svg className="mx-auto mb-4 h-16 w-16 text-primary/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <rect x="2" y="3" width="20" height="14" rx="2" />
                              <path d="M8 21h8M12 17v4" />
                            </svg>
                            <p className="text-lg font-medium text-foreground mb-2">Live Browser View</p>
                            <p className="text-sm text-muted-foreground mb-6">Real-time test execution preview</p>
                            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Camera className="h-4 w-4" />
                                Screenshots: 12
                              </span>
                              <span className="flex items-center gap-1">
                                <Terminal className="h-4 w-4" />
                                Console: 3 errors
                              </span>
                            </div>
                          </div>
                          <div className="bg-gray-50 border-t border-gray-200 p-4">
                            <div className="grid grid-cols-3 gap-4 text-center">
                              <div>
                                <p className="text-2xl font-bold text-green-600">{passedTests.length}</p>
                                <p className="text-xs text-muted-foreground">Passed</p>
                              </div>
                              <div>
                                <p className="text-2xl font-bold text-red-600">{failedTests.length}</p>
                                <p className="text-xs text-muted-foreground">Failed</p>
                              </div>
                              <div>
                                <p className="text-2xl font-bold text-yellow-600">{bugsFound.length}</p>
                                <p className="text-xs text-muted-foreground">Bugs</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </motion.div>
                  </div>
                  {status === 'running' && (
                    <motion.div
                      className="absolute top-4 right-4 bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Testing...
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" aria-hidden="true" />
                  Test Execution Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {demoSteps.map((step, index) => {
                    const stepStatus = stepStatuses[step.id] || 'pending';
                    const isCurrent = index === currentStepIndex && status === 'running';
                    return (
                      <motion.div
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-lg transition-colors',
                          stepStatus === 'completed' && 'bg-green-500/5',
                          stepStatus === 'failed' && 'bg-red-500/5',
                          stepStatus === 'running' && 'bg-primary/5',
                          isCurrent && 'ring-1 ring-primary'
                        )}
                      >
                        <div className={cn(
                          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium',
                          stepStatus === 'completed' && 'bg-green-500 text-white',
                          stepStatus === 'failed' && 'bg-red-500 text-white',
                          stepStatus === 'running' && 'bg-primary text-white animate-pulse',
                          stepStatus === 'pending' && 'bg-muted text-muted-foreground'
                        )}>
                          {stepStatus === 'completed' && <CheckCircle className="h-5 w-5" />}
                          {stepStatus === 'failed' && <XCircle className="h-5 w-5" />}
                          {stepStatus === 'running' && <Loader2 className="h-5 w-5 animate-spin" />}
                          {stepStatus === 'pending' && index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            'text-sm font-medium truncate',
                            stepStatus === 'completed' && 'text-green-700 dark:text-green-300',
                            stepStatus === 'failed' && 'text-red-700 dark:text-red-300',
                            stepStatus === 'running' && 'text-primary',
                            stepStatus === 'pending' && 'text-muted-foreground'
                          )}>
                            {step.title}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{step.action}</p>
                        </div>
                        <div className={cn(
                          'text-xs font-medium px-2 py-0.5 rounded',
                          stepStatus === 'completed' && 'bg-green-100 text-green-700',
                          stepStatus === 'failed' && 'bg-red-100 text-red-700',
                          stepStatus === 'running' && 'bg-primary/10 text-primary animate-pulse',
                          stepStatus === 'pending' && 'bg-muted text-muted-foreground'
                        )}>
                          {stepStatus === 'completed' && 'Done'}
                          {stepStatus === 'failed' && 'Failed'}
                          {stepStatus === 'running' && 'Running...'}
                          {stepStatus === 'pending' && 'Pending'}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                  Execution Logs
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-64">
                  <div className="p-4 font-mono text-xs space-y-1">
                    {logs.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">Click "Start Demo" to begin simulation</p>
                    ) : (
                      logs.map((log, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={cn(
                            'px-2 py-1 rounded',
                            log.includes('✓') && 'text-green-600',
                            log.includes('✗') && 'text-red-600',
                            log.includes('▶') && 'text-primary',
                            log.includes('📊') && 'text-blue-600',
                            log.includes('🐛') && 'text-yellow-600'
                          )}
                        >
                          {log}
                        </motion.div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button
                onClick={startDemo}
                disabled={status === 'running' || status === 'completed'}
                className="flex-1"
                size="lg"
              >
                {status === 'running' ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Running...
                  </>
                ) : status === 'paused' ? (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Resume
                  </>
                ) : status === 'completed' ? (
                  <>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Restart Demo
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Start Demo
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={pauseDemo}
                disabled={status !== 'running'}
                size="lg"
              >
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
            </div>

            <Button
              variant="ghost"
              onClick={resetDemo}
              className="w-full"
              disabled={status === 'idle'}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Simulation
            </Button>
          </div>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          <Tabs defaultValue="passed" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="passed">
                <CheckCircle className="h-4 w-4 mr-2" />
                Passed ({passedTests.length})
              </TabsTrigger>
              <TabsTrigger value="failed">
                <XCircle className="h-4 w-4 mr-2" />
                Failed ({failedTests.length})
              </TabsTrigger>
              <TabsTrigger value="bugs">
                <Bug className="h-4 w-4 mr-2" />
                Bugs ({bugsFound.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="passed" className="mt-4">
              <div className="space-y-2">
                {passedTests.map((test, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-green-500/5"
                  >
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{test}</span>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="failed" className="mt-4">
              <div className="space-y-2">
                {failedTests.map((test, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-red-500/5"
                  >
                    <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <span className="text-sm">{test}</span>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="bugs" className="mt-4">
              <div className="space-y-3">
                {bugsFound.map((bug, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-3 rounded-lg border"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            bug.severity === 'critical' ? 'destructive' :
                            bug.severity === 'high' ? 'destructive' :
                            bug.severity === 'medium' ? 'warning' : 'info'
                          }
                          size="sm"
                        >
                          {bug.severity}
                        </Badge>
                        <span className="font-medium text-sm">{bug.title}</span>
                      </div>
                      <AlertTriangle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{bug.description}</p>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <div className="md:col-span-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" aria-hidden="true" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {aiRecommendations.map((rec, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="rounded-lg border p-4"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <h4 className="font-medium text-foreground">{rec.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                        </div>
                        <Badge variant="outline" size="sm">AI Generated</Badge>
                      </div>
                      <div className="rounded bg-muted p-3 font-mono text-xs overflow-x-auto">
                        <code>{rec.code}</code>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}