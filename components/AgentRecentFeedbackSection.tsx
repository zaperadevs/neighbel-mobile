import { useRouter } from 'expo-router';

import { FeedbackListSection, type FeedbackEntry } from '@/components/FeedbackListSection';

export type AgentRecentFeedbackSectionProps = {
  entries?: FeedbackEntry[];
  isLoading?: boolean;
};

export function AgentRecentFeedbackSection({ entries = [], isLoading = false }: AgentRecentFeedbackSectionProps) {
  const router = useRouter();
  return (
    <FeedbackListSection
      title="Recent Feedback"
      entries={entries}
      loading={isLoading}
      onView={(entry) => {
        router.push(`/agent/listings/${entry.listing_id}/feedback` as never);
      }}
    />
  );
}
