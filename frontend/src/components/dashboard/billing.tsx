'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { CreditCard, FileText, Download, ArrowUpRight, CheckCircle, Settings, Plus, Shield, Zap, Users, Globe, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

const currentPlan = {
  id: 'professional',
  name: 'Professional',
  price: 2999,
  currency: 'INR',
  interval: 'month',
  status: 'active',
  renewsAt: 'Feb 15, 2025',
  features: [
    '20 websites',
    '200 test runs/month',
    'Scheduled testing',
    'Advanced reports',
    'GitHub integration',
    'Slack notifications',
    'Priority email support',
    '90-day retention',
  ],
};

const usage = {
  websites: { used: 12, limit: 20 },
  testRuns: { used: 156, limit: 200 },
  teamMembers: { used: 4, limit: 10 },
  storage: { used: 2.4, limit: 10 }, // GB
};

const invoices = [
  { id: 'inv_001', date: 'Jan 15, 2025', amount: 2999, status: 'paid', period: 'Jan 15 – Feb 15, 2025' },
  { id: 'inv_002', date: 'Dec 15, 2024', amount: 2999, status: 'paid', period: 'Dec 15 – Jan 15, 2025' },
  { id: 'inv_003', date: 'Nov 15, 2024', amount: 2999, status: 'paid', period: 'Nov 15 – Dec 15, 2024' },
  { id: 'inv_004', date: 'Oct 15, 2024', amount: 2999, status: 'paid', period: 'Oct 15 – Nov 15, 2024' },
  { id: 'inv_005', date: 'Sep 15, 2024', amount: 999, status: 'paid', period: 'Sep 15 – Oct 15, 2024' },
  { id: 'inv_006', date: 'Aug 15, 2024', amount: 999, status: 'paid', period: 'Aug 15 – Sep 15, 2024' },
];

const paymentMethods = [
  { id: 'pm_001', type: 'card', brand: 'Visa', last4: '4242', expiry: '12/27', default: true },
  { id: 'pm_002', type: 'card', brand: 'Mastercard', last4: '8888', expiry: '06/26', default: false },
];

const plans = [
  { id: 'free', name: 'Free', price: 0, interval: 'month', features: ['1 website', '5 test runs/month', 'Basic reports', 'Community support'] },
  { id: 'starter', name: 'Starter', price: 999, interval: 'month', features: ['5 websites', '50 test runs/month', 'AI bug analysis', 'PDF reports', 'Email notifications', '30-day retention'] },
  { id: 'professional', name: 'Professional', price: 2999, interval: 'month', features: ['20 websites', '200 test runs/month', 'Scheduled testing', 'Advanced reports', 'GitHub integration', 'Slack notifications', 'Priority email support', '90-day retention'] },
  { id: 'business', name: 'Business', price: 9999, interval: 'month', features: ['100 websites', '1,000 test runs/month', 'Team collaboration', 'API access', 'Custom integrations', 'SSO/SAML', '24/7 priority support', 'Dedicated success manager', '365-day retention'] },
];

export function BillingPage() {
  const [activeTab, setActiveTab] = React.useState('overview');

  const getUsagePercent = (used: number, limit: number) => Math.min((used / limit) * 100, 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Billing</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription, payment methods, and invoices</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">
            <CreditCard className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="invoices">
            <FileText className="h-4 w-4 mr-2" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="payment">
            <CreditCard className="h-4 w-4 mr-2" />
            Payment Methods
          </TabsTrigger>
          <TabsTrigger value="plans">
            <ArrowUpRight className="h-4 w-4 mr-2" />
            Change Plan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2 space-y-6"
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Current Plan
                      </CardTitle>
                      <Badge variant={currentPlan.status === 'active' ? 'success' : 'outline'} className="ml-2">
                        {currentPlan.status.charAt(0).toUpperCase() + currentPlan.status.slice(1)}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a href="/dashboard/billing?tab=plans">
                        <ArrowUpRight className="h-4 w-4 mr-2" />
                        Change Plan
                      </a>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-6 p-4 rounded-lg bg-muted/50">
                    <div className="text-4xl font-bold text-foreground">
                      {formatCurrency(currentPlan.price, currentPlan.currency)}
                    </div>
                    <div className="text-muted-foreground">
                      <span>/ {currentPlan.interval}</span>
                    </div>
                    <div className="flex-1 border-l border-border pl-4 ml-4">
                      <p className="text-sm text-muted-foreground">Renews on {currentPlan.renewsAt}</p>
                      <p className="text-sm font-medium text-foreground">{currentPlan.name} Plan</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-foreground mb-3">Included Features</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentPlan.features.map((feature, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="flex items-center gap-2 text-sm"
                        >
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Current Usage
                  </CardTitle>
                  <CardDescription>This billing period (Jan 15 – Feb 15, 2025)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { key: 'websites', label: 'Websites', icon: Globe, used: usage.websites.used, limit: usage.websites.limit, color: 'text-blue-500' },
                    { key: 'testRuns', label: 'Test Runs', icon: Zap, used: usage.testRuns.used, limit: usage.testRuns.limit, color: 'text-green-500' },
                    { key: 'teamMembers', label: 'Team Members', icon: Users, used: usage.teamMembers.used, limit: usage.teamMembers.limit, color: 'text-purple-500' },
                    { key: 'storage', label: 'Storage (GB)', icon: Database, used: usage.storage.used, limit: usage.storage.limit, color: 'text-orange-500' },
                  ].map((item) => (
                    <motion.div
                      key={item.key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <item.icon className={cn('h-4 w-4', item.color)} />
                          <span className="font-medium">{item.label}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{item.used} / {item.limit}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${getUsagePercent(item.used, item.limit)}%` }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Plan Protection
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-900/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-200">No failed payments</p>
                        <p className="text-sm text-green-600 dark:text-green-400">Your subscription is in good standing</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2" asChild>
                      <a href="/dashboard/billing?tab=payment">
                        <CreditCard className="h-4 w-4" />
                        Update Payment Method
                      </a>
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2" asChild>
                      <a href="/dashboard/billing?tab=plans">
                        <ArrowUpRight className="h-4 w-4" />
                        Upgrade or Downgrade
                      </a>
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2" asChild>
                      <a href="/dashboard/settings">
                        <Settings className="h-4 w-4" />
                        Manage Account
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Add-ons
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'Additional Test Runs', price: 499, unit: '100 runs', description: 'Extra test runs beyond your plan limit' },
                    { name: 'Additional Websites', price: 299, unit: 'per website', description: 'Add more websites to monitor' },
                    { name: 'Priority Support', price: 1999, unit: 'month', description: '24/7 phone & chat support' },
                    { name: 'Custom Retention', price: 999, unit: 'month', description: 'Extend data retention up to 3 years' },
                  ].map((addon, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50"
                    >
                      <div>
                        <p className="font-medium">{addon.name}</p>
                        <p className="text-sm text-muted-foreground">{addon.description}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{formatCurrency(addon.price, 'INR')}</span>
                        <span className="text-sm text-muted-foreground">/{addon.unit}</span>
                        <Button variant="outline" size="sm">Add</Button>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Invoice History
                </CardTitle>
                <CardDescription>View and download your billing invoices</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="rounded-lg border divide-y divide-border">
                <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                  <div>Invoice</div>
                  <div>Period</div>
                  <div className="text-right">Amount</div>
                  <div>Status</div>
                  <div className="w-10 text-right"></div>
                </div>
                {invoices.map((invoice, index) => (
                  <motion.div
                    key={invoice.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="grid grid-cols-5 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="font-mono text-sm">{invoice.id}</div>
                    <div className="text-sm">{invoice.period}</div>
                    <div className="text-right font-medium">{formatCurrency(invoice.amount, 'INR')}</div>
                    <div>
                      <Badge variant={invoice.status === 'paid' ? 'success' : 'outline'} size="sm">
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex justify-end">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Methods
              </CardTitle>
              <CardDescription>Manage your payment methods for automatic billing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentMethods.map((method, index) => (
                <motion.div
                  key={method.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-lg border"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-9 rounded-lg bg-muted flex items-center justify-center">
                      {method.brand === 'Visa' && (
                        <svg className="h-6 w-6 text-blue-600" viewBox="0 0 100 100"><text x="50" y="65" textAnchor="middle" fontSize="50" fontWeight="bold" fill="currentColor">V</text></svg>
                      )}
                      {method.brand === 'Mastercard' && (
                        <svg className="h-6 w-6 text-orange-600" viewBox="0 0 100 100"><circle cx="35" cy="50" r="25" fill="currentColor" opacity="0.8"/><circle cx="65" cy="50" r="25" fill="currentColor" opacity="0.8"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{method.brand} ending in {method.last4}</p>
                      <p className="text-sm text-muted-foreground">Expires {method.expiry}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {method.default && <Badge variant="default" size="sm">Default</Badge>}
                    <Button variant="ghost" size="sm">Make Default</Button>
                    <Button variant="ghost" size="sm" className="text-destructive">Remove</Button>
                  </div>
                </motion.div>
              ))}
              <Button variant="outline" className="w-full sm:w-auto mt-4" asChild>
                <a href="/dashboard/billing/payment-methods/add">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Payment Method
                </a>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={cn(
                  'relative h-full flex flex-col',
                  plan.id === currentPlan.id && 'border-primary shadow-lg shadow-primary/10'
                )}>
                  {plan.id === currentPlan.id && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="default" className="px-3 py-1">Current Plan</Badge>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-display-sm font-bold text-foreground">
                        {plan.price === 0 ? 'Free' : formatCurrency(plan.price, 'INR')}
                      </span>
                      <span className="text-muted-foreground">/{plan.interval}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-4">
                    <ul className="space-y-2" role="list">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant={plan.id === currentPlan.id ? 'outline' : plan.price > currentPlan.price ? 'premium' : 'outline'}
                      className="w-full"
                      disabled={plan.id === currentPlan.id}
                      asChild
                    >
                      <a href={`/signup?plan=${plan.id}`}>
                        {plan.id === currentPlan.id ? 'Current Plan' : plan.price > currentPlan.price ? 'Upgrade' : 'Downgrade'}
                      </a>
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}