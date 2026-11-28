'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { Plus, Search, MoreHorizontal, UserPlus, Mail, Shield, UserX, Settings, Crown, UserCheck, UserCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

const teamMembers = [
  { id: 'usr_001', name: 'John Doe', email: 'john@company.com', role: 'owner', status: 'active', avatar: null, joined: 'Jan 15, 2024', lastActive: '2h ago' },
  { id: 'usr_002', name: 'Sarah Chen', email: 'sarah@company.com', role: 'admin', status: 'active', avatar: null, joined: 'Feb 20, 2024', lastActive: '5m ago' },
  { id: 'usr_003', name: 'Mike Rodriguez', email: 'mike@company.com', role: 'member', status: 'active', avatar: null, joined: 'Mar 10, 2024', lastActive: '1h ago' },
  { id: 'usr_004', name: 'Emily Watson', email: 'emily@company.com', role: 'member', status: 'pending', avatar: null, joined: 'Jan 28, 2025', lastActive: 'Never' },
  { id: 'usr_005', name: 'David Kim', email: 'david@company.com', role: 'viewer', status: 'active', avatar: null, joined: 'Apr 5, 2024', lastActive: '3d ago' },
];

const pendingInvites = [
  { id: 'inv_001', email: 'alex@company.com', role: 'member', invitedBy: 'John Doe', invitedAt: 'Jan 28, 2025' },
  { id: 'inv_002', email: 'lisa@company.com', role: 'viewer', invitedBy: 'Sarah Chen', invitedAt: 'Jan 29, 2025' },
];

const roleOptions = [
  { value: 'owner', label: 'Owner', description: 'Full access including billing and team management' },
  { value: 'admin', label: 'Admin', description: 'Manage projects, tests, and team members' },
  { value: 'member', label: 'Member', description: 'Run tests, view reports, manage bugs' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access to reports and dashboards' },
];

export function TeamPage() {
  const [activeTab, setActiveTab] = React.useState('members');
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredMembers = teamMembers.filter((member) =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadge = (role: string) => (
    <Badge
      variant={
        role === 'owner' ? 'default' :
        role === 'admin' ? 'secondary' :
        role === 'member' ? 'outline' : 'info'
      }
      size="sm"
    >
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </Badge>
  );

  const getStatusBadge = (status: string) => (
    <Badge
      variant={
        status === 'active' ? 'success' :
        status === 'pending' ? 'warning' : 'outline'
      }
      size="sm"
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Team</h1>
          <p className="text-muted-foreground mt-1">Manage team members and permissions</p>
        </div>
        <Button variant="premium" asChild>
          <a href="/dashboard/team/invite">
            <UserPlus className="h-4 w-4 mr-2" />
            Invite Member
          </a>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="members">
            <UserCircle className="h-4 w-4 mr-2" />
            Members ({teamMembers.length})
          </TabsTrigger>
          <TabsTrigger value="invites">
            <Mail className="h-4 w-4 mr-2" />
            Invitations ({pendingInvites.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <Card>
            <CardHeader className="pb-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredMembers.length === 0 ? (
                <div className="p-12 text-center">
                  <UserCircle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No team members found</h3>
                  <p className="text-muted-foreground mb-4">Invite your first team member to collaborate</p>
                  <Button variant="premium" asChild>
                    <a href="/dashboard/team/invite">Invite Member</a>
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border divide-y divide-border">
                  <div className="grid grid-cols-6 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                    <div className="col-span-2">Member</div>
                    <div className="hidden md:block">Role</div>
                    <div>Status</div>
                    <div className="hidden lg:block">Joined</div>
                    <div className="hidden lg:block">Last Active</div>
                    <div className="w-10 text-right"></div>
                  </div>
                  {filteredMembers.map((member, index) => (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="grid grid-cols-6 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="col-span-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={member.avatar || undefined} alt={member.name} />
                            <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-foreground">{member.name}</p>
                              {member.role === 'owner' && <Crown className="h-4 w-4 text-yellow-500" />}
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="hidden md:block">{getRoleBadge(member.role)}</div>
                      <div>{getStatusBadge(member.status)}</div>
                      <div className="hidden lg:block text-sm text-muted-foreground">{member.joined}</div>
                      <div className="hidden lg:block text-sm text-muted-foreground">{member.lastActive}</div>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Settings className="mr-2 h-4 w-4" />
                              Edit Profile
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Shield className="mr-2 h-4 w-4" />
                              Change Role
                            </DropdownMenuItem>
                            {member.id !== 'usr_001' && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive">
                                  <UserX className="mr-2 h-4 w-4" />
                                  Remove from Team
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invites">
          <Card>
            <CardContent className="p-0">
              {pendingInvites.length === 0 ? (
                <div className="p-12 text-center">
                  <Mail className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No pending invitations</h3>
                  <p className="text-muted-foreground mb-4">Invited team members will appear here</p>
                </div>
              ) : (
                <div className="rounded-lg border divide-y divide-border">
                  <div className="grid grid-cols-5 gap-4 px-4 py-3 bg-muted/50 text-sm font-medium text-muted-foreground">
                    <div>Email</div>
                    <div>Role</div>
                    <div>Invited By</div>
                    <div>Invited At</div>
                    <div className="w-10 text-right"></div>
                  </div>
                  {pendingInvites.map((invite, index) => (
                    <motion.div
                      key={invite.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="grid grid-cols-5 gap-4 px-4 py-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="font-medium">{invite.email}</div>
                      <div>{getRoleBadge(invite.role)}</div>
                      <div className="text-sm text-muted-foreground">{invite.invitedBy}</div>
                      <div className="text-sm text-muted-foreground">{invite.invitedAt}</div>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" />
                              Resend Invitation
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <XCircle className="mr-2 h-4 w-4" />
                              Cancel Invitation
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Role Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Permission</th>
                  {roleOptions.map((role) => (
                    <th key={role.value} className="text-center p-4 font-medium text-foreground capitalize">{role.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { perm: 'View dashboard & reports', owner: true, admin: true, member: true, viewer: true },
                  { perm: 'Create & run tests', owner: true, admin: true, member: true, viewer: false },
                  { perm: 'Manage bugs & issues', owner: true, admin: true, member: true, viewer: false },
                  { perm: 'Create & manage projects', owner: true, admin: true, member: false, viewer: false },
                  { perm: 'Manage team members', owner: true, admin: true, member: false, viewer: false },
                  { perm: 'Manage integrations', owner: true, admin: true, member: false, viewer: false },
                  { perm: 'View billing & usage', owner: true, admin: false, member: false, viewer: false },
                  { perm: 'Manage subscription', owner: true, admin: false, member: false, viewer: false },
                  { perm: 'Delete organization', owner: true, admin: false, member: false, viewer: false },
                ].map((row, index) => (
                  <tr key={index} className="border-b border-border/50">
                    <td className="p-4 font-medium text-foreground">{row.perm}</td>
                    <td className="text-center p-4">{row.owner ? <UserCheck className="h-5 w-5 text-green-500 mx-auto" /> : <XCircle className="h-5 w-5 text-muted-foreground/30 mx-auto" />}</td>
                    <td className="text-center p-4">{row.admin ? <UserCheck className="h-5 w-5 text-green-500 mx-auto" /> : <XCircle className="h-5 w-5 text-muted-foreground/30 mx-auto" />}</td>
                    <td className="text-center p-4">{row.member ? <UserCheck className="h-5 w-5 text-green-500 mx-auto" /> : <XCircle className="h-5 w-5 text-muted-foreground/30 mx-auto" />}</td>
                    <td className="text-center p-4">{row.viewer ? <UserCheck className="h-5 w-5 text-green-500 mx-auto" /> : <XCircle className="h-5 w-5 text-muted-foreground/30 mx-auto" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
        </Card>
    </div>
  );
}