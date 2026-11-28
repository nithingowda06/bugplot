'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Navbar } from './navbar';
import { Footer } from './footer';

export function PublicLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) return <>{children}</>;
  return <div className="relative flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>;
}
