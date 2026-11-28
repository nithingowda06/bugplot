'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Construction, ArrowLeft, Home, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    href: string;
    variant?: 'default' | 'outline' | 'ghost';
  };
  backHref?: string;
  showHomeLink?: boolean;
  features?: Array<{ name: string; description: string; comingSoon?: boolean }>;
}

export function PlaceholderPage({
  title,
  description,
  icon,
  action,
  backHref,
  showHomeLink = true,
  features,
}: PlaceholderPageProps) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full text-center"
      >
        <div className="mb-6">
          {icon || (
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-4">
              <Construction className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">{title}</h1>
        <p className="text-body text-muted-foreground mb-8">{description}</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
          {action && (
            <Button variant={action.variant || 'default'} asChild>
              <a href={action.href}>{action.label}</a>
            </Button>
          )}
          {backHref && (
            <Button variant="outline" asChild>
              <a href={backHref}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </a>
            </Button>
          )}
          {showHomeLink && (
            <Button variant="ghost" asChild>
              <a href="/">
                <Home className="h-4 w-4 mr-2" />
                Home
              </a>
            </Button>
          )}
        </div>

        {features && features.length > 0 && (
          <Card className="text-left">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-foreground mb-4">Planned Features</h3>
              <ul className="space-y-3" role="list">
                {features.map((feature, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <div className={cn(
                      'flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center',
                      feature.comingSoon ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'
                    )}>
                      {feature.comingSoon ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <CheckCircle className="h-3 w-3" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{feature.name}</p>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 p-4 rounded-lg bg-muted/50 border">
          <AlertCircle className="h-5 w-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            This page is under active development. Features and UI may change before release.
          </p>
        </div>
      </motion.div>
    </div>
  );
}