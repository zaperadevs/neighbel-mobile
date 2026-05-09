import { useRouter } from 'expo-router';

import { FeedbackListSection, type FeedbackEntry } from '@/components/FeedbackListSection';

export type FsboRecentFeedbackSectionProps = {
  entries?: FeedbackEntry[];
  isLoading?: boolean;
};

export function FsboRecentFeedbackSection({ entries = [], isLoading = false }: FsboRecentFeedbackSectionProps) {
  const router = useRouter();
  return (
    <FeedbackListSection
      title="Recent Feedback"
      entries={entries}
      loading={isLoading}
      onView={(entry) => {
        router.push(`/owner/listings/${entry.listing_id}/feedback` as never);
      }}
    />
  );
}
