import { useRouter } from 'expo-router';

import { FeedbackListSection, type FeedbackEntry } from '@/components/FeedbackListSection';

export type AllFeedbackSectionProps = {
  entries?: FeedbackEntry[];
  isLoading?: boolean;
  isPending?: boolean;
  onMarkRead?: (listingId: string) => void;
};

export function AllFeedbackSection({
  entries = [],
  isLoading = false,
  isPending = false,
  onMarkRead,
}: AllFeedbackSectionProps) {
  const router = useRouter();
  return (
    <FeedbackListSection
      title="All Feedback"
      entries={entries}
      loading={isLoading}
      pending={isPending}
      onView={(entry) => {
        onMarkRead?.(entry.listing_id);
        router.push(`/seller/listings/${entry.listing_id}/feedback` as never);
      }}
    />
  );
}
