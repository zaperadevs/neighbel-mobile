export function determineInitialThread(
  conversations: { id: string }[],
  deepLinkThreadId: string | null,
  lastOpenedThreadId: string | null,
): string | null {
  if (deepLinkThreadId) {
    const isValid = conversations.some((c) => c.id === deepLinkThreadId);
    if (isValid) return deepLinkThreadId;
  }

  if (conversations.length === 1) {
    return conversations[0].id;
  }

  if (lastOpenedThreadId) {
    const isValid = conversations.some((c) => c.id === lastOpenedThreadId);
    if (isValid) return lastOpenedThreadId;
  }

  return null;
}
