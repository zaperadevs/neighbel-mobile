import { useRouter } from 'expo-router';

import { FeedbackListSection, type FeedbackEntry } from '@/components/FeedbackListSection';

export type NewFeedbackSectionProps = {
  entries?: FeedbackEntry[];
  isLoading?: boolean;
  isPending?: boolean;
  onMarkRead?: (listingId: string) => void;
};

export function NewFeedbackSection({
  entries = [],
  isLoading = false,
  isPending = false,
  onMarkRead,
}: NewFeedbackSectionProps) {
  const router = useRouter();
  if (isLoading || entries.length === 0) return null;
  return (
    <FeedbackListSection
      title={`New Feedback (${entries.length})`}
      icon="chatbubble-ellipses-outline"
      entries={entries}
      loading={isLoading}
      highlightNew
      pending={isPending}
      onView={(entry) => {
        onMarkRead?.(entry.listing_id);
        router.push(`/seller/listings/${entry.listing_id}/feedback` as never);
      }}
    />
  );
}
