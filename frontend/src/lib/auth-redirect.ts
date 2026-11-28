const base = 'https://internal.invalid';

export function safeAuthRedirect(value: string | null) {
  if (!value?.startsWith('/')) return '/dashboard';
  try {
    const target = new URL(value, base);
    if (target.origin !== base || target.pathname.startsWith('//')) return '/dashboard';
    return target.pathname + target.search + target.hash;
  } catch {
    return '/dashboard';
  }
}
