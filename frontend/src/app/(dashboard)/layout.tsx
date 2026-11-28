'use client';

import type { ReactNode } from 'react';
import { ProtectedDashboard } from '@/features/dashboard/shell';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <ProtectedDashboard>{children}</ProtectedDashboard>;
}
