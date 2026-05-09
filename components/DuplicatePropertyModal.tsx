import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type MatchedProperty = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  match_type: string;
};

export type DuplicatePropertyModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matches: MatchedProperty[];
  onAttach: (canonicalPropertyId: string) => void;
  onReview: (canonicalPropertyId: string) => void;
  onCancel: () => void;
  isAttaching?: boolean;
};

export function DuplicatePropertyModal({
  open,
  onOpenChange,
  matches,
  onAttach,
  onReview,
  onCancel,
  isAttaching = false,
}: DuplicatePropertyModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const bestMatch = matches[0];
  if (!bestMatch) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.warning}22` }]}>
            <Ionicons name="warning-outline" size={28} color={palette.warning} />
          </View>
          <DialogTitle style={styles.centerTitle}>This property already exists on Neighbel</DialogTitle>
          <DialogDescription style={styles.centerDesc}>
            You can still represent this property. Public property details follow a shared canonical listing record, and default
            visibility is determined by listing completeness, data accuracy, and verification status.
          </DialogDescription>
        </DialogHeader>

        <View style={[styles.matchBox, { borderColor: palette.border, backgroundColor: palette.muted }]}>
          <Text style={[styles.matchTitle, { color: palette.text }]}>Existing property</Text>
          <Text style={[styles.matchAddr, { color: palette.icon }]}>
            {bestMatch.address_line1}, {bestMatch.city}, {bestMatch.state} {bestMatch.zip}
          </Text>
          {bestMatch.match_type === 'fuzzy' ? (
            <Text style={[styles.fuzzy, { color: palette.warning }]}>Possible match — please confirm</Text>
          ) : null}
        </View>

        <DialogFooter style={styles.footer}>
          <Button onPress={() => onAttach(bestMatch.id)} disabled={isAttaching} title={isAttaching ? 'Attaching…' : 'Continue and attach to this property'} />
          <Button variant="outline" onPress={() => onReview(bestMatch.id)} title="Review existing property" />
          <Button variant="ghost" onPress={onCancel} title="Cancel" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  centerTitle: { textAlign: 'center' },
  centerDesc: { textAlign: 'center' },
  matchBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  matchTitle: { fontSize: 14, fontWeight: '600' },
  matchAddr: { fontSize: 14 },
  fuzzy: { fontSize: 12, marginTop: 4 },
  footer: { gap: 10, flexDirection: 'column', alignItems: 'stretch' },
});
