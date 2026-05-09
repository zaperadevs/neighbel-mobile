const BLOCKED_REDIRECTS = ['/account/delete'];

export function isSafeRedirect(url: string): boolean {
  if (!url.startsWith('/') || url.startsWith('//') || url.includes('://')) return false;
  return !BLOCKED_REDIRECTS.some((r) => url.startsWith(r));
}
