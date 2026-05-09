import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  buildLocalDateTimeISO,
  formatRequestedAt,
  getLocalToday,
  getMaxDate,
  isDateTimeInPast,
} from '@/src/lib/tour-date-utils';

export type ProposedSlot = {
  start_at: string;
  end_at: string | null;
};

export type ActiveProposal = {
  proposed_by: 'agent' | 'buyer';
  proposed_options: ProposedSlot[];
  created_at: string;
};

export type BuyerProposalCardProps = {
  proposal: ActiveProposal;
  requesterTz: string | null;
  onAcceptSlot: (slot: ProposedSlot) => Promise<void>;
  onDeclineSlot: (slotIndex: number, remainingSlots: ProposedSlot[]) => Promise<void>;
  onDeclineAll: () => Promise<void>;
  onProposeAlternative: (slot: ProposedSlot) => Promise<void>;
  isSubmitting?: boolean;
};

export function BuyerProposalCard({
  proposal,
  requesterTz,
  onAcceptSlot,
  onDeclineSlot,
  onDeclineAll,
  onProposeAlternative,
  isSubmitting = false,
}: BuyerProposalCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [actionIndex, setActionIndex] = useState<number | null>(null);
  const [showProposeForm, setShowProposeForm] = useState(false);
  const [proposeDate, setProposeDate] = useState('');
  const [proposeTime, setProposeTime] = useState('');
  const [proposeError, setProposeError] = useState('');

  const today = getLocalToday();
  const maxDate = getMaxDate();

  if (proposal.proposed_by === 'buyer') {
    return (
      <View style={[styles.box, { borderColor: `${palette.warning}44`, backgroundColor: `${palette.warning}12` }]}>
        <View style={styles.row}>
          <Ionicons name="time-outline" size={18} color={palette.warning} />
          <Text style={[styles.title, { color: palette.warning }]}>Waiting on agent confirmation</Text>
        </View>
        <Text style={[styles.body, { color: palette.icon }]}>
          You requested:{' '}
          {proposal.proposed_options.map((opt, i) => (
            <Text key={i}>
              {formatRequestedAt(opt.start_at, requesterTz)}
              {i < proposal.proposed_options.length - 1 ? ', ' : ''}
            </Text>
          ))}
        </Text>
      </View>
    );
  }

  const handleDecline = async (index: number) => {
    setActionIndex(index);
    const remaining = proposal.proposed_options.filter((_, i) => i !== index);
    if (remaining.length === 0) {
      await onDeclineAll();
    } else {
      await onDeclineSlot(index, remaining);
    }
    setActionIndex(null);
  };

  const handlePropose = async () => {
    setProposeError('');
    if (!proposeDate || !proposeTime) {
      setProposeError('Please enter both date and time.');
      return;
    }
    if (proposeDate < today || proposeDate > maxDate) {
      setProposeError('Pick a date between today and the maximum allowed range.');
      return;
    }
    if (isDateTimeInPast(proposeDate, proposeTime)) {
      setProposeError('Please choose a future date and time.');
      return;
    }
    const maxD = new Date();
    maxD.setFullYear(maxD.getFullYear() + 1);
    maxD.setHours(23, 59, 59, 999);
    const [y, m, d] = proposeDate.split('-').map(Number);
    const selected = new Date(y, m - 1, d);
    if (selected > maxD) {
      setProposeError('Date must be within 1 year from today.');
      return;
    }

    const iso = buildLocalDateTimeISO(proposeDate, proposeTime);
    await onProposeAlternative({ start_at: iso, end_at: null });
    setProposeDate('');
    setProposeTime('');
    setShowProposeForm(false);
  };

  return (
    <View style={[styles.box, { borderColor: `${palette.primary}44`, backgroundColor: `${palette.primary}0D` }]}>
      <Text style={[styles.lead, { color: palette.text }]}>Not available at that time — here are suggested times:</Text>
      <View style={{ gap: 8 }}>
        {proposal.proposed_options.map((slot, i) => (
          <View
            key={i}
            style={[styles.slotRow, { borderColor: palette.border, backgroundColor: scheme === 'light' ? '#FFFFFF' : palette.card }]}>
            <View style={styles.slotLeft}>
              <Ionicons name="calendar-outline" size={16} color={palette.icon} />
              <Text style={[styles.slotText, { color: palette.text }]}>
                {formatRequestedAt(slot.start_at, requesterTz)}
              </Text>
            </View>
            <View style={styles.slotActions}>
              <Button
                size="sm"
                onPress={async () => {
                  setActionIndex(i);
                  await onAcceptSlot(slot);
                }}
                disabled={isSubmitting}
                title={isSubmitting && actionIndex === i ? 'Accepting…' : 'Accept'}
              />
              <Button size="sm" variant="outline" onPress={() => handleDecline(i)} disabled={isSubmitting}>
                <Ionicons name="close-circle-outline" size={16} color={palette.text} />
                <Text style={{ fontWeight: '600', color: palette.text }}>Decline</Text>
              </Button>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.alt, { borderColor: palette.border }]}>
        {!showProposeForm ? (
          <Button size="sm" variant="ghost" onPress={() => setShowProposeForm(true)}>
            <Ionicons name="calendar-outline" size={18} color={palette.primary} />
            <Text style={{ fontWeight: '600', color: palette.primary }}>Suggest a different time</Text>
          </Button>
        ) : (
          <View style={{ gap: 8 }}>
            <Label>Your preferred time</Label>
            <View style={styles.grid2}>
              <Input
                style={{ flex: 1, minWidth: 0 }}
                placeholder="YYYY-MM-DD"
                value={proposeDate}
                onChangeText={(t) => {
                  setProposeDate(t);
                  setProposeError('');
                }}
              />
              <Input
                style={{ flex: 1, minWidth: 0 }}
                placeholder="HH:MM"
                value={proposeTime}
                onChangeText={(t) => {
                  setProposeTime(t);
                  setProposeError('');
                }}
              />
            </View>
            {proposeError ? <Text style={{ color: palette.destructive, fontSize: 12 }}>{proposeError}</Text> : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button size="sm" onPress={handlePropose} disabled={isSubmitting} title={isSubmitting ? 'Sending…' : 'Send Alternative'} />
              <Button
                size="sm"
                variant="ghost"
                onPress={() => {
                  setShowProposeForm(false);
                  setProposeError('');
                }}
                title="Cancel"
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 14, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 20 },
  lead: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  slotRow: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  slotLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  slotText: { fontSize: 14 },
  slotActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  alt: { borderTopWidth: 1, paddingTop: 12, marginTop: 4 },
  grid2: { flexDirection: 'row', gap: 8 },
});
