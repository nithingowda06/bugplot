'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  separator?: React.ReactNode;
}

export function Breadcrumbs({ items, className, separator = <ChevronRight className="h-4 w-4" /> }: BreadcrumbsProps) {
  return (
    <nav className={cn('flex items-center gap-1 text-sm', className)} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1">
            {index > 0 && (
              <span className={cn('text-muted-foreground/50', 'flex h-4 w-4')} aria-hidden="true">
                {separator}
              </span>
            )}
            {item.href ? (
              <a
                href={item.href}
                className={cn(
                  'transition-colors hover:text-foreground',
                  index === items.length - 1 && 'font-medium text-foreground'
                )}
              >
                {item.label}
              </a>
            ) : (
              <span
                className={cn(
                  'font-medium text-foreground',
                  index === items.length - 1 && 'text-foreground'
                )}
                aria-current={index === items.length - 1 ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}