import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type FeedbackEntry = {
  feedback_id: string;
  listing_id: string;
  listing_address: string;
  buyer_name: string;
  feeling: string;
  notes?: string | null;
  created_at: string;
};

export type FeedbackListSectionProps = {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  entries: FeedbackEntry[];
  loading?: boolean;
  highlightNew?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onView: (entry: FeedbackEntry) => void;
  pending?: boolean;
};

const FEELING: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  interested: { label: 'Interested', variant: 'default' },
  not_interested: { label: 'Not Interested', variant: 'secondary' },
  unsure: { label: 'Unsure', variant: 'outline' },
};

function formatRelativeTime(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  return `${diffDay}d ago`;
}

export function FeedbackListSection({
  title,
  icon = 'chatbubble-ellipses-outline',
  entries,
  loading = false,
  highlightNew = false,
  emptyTitle = 'No feedback yet',
  emptyDescription = 'After showings, feedback from buyers will appear here.',
  onView,
  pending = false,
}: FeedbackListSectionProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];

  if (loading) return null;

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Ionicons name={icon} size={18} color={highlightNew ? palette.primary : palette.text} />
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      </View>

      {entries.length === 0 ? (
        <Card>
          <CardContent style={styles.empty}>
            <Ionicons name="chatbubble-outline" size={38} color={palette.icon} />
            <Text style={[styles.emptyTitle, { color: palette.text }]}>{emptyTitle}</Text>
            <Text style={[styles.emptyDesc, { color: palette.icon }]}>{emptyDescription}</Text>
          </CardContent>
        </Card>
      ) : (
        <View style={styles.list}>
          {entries.map((entry) => {
            const feelingInfo = FEELING[entry.feeling] ?? { label: entry.feeling, variant: 'outline' as const };
            return (
              <Card
                key={entry.feedback_id}
                style={highlightNew ? { borderColor: `${palette.primary}55`, borderWidth: 1 } : undefined}>
                <CardContent style={styles.row}>
                  <View style={styles.meta}>
                    <Text style={[styles.addr, { color: palette.icon }]} numberOfLines={1}>
                      {entry.listing_address}
                    </Text>
                    <View style={styles.sub}>
                      <Text style={[styles.name, { color: palette.text }]}>{entry.buyer_name}</Text>
                      <Badge variant={feelingInfo.variant}>{feelingInfo.label}</Badge>
                    </View>
                    {entry.notes ? (
                      <Text style={[styles.notes, { color: palette.icon }]} numberOfLines={1}>
                        {entry.notes}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.right}>
                    <Text style={[styles.time, { color: palette.icon }]}>{formatRelativeTime(entry.created_at)}</Text>
                    <Button size="sm" variant="outline" onPress={() => onView(entry)} disabled={pending}>
                      View Feedback
                    </Button>
                  </View>
                </CardContent>
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12, marginBottom: 24 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  empty: { alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 28 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyDesc: { fontSize: 14, textAlign: 'center' },
  list: { gap: 10 },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'space-between', alignItems: 'center' },
  meta: { flex: 1, minWidth: 0, gap: 6 },
  addr: { fontSize: 12, fontWeight: '500' },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  name: { fontSize: 14, fontWeight: '600' },
  notes: { fontSize: 13 },
  right: { alignItems: 'flex-end', gap: 8 },
  time: { fontSize: 12 },
});
