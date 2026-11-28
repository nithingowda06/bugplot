'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { User, Mail, Lock, Bell, Globe, Palette, Database, Trash2, Save, Eye, EyeOff, Slack, Sun, Moon, Monitor, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/theme-provider';

const notificationOptions = [
  { id: 'emailTestComplete', label: 'Test run completed', description: 'Receive email when a test run finishes' },
  { id: 'emailBugFound', label: 'Bug discovered', description: 'Get notified when new bugs are found' },
  { id: 'emailTestFailed', label: 'Test run failed', description: 'Alert when a test run fails or errors' },
  { id: 'emailScheduledRun', label: 'Scheduled run started', description: 'Notification when scheduled tests begin' },
  { id: 'slackTestComplete', label: 'Test run completed (Slack)', description: 'Post to Slack when tests finish' },
  { id: 'slackBugFound', label: 'Bug discovered (Slack)', description: 'Post to Slack when bugs are found' },
  { id: 'weeklyDigest', label: 'Weekly digest', description: 'Summary of weekly testing activity' },
  { id: 'monthlyReport', label: 'Monthly report', description: 'Monthly QA summary report' },
];

const defaultNotifications: Record<string, boolean> = {
  emailTestComplete: true,
  emailBugFound: true,
  emailTestFailed: true,
  emailScheduledRun: false,
  slackTestComplete: true,
  slackBugFound: true,
  weeklyDigest: true,
  monthlyReport: true,
};

export function SettingsPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = React.useState('profile');
  const [notifications, setNotifications] = React.useState(defaultNotifications);
  const [passwordVisible, setPasswordVisible] = React.useState({ current: false, new: false, confirm: false });

  const handleNotificationChange = (id: string, checked: boolean) => {
    setNotifications((prev) => ({ ...prev, [id]: checked }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account, preferences, and notifications</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="h-4 w-4 mr-2" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="security">
            <Lock className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="data">
            <Database className="h-4 w-4 mr-2" />
            Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>Update your personal information and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" defaultValue="John" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" defaultValue="Doe" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" defaultValue="john@company.com" />
                <p className="text-sm text-muted-foreground">Email changes require verification</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" defaultValue="Acme Inc." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <select id="timezone" className="flex h-10 w-full items-center px-3 py-2 text-sm border border-input bg-background rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time (US & Canada)</option>
                  <option value="America/Chicago">Central Time (US & Canada)</option>
                  <option value="America/Denver">Mountain Time (US & Canada)</option>
                  <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                  <option value="Europe/London">London</option>
                  <option value="Europe/Paris">Paris</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                  <option value="Asia/Singapore">Singapore</option>
                </select>
              </div>
              <div className="flex justify-end pt-4 border-t">
                <Button><Save className="h-4 w-4 mr-2" /> Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Choose how and when you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Notifications
                </h3>
                <div className="space-y-3">
                  {notificationOptions.filter(n => n.id.startsWith('email')).map((option) => (
                    <div key={option.id} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{option.label}</p>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                      <Switch
                        checked={notifications[option.id]}
                        onCheckedChange={(checked) => handleNotificationChange(option.id, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
                  <Slack className="h-4 w-4" />
                  Slack Notifications
                </h3>
                <p className="text-sm text-muted-foreground mb-4">Requires Slack integration to be configured</p>
                <div className="space-y-3">
                  {notificationOptions.filter(n => n.id.startsWith('slack')).map((option) => (
                    <div key={option.id} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{option.label}</p>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                      <Switch
                        checked={notifications[option.id]}
                        onCheckedChange={(checked) => handleNotificationChange(option.id, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Digest Reports
                </h3>
                <div className="space-y-3">
                  {notificationOptions.filter(n => n.id === 'weeklyDigest' || n.id === 'monthlyReport').map((option) => (
                    <div key={option.id} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{option.label}</p>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                      <Switch
                        checked={notifications[option.id]}
                        onCheckedChange={(checked) => handleNotificationChange(option.id, checked)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Appearance
              </CardTitle>
              <CardDescription>Customize how BugPilot AI looks on your device</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium text-foreground mb-4">Theme</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'light', label: 'Light', icon: <Sun className="h-5 w-5" />, desc: 'Always use light mode' },
                    { value: 'dark', label: 'Dark', icon: <Moon className="h-5 w-5" />, desc: 'Always use dark mode' },
                    { value: 'system', label: 'System', icon: <Monitor className="h-5 w-5" />, desc: 'Match your system preference' },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={theme === option.value ? 'default' : 'outline'}
                      className="flex flex-col items-start gap-2 h-auto p-4 text-left"
                      onClick={() => setTheme(option.value as 'light' | 'dark' | 'system')}
                    >
                      <div className="flex items-center gap-2">
                        {option.icon}
                        <span className="font-medium">{option.label}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{option.desc}</p>
                    </Button>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium text-foreground mb-4">Density</h3>
                <div className="grid grid-cols-3 gap-4">
                  {['comfortable', 'compact', 'condensed'].map((density) => (
                    <Button
                      key={density}
                      variant="outline"
                      className="flex flex-col items-start gap-2 h-auto p-4 text-left"
                    >
                      <span className="font-medium capitalize">{density}</span>
                      <p className="text-sm text-muted-foreground">
                        {density === 'comfortable' && 'More spacing, easier to read'}
                        {density === 'compact' && 'Balanced spacing'}
                        {density === 'condensed' && 'Maximum information density'}
                      </p>
                    </Button>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-medium text-foreground mb-4">Animations</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Reduced Motion</p>
                    <p className="text-sm text-muted-foreground">Minimize animations and transitions</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Password & Security
              </CardTitle>
              <CardDescription>Manage your password and authentication methods</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Change Password</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="currentPassword"
                        type={passwordVisible.current ? 'text' : 'password'}
                        placeholder="Enter current password"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setPasswordVisible(p => ({ ...p, current: !p.current }))}
                      >
                        {passwordVisible.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={passwordVisible.new ? 'text' : 'password'}
                        placeholder="Enter new password"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setPasswordVisible(p => ({ ...p, new: !p.new }))}
                      >
                        {passwordVisible.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={passwordVisible.confirm ? 'text' : 'password'}
                        placeholder="Confirm new password"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={() => setPasswordVisible(p => ({ ...p, confirm: !p.confirm }))}
                      >
                        {passwordVisible.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
                <Button className="mt-2"><Save className="h-4 w-4 mr-2" /> Update Password</Button>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Two-Factor Authentication</h3>
                <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                <Button variant="outline">Enable 2FA</Button>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Active Sessions</h3>
                <p className="text-sm text-muted-foreground">Manage your active login sessions</p>
                <div className="space-y-2">
                  {[
                    { device: 'Chrome on macOS', location: 'San Francisco, CA', current: true, lastActive: 'Now' },
                    { device: 'Safari on iOS', location: 'San Francisco, CA', current: false, lastActive: '2h ago' },
                    { device: 'Chrome on Windows', location: 'New York, NY', current: false, lastActive: '1d ago' },
                  ].map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Monitor className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{session.device}</p>
                          <p className="text-sm text-muted-foreground">{session.location} • {session.lastActive}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {session.current && <Badge variant="default" size="sm">Current</Badge>}
                        {!session.current && <Button variant="ghost" size="sm">Revoke</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Management
              </CardTitle>
              <CardDescription>Control your data retention and export options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Data Retention</h3>
                <p className="text-sm text-muted-foreground">Configure how long test results and bug data are stored</p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="testRetention">Test Results Retention</Label>
                    <select id="testRetention" defaultValue="90" className="flex h-10 w-full items-center px-3 py-2 text-sm border border-input bg-background rounded-lg">
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">1 year</option>
                      <option value="730">2 years</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bugRetention">Bug Data Retention</Label>
                    <select id="bugRetention" defaultValue="180" className="flex h-10 w-full items-center px-3 py-2 text-sm border border-input bg-background rounded-lg">
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">1 year</option>
                      <option value="730">2 years</option>
                      <option value="forever">Forever</option>
                    </select>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Export Data</h3>
                <p className="text-sm text-muted-foreground">Download your data in various formats</p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" asChild>
                    <a href="/dashboard/settings/export?format=json">
                      <Download className="h-4 w-4 mr-2" />
                      Export as JSON
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/dashboard/settings/export?format=csv">
                      <Download className="h-4 w-4 mr-2" />
                      Export as CSV
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/dashboard/settings/export?format=pdf">
                      <Download className="h-4 w-4 mr-2" />
                      Export Reports (PDF)
                    </a>
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="space-y-4 border border-destructive/20 rounded-lg p-4 bg-destructive/5">
                <h3 className="font-medium text-destructive flex items-center gap-2">
                  <Trash2 className="h-5 w-5" />
                  Danger Zone
                </h3>
                <p className="text-sm text-muted-foreground">Irreversible actions that permanently delete your data</p>
                <div className="flex gap-3">
                  <Button variant="destructive" asChild>
                    <a href="/dashboard/settings/delete-account">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Account
                    </a>
                  </Button>
                  <Button variant="destructive" asChild>
                    <a href="/dashboard/settings/delete-all-data">
                      <Database className="h-4 w-4 mr-2" />
                      Delete All Data
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}