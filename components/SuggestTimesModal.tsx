import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { buildLocalDateTimeISO, getLocalToday, getMaxDate, isDateTimeInPast } from '@/src/lib/tour-date-utils';

export type SuggestTimesModalProps = {
  open: boolean;
  onClose: () => void;
  onSuggestTimes: (slots: { start_at: string; end_at: string | null }[]) => Promise<void>;
  onDeclineWithoutAlternatives?: () => void;
  isSubmitting?: boolean;
};

export function SuggestTimesModal({
  open,
  onClose,
  onSuggestTimes,
  onDeclineWithoutAlternatives,
  isSubmitting = false,
}: SuggestTimesModalProps) {
  const scheme = useColorScheme() ?? 'light';
  const palette = Colors[scheme];
  const [slots, setSlots] = useState([
    { date: '', time: '' },
    { date: '', time: '' },
    { date: '', time: '' },
  ]);
  const [errors, setErrors] = useState<string[]>([]);

  const today = getLocalToday();
  const maxDate = getMaxDate();

  const updateSlot = (index: number, field: 'date' | 'time', value: string) => {
    setSlots((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
    setErrors([]);
  };

  const handleSubmit = async () => {
    const validSlots: { start_at: string; end_at: string | null }[] = [];
    const newErrors: string[] = [];

    slots.forEach((slot, i) => {
      if (!slot.date && !slot.time) {
        if (i === 0) newErrors.push('Slot 1: date and time required');
        return;
      }
      if (!slot.date || !slot.time) {
        newErrors.push(`Slot ${i + 1}: both date and time are required`);
        return;
      }
      if (slot.date < today || slot.date > maxDate) {
        newErrors.push(`Slot ${i + 1}: date out of allowed range`);
        return;
      }
      if (isDateTimeInPast(slot.date, slot.time)) {
        newErrors.push(`Slot ${i + 1}: must be in the future`);
        return;
      }
      const maxD = new Date();
      maxD.setFullYear(maxD.getFullYear() + 1);
      maxD.setHours(23, 59, 59, 999);
      const [y, m, d] = slot.date.split('-').map(Number);
      const selected = new Date(y, m - 1, d);
      if (selected > maxD) {
        const maxFormatted = `${String(maxD.getMonth() + 1).padStart(2, '0')}/${String(maxD.getDate()).padStart(2, '0')}/${maxD.getFullYear()}`;
        newErrors.push(`Value must be ${maxFormatted} or earlier.`);
        return;
      }
      validSlots.push({
        start_at: buildLocalDateTimeISO(slot.date, slot.time),
        end_at: null,
      });
    });

    if (validSlots.length < 1) {
      if (newErrors.length === 0) newErrors.push('Suggest at least 1 time slot');
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSuggestTimes(validSlots);
      setSlots([
        { date: '', time: '' },
        { date: '', time: '' },
        { date: '', time: '' },
      ]);
      setErrors([]);
    } catch {
      setErrors(['Failed to send suggested times. Please try again.']);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Ionicons name="calendar-outline" size={22} color={palette.text} />
            <DialogTitle style={{ marginBottom: 0 }}>Suggest new times</DialogTitle>
          </View>
          <DialogDescription>Suggest 1-3 alternative times for the buyer to choose from.</DialogDescription>
        </DialogHeader>

        <View style={{ gap: 12 }}>
          {slots.map((slot, i) => (
            <View key={i} style={{ gap: 6 }}>
              <Label>
                Suggested Time #{i + 1}
                {i >= 1 ? ' (optional)' : ''}
              </Label>
              <View style={styles.row2}>
                <Input
                  style={{ flex: 1, minWidth: 0 }}
                  placeholder="YYYY-MM-DD"
                  value={slot.date}
                  onChangeText={(v) => updateSlot(i, 'date', v)}
                />
                <Input
                  style={{ flex: 1, minWidth: 0 }}
                  placeholder="Time"
                  value={slot.time}
                  onChangeText={(v) => updateSlot(i, 'time', v)}
                />
              </View>
            </View>
          ))}

          {errors.length > 0 ? (
            <View style={[styles.errBox, { backgroundColor: `${palette.destructive}14` }]}>
              {errors.map((err, idx) => (
                <Text key={idx} style={{ color: palette.destructive, fontSize: 13 }}>
                  {err}
                </Text>
              ))}
            </View>
          ) : null}
        </View>

        <DialogFooter style={{ gap: 10, flexWrap: 'wrap' }}>
          {onDeclineWithoutAlternatives ? (
            <Button variant="ghost" size="sm" onPress={onDeclineWithoutAlternatives} disabled={isSubmitting}>
              <Text style={{ color: palette.destructive, fontWeight: '600' }}>Decline Without Alternatives</Text>
            </Button>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', flex: 1 }}>
            <Button variant="outline" onPress={onClose} disabled={isSubmitting} title="Cancel" />
            <Button onPress={handleSubmit} disabled={isSubmitting} title={isSubmitting ? 'Sending...' : 'Send Suggestions'} />
          </View>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  row2: { flexDirection: 'row', gap: 8 },
  errBox: { padding: 12, borderRadius: 10, gap: 4 },
});
