'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { fieldClass, ErrorMessage } from '@/features/dashboard/ui';
import { apiClient } from '@/services/api-client';

interface Result {
  label: string;
  href: string;
  type: 'workspace' | 'navigation' | 'project';
}

export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [index, setIndex] = useState(0);
  const router = useRouter();
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(() => {
    const timeout = setTimeout(() => {
      setTerm(input.trim());
      setIndex(0);
    }, 220);
    return () => clearTimeout(timeout);
  }, [input]);
  const query = useQuery({
    queryKey: ['search', term],
    enabled: open,
    queryFn: ({ signal }) =>
      apiClient.get<{ items: Result[] }>(`/search?q=${encodeURIComponent(term)}`, signal),
  });
  const loading = input.trim() !== term || query.isPending;
  const items = loading || query.isError ? [] : (query.data?.items ?? []);
  function choose(item: Result) {
    router.push(item.href);
    setOpen(false);
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOpen(true)}
          aria-label="Global search"
        >
          <Search className="h-4 w-4" />
          <span className="ml-2 hidden sm:inline">Search</span>
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent>
          <DialogTitle>Search BugPilot</DialogTitle>
          <DialogDescription className="sr-only">
            Find a project, workspace, or application page.
          </DialogDescription>
          <input
            className={fieldClass}
            aria-label="Search navigation and workspaces"
            placeholder="Search navigation and workspaces"
            maxLength={100}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls="search-results"
            aria-activedescendant={items[index] ? `search-result-${index}` : undefined}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const direction = event.key === 'ArrowDown' ? 1 : -1;
                if (items.length) setIndex((index + direction + items.length) % items.length);
              }
              if (event.key === 'Enter' && items[index]) choose(items[index]);
            }}
          />
          <ErrorMessage error={query.error} />
          {loading && (
            <p role="status" className="text-sm text-muted-foreground">
              Searching…
            </p>
          )}
          {!loading && !query.error && items.length === 0 && (
            <p className="text-sm text-muted-foreground">No matching results.</p>
          )}
          <div
            id="search-results"
            role="listbox"
            aria-label="Search results"
            className="max-h-72 overflow-auto"
          >
            {items.map((item, position) => (
              <div
                key={item.href}
                id={`search-result-${position}`}
                role="option"
                aria-selected={position === index}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setIndex(position)}
                onClick={() => choose(item)}
                className={`flex cursor-pointer justify-between rounded px-3 py-2 text-sm ${position === index ? 'bg-accent' : ''}`}
              >
                <span>{item.label}</span>
                <span className="text-muted-foreground">{item.type}</span>
              </div>
            ))}
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
